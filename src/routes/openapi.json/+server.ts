import { PUBLIC_DOMAIN } from '$env/static/public';
import type { RequestHandler } from '@sveltejs/kit';

const puzzle_search = {
	operationId: 'search_puzzles',
	summary: 'Search chess puzzles by theme tags and rating',
	description:
		'Returns up to n training puzzles whose tags match all of t and at least one of any, within the rating range. Anonymous, read-only, no key. About 60 requests a minute per address.',
	tags: ['puzzles'],
	requestBody: {
		required: true,
		content: {
			'application/json': {
				schema: {
					type: 'object',
					properties: {
						t: { type: 'array', items: { type: 'string' }, description: 'Tags that must all be present' },
						any: { type: 'array', items: { type: 'string' }, description: 'Tags where at least one must be present' },
						r_min: { type: 'number', description: 'Minimum puzzle rating' },
						r_max: { type: 'number', description: 'Maximum puzzle rating' },
						n: { type: 'integer', minimum: 1, maximum: 30, default: 5, description: 'How many puzzles to return' }
					}
				}
			}
		}
	},
	responses: {
		'200': {
			description: 'Matching puzzles',
			headers: { 'RateLimit-Policy': { $ref: '#/components/headers/RateLimitPolicy' } },
			content: { 'application/json': { schema: { type: 'object', properties: { puzzles: { type: 'array', items: { $ref: '#/components/schemas/Puzzle' } } }, required: ['puzzles'] } } }
		},
		'400': { description: 'Invalid query', headers: { 'RateLimit-Policy': { $ref: '#/components/headers/RateLimitPolicy' } }, content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
		'429': {
			description: 'Too many requests',
			headers: { 'Retry-After': { description: 'Seconds to wait', schema: { type: 'integer' } }, 'RateLimit-Policy': { $ref: '#/components/headers/RateLimitPolicy' } },
			content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } }
		},
		'500': { description: 'Search failed', headers: { 'RateLimit-Policy': { $ref: '#/components/headers/RateLimitPolicy' } }, content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } }
	}
};

export const GET: RequestHandler = () => {
	const spec = {
		openapi: '3.1.0',
		info: {
			title: 'e4 public API',
			version: '1.0.0',
			summary: 'Anonymous, read-only chess puzzle search.',
			description: 'The public API of e4, the free chess coach. No key needed. Docs: /developers. The versioned path is /api/v1; /api/puzzles is the unversioned alias.',
			license: { name: 'AGPL-3.0', identifier: 'AGPL-3.0-only' },
			contact: { name: 'e4 support', url: 'https://github.com/angelwingscomms/chess/issues' }
		},
		servers: [{ url: PUBLIC_DOMAIN, description: 'production' }],
		tags: [
			{ name: 'puzzles', description: 'Training positions from real games' },
			{ name: 'account', description: 'The optional signed-in player' }
		],
		paths: {
			'/api/v1/puzzles': { post: puzzle_search },
			'/api/v1/me': {
				get: {
					operationId: 'me',
					summary: 'The player behind a bearer token',
					description: 'Returns the e4 identity and scopes of an OAuth access token. This is the one protected endpoint; the public puzzle API needs no token.',
					tags: ['account'],
					security: [{ oauth: ['profile'] }],
					responses: {
						'200': { description: 'The token holder', content: { 'application/json': { schema: { type: 'object', properties: { user: { type: 'object', properties: { id: { type: 'string' }, name: { type: 'string' }, email: { type: ['string', 'null'] }, picture: { type: ['string', 'null'] } } }, scopes: { type: 'array', items: { type: 'string' } } } } } } },
						'401': { description: 'Missing or invalid token', headers: { 'WWW-Authenticate': { schema: { type: 'string' }, description: 'Bearer with resource_metadata' } }, content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } }
					}
				}
			},
			'/api/puzzles': { post: { ...puzzle_search, operationId: 'search_puzzles_unversioned', deprecated: true, description: 'The unversioned alias of /api/v1/puzzles. Use the v1 path.' } }
		},
		components: {
			securitySchemes: {
				oauth: {
					type: 'oauth2',
					description: 'Authorization code with PKCE. Metadata: /.well-known/oauth-authorization-server. Protected resource: /.well-known/oauth-protected-resource.',
					flows: {
						authorizationCode: {
							authorizationUrl: `${PUBLIC_DOMAIN}/oauth/authorize`,
							tokenUrl: `${PUBLIC_DOMAIN}/oauth/token`,
							scopes: { profile: 'Read your e4 name, email and picture', 'puzzles:read': 'Search the public puzzle api' }
						}
					}
				}
			},
			headers: {
				RateLimitPolicy: { description: 'The request budget: 60 requests per 60 seconds per address', schema: { type: 'string' } }
			},
			schemas: {
				Puzzle: {
					type: 'object',
					description: 'One training puzzle.',
					properties: { id: { type: 'string' }, fen: { type: 'string' }, moves: { type: 'string' }, rating: { type: 'integer' }, themes: { type: 'array', items: { type: 'string' } } }
				},
				Error: {
					type: 'object',
					description: 'Every API error has this shape.',
					properties: {
						code: { type: 'string', description: 'Stable machine-readable code, such as invalid_query' },
						message: { type: 'string', description: 'One sentence for a human' },
						hint: { type: 'string', description: 'What to try next' },
						error: { type: 'string', description: 'The same sentence as message, kept for older clients' },
						puzzles: { type: 'array', items: { $ref: '#/components/schemas/Puzzle' }, description: 'Always empty on an error, so callers can read it safely' }
					},
					required: ['code', 'message']
				}
			}
		}
	};
	return new Response(JSON.stringify(spec), { headers: { 'Content-Type': 'application/json' } });
};
