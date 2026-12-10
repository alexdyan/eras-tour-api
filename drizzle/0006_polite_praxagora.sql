CREATE TABLE "tour_date_special_guest" (
	"id" integer PRIMARY KEY NOT NULL,
	"tour_date_id" integer NOT NULL,
	"special_guest_id" integer NOT NULL
);
--> statement-breakpoint
ALTER TABLE "tour_date_special_guest" ADD CONSTRAINT "tour_date_special_guest_tour_date_id_tour_date_id_fk" FOREIGN KEY ("tour_date_id") REFERENCES "public"."tour_date"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tour_date_special_guest" ADD CONSTRAINT "tour_date_special_guest_special_guest_id_special_guest_id_fk" FOREIGN KEY ("special_guest_id") REFERENCES "public"."special_guest"("id") ON DELETE no action ON UPDATE no action;
