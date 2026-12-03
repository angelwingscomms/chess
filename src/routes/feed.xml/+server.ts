import { PUBLIC_DOMAIN } from '$env/static/public';
import type { RequestHandler } from '@sveltejs/kit';
import { guides } from '$lib/guides';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const GET: RequestHandler = () => {
	const b = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>e4 chess guides</title>
    <link>${PUBLIC_DOMAIN}/guides</link>
    <description>plain-word guides to chess from e4, the free chess coach.</description>
    <language>en</language>
    <atom:link href="${PUBLIC_DOMAIN}/feed.xml" rel="self" type="application/rss+xml" />
${guides
	.sort((a, b) => b.date.localeCompare(a.date))
	.map(
		(g) => `    <item>
      <title>${esc(g.t)}</title>
      <link>${PUBLIC_DOMAIN}/guides/${g.slug}</link>
      <guid isPermaLink="true">${PUBLIC_DOMAIN}/guides/${g.slug}</guid>
      <description>${esc(g.d)}</description>
      <pubDate>${new Date(`${g.date}T09:00:00Z`).toUTCString()}</pubDate>
    </item>`
	)
	.join('\n')}
  </channel>
</rss>`;
	return new Response(b, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
