import { PUBLIC_DOMAIN } from '$env/static/public';
import type { RequestHandler } from '@sveltejs/kit';
import { home_md } from '$lib/md/home';
import { info } from '$lib/info';
import { guides } from '$lib/guides';

// the whole text of the site in one file, for agents that would rather read once than crawl
export const GET: RequestHandler = () => {
	const b = `${home_md()}
# e4 in full

## the pages

${Object.entries(info)
	.map(
		([k, x]) => `### ${x.t} (${PUBLIC_DOMAIN}/${k})

${x.d}

${x.s.map(([h, t]) => `#### ${h}\n\n${t}`).join('\n\n')}`
	)
	.join('\n\n')}

## the guides

${guides
	.map(
		(g) => `### ${g.t} (${PUBLIC_DOMAIN}/guides/${g.slug})

${g.d}

${g.lede}

${g.s.map(([h, ps]) => `#### ${h}\n\n${ps.join('\n\n')}`).join('\n\n')}

${g.faq ? g.faq.map(([q, a]) => `**${q}** ${a}`).join('\n\n') : ''}`
	)
	.join('\n\n')}
`;
	return new Response(b, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
