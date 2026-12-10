import { relations } from 'drizzle-orm';
import { boolean, date, integer, pgEnum, pgTable, primaryKey, text } from 'drizzle-orm/pg-core';

// TABLES
export const album = pgTable('album', {
	id: integer().primaryKey(),
	title: text()
});

export const song = pgTable('song', {
	id: integer().primaryKey(),
	albumId: integer('album_id'),
	title: text(),
	fromTheVault: boolean('from_the_vault')
});

export const artist = pgTable('artist', {
	id: integer().primaryKey(),
	name: text()
});

export const artistRole = pgEnum('artist_role', [
	'opening_act',
	'pre_opening_act',
	'special_guest'
]);

export const tourLeg = pgTable('tour_leg', {
	id: integer().primaryKey(),
	tourLeg: text('tour_leg')
});

export const show = pgTable('show', {
	id: integer().primaryKey(),
	date: date('date', { mode: 'date' }),
	city: text(),
	state: text(),
	country: text(),
	announcement: text(),
	tourLegId: integer('tour_leg_id')
});

export const showArtist = pgTable(
	'show_artist',
	{
		showId: integer('show_id')
			.notNull()
			.references(() => show.id),
		artistId: integer('artist_id')
			.notNull()
			.references(() => artist.id),
		role: artistRole('role').notNull()
	},
	(t) => [primaryKey({ columns: [t.showId, t.artistId, t.role] })]
);

export const surpriseSong = pgTable('surprise_song', {
	id: integer().primaryKey(),
	showId: integer('show_id'),
	song1Id: integer('song_1_id'),
	song2Id: integer('song_2_id'),
	song3Id: integer('song_3_id'),
	instrument: text(),
	artistId: integer('artist_id')
});

// RELATIONS
export const albumRelations = relations(album, ({ many }) => ({
	song: many(song)
}));

export const songRelations = relations(song, ({ one }) => ({
	album: one(album, {
		fields: [song.albumId],
		references: [album.id]
	})
}));

export const tourLegRelations = relations(tourLeg, ({ many }) => ({
	show: many(show)
}));

export const showRelations = relations(show, ({ one, many }) => ({
	tourLeg: one(tourLeg, {
		fields: [show.tourLegId],
		references: [tourLeg.id]
	}),
	artist: many(showArtist)
}));

export const artistRelations = relations(artist, ({ many }) => ({
	show: many(show),
	surpriseSong: many(surpriseSong)
}));

export const showArtistRelations = relations(showArtist, ({ one }) => ({
	show: one(show, { fields: [showArtist.showId], references: [show.id] }),
	artist: one(artist, { fields: [showArtist.artistId], references: [artist.id] })
}));

export const surpriseSongRelations = relations(surpriseSong, ({ one }) => ({
	artist: one(artist)
}));
