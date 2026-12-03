import { error } from '@sveltejs/kit';
import { guide_by_slug } from '$lib/guides';

export const load = ({ params }: { params: { slug: string } }) => {
	const g = guide_by_slug(params.slug);
	if (!g) error(404, 'not found');
	return { g };
};
