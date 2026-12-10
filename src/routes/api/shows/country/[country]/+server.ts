import { json } from '@sveltejs/kit';
import { getShowsInCountry } from '../../../../../lib/server/queries';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ params }) => {
	const country = params.country;
	if (!country) {
		return json({ error: `Invalid country: ${country}` }, { status: 400 });
	}
	const shows = await getShowsInCountry(country);
	if (!shows || shows.length < 1) {
		return json({ error: `No shows found in country: ${country}` }, { status: 404 });
	}
	return json(shows);
};
