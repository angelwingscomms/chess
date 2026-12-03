import { PUBLIC_DOMAIN } from '$env/static/public';
import { SCOPES } from '$lib/server/oauth_tokens';
import type { RequestHandler } from '@sveltejs/kit';

// RFC 9728 protected resource metadata: the api and its authorization server
export const GET: RequestHandler = () => {
	const body = {
		resource: `${PUBLIC_DOMAIN}/`,
		authorization_servers: [PUBLIC_DOMAIN],
		scopes_supported: [...SCOPES],
		bearer_methods_supported: ['header'],
		resource_documentation: `${PUBLIC_DOMAIN}/developers`
	};
	return new Response(JSON.stringify(body), { headers: { 'Content-Type': 'application/json' } });
};
