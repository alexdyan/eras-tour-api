CREATE TYPE "public"."artist_role" AS ENUM('opening_act', 'pre_opening_act', 'special_guest');--> statement-breakpoint
CREATE TABLE "artist" (
	"id" integer PRIMARY KEY NOT NULL,
	"name" text
);
--> statement-breakpoint
CREATE TABLE "show_artist" (
	"show_id" integer NOT NULL,
	"artist_id" integer NOT NULL,
	"role" "artist_role" NOT NULL,
	CONSTRAINT "show_artist_show_id_artist_id_role_pk" PRIMARY KEY("show_id","artist_id","role")
);
--> statement-breakpoint
DROP TABLE "special_guest" CASCADE;--> statement-breakpoint
DROP TABLE "tour_date_special_guest" CASCADE;--> statement-breakpoint
ALTER TABLE "tour_date" RENAME TO "show";--> statement-breakpoint
ALTER TABLE "show" RENAME COLUMN "tour_date" TO "date";--> statement-breakpoint
ALTER TABLE "show" ADD COLUMN "special_guest" text;--> statement-breakpoint
ALTER TABLE "show_artist" ADD CONSTRAINT "show_artist_show_id_show_id_fk" FOREIGN KEY ("show_id") REFERENCES "public"."show"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "show_artist" ADD CONSTRAINT "show_artist_artist_id_artist_id_fk" FOREIGN KEY ("artist_id") REFERENCES "public"."artist"("id") ON DELETE no action ON UPDATE no action;