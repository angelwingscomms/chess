// per-ip request budgets, from the LIMIT rate limiter in wrangler.toml; without it (local dev) nothing is limited
export async function over_limit(platform: App.Platform | undefined, k: string, request: Request) {
	const l = platform?.env.LIMIT;
	if (!l) return false;
	return !(await l.limit({ key: `${k}:${request.headers.get('cf-connecting-ip') ?? 'x'}` })).success;
}

// the same budget as the LIMIT binding in wrangler.toml, declared to callers.
// the binding only says yes or no, so there is no remaining count to report.
export const limit_headers = {
	'RateLimit-Policy': '"e4";q=60;w=60',
	'RateLimit-Limit': '60',
	'RateLimit-Reset': '60'
};
