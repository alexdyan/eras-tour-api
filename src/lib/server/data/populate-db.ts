import * as fs from 'fs';
import Papa from 'papaparse';
import { db } from '../db/index';
import { album, song, artist, show, showArtist, tourLeg, surpriseSong } from '../db/schema';

const albumData = fs.createReadStream('./albums.csv');
const songData = fs.createReadStream('./songs.csv');
const tourLegData = fs.createReadStream('./tour_legs.csv');
const showData = fs.createReadStream('./shows.csv');
const artistData = fs.createReadStream('./artists.csv');
const showArtistData = fs.createReadStream('./show_artist.csv');
const surpriseSongData = fs.createReadStream('./surprise_songs.csv');

async function main() {
	// await parseAndAddData(albumData, 'albums');
	// await parseAndAddData(songData, 'songs');
	// await parseAndAddData(tourLegData, "tourLegs");
	// await parseAndAddData(showData, 'shows');
	// await parseAndAddData(artistData, 'artists');
	// await parseAndAddData(showArtistData, 'showArtists');
	await parseAndAddData(surpriseSongData, 'surpriseSongs');
}
main();

const fns = {
	albums: insertAlbum,
	songs: insertSong,
	tourLegs: insertTourLeg,
	shows: insertShow,
	artists: insertArtist,
	showArtists: insertShowArtist,
	surpriseSongs: insertSurpriseSong
};

async function parseAndAddData(data: fs.ReadStream, table: string) {
	return new Promise((resolve, reject) => {
		Papa.parse(data, {
			worker: true,
			header: true,
			step: async (result) => {
				console.log(result.data);
				if (result.data) {
					await fns[table](result.data);
				}
			},
			complete: (results, file) => {
				resolve('completed');
			},
			error(error, file) {
				console.log();
				reject(`error with file ${file}: ${error}`);
			}
		});
	});
}

async function insertAlbum(data: any) {
	const newAlbum: typeof album.$inferInsert = {
		id: data.id,
		title: data.title
	};
	await db.insert(album).values(newAlbum);
}

async function insertSong(data: any) {
	let ftv = null;
	if (data.from_the_vault !== '') {
		ftv = data.from_the_vault;
	}
	const newSong: typeof song.$inferInsert = {
		id: data.id,
		albumId: data.album_id,
		title: data.title,
		fromTheVault: ftv
	};
	await db.insert(song).values(newSong);
}

async function insertTourLeg(data: any) {
	const newTourLeg: typeof tourLeg.$inferInsert = {
		id: data.id,
		tourLeg: data.tour_leg
	};
	await db.insert(tourLeg).values(newTourLeg);
}

// Parse the CSV's M/D/YY dates (e.g. "3/17/23") as midnight UTC, so the
// timezone of the machine running this script can't shift them by a day
function parseCsvDate(value: string): Date {
	const match = /^(\d{1,2})\/(\d{1,2})\/(\d{2})$/.exec(value);
	if (!match) {
		throw new Error(`Invalid show date in CSV: ${value}`);
	}
	const [month, day, year] = match.slice(1).map(Number);
	return new Date(Date.UTC(2000 + year, month - 1, day));
}

async function insertShow(data: any) {
	const newShow: typeof show.$inferInsert = {
		id: data.id,
		date: parseCsvDate(data.date),
		city: data.city,
		state: data.state || null,
		country: data.country,
		openingAct: data.opening_act,
		preOpeningAct: data.pre_opening_act || null,
		announcement: data.announcement || null,
		tourLegId: data.tour_leg_id
	};
	await db.insert(show).values(newShow);
}

async function insertArtist(data: any) {
	const newArtist: typeof artist.$inferInsert = {
		id: data.id,
		name: data.name
	};
	await db.insert(artist).values(newArtist);
}

async function insertShowArtist(data: any) {
	const newShowArtist: typeof showArtist.$inferInsert = {
		showId: data.show_id,
		artistId: data.artist_id,
		role: data.role
	};
	await db.insert(showArtist).values(newShowArtist);
}

async function insertSurpriseSong(data: any) {
	const newSurpriseSong: typeof surpriseSong.$inferInsert = {
		id: data.id,
		showId: data.show_id,
		song1Id: data.song_1_id,
		song2Id: data.song_2_id || null,
		song3Id: data.song_3_id || null,
		instrument: data.instrument,
		artistId: data.artist_id || null
	};
	await db.insert(surpriseSong).values(newSurpriseSong);
}
