import type { RequestHandler } from '@sveltejs/kit';
import { getAllShows } from '../../../lib/server/queries';
import { json } from '@sveltejs/kit';

export const GET: RequestHandler = async () => {
	const allShows = await getAllShows();
	if (!allShows || allShows.length < 1) {
		return json({ error: `No shows found in database.` });
	}
	return json(allShows);
};
