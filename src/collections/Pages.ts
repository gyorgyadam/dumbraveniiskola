import type { CollectionConfig } from 'payload'

import { authenticated, publishedOrAuthenticated } from '../access'
import { pageBlocks } from '../blocks'
import { slugField } from '../fields/slug'

export const Pages: CollectionConfig = {
  slug: 'pages',
  labels: { singular: 'Oldal', plural: 'Oldalak' },
  admin: {
    useAsTitle: 'title',
    group: 'Tartalom',
    defaultColumns: ['title', 'slug', '_status', 'updatedAt'],
    preview: (doc) =>
      doc?.slug
        ? `${process.env.NEXT_PUBLIC_SERVER_URL || ''}/next/preview?path=/${doc.slug}`
        : null,
  },
  access: {
    read: publishedOrAuthenticated,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  versions: { drafts: true, maxPerDoc: 30 },
  fields: [
    { name: 'title', label: 'Cím', type: 'text', required: true },
    {
      name: 'eyebrow',
      label: 'Felső felirat',
      type: 'text',
      admin: { description: 'Kis felirat a cím felett (nem kötelező).' },
    },
    { name: 'intro', label: 'Bevezető', type: 'textarea' },
    { name: 'heroImage', label: 'Fejléckép', type: 'upload', relationTo: 'media' },
    {
      name: 'layout',
      label: 'Tartalom',
      type: 'blocks',
      blocks: pageBlocks,
    },
    slugField(),
  ],
}
