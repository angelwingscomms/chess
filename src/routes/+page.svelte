<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import Seo from '$lib/components/seo/Seo.svelte';
	import JsonLd from '$lib/components/seo/JsonLd.svelte';
	import { calm, palettes, use_scene } from '$lib/landing/calm.svelte';
	import WhyDemo from '$components/landing/WhyDemo.svelte';
	import PuzzleRiver from '$components/landing/PuzzleRiver.svelte';
	import Wave from '$components/landing/Wave.svelte';

	const sound = calm.sound;

const faq: [string, string][] = [
	['is e4 really free?', 'yes. playing, lessons, puzzles and the coach cost nothing, there are no ads, and you do not need an account to start. an account is only for keeping your games and chats across devices, and even that is free. if you sign in with google, e4 never sees your password.'],
	['do i need to know the rules first?', 'no. the lessons start with how each piece moves and what checkmate means, in the order a beginner needs them. you can also jump straight onto the board: tap a piece to see where it can go, and ask the coach whenever something is confusing. most people learn faster from a messy first game than from a manual.'],
	['can i play on my phone?', 'yes. e4 runs in the browser on phones and tablets, with nothing to install, and the board works at any size. it is built to stay light on budget phones, and the sounds can be turned off for a quiet game. as a guest, your progress stays in your browser.'],
	['can i talk to the coach out loud?', 'yes. tap the talk button and ask your question; the coach answers in text and can read it back. listening and speaking run on your own device, so your voice never leaves it, only the words. a few voice files download the first time and then stay cached. the microphone needs your permission.'],
	['where does my voice go?', 'nowhere. speech is turned into words on your device, and only those words are sent, like a typed question. the answer is written by a language model through e4’s server and spoken on your device. without an account, e4 keeps no copy of your messages.'],
	['what does e4 save about me?', 'as a guest, your games, settings and progress stay in your browser. if you sign in, e4 keeps your name, email, picture, progress and saved games so you can continue on another device. open your account at the top right to delete everything at once, and it is gone.'],
	['is it okay for kids?', 'e4 is made for learners of every age. there are no ads, no ratings and no chat with strangers, the coach talks only about chess, and every message is checked by a safety model first. a child can play as a guest; an account that keeps games asks a grown-up to say yes first.'],
	['how does the coach know what it is talking about?', 'before it answers a question about your game, the chess engine checks the position on your device, and those findings go to the coach with your question. it is told to be plain and short, and to say when it is not sure. it is a helper, not an oracle: if an explanation looks wrong, ask again.'],
	['can i practise tactics?', 'yes. e4 has about a million puzzles from real games, filtered by theme and difficulty. ask for an easy fork puzzle in the chat and it loads onto your board, then ask why the answer works. puzzles are the fastest way to stop missing the same trick twice.'],
	['can i use e4 from another app?', 'developers can. the public puzzle search is a free, anonymous api at /api/v1/puzzles, described in /openapi.json and summarised for agents in /llms.txt. it is read-only and rate limited to about 60 requests a minute, and no key is needed.'],
	['what if i am stuck mid-game?', 'ask. type or say what feels wrong, and the coach looks at the board with you: what is attacked, what the last move threatened, what a good next idea is. you can also switch to hints if you would rather be nudged than told. nothing spoils the game unless you ask it to.'],
	['does it work offline?', 'the board and the lessons keep working once the page has loaded, and the voice files stay cached. the coach needs a connection, because the answer is written by a language model on a server. if you go offline, the game carries on and you can ask again when you are back.'],
	['what is a chess coach, really?', 'a coach is someone who watches you play and tells you what to look at, not a machine that plays better than you. e4 is built that way: it explains the position you are in, in your words, and it never takes the move for you. the goal is that you need it less each week, not more.'],
	['how long until i get better?', 'you will notice something after one game, and real improvement in a few weeks of short, regular sessions. ten focused minutes a day beats a three-hour weekend, because chess is pattern recognition more than facts. play, ask about one mistake, try one puzzle, and stop while it is still fun.'],
	['who makes e4?', 'angelwingscomms makes e4, and the source is public on github. it is a small, careful project: if something is broken or the coach says something wrong, opening an issue is the most useful thing you can do, and it helps the next learner too.']
];

	let hero_slot = $state<HTMLDivElement>();
	let end_slot = $state<HTMLDivElement>();
	let sections = $state<HTMLElement[]>([]);
	let leaving = $state(false);
	let play: (e: MouseEvent) => void = () => {};
	const mini = import('$components/landing/Mini.svelte');
	const board_w = 'w-[min(86vw,calc(100svh-16rem))] lg:w-[min(34vw,calc(100svh-21rem))]';

	function go(e: MouseEvent) {
		if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
		e.preventDefault();
		calm.arm();
		leaving = true;
		setTimeout(() => {
			calm.handoff = 'glide';
			goto('/i');
		}, matchMedia('(prefers-reduced-motion: reduce)').matches ? 100 : 450);
	}

	const first = $derived((page.data.user?.name ?? '').split(' ')[0]);
	const clamp = (v: number) => Math.min(1, Math.max(0, v));
	const mix = (a: number, b: number, t: number) => a + (b - a) * t;
	const smooth = (t: number) => t * t * (3 - 2 * t);
	const ease = (t: number) => 0.5 - 0.5 * Math.cos(Math.PI * t);

	function reveal(node: HTMLElement) {
		const items = node.querySelectorAll<HTMLElement>('[data-r]');
		if (node.getBoundingClientRect().top < innerHeight * 0.9) return;
		items.forEach((i) => (i.dataset.s = 'a'));
		const io = new IntersectionObserver(
			([e]) => {
				if (!e.isIntersecting) return;
				items.forEach((i) => (i.dataset.s = 'i'));
				io.disconnect();
			},
			{ rootMargin: '0px 0px -14% 0px' }
		);
		io.observe(node);
		return { destroy: () => io.disconnect() };
	}

	function magnet(node: HTMLElement) {
		if (!matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return;
		const btn = node.firstElementChild as HTMLElement;
		const move = (e: PointerEvent) => {
			const r = node.getBoundingClientRect();
			btn.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.22}px, ${(e.clientY - r.top - r.height / 2) * 0.3}px)`;
		};
		const leave = () => (btn.style.transform = '');
		node.addEventListener('pointermove', move);
		node.addEventListener('pointerleave', leave);
		return {
			destroy() {
				node.removeEventListener('pointermove', move);
				node.removeEventListener('pointerleave', leave);
			}
		};
	}

	onMount(() => {
		const motion = matchMedia('(prefers-reduced-motion: no-preference)').matches;
		const pal = new Float32Array(15);

		let sy = scrollY;
		let vw = innerWidth;
		let vh = innerHeight;
		let tops: number[] = [];
		let sect = 0;
		let move_t0 = 0;
		let hr = { left: 0, top: 0, width: 0, height: 0, bottom: 0 };
		let landed = false;

		const measure = () => {
			vw = innerWidth;
			vh = innerHeight;
			tops = sections.map((s) => s.getBoundingClientRect().top + scrollY);
		};
		const ro = new ResizeObserver(measure);
		ro.observe(document.body);
		measure();

		const stop = use_scene((now, dt) => {
			const target = scrollY;
			sy = motion ? sy + (target - sy) * (1 - Math.exp(-4 * dt)) : target;
			const lag = target - sy;
			// the slot is swapped for the live board once it loads, so keep the last rect meanwhile
			if (hero_slot) hr = hero_slot.getBoundingClientRect();
			const er = end_slot!.getBoundingClientRect();
			// the board stays a playable board until it scrolls up past the middle of the screen
			const a = motion ? smooth(clamp((vh * 0.5 - hr.bottom) / (vh * 0.6))) : hr.bottom < vh * 0.3 ? 1 : 0;
			const b = motion ? smooth(clamp((vh - er.top - lag) / (vh * 0.7))) : er.top < vh * 0.5 ? 1 : 0;
			const sunk = [vw / 2, vh * 0.6, Math.max(vw, vh) * 1.3];
			const x = b > 0 ? mix(sunk[0], er.left + er.width / 2, b) : mix(hr.left + hr.width / 2, sunk[0], a);
			const y = b > 0 ? mix(sunk[1], er.top + lag + er.height / 2, b) : mix(hr.top + lag * a + hr.height / 2, sunk[1], a);
			const s = b > 0 ? mix(sunk[2], er.width, b) : mix(hr.width, sunk[2], a);
			const k = b > 0 ? 1 - b : a;
			const m = b > 0 ? 1 - b : Math.min(1, a * 1.25);

			let rank = 2;
			if (move_t0) {
				const p = motion ? clamp((now - move_t0) / 900) : 1;
				rank = 2 + 2 * ease(p);
				if (p >= 1 && !landed) {
					landed = true;
					sound.thock();
					sound.chord();
					calm.ripple(x - s / 2 + 4.5 * (s / 8), y - s / 2 + 4.5 * (s / 8), 1.6);
					leaving = true;
					setTimeout(
						() => {
							calm.handoff = 'e4';
							goto('/i');
						},
						motion ? 450 : 100
					);
				}
			}
			const glow = b > 0 ? b * b : clamp(1 - a * 2.5);

			const mid = sy + vh / 2;
			let i = 0;
			while (i < tops.length - 1 && tops[i + 1] <= mid) i++;
			const next = Math.min(i + 1, palettes.length - 1);
			const span = (tops[i + 1] ?? tops[i] + vh) - tops[i];
			const w = next > i ? smooth(clamp(((mid - tops[i]) / span - 0.65) / 0.35)) : 0;
			for (let j = 0; j < 15; j++) pal[j] = mix(palettes[i][j], palettes[next][j], w);
			if (i !== sect) {
				sect = i;
				if (i > 0) sound.bowl(i + 3);
			}

			const lit = b > 0 ? [4, rank, glow] : [calm.lit.c, calm.lit.r, Math.exp(-(now - calm.lit.t) / 900) * 0.9];
			return { x, y, s, k, m, p: pal, q: lit, w: b > 0 ? glow : 0, r: rank, f: 0, h: 0 };
		});

		play = (e: MouseEvent) => {
			if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
			e.preventDefault();
			if (move_t0) return;
			calm.arm();
			sound.thock();
			move_t0 = performance.now();
		};

		return () => {
			stop();
			ro.disconnect();
		};
	});
</script>

<Seo meta={{ t: 'e4 chess coach — learn chess by playing', d: 'play chess against a friendly computer and ask the coach about any move, by typing or out loud. free, no account needed.' }} />
<JsonLd data={{ '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: 'e4', alternateName: 'e4 chess coach', applicationCategory: 'GameApplication', applicationSubCategory: 'Chess', operatingSystem: 'Web', browserRequirements: 'requires javascript and webassembly', inLanguage: 'en', isAccessibleForFree: true, featureList: ['play chess against a friendly computer', 'a coach that explains any move in plain english', 'lessons on the pieces and rules', 'themed puzzles from about a million real games', 'voice questions and spoken answers', 'optional accounts that keep games across devices'], description: 'play chess against a friendly computer, ask about any move in plain english, and practise with a million puzzles.', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }, url: 'https://chess.apexlinks.org/', publisher: { '@type': 'Organization', name: 'angelwingscomms', url: 'https://github.com/angelwingscomms', sameAs: ['https://github.com/angelwingscomms/chess'] } }} />
<JsonLd data={{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }} />


<main class="calm relative z-10 font-calm font-light text-haze transition-opacity duration-700 ease-calm {leaving ? 'opacity-0' : ''}">
	<section bind:this={sections[0]} class="relative grid min-h-svh items-center gap-10 px-[7vw] pt-24 pb-24 lg:grid-cols-[1fr_1fr] lg:gap-12">
		<div>
			<p class="font-calm-mono text-xs tracking-[0.16em] text-mist animate-surface">{first ? `welcome back, ${first.toLowerCase()}.` : 'e4 · chess coach'}</p>
			<h1 class="mt-6 text-[clamp(3.6rem,7.2vw,8.4rem)] leading-[0.92] font-extralight tracking-[-0.05em] lg:mt-8">
				<span class="-mb-[0.14em] block overflow-hidden pb-[0.14em]"><span class="block animate-rise [animation-delay:0.2s]">learn chess</span></span>
				<span class="-mb-[0.14em] block overflow-hidden pb-[0.14em]"><span class="block text-glow animate-rise [animation-delay:0.38s]">by playing.</span></span>
			</h1>
			<h2 class="mt-6 text-2xl leading-snug font-extralight tracking-[-0.02em] animate-surface [animation-delay:0.7s] lg:mt-8 lg:text-3xl">never played before? <span class="text-glow">that’s fine.</span></h2>
			<p class="mt-3 max-w-md text-lg leading-relaxed text-haze/90 lg:text-xl lg:leading-8 animate-surface [animation-delay:0.9s]">play a friendly computer, ask about any move in plain english, or just talk out loud while you play.</p>
			<div class="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4 animate-surface [animation-delay:1.2s] lg:mt-12">
				<a href="/i" onclick={go} class="group inline-flex items-center gap-3 rounded-full border border-haze/20 bg-haze/5 px-7 py-3.5 text-haze backdrop-blur-md transition duration-500 ease-expo hover:border-glow/60 hover:bg-glow/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-glow">
					start playing
					<span aria-hidden="true" class="transition-transform duration-500 ease-expo group-hover:translate-x-1">→</span>
				</a>
				<span class="font-calm-mono text-xs tracking-[0.14em] text-mist">free · no account needed</span>
			</div>
		</div>
		<div class="flex flex-col items-center">
			{#await mini}
				<div bind:this={hero_slot} class="aspect-square {board_w}"></div>
				<div class="mt-4 h-56 rounded-3xl border border-haze/10 bg-night/40 backdrop-blur-xl {board_w}"></div>
			{:then { default: Mini }}
				<Mini bind:slot={hero_slot} size={board_w} />
			{/await}
		</div>
		<div aria-hidden="true" class="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 sm:flex">
			<span class="font-calm-mono text-[11px] tracking-[0.2em] text-mist/70 light:text-mist">scroll</span>
			<span class="block h-10 w-px bg-haze/40 animate-cue"></span>
		</div>
	</section>

	<section bind:this={sections[1]} class="relative flex min-h-svh flex-col justify-center px-[7vw] py-[22svh]">
		<div use:reveal>
			<p data-r class="font-calm-mono text-xs tracking-[0.16em] text-mist transition duration-1400 ease-expo data-[s=a]:opacity-0">01 — new to chess?</p>
			<h2 class="mt-10 text-[clamp(2.6rem,6.6vw,6.8rem)] leading-[1.02] font-extralight tracking-[-0.04em]">
				<span class="-mb-[0.14em] block overflow-hidden pb-[0.14em]"><span data-r class="block transition-transform duration-1400 ease-expo data-[s=a]:translate-y-[110%]">just start playing.</span></span>
				<span class="-mb-[0.14em] block overflow-hidden pb-[0.14em]"><span data-r class="block text-haze/55 transition-transform delay-100 duration-1400 ease-expo data-[s=a]:translate-y-[110%]">you’ll pick up</span></span>
				<span class="-mb-[0.14em] block overflow-hidden pb-[0.14em]"><span data-r class="block text-haze/55 transition-transform delay-200 duration-1400 ease-expo data-[s=a]:translate-y-[110%]">how it works</span></span>
				<span class="-mb-[0.14em] block overflow-hidden pb-[0.14em]"><span data-r class="block transition-transform delay-300 duration-1400 ease-expo data-[s=a]:translate-y-[110%]">as you go.</span></span>
			</h2>
			<p data-r class="mt-16 max-w-sm text-lg leading-relaxed text-haze/90 lg:text-xl lg:leading-8 transition delay-500 duration-1400 ease-expo data-[s=a]:translate-y-6 data-[s=a]:opacity-0">tap any piece to see where it can go. if something confuses you, just ask.</p>
			<div data-r class="mt-8 transition delay-700 duration-1400 ease-expo data-[s=a]:translate-y-6 data-[s=a]:opacity-0">
				<a href="/i?learn" class="group inline-flex items-center gap-3 rounded-full border border-haze/20 bg-haze/5 px-6 py-3 backdrop-blur-md transition duration-500 ease-expo hover:border-glow/60 hover:bg-glow/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-glow"><span class="text-haze">learn how pieces move</span><span aria-hidden="true" class="text-haze transition-transform duration-500 ease-expo group-hover:translate-x-1">→</span></a>
			</div>
		</div>
	</section>

	<section bind:this={sections[2]} class="relative grid min-h-svh items-center gap-16 px-[7vw] py-[18svh] lg:grid-cols-2">
		<div use:reveal>
			<p data-r class="font-calm-mono text-xs tracking-[0.16em] text-mist transition duration-1400 ease-expo data-[s=a]:opacity-0">02 — ask anything</p>
			<h2 class="mt-10 text-[clamp(2.6rem,6.6vw,6.8rem)] leading-[1.02] font-extralight tracking-[-0.04em]">
				<span class="-mb-[0.14em] block overflow-hidden pb-[0.14em]"><span data-r class="block transition-transform duration-1400 ease-expo data-[s=a]:translate-y-[110%]">lost in four moves?</span></span>
				<span class="-mb-[0.14em] block overflow-hidden pb-[0.14em]"><span data-r class="block text-glow transition-transform delay-100 duration-1400 ease-expo data-[s=a]:translate-y-[110%]">just ask why.</span></span>
			</h2>
			<p data-r class="mt-12 max-w-sm text-lg leading-relaxed text-haze/90 lg:text-xl lg:leading-8 transition delay-300 duration-1400 ease-expo data-[s=a]:translate-y-6 data-[s=a]:opacity-0">the coach explains what happened in plain english — no chess jargon.</p>
		</div>
		<div class="flex justify-center lg:justify-end">
			<WhyDemo {sound} />
		</div>
	</section>

	<section bind:this={sections[3]} class="relative flex min-h-svh flex-col justify-center px-[7vw] py-[22svh]">
		<div use:reveal class="max-w-4xl">
			<p data-r class="font-calm-mono text-xs tracking-[0.16em] text-mist transition duration-1400 ease-expo data-[s=a]:opacity-0">03 — your pace</p>
			<h2 class="mt-10 text-[clamp(2.6rem,6.6vw,6.8rem)] leading-[1.02] font-extralight tracking-[-0.04em]">
				<span class="-mb-[0.14em] block overflow-hidden pb-[0.14em]"><span data-r class="block transition-transform duration-1400 ease-expo data-[s=a]:translate-y-[110%]">it only helps</span></span>
				<span class="-mb-[0.14em] block overflow-hidden pb-[0.14em]"><span data-r class="block transition-transform delay-100 duration-1400 ease-expo data-[s=a]:translate-y-[110%]">when you ask.</span></span>
			</h2>
			<p data-r class="mt-12 max-w-md text-lg leading-relaxed text-haze/90 lg:text-xl lg:leading-8 transition delay-300 duration-1400 ease-expo data-[s=a]:translate-y-6 data-[s=a]:opacity-0">no pop-ups or spoilers mid-game. if you’d rather figure it out yourself, switch to hints and it’ll nudge you instead of giving away the move.</p>
			<p data-r class="mt-8 font-calm-mono normal-case text-xs tracking-[0.16em] text-glow/80 transition delay-500 duration-1400 ease-expo data-[s=a]:opacity-0">no timers, no ratings, no pressure.</p>
		</div>
		<div use:reveal class="mt-[16svh] grid items-center gap-10 lg:grid-cols-[1fr_1.3fr] lg:gap-20">
			<div>
				<h3 data-r class="text-[clamp(1.9rem,3.6vw,3.2rem)] leading-[1.05] font-extralight tracking-[-0.03em] transition duration-1400 ease-expo data-[s=a]:translate-y-6 data-[s=a]:opacity-0">or just talk out loud.</h3>
				<p data-r class="mt-6 max-w-sm text-lg leading-relaxed text-haze/90 lg:text-xl lg:leading-8 transition delay-200 duration-1400 ease-expo data-[s=a]:translate-y-6 data-[s=a]:opacity-0">ask a question mid-game and it answers out loud, like a friend sitting across the board.</p>
			</div>
			<div data-r class="transition delay-300 duration-2000 ease-expo data-[s=a]:opacity-0">
				<Wave
					on_tap={() => {
						sound.chime(7, 0.6);
						setTimeout(() => sound.chime(9, 0.5), 160);
					}}
				/>
			</div>
		</div>
	</section>

	<section bind:this={sections[4]} class="relative flex min-h-svh flex-col justify-center py-[20svh]">
		<div use:reveal class="px-[7vw]">
			<p data-r class="font-calm-mono text-xs tracking-[0.16em] text-mist transition duration-1400 ease-expo data-[s=a]:opacity-0">04 — practice</p>
			<h2 class="mt-10 text-[clamp(2.6rem,6.6vw,6.8rem)] leading-[1.02] font-extralight tracking-[-0.04em]">
				<span class="-mb-[0.14em] block overflow-hidden pb-[0.14em]"><span data-r class="block transition-transform duration-1400 ease-expo data-[s=a]:translate-y-[110%]">a million puzzles,</span></span>
				<span class="-mb-[0.14em] block overflow-hidden pb-[0.14em]"><span data-r class="block text-haze/55 transition-transform delay-100 duration-1400 ease-expo data-[s=a]:translate-y-[110%]">matched to your level.</span></span>
			</h2>
			<p data-r class="mt-12 max-w-md text-lg leading-relaxed text-haze/90 lg:text-xl lg:leading-8 transition delay-300 duration-1400 ease-expo data-[s=a]:translate-y-6 data-[s=a]:opacity-0">short board positions where you find the best move. ask for an easy one and it loads right onto your board.</p>
		</div>
		<div use:reveal class="mt-[12svh]">
			<div data-r class="transition duration-2000 ease-expo data-[s=a]:translate-y-10 data-[s=a]:opacity-0">
				<PuzzleRiver on_hover={() => sound.chime(5 + Math.floor(Math.random() * 7), 0.35)} />
			</div>
		</div>
	</section>

	<section bind:this={sections[5]} class="relative flex min-h-svh flex-col items-center px-[7vw] pt-[22svh] pb-16 text-center">
		<div use:reveal class="flex flex-col items-center">
			<p data-r class="font-calm-mono text-xs tracking-[0.16em] text-mist transition duration-1400 ease-expo data-[s=a]:opacity-0">05 — ready?</p>
			<h2 class="mt-10 text-[clamp(2.6rem,6.6vw,6.8rem)] leading-[1.02] font-extralight tracking-[-0.04em]">
				<span class="-mb-[0.14em] block overflow-hidden pb-[0.14em]"><span data-r class="block transition-transform duration-1400 ease-expo data-[s=a]:translate-y-[110%]">make your</span></span>
				<span class="-mb-[0.14em] block overflow-hidden pb-[0.14em]"><span data-r class="block transition-transform delay-100 duration-1400 ease-expo data-[s=a]:translate-y-[110%]">first move.</span></span>
			</h2>
			<p data-r class="mt-8 max-w-sm text-lg leading-relaxed text-haze/90 lg:text-xl lg:leading-8 transition delay-300 duration-1400 ease-expo data-[s=a]:translate-y-6 data-[s=a]:opacity-0">open a board and start playing — no downloads, no signup.</p>
		</div>
		<div bind:this={end_slot} class="mt-[8svh] aspect-square w-[min(80vw,48svh)]"></div>
		<div use:magnet class="mt-8 p-6">
			<a href="/i" onclick={(e) => play(e)} class="group relative inline-flex overflow-hidden rounded-full bg-glow px-12 py-5 text-xl font-normal text-night shadow-[0_0_80px_-10px_color-mix(in_srgb,var(--color-glow)_60%,transparent)] transition duration-700 ease-expo hover:shadow-[0_0_120px_-10px_color-mix(in_srgb,var(--color-glow)_90%,transparent)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-glow">
				<span class="block text-night transition-transform duration-500 ease-expo group-hover:-translate-y-[160%]">start playing</span>
				<span aria-hidden="true" class="absolute inset-0 grid translate-y-[160%] place-items-center font-calm-mono text-lg text-night transition-transform duration-500 ease-expo group-hover:translate-y-0">let’s play</span>
			</a>
		</div>
		<p class="mt-4 font-calm-mono text-xs tracking-[0.14em] text-mist">free · works in your browser · no account needed</p>
		<footer class="mt-auto flex w-full flex-wrap justify-between gap-4 pt-[10svh] font-calm-mono text-[11px] tracking-[0.14em] text-mist/70 light:text-mist">
			<span>e4 — learn chess by playing.</span>
			<nav class="flex flex-wrap gap-4"><a href="/guides" class="hover:text-haze">guides</a><a href="/about" class="hover:text-haze">about</a><a href="/developers" class="hover:text-haze">developers</a><a href="/contact" class="hover:text-haze">contact</a><a href="/privacy" class="hover:text-haze">privacy</a></nav>
			<span>© {new Date().getFullYear()}</span>
		</footer>
	</section>

<section class="relative px-[7vw] pt-[14svh] pb-[8svh]">
	<div class="mx-auto max-w-2xl">
		<p class="font-calm-mono text-xs tracking-[0.16em] text-mist">06 — questions</p>
		<h2 class="mt-8 text-[clamp(2.2rem,5vw,4rem)] leading-[1.05] font-extralight tracking-[-0.03em]">the things people ask before they play.</h2>
		<p class="mt-6 text-lg leading-relaxed text-haze/85">e4 is a free chess coach that runs in the browser. you play a friendly computer, and whenever you are curious or stuck you ask why, by typing or out loud. there are lessons for the very first moves, about a million puzzles, and no ratings, timers or pressure. it is made for beginners of every age, and it works on the phone you already have.</p>
		<h2 class="mt-16 text-[clamp(1.8rem,3.6vw,2.8rem)] leading-[1.08] font-extralight tracking-[-0.03em]">how it teaches.</h2>
		<p class="mt-5 leading-relaxed text-haze/85">most chess sites give you a rating and a game review full of symbols. e4 starts from the position you are actually in and explains it the way a friend sitting across the board would: what is being attacked, what the last move was trying to do, what to consider next. you can ask at any moment, and the answer stays short.</p>
		<p class="mt-4 leading-relaxed text-haze/85">the computer you play is not trying to crush you. each level is a little stronger, from a friendly first opponent to a real fight, and you can change it whenever you like. the coach knows the level, so it does not assume you saw a tactic you could not have seen.</p>
		<p class="mt-4 leading-relaxed text-haze/85">the same idea runs through the lessons and the puzzles: one position, one question, one clear answer, then the next. there are no timers, no streaks to lose and no score to protect. progress is saved quietly so you can pick it up on the same board later, on the same device or, with an account, on any of them.</p>
		<dl class="mt-12 divide-y divide-haze/10">
			{#each faq as [q, a] (q)}
				<div class="py-7">
					<dt class="text-xl font-light tracking-[-0.01em] text-haze">{q}</dt>
					<dd class="mt-3 leading-relaxed text-haze/80">{a}</dd>
				</div>
			{/each}
		</dl>
		<p class="mt-10 text-lg leading-relaxed text-haze/85">more in the <a href="/guides" class="text-glow hover:underline">guides</a>: the rules, how the pieces move, openings, tactics, improving, chess for kids and solving puzzles. or open <a href="/i" class="text-glow hover:underline">the board</a> and make your first move.</p>
	</div>
</section>
</main>

