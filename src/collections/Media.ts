import type { CollectionConfig } from 'payload'

import { anyone, authenticated } from '../access'

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Kép', plural: 'Médiatár' },
  admin: {
    group: 'Tartalom',
    defaultColumns: ['filename', 'alt', 'consent', 'updatedAt'],
  },
  access: {
    read: anyone,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  fields: [
    {
      name: 'alt',
      label: 'Alternatív szöveg',
      type: 'text',
      required: true,
      admin: { description: 'Rövid leírás a képről (akadálymentesség, keresők).' },
    },
    { name: 'caption', label: 'Képaláírás', type: 'text' },
    {
      name: 'consent',
      label: 'Szülői hozzájárulás rendben',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description:
          'Felismerhető gyermekeket ábrázoló képet csak szülői hozzájárulás után tegyünk ki.',
      },
    },
  ],
  upload: {
    staticDir: process.env.MEDIA_DIR || 'data/media',
    mimeTypes: ['image/*'],
    focalPoint: true,
    imageSizes: [
      { name: 'thumbnail', width: 400, height: 300, position: 'centre' },
      { name: 'card', width: 900, height: undefined },
      { name: 'hero', width: 1920, height: undefined },
    ],
    adminThumbnail: 'thumbnail',
    formatOptions: { format: 'webp', options: { quality: 82 } },
  },
}
