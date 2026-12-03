import { PUBLIC_DOMAIN } from '$env/static/public';

// the home page as markdown, for agents that send `Accept: text/markdown`
// (hooks.server.ts on `/` and the /index.md route). link-preview bots send */* and get html.
export const home_md = () => `# e4

> e4 is a free chess coach in the browser. play a friendly computer, then ask why any move works, by typing or out loud. no account is needed, even to talk.

## What e4 does

- plays chess against a friendly computer at a learner's level, from first moves to stronger play
- explains any move in plain english, by text or spoken out loud
- teaches the pieces and rules as short lessons
- gives themed puzzles from about a million real games, matched to a learner's level
- keeps games and chats on every device when a player signs in (optional)

e4 is for beginners of every age and for anyone getting back into chess. there are no ratings, timers or pressure. the chess engine runs on the player's own device, the voice listening and speaking run there too, and the coach's answers are checked against the engine before they are written.

## Links

- [Play](${PUBLIC_DOMAIN}/i): the board and the coach
- [Home](${PUBLIC_DOMAIN}/)
- [Developers](${PUBLIC_DOMAIN}/developers): API quickstart, errors, limits
- [Public API](${PUBLIC_DOMAIN}/openapi.json): OpenAPI 3.1 spec for puzzle search
- [Agent summary](${PUBLIC_DOMAIN}/llms.txt)
- [About](${PUBLIC_DOMAIN}/about)
- [Contact](${PUBLIC_DOMAIN}/contact)
- [Privacy](${PUBLIC_DOMAIN}/privacy)
- [Sitemap](${PUBLIC_DOMAIN}/sitemap.xml)

## Public API

\`POST ${PUBLIC_DOMAIN}/api/puzzles\` with \`{"t":["fork"],"r_min":800,"r_max":1200,"n":3}\` returns training puzzles. it is anonymous, read-only, needs no key, and is limited to about 60 requests a minute per address.

## Price

free. no ads, no account needed.
`;
