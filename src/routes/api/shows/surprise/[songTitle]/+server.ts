import { json } from '@sveltejs/kit';
import { getShowsFromSurpriseSong } from '$lib/server/queries';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ params }) => {
	const songTitle = params.songTitle;
	if (!songTitle) {
		return json({ error: `Invalid song title: ${songTitle}` }, { status: 400 });
	}
	const shows = await getShowsFromSurpriseSong(songTitle);
	if (!shows || shows.length < 1) {
		return json({ message: `No shows found with surprise song: ${songTitle}` }, { status: 404 });
	}
	return json(shows);
};
