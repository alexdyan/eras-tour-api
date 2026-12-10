import { json } from '@sveltejs/kit';
import { getShowsFromSurpriseSong, getSongTitle } from '$lib/server/queries';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ params }) => {
	const songId = Number(params.songId); // the actual song id, NOT the surpriseSong row id
	if (!Number.isInteger(songId)) {
		return json({ error: `Invalid song ID: ${songId}` }, { status: 400 });
	}
	const shows = await getShowsFromSurpriseSong(songId);
	if (!shows || shows.length < 1) {
		const songTitle = await getSongTitle(songId);
		return json({ error: `No shows found with surprise song: ${songTitle}` }, { status: 404 });
	}
	return json(shows);
};
