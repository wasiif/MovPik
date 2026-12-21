import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { checkTmdbKey } from '../../../../lib/server/tmdb';

export const GET: RequestHandler = async () => {
	if (!import.meta.env.DEV) return json({ error: 'Not found.' }, { status: 404 });
	const tmdb = await checkTmdbKey();
	return json({
		tmdb: tmdb.ok ? { ok: true } : { ok: false, status: tmdb.status, message: tmdb.message }
	});
};
