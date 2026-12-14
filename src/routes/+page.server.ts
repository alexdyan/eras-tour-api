import { fail } from '@sveltejs/kit';
import type { Actions } from './$types';
import { type ShowInfo } from '$lib/server/queries';
import { db } from '../lib/server/db';
import { show, song, surpriseSong } from '../lib/server/db/schema';
import { inArray } from 'drizzle-orm';

// adding a comment to see if it triggers a new build o_o

export async function load() {
	const dates = await _getAllDates();
	const surpriseSongList = await _getSurpriseSongList();
	return { dates, surpriseSongList };
}

export async function _getAllDates() {
	const allShows = await db.select({ date: show.date }).from(show).orderBy(show.date);
	return allShows.map(({ date }) => date!);
}

export async function _getSurpriseSongList() {
	// subquery, don't need to await
	const ids = db
		.select({ id: surpriseSong.song1Id })
		.from(surpriseSong)
		.union(db.select({ id: surpriseSong.song2Id }).from(surpriseSong))
		.union(db.select({ id: surpriseSong.song3Id }).from(surpriseSong));

	const songList = await db
		.select({ id: song.id, title: song.title })
		.from(song)
		.where(inArray(song.id, ids))
		.orderBy(song.id);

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
