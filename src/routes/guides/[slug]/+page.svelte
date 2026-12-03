<script lang="ts">
	import Seo from '$lib/components/seo/Seo.svelte';
	import JsonLd from '$lib/components/seo/JsonLd.svelte';
	import { PUBLIC_DOMAIN } from '$env/static/public';
	import type { PageProps } from './$types';

	const { data }: PageProps = $props();
	const g = $derived(data.g);

	const url = $derived(`${PUBLIC_DOMAIN}/guides/${g.slug}`);
	const crumbs = $derived([
		{ '@type': 'ListItem', position: 1, name: 'e4', item: `${PUBLIC_DOMAIN}/` },
		{ '@type': 'ListItem', position: 2, name: 'guides', item: `${PUBLIC_DOMAIN}/guides` },
		{ '@type': 'ListItem', position: 3, name: g.t, item: url }
	]);
</script>

<Seo meta={{ t: `${g.t} — e4`, d: g.d, o: { t: 'article' } }} />
<JsonLd data={{ '@context': 'https://schema.org', '@type': 'Article', headline: g.t, description: g.d, url, mainEntityOfPage: url, inLanguage: 'en', datePublished: g.date, dateModified: g.updated, author: { '@type': 'Organization', name: 'angelwingscomms', url: 'https://github.com/angelwingscomms' }, publisher: { '@type': 'Organization', name: 'angelwingscomms', url: 'https://github.com/angelwingscomms' }, isPartOf: { '@type': 'WebSite', name: 'e4', url: `${PUBLIC_DOMAIN}/` } }} />
<JsonLd data={{ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: crumbs }} />
{#if g.faq}
	<JsonLd data={{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: g.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }} />
{/if}

<main class="calm relative z-10 mx-auto max-w-2xl px-6 pt-24 pb-16 font-calm font-light text-haze">
	<nav aria-label="breadcrumb" class="font-calm-mono text-xs tracking-[0.16em] text-mist">
		<a href="/" class="hover:text-haze">e4</a>
		<span aria-hidden="true"> / </span>
		<a href="/guides" class="hover:text-haze">guides</a>
	</nav>
	<h1 class="mt-6 text-[clamp(2.2rem,6vw,3.6rem)] leading-[1.02] font-extralight tracking-[-0.04em]">{g.t}</h1>
	<p class="mt-5 text-lg leading-relaxed text-haze/90">{g.lede}</p>
	<p class="mt-4 font-calm-mono text-[11px] tracking-[0.14em] text-mist/70">updated {g.updated}</p>

	{#each g.s as [h, ps] (h)}
		<h2 class="mt-12 text-2xl font-light tracking-[-0.02em]">{h}</h2>
		{#each ps as p (p)}
			<p class="mt-3 leading-relaxed text-haze/90">{p}</p>
		{/each}
	{/each}

	{#if g.faq}
		<h2 class="mt-12 text-2xl font-light tracking-[-0.02em]">questions</h2>
		{#each g.faq as [q, a] (q)}
			<details class="mt-4 rounded-xl border border-haze/10 bg-haze/5 p-4">
				<summary class="cursor-pointer text-haze">{q}</summary>
				<p class="mt-3 leading-relaxed text-haze/85">{a}</p>
			</details>
		{/each}
	{/if}

	<aside class="mt-14 rounded-2xl border border-haze/10 bg-haze/5 p-6">
		<p class="text-lg leading-relaxed text-haze/90">want to try it on a real board? e4 is a free chess coach: play a friendly computer, then ask why any move works, by typing or out loud.</p>
		<a href="/i" class="mt-5 inline-flex items-center gap-3 rounded-full border border-haze/20 bg-haze/5 px-6 py-3 text-haze transition duration-500 ease-expo hover:border-glow/60 hover:bg-glow/10">start playing <span aria-hidden="true">→</span></a>
	</aside>

	<nav class="mt-16 flex flex-wrap gap-5 font-calm-mono text-xs tracking-[0.14em] text-mist">
		{#each ['about', 'developers', 'contact', 'privacy'] as k (k)}<a href="/{k}" class="hover:text-haze">{k}</a>{/each}
	</nav>
</main>
