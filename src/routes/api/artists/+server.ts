import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { getAllArtists } from '$lib/server/queries';

export const GET: RequestHandler = async () => {
	const allArtists = await getAllArtists();
	if (!allArtists || allArtists.length < 1) {
		return json({ error: `No special guests found in database.` });
	}
	return json(allArtists);
};
