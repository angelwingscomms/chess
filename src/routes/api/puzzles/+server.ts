import { json } from '@sveltejs/kit';
import type { RequestHandler } from '@sveltejs/kit';
import { search_puzzles } from '$lib/server/puzzles';
import { puzzle_input } from '$lib/util/chat/tools/find_puzzles';
import { limit_headers, over_limit } from '$lib/server/limit';

// the canonical path is /api/v1/puzzles (re-exported there); this one stays as the short alias.
// every answer carries the rate limit policy, and errors share one shape: code, message, hint.
export const POST: RequestHandler = async ({ request, platform }) => {
	if (await over_limit(platform, 'p', request))
		return json(
			{ puzzles: [], error: 'Too many requests. Wait a minute.', code: 'rate_limited', message: 'Too many requests. Wait a minute.', hint: 'Retry after 60 seconds.' },
			{ status: 429, headers: { ...limit_headers, 'Retry-After': '60' } }
		);
	const parsed = puzzle_input.safeParse(await request.json().catch(() => null));
	if (!parsed.success)
		return json(
			{ puzzles: [], error: 'Invalid query.', code: 'invalid_query', message: 'Invalid query.', hint: 'Send JSON with t, any, r_min, r_max and n. See /openapi.json.' },
			{ status: 400, headers: limit_headers }
		);
	try {
		return json({ puzzles: await search_puzzles(platform!.env.PUZ, parsed.data) }, { headers: limit_headers });
	} catch (e) {
		console.error('[puzzles] search failed:', e);
		return json(
			{ puzzles: [], error: 'Puzzle search failed.', code: 'search_failed', message: 'Puzzle search failed.', hint: 'Try again shortly.' },
			{ status: 500, headers: limit_headers }
		);
	}
};
