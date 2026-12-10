import { fail } from '@sveltejs/kit';
import type { Actions } from './$types';
import { type ShowInfo } from '$lib/server/queries';
import { db } from '../lib/server/db';
import { show, song, surpriseSong } from '../lib/server/db/schema';
import { inArray } from 'drizzle-orm';

export async function load() {
	const dates = await getAllDates();
	const countries = await getAllCountries();
	const surpriseSongList = await getSurpriseSongList();
	return { dates, countries, surpriseSongList };
}

export async function getAllDates() {
	const allShows = await db.select({ date: show.date }).from(show);
	return allShows.map(({ date }) => date!);
}

export async function getAllCountries() {
	const countries = await db.selectDistinct({ country: show.country }).from(show);
	return countries.map(({ country }) => country!);
}

export async function getSurpriseSongList() {
	// subquery, don't need to await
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
		const res = await fetch(`/api/shows/date/${dateValue}`);
		const body = await res.json();
		if (!res.ok) {
			return fail(res.status, { error: body.error ?? 'Show not found.' });
		}
		return { show: body as ShowInfo };
	},
	searchBySurpriseSong: async ({ request, fetch }) => {
		const formData = await request.formData();
		const songTitle = formData.get('song');
		if (!songTitle || typeof songTitle !== 'string') {
			return fail(400, { error: 'Please select a song.' });
		}
		console.log(songTitle);
		const res = await fetch(`/api/shows/surprise/${songTitle}`);
		const body = await res.json();
		if (!res.ok) {
			return fail(res.status, {
				error: body.error ?? `No shows found with surprise song: ${songTitle}.`
			});
		}
		return { shows: body as ShowInfo[] };
	}
} satisfies Actions;
