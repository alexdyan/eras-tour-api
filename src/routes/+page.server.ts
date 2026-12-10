import { fail } from '@sveltejs/kit';
import type { Actions } from './$types';
import { getShowsFromSurpriseSong, type ShowInfo } from '$lib/server/queries';
import { db } from '../lib/server/db';
import { show, song, surpriseSong } from '../lib/server/db/schema';
import { inArray } from 'drizzle-orm';

export async function load() {
	const dates = await getShowDates();
	const surpriseSongList = await getSurpriseSongList();
	return { dates, surpriseSongList };
}

export async function getShowDates() {
	const allShows = await db.select({ date: show.date }).from(show);
	return allShows.map(({ date }) => date!);
}

export async function getSurpriseSongList() {
	// don't need to await this
	const ids = db
		.select({ id: surpriseSong.song1Id })
		.from(surpriseSong)
		.union(db.select({ id: surpriseSong.song2Id }).from(surpriseSong))
		.union(db.select({ id: surpriseSong.song3Id }).from(surpriseSong));

	const songList = await db
		.select({ id: song.id, title: song.title })
		.from(song)
		.where(inArray(song.id, ids));

	return songList
		.map(({ id, title }) => {
			return { id, title };
		})
		.filter(({ title }) => title !== null);
}

export const actions = {
	searchByDate: async ({ request, fetch }) => {
		const formData = await request.formData();
		const dateValue = formData.get('date');
		if (!dateValue || typeof dateValue !== 'string') {
			return fail(400, { error: 'Please select a date.' });
		}
		// const match = /^(\d{2})-(\d{2})-(\d{4})$/.exec(dateValue); // validate date format
		// if (!match) {
		// 	return fail(400, { error: `Invalid date: ${dateValue}` });
		// }
		// const [, month, day, year] = match;
		console.log(dateValue);
		const res = await fetch(`/api/show/${dateValue}`);
		const body = await res.json();
		if (!res.ok) {
			return fail(res.status, { error: body.error ?? 'Show not found.' });
		}
		return { show: body as ShowInfo };
	},
	searchBySurpriseSong: async ({ request }) => {
		const formData = await request.formData();
		const songValue = formData.get('song');
		if (!songValue) {
			return fail(400, { error: 'Please select a song.' });
		}
		const songId = Number(songValue);
		if (!Number.isInteger(songId)) {
			return fail(400, { error: `Invalid song ID: ${songValue}` });
		}
		try {
			const shows = await getShowsFromSurpriseSong(songId);
			return { shows };
		} catch (e) {
			return fail(404, { error: e instanceof Error ? e.message : 'No shows found.' });
		}
	}
} satisfies Actions;
