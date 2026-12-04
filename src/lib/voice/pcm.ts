// pcm between the browser's floats and what phonic sends: 16-bit mono at 16 kHz in, 24 kHz out.

const clip = (x: number) => Math.max(-32768, Math.min(32767, Math.round(x * 32768)));

// linear interpolation, so a mic at 44.1 or 48 kHz reaches phonic's 16 kHz
export function pcm16(frames: Float32Array, rate: number, target = 16000) {
	if (rate === target) return Int16Array.from(frames, clip);
	const out = new Int16Array(Math.floor((frames.length * target) / rate));
	for (let i = 0; i < out.length; i++) {
		const x = (i * rate) / target;
		const j = x | 0;
		const k = x - j;
		out[i] = clip((frames[j] ?? 0) * (1 - k) + (frames[j + 1] ?? frames[j] ?? 0) * k);
	}
	return out;
}

export function to_b64(bytes: Uint8Array) {
	let s = '';
	for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
	return btoa(s);
}

export function from_b64(s: string) {
	const raw = atob(s);
	const bytes = new Uint8Array(raw.length);
	for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
	return bytes;
}

export function mic_b64(frames: Float32Array, rate: number) {
	return to_b64(new Uint8Array(pcm16(frames, rate).buffer));
}

export function play_f32(b64: string) {
	const pcm = new Int16Array(from_b64(b64).buffer);
	const f = new Float32Array(pcm.length);
	for (let i = 0; i < pcm.length; i++) f[i] = pcm[i] / 32768;
	return f;
}
