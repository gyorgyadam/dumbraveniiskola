import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { seoPlugin } from '@payloadcms/plugin-seo'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { hu } from '@payloadcms/translations/languages/hu'
import path from 'path'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { Guests } from './collections/Guests'
import { Media } from './collections/Media'
import { News } from './collections/News'
import { Pages } from './collections/Pages'
import { Tags } from './collections/Tags'
import { Teachers } from './collections/Teachers'
import { Users } from './collections/Users'
import { migrations } from './migrations'
import { HomePage } from './globals/HomePage'
import { Navigation } from './globals/Navigation'
import { SiteSettings } from './globals/SiteSettings'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const serverURL = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'

export default buildConfig({
  serverURL,
  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve(dirname) },
    meta: { titleSuffix: ' – Dumbravéni Magyar Ház' },
    dateFormat: 'yyyy. MM. dd. HH:mm',
  },
  i18n: {
    supportedLanguages: { hu },
    fallbackLanguage: 'hu',
  },
  collections: [Pages, News, Guests, Teachers, Tags, Media, Users],
  globals: [HomePage, Navigation, SiteSettings],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db: sqliteAdapter({
    client: { url: process.env.DATABASE_URL || 'file:./data/dumbraven.db' },
    // Fejlesztéskor a séma automatikusan követi a configot (push).
    // Élesben a src/migrations mappa migrációi indításkor automatikusan lefutnak.
    push: process.env.NODE_ENV !== 'production',
    prodMigrations: migrations,
  }),
  sharp,
  plugins: [
    seoPlugin({
      collections: ['pages', 'news'],
      uploadsCollection: 'media',
      generateTitle: ({ doc }) =>
        doc?.title ? `${doc.title} – Dumbravéni Magyar Ház` : 'Dumbravéni Magyar Ház',
      generateDescription: ({ doc }) => doc?.excerpt || doc?.intro || '',
      generateURL: ({ doc, collectionSlug }) =>
        `${serverURL}${collectionSlug === 'news' ? '/hirek' : ''}/${doc?.slug ?? ''}`,
    }),
  ],
})
