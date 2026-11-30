import type { CollectionConfig } from 'payload'

import { authenticated, publishedOrAuthenticated } from '../access'
import { slugField } from '../fields/slug'

export const News: CollectionConfig = {
  slug: 'news',
  labels: { singular: 'Hír', plural: 'Hírek' },
  admin: {
    useAsTitle: 'title',
    group: 'Tartalom',
    defaultColumns: ['title', 'publishedAt', 'tags', '_status'],
    preview: (doc) =>
      doc?.slug
        ? `${process.env.NEXT_PUBLIC_SERVER_URL || ''}/next/preview?path=/hirek/${doc.slug}`
        : null,
  },
  access: {
    read: publishedOrAuthenticated,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  defaultSort: '-publishedAt',
  versions: { drafts: { schedulePublish: true }, maxPerDoc: 30 },
  fields: [
    { name: 'title', label: 'Cím', type: 'text', required: true },
    {
      name: 'excerpt',
      label: 'Rövid összefoglaló',
      type: 'textarea',
      admin: { description: 'A hírlistában és a kezdőlapon jelenik meg (1–2 mondat).' },
    },
    { name: 'coverImage', label: 'Borítókép', type: 'upload', relationTo: 'media' },
    { name: 'content', label: 'Szöveg', type: 'richText' },
    {
      name: 'gallery',
      label: 'Galéria',
      type: 'upload',
      relationTo: 'media',
      hasMany: true,
    },
    slugField(),
    {
      name: 'publishedAt',
      label: 'Megjelenés dátuma',
      type: 'date',
      admin: { position: 'sidebar', date: { pickerAppearance: 'dayAndTime' } },
      hooks: {
        beforeChange: [
          ({ value, siblingData }) =>
            value || (siblingData?._status === 'published' ? new Date().toISOString() : value),
        ],
      },
    },
    {
      name: 'tags',
      label: 'Címkék',
      type: 'relationship',
      relationTo: 'tags',
      hasMany: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'guests',
      label: 'Kapcsolódó Glokális vendég',
      type: 'relationship',
      relationTo: 'guests',
      hasMany: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'importId',
      label: 'Import-azonosító',
      type: 'text',
      unique: true,
      index: true,
      admin: {
        position: 'sidebar',
        readOnly: true,
        condition: (data) => Boolean(data?.importId),
        description: 'A Facebook-import tölti ki; ebből tudja, hogy ezt a bejegyzést már behozta.',
      },
    },
    {
      name: 'facebookUrl',
      label: 'Eredeti Facebook-bejegyzés',
      type: 'text',
      admin: { position: 'sidebar' },
    },
  ],
}
