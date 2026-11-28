import type { CollectionConfig } from 'payload'

import { anyone, authenticated } from '../access'

export const Teachers: CollectionConfig = {
  slug: 'teachers',
  labels: { singular: 'Pedagógus', plural: 'Pedagógusok' },
  admin: { useAsTitle: 'name', group: 'Tartalom', defaultColumns: ['name', 'role', 'order'] },
  access: { read: anyone, create: authenticated, update: authenticated, delete: authenticated },
  defaultSort: 'order',
  fields: [
    { name: 'name', label: 'Név', type: 'text', required: true },
    { name: 'role', label: 'Szerep', type: 'text' },
    { name: 'photo', label: 'Fotó', type: 'upload', relationTo: 'media' },
    { name: 'bio', label: 'Bemutatkozás', type: 'richText' },
    {
      name: 'order',
      label: 'Sorrend',
      type: 'number',
      defaultValue: 0,
      admin: { position: 'sidebar' },
    },
  ],
}
