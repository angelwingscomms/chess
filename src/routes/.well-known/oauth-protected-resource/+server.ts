import { PUBLIC_DOMAIN } from '$env/static/public';
import type { RequestHandler } from '@sveltejs/kit';

// RFC 9728 protected resource metadata. the public API is anonymous; the account
// pages use google sign-in, so google is the authorization server and these are
// the scopes it issues.
export const GET: RequestHandler = () => {
	const body = {
		resource: `${PUBLIC_DOMAIN}/`,
		authorization_servers: ['https://accounts.google.com'],
		scopes_supported: ['openid', 'email', 'profile'],
		bearer_methods_supported: [],
		resource_documentation: `${PUBLIC_DOMAIN}/developers`
	};
	return new Response(JSON.stringify(body), { headers: { 'Content-Type': 'application/json' } });
};
