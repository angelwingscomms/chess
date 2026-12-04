// a short-lived phonic session token, minted from the PHONIC secret so the api key never reaches the browser
export async function phonic_token(env: App.Platform['env'] | undefined) {
	const source = env?.PHONIC;
	if (!source) throw new Error('voice authentication unavailable');
	const api_key = (typeof source === 'string' ? source : await source.get()).trim();
	if (!api_key) throw new Error('voice authentication unavailable');
	const res = await fetch('https://api.phonic.ai/v1/auth/session_token', {
		method: 'POST',
		headers: { Authorization: `Bearer ${api_key}`, 'Content-Type': 'application/json' },
		body: JSON.stringify({ ttl_seconds: 300 }),
		signal: AbortSignal.timeout(10000)
	});
	if (!res.ok) throw new Error('voice authentication unavailable');
	const data = (await res.json()) as { session_token?: string };
	if (!data.session_token) throw new Error('voice authentication unavailable');
	return data.session_token;
}
