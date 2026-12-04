import { PUBLIC_DOMAIN } from '$env/static/public';
import { home_md } from '$lib/md/home';
import { limit_headers } from '$lib/server/limit';
import { decode_session, SESSION_COOKIE_DELETE } from '$lib/server/session';
import type { Handle } from '@sveltejs/kit';

// every page and api answer says it may not be framed or sniffed, what it may ask the device for, and that it is isolated
const SAFE = {
	'X-Content-Type-Options': 'nosniff',
	'X-Frame-Options': 'DENY',
	'Referrer-Policy': 'strict-origin-when-cross-origin',
	'Permissions-Policy': 'microphone=(self), display-capture=(self), camera=(), geolocation=()',
	// cross-origin isolation, so the engine's threaded wasm can use every core; credentialless keeps no-cors images working
	'Cross-Origin-Opener-Policy': 'same-origin',
	'Cross-Origin-Embedder-Policy': 'credentialless'
};

const HOME = new URL(PUBLIC_DOMAIN).host;

// agents that ask for markdown get the home page as markdown; everyone else gets html
const wants_md = (accept: string) => /text\/markdown/.test(accept);

export const handle: Handle = async ({ event, resolve }) => {
	const { url, request } = event;
	// one address, so a guest's games are always on the same site
	if (url.hostname.endsWith('.apexlinks.org') && url.host !== HOME) return new Response(null, { status: 301, headers: { Location: `${PUBLIC_DOMAIN}${url.pathname}${url.search}` } });
	if (url.pathname === '/' && wants_md(request.headers.get('accept') ?? '')) return new Response(home_md(), { headers: { 'Content-Type': 'text/markdown; charset=utf-8', Vary: 'Accept' } });
	event.locals.user = null;
	const c = event.cookies.get('session');
	if (c) {
		event.locals.user = await decode_session(c);
		if (!event.locals.user) event.cookies.delete('session', SESSION_COOKIE_DELETE);
	}
	let res = await resolve(event);
	// agents that ask for markdown get a readable 404 too, not the html shell
	if (res.status === 404 && request.method !== 'HEAD' && (res.headers.get('content-type') ?? '').includes('text/html') && wants_md(request.headers.get('accept') ?? '')) {
		res = new Response(
			`# not found\n\nno page at ${url.pathname} on e4.\n\n- [home](${PUBLIC_DOMAIN}/)\n- [play chess](${PUBLIC_DOMAIN}/i)\n- [guides](${PUBLIC_DOMAIN}/guides)\n- [developers](${PUBLIC_DOMAIN}/developers)\n- [agent summary](${PUBLIC_DOMAIN}/llms.txt)\n- [sitemap](${PUBLIC_DOMAIN}/sitemap.xml)\n`,
			{ status: 404, headers: { 'Content-Type': 'text/markdown; charset=utf-8', Vary: 'Accept' } }
		);
	}
	for (const [k, v] of Object.entries(SAFE)) res.headers.set(k, v);
	// the home page has two representations, so caches must key on Accept
	if (url.pathname === '/') res.headers.set('Vary', 'Accept');
	// every api answer declares the request budget, whatever the method or status
	if (url.pathname.startsWith('/api/')) {
		for (const [k, v] of Object.entries(limit_headers)) res.headers.set(k, v);
		if (res.status === 429) res.headers.set('Retry-After', '60');
	}
	// point agents and tools at the machine-readable descriptions of this site
	if ((res.headers.get('content-type') ?? '').includes('text/html')) {
		res.headers.append('Link', `<${PUBLIC_DOMAIN}/openapi.json>; rel="service-desc"; type="application/openapi+json"`);
		res.headers.append('Link', `<${PUBLIC_DOMAIN}/llms.txt>; rel="llms"`);
		res.headers.append('Link', `<${PUBLIC_DOMAIN}/.well-known/api-catalog>; rel="api-catalog"`);
	}
	return res;
};
