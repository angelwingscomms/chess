import { error, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { CLIENTS, is_scope, sign_claims } from '$lib/server/oauth_tokens';

// validates an authorization request. only a known client and its own redirect uri
// ever get a redirect back; anything else is a plain 400, never an open redirect.
export function _check(url: URL) {
	const p = url.searchParams;
	const cid = p.get('client_id') ?? '';
	const client = CLIENTS[cid];
	if (!client) error(400, 'unknown client_id');
	const ru = p.get('redirect_uri') ?? '';
	if (!client.redirect(ru)) error(400, 'invalid redirect_uri');
	if (p.get('response_type') !== 'code') error(400, 'only response_type=code is supported');
	const cc = p.get('code_challenge') ?? '';
	if (!cc || p.get('code_challenge_method') !== 'S256') error(400, 'pkce with code_challenge_method=S256 is required');
	const scope = (p.get('scope') ?? 'profile').trim() || 'profile';
	if (!is_scope(scope)) error(400, 'unknown scope');
	return { cid, ru, cc, scope, state: p.get('state') ?? '', client: client.name };
}

export const load: PageServerLoad = ({ url, locals }) => {
	const q = _check(url);
	if (!locals.user) redirect(303, `/login?next=${encodeURIComponent(url.pathname + url.search)}`);
	return { ...q, user: { name: locals.user.name, email: locals.user.email, picture: locals.user.picture } };
};

export const actions: Actions = {
	default: async ({ request, locals }) => {
		if (!locals.user) redirect(303, '/login');
		const f = await request.formData();
		const cid = String(f.get('client_id') ?? '');
		const client = CLIENTS[cid];
		if (!client) error(400, 'unknown client_id');
		const ru = String(f.get('redirect_uri') ?? '');
		if (!client.redirect(ru)) error(400, 'invalid redirect_uri');
		const cc = String(f.get('code_challenge') ?? '');
		const scope = String(f.get('scope') ?? '');
		if (!cc || !is_scope(scope)) error(400, 'bad request');
		const state = String(f.get('state') ?? '');
		const back = new URL(ru);
		if (state) back.searchParams.set('state', state);
		if (f.get('decision') !== 'allow') {
			back.searchParams.set('error', 'access_denied');
			redirect(303, back.toString());
		}
		const code = await sign_claims({
			k: 'ac',
			u: locals.user.id,
			n: locals.user.name,
			m: locals.user.email,
			p: locals.user.picture,
			s: scope,
			ru,
			cc,
			cid,
			e: Date.now() + 300_000
		});
		back.searchParams.set('code', code);
		redirect(303, back.toString());
	}
};
