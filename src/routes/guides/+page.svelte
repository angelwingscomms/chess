<script lang="ts">
	import Seo from '$lib/components/seo/Seo.svelte';
	import JsonLd from '$lib/components/seo/JsonLd.svelte';
	import { PUBLIC_DOMAIN } from '$env/static/public';
	import { guides } from '$lib/guides';

	const crumbs = [
		{ '@type': 'ListItem', position: 1, name: 'e4', item: `${PUBLIC_DOMAIN}/` },
		{ '@type': 'ListItem', position: 2, name: 'guides', item: `${PUBLIC_DOMAIN}/guides` }
	];
</script>

<Seo meta={{ t: 'chess guides for beginners — e4', d: 'short, plain-word guides to chess: the rules, how the pieces move, openings, tactics and how to improve. free, no account needed.' }} />
<JsonLd data={{ '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'chess guides for beginners', url: `${PUBLIC_DOMAIN}/guides`, isPartOf: { '@type': 'WebSite', name: 'e4', url: `${PUBLIC_DOMAIN}/` }, mainEntity: { '@type': 'ItemList', itemListElement: guides.map((g, i) => ({ '@type': 'ListItem', position: i + 1, url: `${PUBLIC_DOMAIN}/guides/${g.slug}`, name: g.t })) } }} />
<JsonLd data={{ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: crumbs }} />

<main class="calm relative z-10 mx-auto max-w-2xl px-6 pt-24 pb-16 font-calm font-light text-haze">
	<a href="/" class="font-calm-mono text-xs tracking-[0.16em] text-mist hover:text-haze">e4</a>
	<h1 class="mt-6 text-[clamp(2.2rem,6vw,3.6rem)] leading-[1] font-extralight tracking-[-0.04em]">guides</h1>
	<p class="mt-5 text-lg leading-relaxed text-haze/90">plain-word answers to the questions people ask before they play. no jargon, no account needed.</p>
	<ul class="mt-12 grid gap-8">
		{#each guides as g (g.slug)}
			<li>
				<a href="/guides/{g.slug}" class="group block">
					<h2 class="text-2xl font-light tracking-[-0.02em] group-hover:text-glow">{g.t}</h2>
					<p class="mt-2 leading-relaxed text-haze/80">{g.d}</p>
				</a>
			</li>
		{/each}
	</ul>
	<nav class="mt-16 flex flex-wrap gap-5 font-calm-mono text-xs tracking-[0.14em] text-mist">
		<a href="/i" class="hover:text-haze">play</a>
		<a href="/developers" class="hover:text-haze">developers</a>
		<a href="/about" class="hover:text-haze">about</a>
		<a href="/contact" class="hover:text-haze">contact</a>
		<a href="/privacy" class="hover:text-haze">privacy</a>
	</nav>
</main>
