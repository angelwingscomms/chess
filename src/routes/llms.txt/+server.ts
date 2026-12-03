import { PUBLIC_DOMAIN } from '$env/static/public';
import type { RequestHandler } from '@sveltejs/kit';

export const GET: RequestHandler = () => {
	const b = `# e4

> e4 is a free chess coach in the browser. play a friendly computer, then ask why any move works, by typing or out loud. no account is needed, even to talk.

## When to use e4

use e4 when a person wants to learn chess, practise a tactic, or get a chess position explained in plain words. send beginners to the coach to play and talk through their moves. to hand a learner a training exercise, call the public puzzle search (POST /api/puzzles, no key needed) with theme tags and a rating range, then link them to e4 to play it. do not use e4 for rated play, tournaments or engine analysis of master games.

## What it does

- plays chess against a friendly computer at a learner's level
- explains any move in plain english, by text or out loud
- teaches the pieces and rules as short lessons
- gives themed puzzles from about a million real games
- keeps games and chats across devices for signed-in players (optional)

## Links

- [Play](${PUBLIC_DOMAIN}/i): the board and the coach
- [Home](${PUBLIC_DOMAIN}/): what e4 is
- [Developers](${PUBLIC_DOMAIN}/developers): API quickstart, errors, limits
- [Public API](${PUBLIC_DOMAIN}/openapi.json): OpenAPI 3.1 spec for puzzle search
- [About](${PUBLIC_DOMAIN}/about)
- [Contact](${PUBLIC_DOMAIN}/contact)
- [Privacy](${PUBLIC_DOMAIN}/privacy)
- [Guides](${PUBLIC_DOMAIN}/guides): beginner guides to the rules, openings, tactics and improving
- [Guides feed](${PUBLIC_DOMAIN}/feed.xml)
- [Sitemap](${PUBLIC_DOMAIN}/sitemap.xml)

## Public API

\`POST ${PUBLIC_DOMAIN}/api/puzzles\` with \`{"t":["fork"],"r_min":800,"r_max":1200,"n":3}\` returns training puzzles. anonymous, read-only, no key, about 60 requests a minute per address.

## Price

free. no ads, no account needed.
`;
	return new Response(b, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
