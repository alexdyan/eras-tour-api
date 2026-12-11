import { inArray, eq, or, asc, ilike } from 'drizzle-orm';
import { alias } from 'drizzle-orm/pg-core';
import { db } from '$lib/server/db';
import { show, song, surpriseSong, tourLeg, artist, showArtist } from '$lib/server/db/schema';

// drizzle select is setting all rows to "| null"
export type ShowInfo = {
	openingActs: (string | null)[];
	preOpeningActs: (string | null)[];
	specialGuests: (string | null)[];
	surpriseSongs: {
		songs: string[];
		instrument: string | null;
		artist: string | null;
	}[];
	id: number;
	date: Date | null;
	city: string | null;
	state: string | null;
	country: string | null;
	announcement: string | null;
	tourLeg: string | null;
};

export async function getAllShows(): Promise<ShowInfo[]> {
	const showIds = await db.select({ id: show.id }).from(show);
	const showIdsArray = showIds.map((r) => r.id);
	if (showIdsArray.length < 1) {
		throw new Error('Error: could not find any shows in database.');
	}
	const allShowsInfo = await getShowsFromIds(showIdsArray);
	return allShowsInfo;
}

export async function getAllArtists(): Promise<string[]> {
	const artists = await db.select({ name: artist.name }).from(artist).orderBy(artist.name);
	const artistsArray = artists.map((a) => a.name!);
	if (artistsArray.length < 1) {
		throw new Error('Error: could not find any artists in database.');
	}
	return artistsArray;
}

export async function getAllCountries(): Promise<string[]> {
	const countries = await db
		.selectDistinct({ country: show.country })
		.from(show)
		.orderBy(show.country);
	const countriesArr = countries.map((c) => c.country!);
	if (countriesArr.length < 1) {
		throw new Error(`Error: could not find any countries in database.`);
	}
	return countriesArr;
}

export async function getShowFromDate(date: Date): Promise<ShowInfo | null> {
	const showIdMatch = await db
		.select({ id: show.id })
		.from(show)
		.where(eq(show.date, date))
		.limit(1);

	if (!showIdMatch || !showIdMatch[0]) {
		return null;
	}
	const showInfo = await getShowsFromIds([showIdMatch[0].id]);
	return showInfo[0];
}

export async function getShowsFromSurpriseSong(songTitle: string): Promise<ShowInfo[] | null> {
	const matchingSongIds = db
		.select({ id: song.id })
		.from(song)
		.where(ilike(song.title, `%${songTitle}%`));

	const matchingShowIds = await db
		.selectDistinct({ showId: surpriseSong.showId })
		.from(surpriseSong)
		.where(
			or(
				inArray(surpriseSong.song1Id, matchingSongIds),
				inArray(surpriseSong.song2Id, matchingSongIds),
				inArray(surpriseSong.song3Id, matchingSongIds)
			)
		);
	if (!matchingShowIds || matchingShowIds.length < 1) {
		return null;
	}
	const showIds = matchingShowIds.map((r) => r.showId).filter((id): id is number => id !== null);
	const res = await getShowsFromIds(showIds);
	return res;
}

export async function getShowsWithArtist(artistName: string): Promise<ShowInfo[] | null> {
	const matchingArtistIds = db
		.select({ id: artist.id })
		.from(artist)
		.where(ilike(artist.name, `%${artistName}%`));

	const matchingShowIds = await db
		.selectDistinct({ showId: showArtist.showId })
		.from(showArtist)
		.where(inArray(showArtist.artistId, matchingArtistIds));
	if (!matchingShowIds || matchingShowIds.length < 1) {
		return null;
	}
	const showIds = matchingShowIds.map((r) => r.showId).filter((id): id is number => id !== null);
	const res = await getShowsFromIds(showIds);
	return res;
}

export async function getShowsInCountry(country: string): Promise<ShowInfo[] | null> {
	let isUSA = false;
	if (country.toLowerCase().includes('united states')) {
		isUSA = true;
	}
	const matchingShowIds = await db
		.select({ id: show.id })
		.from(show)
		.where(ilike(show.country, isUSA ? 'US' : country));
	if (!matchingShowIds || matchingShowIds.length < 1) {
		return null;
	}
	const showIds = matchingShowIds.map((r) => r.id).filter((id): id is number => id !== null);
	const res = await getShowsFromIds(showIds);
	return res;
}

export async function getShowsFromIds(showIds: number[]): Promise<ShowInfo[]> {
	// fetch everything for all matching shows at once (3 total queries instead of 3 per show)
	const shows = await db
		.select({
			id: show.id,
			date: show.date,
			city: show.city,
			state: show.state,
			country: show.country,
			announcement: show.announcement,
			tourLeg: tourLeg.tourLeg
		})
		.from(show)
		.leftJoin(tourLeg, eq(show.tourLegId, tourLeg.id))
		.where(inArray(show.id, showIds))
		.orderBy(asc(show.date));

	const artists = await db
		.select({ showId: showArtist.showId, name: artist.name, role: showArtist.role })
		.from(showArtist)
		.innerJoin(artist, eq(showArtist.artistId, artist.id))
		.where(inArray(showArtist.showId, showIds));

	const song1 = alias(song, 'song1');
	const song2 = alias(song, 'song2');
	const song3 = alias(song, 'song3');
	const surpriseArtist = alias(artist, 'surprise_artist');

	const surpriseSongs = await db
		.select({
			showId: surpriseSong.showId,
			song1: song1.title,
			song2: song2.title,
			song3: song3.title,
			instrument: surpriseSong.instrument,
			artist: surpriseArtist.name
		})
		.from(surpriseSong)
		.leftJoin(song1, eq(surpriseSong.song1Id, song1.id))
		.leftJoin(song2, eq(surpriseSong.song2Id, song2.id))
		.leftJoin(song3, eq(surpriseSong.song3Id, song3.id))
		.leftJoin(surpriseArtist, eq(surpriseSong.artistId, surpriseArtist.id))
		.where(inArray(surpriseSong.showId, showIds));

	return shows.map((s) => {
		const showArtists = artists.filter((a) => a.showId === s.id);
		const byRole = (role: (typeof showArtists)[number]['role']) =>
			showArtists.filter((a) => a.role === role).map((a) => a.name);

		return {
			...s,
			openingActs: byRole('opening_act'),
			preOpeningActs: byRole('pre_opening_act'),
			specialGuests: byRole('special_guest'),
			surpriseSongs: surpriseSongs
				.filter((ss) => ss.showId === s.id)
				.map((ss) => ({
					songs: [ss.song1, ss.song2, ss.song3].filter((t): t is string => t !== null),
					instrument: ss.instrument,
					artist: ss.artist
				}))
		};
	});
}
