import { PUBLIC_DOMAIN } from '$env/static/public';
import type { RequestHandler } from '@sveltejs/kit';

// RFC 9727 API catalog: where agents find the description and docs of the public API
export const GET: RequestHandler = () => {
	const body = {
		linkset: [
			{
				anchor: `${PUBLIC_DOMAIN}/api`,
				'service-desc': [{ href: `${PUBLIC_DOMAIN}/openapi.json`, type: 'application/openapi+json' }],
				'service-doc': [{ href: `${PUBLIC_DOMAIN}/developers`, type: 'text/html' }],
				'service-meta': [{ href: `${PUBLIC_DOMAIN}/llms.txt`, type: 'text/plain' }],
				status: [{ href: `${PUBLIC_DOMAIN}/api/puzzles` }]
			}
		]
	};
	return new Response(JSON.stringify(body), { headers: { 'Content-Type': 'application/linkset+json' } });
};
