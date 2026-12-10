CREATE TABLE "tour_date" (
	"id" integer PRIMARY KEY NOT NULL,
	"tour_date" date,
	"city" text,
	"state" text,
	"country" text,
	"opening_act" text,
	"pre_opening_act" text,
	"announcement" text,
	"tour_leg_id" integer
);
--> statement-breakpoint
ALTER TABLE "albums" RENAME TO "album";--> statement-breakpoint
ALTER TABLE "songs" RENAME TO "song";--> statement-breakpoint
ALTER TABLE "special_guests" RENAME TO "special_guest";--> statement-breakpoint
ALTER TABLE "tour_legs" RENAME TO "tour_leg";