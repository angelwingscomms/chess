import { json } from '@sveltejs/kit';
import type { RequestHandler } from '@sveltejs/kit';
import { pkce_challenge, read_claims, sign_claims } from '$lib/server/oauth_tokens';

const no_store = { 'Cache-Control': 'no-store', Pragma: 'no-cache' };
const fail = (code: string, why: string) => json({ error: code, error_description: why }, { status: 400, headers: no_store });

// RFC 6749 token endpoint, public client, authorization code + pkce only
export const POST: RequestHandler = async ({ request }) => {
	const ct = request.headers.get('content-type') ?? '';
	if (!ct.includes('application/x-www-form-urlencoded')) return fail('invalid_request', 'send application/x-www-form-urlencoded');
	const f = await request.formData().catch(() => null);
	if (!f) return fail('invalid_request', 'unreadable body');
	if (f.get('grant_type') !== 'authorization_code') return fail('unsupported_grant_type', 'only authorization_code is supported');
	const code = String(f.get('code') ?? '');
	const verifier = String(f.get('code_verifier') ?? '');
	const cid = String(f.get('client_id') ?? '');
	const ru = String(f.get('redirect_uri') ?? '');
	const c = await read_claims(code);
	if (!c || c.k !== 'ac') return fail('invalid_grant', 'the code is invalid or expired');
	if (c.cid !== cid || c.ru !== ru) return fail('invalid_grant', 'client_id or redirect_uri does not match the code');
	if (!verifier || (await pkce_challenge(verifier)) !== c.cc) return fail('invalid_grant', 'pkce verification failed');
	const access_token = await sign_claims({ k: 'at', u: c.u, n: c.n, m: c.m, p: c.p, s: c.s, e: Date.now() + 3600_000 });
	return json({ access_token, token_type: 'Bearer', expires_in: 3600, scope: c.s }, { headers: no_store });
};
