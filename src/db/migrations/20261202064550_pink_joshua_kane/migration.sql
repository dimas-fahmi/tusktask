ALTER TABLE "media"."image" DROP CONSTRAINT "image_constructed_src_key";--> statement-breakpoint
ALTER TABLE "media"."image" ADD COLUMN "uploaded_at" timestamp(6) with time zone;--> statement-breakpoint
ALTER TABLE "media"."image" DROP COLUMN "constructed_src";--> statement-breakpoint
ALTER TABLE "media"."image" ALTER COLUMN "src" SET NOT NULL;--> statement-breakpoint
CREATE INDEX "idx_media_image_uploadedAt" ON "media"."image" ("uploaded_at");