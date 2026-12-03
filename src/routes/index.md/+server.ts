import { home_md } from '$lib/md/home';
import type { RequestHandler } from '@sveltejs/kit';

// the markdown twin of the home page, linked from <link rel="alternate" type="text/markdown">
export const GET: RequestHandler = () =>
	new Response(home_md(), { headers: { 'Content-Type': 'text/markdown; charset=utf-8', Vary: 'Accept' } });
