import { PUBLIC_DOMAIN } from '$env/static/public';
import { json } from '@sveltejs/kit';
import type { RequestHandler } from '@sveltejs/kit';
import { read_claims } from '$lib/server/oauth_tokens';

// the one protected endpoint: who the bearer token belongs to. tokens come from
// /oauth/authorize (see /.well-known/oauth-authorization-server).
export const GET: RequestHandler = async ({ request }) => {
	const c = await read_claims((request.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, ''));
	if (!c || c.k !== 'at')
		return json(
			{ code: 'unauthorized', message: 'Send a Bearer access token.', hint: `Get one at ${PUBLIC_DOMAIN}/oauth/authorize, or read ${PUBLIC_DOMAIN}/developers.` },
			{ status: 401, headers: { 'WWW-Authenticate': `Bearer resource_metadata="${PUBLIC_DOMAIN}/.well-known/oauth-protected-resource"` } }
		);
	return json({ user: { id: c.u, name: c.n, email: c.m ?? null, picture: c.p ?? null }, scopes: c.s.split(' ').filter(Boolean) });
};
