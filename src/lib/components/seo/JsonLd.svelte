<script lang="ts">
  let { data }: { data: Record<string, unknown> } = $props();
  // a script element's content is raw text in svelte, so {@html json} inside it would be
  // printed literally. inject the whole tag instead, and escape < so a value can never
  // close the script element early. the closing tag is split so it doesn't end this script.
  let tag = $derived(
    '<script type="application/ld+json">' +
      JSON.stringify(data).replace(/</g, '\\u003c') +
      '</' +
      'script>'
  );
</script>

<svelte:head>
  {@html tag}
</svelte:head>
