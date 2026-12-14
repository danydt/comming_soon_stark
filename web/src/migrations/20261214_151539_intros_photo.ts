import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "payload"."site_settings" ADD COLUMN "sectors_header_id" integer;
  ALTER TABLE "payload"."site_settings" ADD COLUMN "projects_header_id" integer;
  ALTER TABLE "payload"."site_settings" ADD COLUMN "posts_header_id" integer;
  ALTER TABLE "payload"."site_settings" ADD COLUMN "products_header_id" integer;
  ALTER TABLE "payload"."site_settings" ADD CONSTRAINT "site_settings_sectors_header_id_media_id_fk" FOREIGN KEY ("sectors_header_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."site_settings" ADD CONSTRAINT "site_settings_projects_header_id_media_id_fk" FOREIGN KEY ("projects_header_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."site_settings" ADD CONSTRAINT "site_settings_posts_header_id_media_id_fk" FOREIGN KEY ("posts_header_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."site_settings" ADD CONSTRAINT "site_settings_products_header_id_media_id_fk" FOREIGN KEY ("products_header_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "site_settings_sectors_header_idx" ON "payload"."site_settings" USING btree ("sectors_header_id");
  CREATE INDEX "site_settings_projects_header_idx" ON "payload"."site_settings" USING btree ("projects_header_id");
  CREATE INDEX "site_settings_posts_header_idx" ON "payload"."site_settings" USING btree ("posts_header_id");
  CREATE INDEX "site_settings_products_header_idx" ON "payload"."site_settings" USING btree ("products_header_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "payload"."site_settings" DROP CONSTRAINT "site_settings_sectors_header_id_media_id_fk";
  
  ALTER TABLE "payload"."site_settings" DROP CONSTRAINT "site_settings_projects_header_id_media_id_fk";
  
  ALTER TABLE "payload"."site_settings" DROP CONSTRAINT "site_settings_posts_header_id_media_id_fk";
  
  ALTER TABLE "payload"."site_settings" DROP CONSTRAINT "site_settings_products_header_id_media_id_fk";
  
  DROP INDEX "payload"."site_settings_sectors_header_idx";
  DROP INDEX "payload"."site_settings_projects_header_idx";
  DROP INDEX "payload"."site_settings_posts_header_idx";
  DROP INDEX "payload"."site_settings_products_header_idx";
  ALTER TABLE "payload"."site_settings" DROP COLUMN "sectors_header_id";
  ALTER TABLE "payload"."site_settings" DROP COLUMN "projects_header_id";
  ALTER TABLE "payload"."site_settings" DROP COLUMN "posts_header_id";
  ALTER TABLE "payload"."site_settings" DROP COLUMN "products_header_id";`)
}
