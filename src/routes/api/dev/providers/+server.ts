import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { watchProviders } from '../../../../lib/server/tmdb';

export const GET: RequestHandler = async () => {
	if (!import.meta.env.DEV) return json({ error: 'Not found.' }, { status: 404 });
	const [movie, tv] = await Promise.all([
		watchProviders('movie', 'IN'),
		watchProviders('tv', 'IN')
	]);
	if (!movie.ok) return json({ error: movie.message }, { status: movie.status });
	if (!tv.ok) return json({ error: tv.message }, { status: tv.status });
	return json({
		movie: movie.data.results,
		tv: tv.data.results
	});
};
