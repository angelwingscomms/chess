// one phonic speech-to-speech session for the whole page: the text chat runs through it with the sound off,
// and a call opens the mic and the speaker on the same conversation.
import { browser } from '$app/environment';
import { coach_prompt, type Vibe } from '$lib/coach/prompts';
import { COACH_TOOLS, phonic_config } from './phonic_config';
import { mic_b64, play_f32 } from './pcm';

const WS = 'wss://api.phonic.ai/v1/sts/ws?session_token=';
const KEY = 'e4_phonic_key';
const HELLO = 'hi! ask me anything about chess.';
const FRAME_MS = 20;

// s: '' off, 'l' getting the voice ready, 'h' listening, 't' the coach is thinking, 's' speaking.
// v mic level 0..1, q what it heard so far, m mic muted, o speaker muted
export const vc = $state({ s: '' as '' | 'l' | 'h' | 't' | 's', v: 0, g: 0, q: '', m: false, o: false });
// read aloud: k the reply being read (-1 none), l true while the voice loads
export const ra = $state({ k: -1, l: false });

export type PhonicHooks = {
	on_user_text?: (text: string) => void;
	on_assistant_text?: (text: string) => void;
	on_tool?: (name: string, args: Record<string, unknown>) => unknown | Promise<unknown>;
	on_listening?: () => void;
	on_error?: (message: string) => void;
};

let hooks: PhonicHooks = {};
export function set_phonic_hooks(h: PhonicHooks) {
	hooks = h;
}

let current_vibe: Vibe = 'a';
export function set_phonic_vibe(v: Vibe) {
	current_vibe = v;
}

type Turn = {
	resolve: (text: string) => void;
	reject: (e: Error) => void;
	text: string;
	muted: boolean;
	quiet_text: boolean;
	finishing: boolean;
	retry?: () => boolean;
	tries?: number;
	timer?: ReturnType<typeof setTimeout>;
};

let ws: WebSocket | null = null;
let ready = false;
let connecting: Promise<boolean> | null = null;
let want = false;
let retries = 0;
let reconnect_timer: ReturnType<typeof setTimeout> | undefined;
let config_sent = false;
let prompt_key = '';
let suppress = '';
let discard = false;
let turn: Turn | null = null;

// playback, made on the first tap that needs sound
let out: AudioContext | null = null;
let gain: GainNode | null = null;
let mix: MediaStreamAudioDestinationNode | null = null;
let sources: AudioBufferSourceNode[] = [];
let next_at = 0;

// the mic, only while a call is on
let mic: { stream: MediaStream; ctx: AudioContext; node: AudioWorkletNode } | null = null;
let worklet_url: string | undefined;

const worklet = () =>
	URL.createObjectURL(
		new Blob(
			[
				`registerProcessor('e4-pcm', class extends AudioWorkletProcessor {
	b = new Float32Array(Math.round(sampleRate * ${FRAME_MS / 1000})); n = 0;
	process(i) {
		const c = i[0]?.[0];
		if (c) for (const x of c) { this.b[this.n++] = x; if (this.n === this.b.length) { this.port.postMessage(this.b.slice()); this.n = 0; } }
		return true;
	}
});`
			],
			{ type: 'text/javascript' }
		)
	);

const sound_on = () => vc.s !== '' || ra.k >= 0;

function open_output(level: number) {
	if (!out) {
		out = new AudioContext({ sampleRate: 24000 });
		gain = out.createGain();
		mix = out.createMediaStreamDestination();
		gain.connect(out.destination);
		gain.connect(mix);
	}
	if (gain) gain.gain.value = level;
	void out.resume();
}

function apply_gain() {
	if (gain) gain.gain.value = sound_on() && !vc.o ? 1 : 0;
}

function interrupt() {
	for (const s of sources) {
		try {
			s.stop();
		} catch {}
	}
	sources = [];
	next_at = 0;
}

function play(audio: string) {
	if (!out || !gain || !sound_on() || vc.o || turn?.muted) return;
	const f = play_f32(audio);
	const b = out.createBuffer(1, f.length, 24000);
	b.getChannelData(0).set(f);
	const s = out.createBufferSource();
	s.buffer = b;
	s.connect(gain);
	s.onended = () => (sources = sources.filter((x) => x !== s));
	const now = out.currentTime;
	if (next_at < now) next_at = now + 0.12;
	s.start(next_at);
	next_at += b.duration;
	sources.push(s);
}

function send(msg: Record<string, unknown>) {
	if (ws?.readyState !== WebSocket.OPEN) return false;
	try {
		ws.send(JSON.stringify(msg));
		return true;
	} catch {
		return false;
	}
}

function idle() {
	if (!vc.s && !turn) want = false;
}

function settle_now(e?: Error) {
	const t = turn;
	turn = null;
	if (!t) return;
	if (t.timer) clearTimeout(t.timer);
	suppress = '';
	if (e) t.reject(e);
	else t.resolve(t.text);
	idle();
}

// a message after finished_speaking (a tool call, a final clause) means the turn is still going:
// push the settle timer out again instead of dropping it, or the turn would hang forever
function arm() {
	if (turn?.finishing) settle();
}

// the server may still send more after finished_speaking, so give it a beat before closing the turn
function settle() {
	const t = turn;
	if (!t) return;
	t.finishing = true;
	if (t.timer) clearTimeout(t.timer);
	t.timer = setTimeout(() => {
		if (turn === t) settle_now();
	}, 1000);
}

function begin(muted: boolean, quiet_text: boolean, signal: AbortSignal | undefined, send_msg: () => boolean) {
	// a new turn replaces the old one, so the old promise settles instead of hanging forever
	if (turn) settle_now();
	return new Promise<string>((resolve, reject) => {
		const t: Turn = { resolve, reject, text: '', muted, quiet_text, finishing: false, retry: send_msg };
		turn = t;
		discard = false;
		signal?.addEventListener(
			'abort',
			() => {
				if (turn !== t) return;
				discard = true;
				settle_now(new DOMException('aborted', 'AbortError'));
			},
			{ once: true }
		);
		if (!send_msg()) {
			turn = null;
			suppress = '';
			reject(new Error('voice unavailable'));
		}
	});
}

function handle(msg: any) {
	switch (msg.type) {
		case 'ready_to_start_conversation':
			config();
			break;
		case 'conversation_created':
			break;
		case 'input_text': {
			const text = String(msg.text ?? '').trim();
			if (suppress) {
				// the typed message is already in the chat; swallow the server's echo of it
				if (text && suppress.startsWith(text)) suppress = suppress.slice(text.length).trimStart();
				else suppress = '';
				break;
			}
			if (!text) break;
			vc.q = text;
			if (vc.s) {
				vc.s = 't';
				hooks.on_listening?.();
			}
			hooks.on_user_text?.(text);
			break;
		}
		case 'user_started_speaking':
			if (vc.s) vc.s = 'h';
			break;
		case 'assistant_started_speaking':
			if (vc.s) vc.s = 's';
			break;
		case 'assistant_finished_speaking':
			if (vc.s) vc.s = 'h';
			discard = false;
			settle();
			break;
		case 'interrupted_response':
			interrupt();
			discard = false;
			if (vc.s) vc.s = 'h';
			settle_now();
			break;
		case 'audio_chunk':
			if (vc.s) vc.s = 's';
			if (!discard) {
				if (msg.text) {
					if (turn) turn.text += msg.text;
					// a read-aloud is the only silent transcript: its text is already on screen
					if (ra.k < 0) hooks.on_assistant_text?.(msg.text);
				}
				play(msg.audio);
			}
			arm();
			break;
		case 'tool_call': {
			if (vc.s) vc.s = 't';
			arm();
			const name = String(msg.tool_name);
			const args = (msg.parameters ?? {}) as Record<string, unknown>;
			Promise.resolve()
				.then(() => hooks.on_tool?.(name, args))
				.then(
					(output) => send({ type: 'tool_call_output', tool_call_id: msg.tool_call_id, output: output ?? {} }),
					(e) => send({ type: 'tool_call_output', tool_call_id: msg.tool_call_id, output: { error: e instanceof Error ? e.message : String(e) } })
				);
			break;
		}
		case 'assistant_chose_not_to_respond':
			settle_now();
			break;
		case 'assistant_ended_conversation':
			end_call();
			break;
		case 'warning':
			console.warn('[phonic]', msg.warning);
			break;
		case 'error':
			hooks.on_error?.(msg.error?.message ?? 'voice error');
			settle_now(new Error(msg.error?.message ?? 'voice error'));
			break;
	}
}

function config() {
	if (config_sent) return;
	config_sent = true;
	prompt_key = coach_prompt(current_vibe, vc.s !== '', true);
	send(phonic_config({ system_prompt: prompt_key, tools: COACH_TOOLS }));
}

async function key() {
	try {
		const res = await fetch('/api/voice/phonic/key', { signal: AbortSignal.timeout(10000) });
		const d = (await res.json().catch(() => null)) as { k?: string } | null;
		if (res.ok && typeof d?.k === 'string' && d.k.trim()) return d.k.trim();
	} catch {}
	const own = browser ? localStorage.getItem(KEY)?.trim() : '';
	return own || null;
}

function drop(socket?: WebSocket) {
	if (socket && ws !== socket) return;
	ws = null;
	ready = false;
	config_sent = false;
	const t = turn;
	// an idle socket is closed by the server (4506): a turn that sent its message but heard nothing
	// yet is sent again on a fresh connection instead of failing the answer
	if (t && !t.text && t.retry && !vc.s && !t.tries) {
		t.tries = 1;
		clearTimeout(reconnect_timer);
		reconnect_timer = setTimeout(() => {
			void connect().then((ok) => {
				if (turn !== t) return;
				if (!ok || !t.retry!()) settle_now(new Error('voice connection lost'));
			});
		}, 300);
	} else settle_now(new Error('voice connection lost'));
	if (want && vc.s && retries < 3) {
		retries++;
		vc.s = 'l';
		clearTimeout(reconnect_timer);
		reconnect_timer = setTimeout(() => {
			void connect().then((ok) => {
				if (ok && vc.s === 'l') vc.s = 'h';
				else if (!ok && vc.s === 'l') {
					vc.s = '';
					idle();
					hooks.on_error?.('voice connection lost');
				}
			});
		}, 500 * retries);
	} else if (vc.s) {
		end_call();
		hooks.on_error?.('voice connection lost');
	}
}

async function connect(): Promise<boolean> {
	if (ready && ws?.readyState === WebSocket.OPEN) return true;
	if (connecting) return connecting;
	connecting = open_session().finally(() => (connecting = null));
	return connecting;
}

async function open_session(): Promise<boolean> {
	if (!browser) return false;
	// a session that was idle when it dropped comes back without a stale retry count
	if (retries >= 3) retries = 0;
	want = true;
	const token = await key();
	if (!token) {
		idle();
		return false;
	}
	const socket = new WebSocket(WS + encodeURIComponent(token));
	ws = socket;
	ready = false;
	config_sent = false;
	const ok = await new Promise<boolean>((resolve) => {
		let settled = false;
		const done = (v: boolean) => {
			if (settled) return;
			settled = true;
			resolve(v);
		};
		const timer = setTimeout(() => done(false), 15000);
		socket.onopen = () => config();
		socket.onmessage = (e) => {
			let msg: any;
			try {
				msg = JSON.parse(String(e.data));
			} catch {
				return;
			}
			if (msg.type === 'ready_to_start_conversation') config();
			if (msg.type === 'conversation_created') {
				clearTimeout(timer);
				ready = true;
				retries = 0;
				done(true);
			}
			handle(msg);
		};
		socket.onerror = () => done(false);
		socket.onclose = () => {
			clearTimeout(timer);
			done(false);
			drop(socket);
		};
	});
	if (!ok) {
		try {
			socket.close();
		} catch {}
		if (ws === socket) {
			ws = null;
			ready = false;
		}
		idle();
	}
	return ok;
}

function ensure_prompt(v: Vibe, voice: boolean) {
	const p = coach_prompt(v, voice, true);
	if (p === prompt_key) return;
	prompt_key = p;
	send({ type: 'update_system_prompt', system_prompt: p });
}

// a text-chat turn: the board rides in a system message, the question in generate_reply
export async function phonic_turn(o: { system?: string; user: string; vibe?: Vibe; voice?: boolean; muted?: boolean; signal?: AbortSignal }) {
	if (!(await connect())) throw new Error('voice unavailable');
	if (o.signal?.aborted) throw new DOMException('aborted', 'AbortError');
	ensure_prompt(o.vibe ?? current_vibe, o.voice ?? false);
	if (o.system) send({ type: 'add_system_message', system_message: o.system });
	suppress = o.user;
	return begin(!!o.muted, false, o.signal, () => send({ type: 'generate_reply', user_message: o.user }));
}

export function phonic_system(text: string) {
	if (text) send({ type: 'add_system_message', system_message: text });
}

export async function say_text(text: string, o: { quiet_text?: boolean; muted?: boolean } = {}) {
	const clean = text.slice(0, 1000);
	if (!clean) return '';
	if (!(await connect())) return '';
	return begin(!!o.muted, !!o.quiet_text, undefined, () => send({ type: 'say', text: clean }));
}

// speaks a typed answer too while a call is on
export function say(text: string) {
	if (vc.s) void say_text(text);
}

export function read_aloud(k: number, text: string) {
	const again = ra.k === k;
	stop_reading();
	if (again || vc.s) return;
	ra.k = k;
	ra.l = true;
	open_output(1);
	const clean = text
		.replace(/[*_`#>~|[\]]|\p{Extended_Pictographic}/gu, '')
		.replace(/\s+/g, ' ')
		.trim()
		.slice(0, 1000);
	if (!clean) return stop_reading();
	void (async () => {
		if (!(await connect())) return stop_reading();
		ra.l = false;
		try {
			await say_text(clean, { quiet_text: true });
		} catch {}
		// the server finishes sending before the last chunks have played
		const left = out ? Math.max(0, next_at - out.currentTime) : 0;
		if (left) await new Promise((r) => setTimeout(r, left * 1000 + 100));
		if (ra.k === k) stop_reading();
	})();
}

export function stop_reading() {
	ra.k = -1;
	ra.l = false;
	if (turn?.quiet_text) settle_now();
	interrupt();
	apply_gain();
	idle();
}

export async function start_call(fail: (msg: string) => void) {
	if (vc.s) return end_call();
	stop_reading();
	vc.s = 'l';
	vc.q = '';
	vc.o = false;
	want = true;
	open_output(1);
	if (!(await connect())) {
		vc.s = '';
		apply_gain();
		idle();
		return fail('voice couldn’t connect. check your connection and try again.');
	}
	const stream = await navigator.mediaDevices
		?.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true } })
		.catch(() => null);
	if (!stream) {
		vc.s = '';
		apply_gain();
		idle();
		return fail('no microphone, or it was blocked. allow the mic for this site and try again.');
	}
	let ctx: AudioContext;
	try {
		ctx = new AudioContext({ sampleRate: 16000 });
	} catch {
		ctx = new AudioContext();
	}
	const src = ctx.createMediaStreamSource(stream);
	await ctx.audioWorklet.addModule((worklet_url ??= worklet()));
	const node = new AudioWorkletNode(ctx, 'e4-pcm', { numberOfOutputs: 0 });
	node.port.onmessage = ({ data }) => hear(data as Float32Array, ctx.sampleRate);
	src.connect(node);
	mic = { stream, ctx, node };
	if (out && mix) out.createMediaStreamSource(stream).connect(mix);
	stream.getAudioTracks().forEach((t) => (t.enabled = !vc.m));
	vc.s = 'h';
	ensure_prompt(current_vibe, true);
	apply_gain();
	void say_text(HELLO, { quiet_text: true });
}

export function end_call() {
	clearTimeout(reconnect_timer);
	retries = 0;
	if (turn) settle_now();
	vc.s = '';
	vc.q = '';
	vc.v = 0;
	if (mic) {
		mic.stream.getTracks().forEach((t) => t.stop());
		void mic.ctx.close();
		mic = null;
	}
	interrupt();
	apply_gain();
	idle();
}

// what the call sounds like, both voices mixed, for a screen recording
export const call_audio = () => (vc.s ? mix?.stream ?? null : null);

export function toggle_mic() {
	vc.m = !vc.m;
	mic?.stream.getAudioTracks().forEach((t) => (t.enabled = !vc.m));
}

export function toggle_speaker() {
	vc.o = !vc.o;
	apply_gain();
}

function hear(frames: Float32Array, rate: number) {
	if (!mic || vc.m) return;
	const level = Math.sqrt(frames.reduce((s, x) => s + x * x, 0) / frames.length);
	vc.v = Math.min(1, level / 0.08);
	if (!ready || ws?.readyState !== WebSocket.OPEN) return;
	send({ type: 'audio_chunk', audio: mic_b64(frames, rate) });
}
