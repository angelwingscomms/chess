<script lang="ts">
  import { PUBLIC_DOMAIN } from '$env/static/public';
  import { page } from '$app/stores';
  import type { SeoMeta } from '$lib/types/seo.js';
  let { meta }: { meta: SeoMeta } = $props();
  let t = $derived(meta.t);
  let d = $derived(meta.d);
  let here = $derived(`${PUBLIC_DOMAIN}${$page.url.pathname}`);
  let canon = $derived(meta.c ?? here);
  let og_img = $derived(meta.o?.i ?? `${PUBLIC_DOMAIN}/og?t=${encodeURIComponent(t)}`);
  let og_type = $derived(meta.o?.t ?? 'website');
  let og_img_a = $derived(meta.o?.i_a);
  let tw_card = $derived(meta.w?.c ?? 'summary_large_image');
  let tw_img = $derived(meta.w?.i ?? og_img);
  let robots = $derived(meta.n ? 'noindex, nofollow' : 'index, follow');
  // the homepage is also served as markdown to agents that ask for it (hooks.server.ts)
  let md = $derived($page.url.pathname === '/' ? `${PUBLIC_DOMAIN}/index.md` : null);
</script>

<svelte:head>
  <title>{t}</title>
  <meta name="description" content={d} />
  <meta name="robots" content={robots} />
  <meta name="application-name" content="e4" />
  <!-- tells is-agentic.com which check lens fits this site: it is an app -->
  <meta name="is-agentic-site-type" content="app" />
  <link rel="canonical" href={canon} />
  {#if md}<link rel="alternate" type="text/markdown" href={md} />{/if}
  <link rel="alternate" type="application/rss+xml" title="e4 chess guides" href={`${PUBLIC_DOMAIN}/feed.xml`} />
  <meta property="og:title" content={t} />
  <meta property="og:description" content={d} />
  <meta property="og:url" content={canon} />
  <meta property="og:type" content={og_type} />
  <meta property="og:site_name" content="e4" />
  <meta property="og:locale" content="en_US" />
  <meta property="og:image" content={og_img} />
  {#if og_img_a}
    <meta property="og:image:alt" content={og_img_a} />
  {/if}
  <meta name="twitter:card" content={tw_card} />
  <meta name="twitter:title" content={t} />
  <meta name="twitter:description" content={d} />
  <meta name="twitter:image" content={tw_img} />
  {#if og_img_a}
    <meta name="twitter:image:alt" content={og_img_a} />
  {/if}
</svelte:head>
