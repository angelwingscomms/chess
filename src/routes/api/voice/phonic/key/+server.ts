import { json } from '@sveltejs/kit';
import type { RequestHandler } from '@sveltejs/kit';
import { phonic_token } from '$lib/server/phonic_token';
import { over_limit } from '$lib/server/limit';

export const GET: RequestHandler = async ({ platform, request }) => {
	if (await over_limit(platform, 'v', request)) return json({ e: 'too many requests' }, { status: 429, headers: { 'Cache-Control': 'no-store' } });
	try {
		return json({ k: await phonic_token(platform?.env) }, { headers: { 'Cache-Control': 'no-store' } });
	} catch {
		return json({ e: 'voice authentication unavailable' }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
	}
};
