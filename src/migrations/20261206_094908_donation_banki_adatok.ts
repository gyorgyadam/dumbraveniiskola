import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`DROP TABLE \`pages_blocks_donation_amounts\`;`)
  await db.run(sql`DROP TABLE \`_pages_v_blocks_donation_amounts\`;`)
  await db.run(sql`PRAGMA foreign_keys=OFF;`)
  await db.run(sql`CREATE TABLE \`__new_pages_blocks_donation\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`_path\` text NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`title\` text DEFAULT 'Támogass átutalással',
  	\`intro\` text DEFAULT 'Az adatokat egy kattintással kimásolhatod, és beillesztheted a bankod alkalmazásába.',
  	\`beneficiary\` text DEFAULT 'Moldvai Értékekért és Közösségekért Alapítvány',
  	\`bank\` text DEFAULT 'OTP Bank',
  	\`account\` text,
  	\`bic\` text DEFAULT 'OTPVHUHB',
  	\`remittance\` text DEFAULT 'Dumbravén adomány',
  	\`qr_image_id\` integer,
  	\`qr_caption\` text,
  	\`pay_link_label\` text,
  	\`pay_link_url\` text,
  	\`note\` text,
  	\`block_name\` text,
  	FOREIGN KEY (\`qr_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`pages\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`INSERT INTO \`__new_pages_blocks_donation\`("_order", "_parent_id", "_path", "id", "title", "intro", "beneficiary", "bank", "account", "bic", "remittance", "qr_image_id", "qr_caption", "pay_link_label", "pay_link_url", "note", "block_name") SELECT "_order", "_parent_id", "_path", "id", "title", "intro", "beneficiary", "bank", "account", "bic", "remittance", NULL, NULL, NULL, NULL, "note", "block_name" FROM \`pages_blocks_donation\`;`)
  await db.run(sql`DROP TABLE \`pages_blocks_donation\`;`)
  await db.run(sql`ALTER TABLE \`__new_pages_blocks_donation\` RENAME TO \`pages_blocks_donation\`;`)
  await db.run(sql`PRAGMA foreign_keys=ON;`)
  await db.run(sql`CREATE INDEX \`pages_blocks_donation_order_idx\` ON \`pages_blocks_donation\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`pages_blocks_donation_parent_id_idx\` ON \`pages_blocks_donation\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`pages_blocks_donation_path_idx\` ON \`pages_blocks_donation\` (\`_path\`);`)
  await db.run(sql`CREATE INDEX \`pages_blocks_donation_qr_image_idx\` ON \`pages_blocks_donation\` (\`qr_image_id\`);`)
  await db.run(sql`CREATE TABLE \`__new__pages_v_blocks_donation\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`_path\` text NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`title\` text DEFAULT 'Támogass átutalással',
  	\`intro\` text DEFAULT 'Az adatokat egy kattintással kimásolhatod, és beillesztheted a bankod alkalmazásába.',
  	\`beneficiary\` text DEFAULT 'Moldvai Értékekért és Közösségekért Alapítvány',
  	\`bank\` text DEFAULT 'OTP Bank',
  	\`account\` text,
  	\`bic\` text DEFAULT 'OTPVHUHB',
  	\`remittance\` text DEFAULT 'Dumbravén adomány',
  	\`qr_image_id\` integer,
  	\`qr_caption\` text,
  	\`pay_link_label\` text,
  	\`pay_link_url\` text,
  	\`note\` text,
  	\`_uuid\` text,
  	\`block_name\` text,
  	FOREIGN KEY (\`qr_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_pages_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`INSERT INTO \`__new__pages_v_blocks_donation\`("_order", "_parent_id", "_path", "id", "title", "intro", "beneficiary", "bank", "account", "bic", "remittance", "qr_image_id", "qr_caption", "pay_link_label", "pay_link_url", "note", "_uuid", "block_name") SELECT "_order", "_parent_id", "_path", "id", "title", "intro", "beneficiary", "bank", "account", "bic", "remittance", NULL, NULL, NULL, NULL, "note", "_uuid", "block_name" FROM \`_pages_v_blocks_donation\`;`)
  await db.run(sql`DROP TABLE \`_pages_v_blocks_donation\`;`)
  await db.run(sql`ALTER TABLE \`__new__pages_v_blocks_donation\` RENAME TO \`_pages_v_blocks_donation\`;`)
  await db.run(sql`CREATE INDEX \`_pages_v_blocks_donation_order_idx\` ON \`_pages_v_blocks_donation\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_pages_v_blocks_donation_parent_id_idx\` ON \`_pages_v_blocks_donation\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_pages_v_blocks_donation_path_idx\` ON \`_pages_v_blocks_donation\` (\`_path\`);`)
  await db.run(sql`CREATE INDEX \`_pages_v_blocks_donation_qr_image_idx\` ON \`_pages_v_blocks_donation\` (\`qr_image_id\`);`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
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
  await db.run(sql`PRAGMA foreign_keys=OFF;`)
  await db.run(sql`CREATE TABLE \`__new_pages_blocks_donation\` (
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
  await db.run(sql`INSERT INTO \`__new_pages_blocks_donation\`("_order", "_parent_id", "_path", "id", "title", "intro", "beneficiary", "bank", "account", "bic", "remittance", "allow_custom", "note", "block_name") SELECT "_order", "_parent_id", "_path", "id", "title", "intro", "beneficiary", "bank", "account", "bic", "remittance", 1, "note", "block_name" FROM \`pages_blocks_donation\`;`)
  await db.run(sql`DROP TABLE \`pages_blocks_donation\`;`)
  await db.run(sql`ALTER TABLE \`__new_pages_blocks_donation\` RENAME TO \`pages_blocks_donation\`;`)
  await db.run(sql`PRAGMA foreign_keys=ON;`)
  await db.run(sql`CREATE INDEX \`pages_blocks_donation_order_idx\` ON \`pages_blocks_donation\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`pages_blocks_donation_parent_id_idx\` ON \`pages_blocks_donation\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`pages_blocks_donation_path_idx\` ON \`pages_blocks_donation\` (\`_path\`);`)
  await db.run(sql`CREATE TABLE \`__new__pages_v_blocks_donation\` (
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
  await db.run(sql`INSERT INTO \`__new__pages_v_blocks_donation\`("_order", "_parent_id", "_path", "id", "title", "intro", "beneficiary", "bank", "account", "bic", "remittance", "allow_custom", "note", "_uuid", "block_name") SELECT "_order", "_parent_id", "_path", "id", "title", "intro", "beneficiary", "bank", "account", "bic", "remittance", 1, "note", "_uuid", "block_name" FROM \`_pages_v_blocks_donation\`;`)
  await db.run(sql`DROP TABLE \`_pages_v_blocks_donation\`;`)
  await db.run(sql`ALTER TABLE \`__new__pages_v_blocks_donation\` RENAME TO \`_pages_v_blocks_donation\`;`)
  await db.run(sql`CREATE INDEX \`_pages_v_blocks_donation_order_idx\` ON \`_pages_v_blocks_donation\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_pages_v_blocks_donation_parent_id_idx\` ON \`_pages_v_blocks_donation\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_pages_v_blocks_donation_path_idx\` ON \`_pages_v_blocks_donation\` (\`_path\`);`)
}
