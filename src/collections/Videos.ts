import path from 'path'
import type { CollectionConfig } from 'payload'

import { authenticated, publicMediaOrAuthenticated } from '../access'

/** Feltöltött videók (pl. a Facebookról letöltött vagy telefonnal felvett MP4). */
export const Videos: CollectionConfig = {
  slug: 'videos',
  labels: { singular: 'Videó', plural: 'Videótár' },
  admin: {
    group: 'Tartalom',
    useAsTitle: 'title',
    defaultColumns: ['title', 'filename', 'filesize', 'consent', 'updatedAt'],
    description:
      'MP4 (H.264) vagy WebM, legfeljebb 200 MB. A Facebookról letöltött videó jó így. ' +
      'Nagy fájlnál érdemes előbb tömöríteni (pl. HandBrake, „Fast 1080p30” beállítás).',
  },
  access: {
    read: publicMediaOrAuthenticated,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  fields: [
    { name: 'title', label: 'Cím', type: 'text', required: true },
    {
      name: 'consent',
      label: 'Nyilvánosan megjelenhet',
      type: 'checkbox',
      defaultValue: false,
      index: true,
      admin: {
        position: 'sidebar',
        description:
          'Pipáld be, ha a videón nincs felismerhető gyermek, vagy megvan a szülői hozzájárulás. ' +
          'Amíg nincs bepipálva, a videó a nyilvános oldalon sehol nem jelenik meg.',
      },
    },
  ],
  upload: {
    staticDir: path.join(process.env.MEDIA_DIR || 'data/media', 'videos'),
    mimeTypes: ['video/mp4', 'video/webm'],
  },
}
