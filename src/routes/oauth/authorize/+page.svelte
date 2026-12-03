<script lang="ts">
	import Seo from '$lib/components/seo/Seo.svelte';
	import type { PageProps } from './$types';

	const { data }: PageProps = $props();
	const scopes = $derived(data.scope.split(' ').filter(Boolean));
	const why: Record<string, string> = {
		profile: 'see your e4 name, email and picture',
		'puzzles:read': 'search the public puzzle api for you'
	};
</script>

<Seo meta={{ t: 'authorize an app — e4', d: 'an app is asking to use your e4 account.', n: true }} />

<main class="calm relative z-10 grid min-h-svh items-center px-[7vw] py-24 font-calm font-light text-haze">
	<div class="mx-auto w-full max-w-md">
		<p class="font-calm-mono text-xs tracking-[0.16em] text-mist">e4 · authorize</p>
		<h1 class="mt-6 text-[clamp(2.4rem,6vw,4rem)] leading-[1] font-extralight tracking-[-0.04em]">{data.client}<br /><span class="text-glow">wants in.</span></h1>
		<p class="mt-5 text-lg leading-relaxed text-haze/90">signed in as {data.user.name}{data.user.email ? ` (${data.user.email})` : ''}. this app is asking to:</p>
		<ul class="mt-5 grid gap-2 text-haze/90">
			{#each scopes as s (s)}
				<li class="flex gap-3"><span aria-hidden="true" class="text-glow">·</span><span>{why[s] ?? s}</span></li>
			{/each}
		</ul>
		<form method="POST" class="mt-8 flex flex-wrap gap-3">
			<input type="hidden" name="client_id" value={data.cid} />
			<input type="hidden" name="redirect_uri" value={data.ru} />
			<input type="hidden" name="code_challenge" value={data.cc} />
			<input type="hidden" name="scope" value={data.scope} />
			<input type="hidden" name="state" value={data.state} />
			<button name="decision" value="allow" class="rounded-full bg-glow px-7 py-3 text-night transition duration-500 ease-expo hover:opacity-90">allow</button>
			<button name="decision" value="deny" class="rounded-full border border-haze/20 px-7 py-3 text-mist transition duration-500 ease-expo hover:border-haze/40 hover:text-haze">no thanks</button>
		</form>
		<p class="mt-6 text-sm text-mist">you can revoke this by deleting your e4 account data at any time. the api it reaches is public and read-only.</p>
	</div>
</main>
