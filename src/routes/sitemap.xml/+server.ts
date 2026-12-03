import { PUBLIC_DOMAIN } from '$env/static/public';
import type { RequestHandler } from '@sveltejs/kit';
import { info } from '$lib/info';
import { guides } from '$lib/guides';

// public, indexable pages. the app (/i) is included because it is the product; the
// login, welcome and payment pages are noindex, so they stay out.
const pages: [path: string, changefreq: string, priority: string, lastmod?: string][] = [
	['', 'daily', '1.0'],
	['i', 'daily', '0.9'],
	...Object.keys(info).map((k) => [k, 'monthly', '0.7'] as [string, string, string]),
	['guides', 'weekly', '0.8']
];

export const GET: RequestHandler = () => {
	const today = new Date().toISOString().slice(0, 10);
	const entries = [
		...pages,
		...guides.map((g) => [`guides/${g.slug}`, 'monthly', '0.7', g.updated] as [string, string, string, string])
	];
	const b = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries
	.map(
		([p, changefreq, priority, lastmod]) => `  <url>
    <loc>${PUBLIC_DOMAIN}/${p}</loc>
    <lastmod>${lastmod ?? today}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>`
	)
	.join('\n')}
</urlset>`;
	return new Response(b, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
