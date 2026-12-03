import { PUBLIC_DOMAIN } from '$env/static/public';
import { SCOPES } from '$lib/server/oauth_tokens';
import type { RequestHandler } from '@sveltejs/kit';

// RFC 8414 authorization server metadata for the e4 public api. the server is minimal
// on purpose: authorization code with pkce, one public native client, no client secrets.
export const GET: RequestHandler = () => {
	const body = {
		issuer: PUBLIC_DOMAIN,
		authorization_endpoint: `${PUBLIC_DOMAIN}/oauth/authorize`,
		token_endpoint: `${PUBLIC_DOMAIN}/oauth/token`,
		response_types_supported: ['code'],
		grant_types_supported: ['authorization_code'],
		code_challenge_methods_supported: ['S256'],
		token_endpoint_auth_methods_supported: ['none'],
		scopes_supported: [...SCOPES],
		service_documentation: `${PUBLIC_DOMAIN}/developers`,
		authorization_response_iss_parameter_supported: true
	};
	return new Response(JSON.stringify(body), { headers: { 'Content-Type': 'application/json' } });
};
