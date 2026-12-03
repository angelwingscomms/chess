import { PUBLIC_DOMAIN } from '$env/static/public';
import type { RequestHandler } from '@sveltejs/kit';

// everyone is welcome, including ai crawlers and agents. the app and its docs are public.
const AI = [
	'GPTBot',
	'OAI-SearchBot',
	'ChatGPT-User',
	'ClaudeBot',
	'Claude-User',
	'Claude-SearchBot',
	'PerplexityBot',
	'Perplexity-User',
	'Google-Extended',
	'Applebot-Extended',
	'CCBot',
	'Meta-ExternalAgent',
	'Amazonbot',
	'DuckAssistBot',
	'MistralAI-User',
	'GrokBot'
];

export const GET: RequestHandler = () => {
	const b = `User-agent: *
Allow: /
Disallow: /test/
Disallow: /api/

${AI.map((u) => `User-agent: ${u}\nAllow: /\n`).join('\n')}
Sitemap: ${PUBLIC_DOMAIN}/sitemap.xml`;
	return new Response(b, { headers: { 'Content-Type': 'text/plain' } });
};
