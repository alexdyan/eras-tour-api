CREATE TABLE "test" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "test_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"title" text
);
--> statement-breakpoint
ALTER TABLE "albums" ALTER COLUMN "title" DROP NOT NULL;