import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { getAllCountries } from '$lib/server/queries';

export const GET: RequestHandler = async () => {
	const allCountries = await getAllCountries();
	if (!allCountries || allCountries.length < 1) {
		return json({ error: `No countries found in database.` });
	}
	return json(allCountries);
};
