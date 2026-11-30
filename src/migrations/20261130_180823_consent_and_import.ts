import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`news\` ADD \`import_id\` text;`)
  await db.run(sql`CREATE UNIQUE INDEX \`news_import_id_idx\` ON \`news\` (\`import_id\`);`)
  await db.run(sql`ALTER TABLE \`_news_v\` ADD \`version_import_id\` text;`)
  await db.run(sql`CREATE INDEX \`_news_v_version_version_import_id_idx\` ON \`_news_v\` (\`version_import_id\`);`)
  await db.run(sql`CREATE INDEX \`media_consent_idx\` ON \`media\` (\`consent\`);`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP INDEX \`news_import_id_idx\`;`)
  await db.run(sql`ALTER TABLE \`news\` DROP COLUMN \`import_id\`;`)
  await db.run(sql`DROP INDEX \`_news_v_version_version_import_id_idx\`;`)
  await db.run(sql`ALTER TABLE \`_news_v\` DROP COLUMN \`version_import_id\`;`)
  await db.run(sql`DROP INDEX \`media_consent_idx\`;`)
}
