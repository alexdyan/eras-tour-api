import { json } from '@sveltejs/kit';
import { getShowFromDate } from '$lib/server/queries';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ params, url }) => {
	// MM-DD-YYYY date format only
	const match = /^(\d{2})-(\d{2})-(\d{4})$/.exec(params.date);
	if (!match) {
		return json({ error: `Invalid date: ${params.date}. Please use MM-DD-YYYY` }, { status: 400 });
	}

	// build the date as midnight UTC (how Drizzle reads `date` columns), so the
	// server's timezone can't shift it
	const [month, day, year] = match.slice(1).map(Number);
	const date = new Date(Date.UTC(year, month - 1, day));

	// Date.UTC rolls invalid dates over (02-31 becomes 03-02), so reject those
	if (date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
		return json({ error: `Invalid date: ${params.date}` }, { status: 400 });
	}

	// database connection errors not caught here (500 err)
	const show = await getShowFromDate(date);
	if (!show) {
		return json(
			{ message: `No show found on ${params.date}. (Make sure date format is MM-DD-YYYY)` },
			{ status: 404 }
		);
	}
	return json(show);
};
