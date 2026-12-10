import { getAllShows } from '$lib/server/queries';
import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async () => {
	const allShows = await getAllShows();
	if (!allShows || allShows.length < 1) {
		return json({ error: `No shows found in database.` });
	}
	return json(allShows);
};
