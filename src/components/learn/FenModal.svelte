<script lang="ts">
	import { tick } from 'svelte';
	import { get_learn_state } from './learn_context.svelte';

	const s = get_learn_state();
	const close = () => (s.show_fen_modal = false);
	const field = 'min-h-11 w-full rounded-xl border border-haze/15 bg-night/60 px-3.5 py-2.5 font-calm-mono text-sm text-haze outline-none transition duration-300 ease-expo placeholder:text-mist/60 focus:border-glow/60';
	let input = $state<HTMLInputElement>();
	let value = $state('');

	$effect(() => {
		if (!s.show_fen_modal) return;
		value = s.fen;
		void tick().then(() => input?.select());
	});

	const load = () => s.load_fen(value);
</script>

{#if s.show_fen_modal}
	<div class="fixed inset-0 z-[60] grid place-items-center overflow-y-auto bg-night/70 p-4 backdrop-blur-sm" role="presentation" onkeydown={(e) => e.key === 'Escape' && close()} onclick={close}>
		<div
			class="calm flex w-full max-w-md flex-col overflow-hidden rounded-3xl border border-haze/12 bg-deep/95 font-calm font-light text-haze shadow-[0_40px_120px_-30px_rgb(0_0_0/calc(0.9*var(--sh-k)))] animate-surface"
			role="dialog"
			aria-modal="true"
			aria-labelledby="fen-title"
			tabindex="-1"
			onkeydown={(e) => e.key === 'Escape' && close()}
			onclick={(e) => e.stopPropagation()}
		>
			<div class="px-6 pt-6 pb-2">
				<p class="font-calm-mono text-[11px] tracking-[0.16em] text-mist">board</p>
				<h2 id="fen-title" class="mt-2 text-3xl font-extralight tracking-[-0.03em]">load a position</h2>
			</div>
			<div class="grid gap-3 px-6 py-4">
				<label class="grid gap-2">
					<span class="sr-only">fen</span>
					<input bind:this={input} bind:value class={field} spellcheck="false" autocapitalize="off" autocomplete="off" placeholder="paste a fen" onkeydown={(e) => e.key === 'Enter' && load()} />
				</label>
				<p class="text-xs leading-5 text-mist">a fen is the short code for a chess position. paste one, or edit the one here, then load it.</p>
			</div>
			<div class="flex justify-end gap-2 border-t border-haze/10 px-6 py-4">
				<button class="cursor-pointer rounded-full border border-haze/15 px-5 py-2.5 text-sm text-haze/85 transition duration-300 ease-expo hover:border-haze/30 hover:text-haze focus-visible:outline-2 focus-visible:outline-glow" onclick={close}><span>close</span></button>
				<button class="cursor-pointer rounded-full bg-glow px-6 py-2.5 text-sm transition duration-500 ease-expo hover:shadow-[0_0_30px_color-mix(in_srgb,var(--color-glow)_60%,transparent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-glow" onclick={load}><span class="text-night">load</span></button>
			</div>
		</div>
	</div>
{/if}
