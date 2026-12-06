import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`CREATE TABLE \`pages_blocks_donation_amounts\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` text NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`value\` numeric,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`pages_blocks_donation\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`pages_blocks_donation_amounts_order_idx\` ON \`pages_blocks_donation_amounts\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`pages_blocks_donation_amounts_parent_id_idx\` ON \`pages_blocks_donation_amounts\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`pages_blocks_donation\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`_path\` text NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`title\` text DEFAULT 'Támogass egy QR-kóddal',
  	\`intro\` text DEFAULT 'Válassz összeget, és olvasd be a QR-kódot a bankod mobilalkalmazásával: az átutalás adatai maguktól kitöltődnek.',
  	\`beneficiary\` text DEFAULT 'Moldvai Értékekért és Közösségekért Alapítvány',
  	\`bank\` text DEFAULT 'OTP Bank',
  	\`account\` text,
  	\`bic\` text DEFAULT 'OTPVHUHB',
  	\`remittance\` text DEFAULT 'Dumbravén adomány',
  	\`allow_custom\` integer DEFAULT true,
  	\`note\` text,
  	\`block_name\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`pages\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`pages_blocks_donation_order_idx\` ON \`pages_blocks_donation\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`pages_blocks_donation_parent_id_idx\` ON \`pages_blocks_donation\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`pages_blocks_donation_path_idx\` ON \`pages_blocks_donation\` (\`_path\`);`)
  await db.run(sql`CREATE TABLE \`_pages_v_blocks_donation_amounts\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`value\` numeric,
  	\`_uuid\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_pages_v_blocks_donation\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_pages_v_blocks_donation_amounts_order_idx\` ON \`_pages_v_blocks_donation_amounts\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_pages_v_blocks_donation_amounts_parent_id_idx\` ON \`_pages_v_blocks_donation_amounts\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_pages_v_blocks_donation\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`_path\` text NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`title\` text DEFAULT 'Támogass egy QR-kóddal',
  	\`intro\` text DEFAULT 'Válassz összeget, és olvasd be a QR-kódot a bankod mobilalkalmazásával: az átutalás adatai maguktól kitöltődnek.',
  	\`beneficiary\` text DEFAULT 'Moldvai Értékekért és Közösségekért Alapítvány',
  	\`bank\` text DEFAULT 'OTP Bank',
  	\`account\` text,
  	\`bic\` text DEFAULT 'OTPVHUHB',
  	\`remittance\` text DEFAULT 'Dumbravén adomány',
  	\`allow_custom\` integer DEFAULT true,
  	\`note\` text,
  	\`_uuid\` text,
  	\`block_name\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_pages_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_pages_v_blocks_donation_order_idx\` ON \`_pages_v_blocks_donation\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_pages_v_blocks_donation_parent_id_idx\` ON \`_pages_v_blocks_donation\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_pages_v_blocks_donation_path_idx\` ON \`_pages_v_blocks_donation\` (\`_path\`);`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP TABLE \`pages_blocks_donation_amounts\`;`)
  await db.run(sql`DROP TABLE \`pages_blocks_donation\`;`)
  await db.run(sql`DROP TABLE \`_pages_v_blocks_donation_amounts\`;`)
  await db.run(sql`DROP TABLE \`_pages_v_blocks_donation\`;`)
}
