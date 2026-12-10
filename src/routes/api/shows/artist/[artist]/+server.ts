import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { getShowsWithArtist } from '$lib/server/queries';

export const GET: RequestHandler = async ({ params }) => {
	const artist = params.artist;
	console.log(artist);
	if (!artist) {
		return json({ error: `Invalid artist: ${artist}` }, { status: 400 });
	}
	const shows = await getShowsWithArtist(artist);
	if (!shows || shows.length < 1) {
		return json({ message: `No shows found with artist: ${artist}` }, { status: 404 });
	}
	return json(shows);
};
