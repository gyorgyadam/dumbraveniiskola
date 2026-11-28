import type { CollectionConfig } from 'payload'

import { anyone, authenticated } from '../access'

export const Guests: CollectionConfig = {
  slug: 'guests',
  labels: { singular: 'Glokális vendég', plural: 'Glokális vendégek' },
  admin: {
    useAsTitle: 'name',
    group: 'Tartalom',
    defaultColumns: ['name', 'field', 'date', 'featured'],
    description: 'A Glokális tanterem online vendégei – ebből épül a vendégtabló.',
  },
  access: { read: anyone, create: authenticated, update: authenticated, delete: authenticated },
  defaultSort: '-date',
  fields: [
    { name: 'name', label: 'Név', type: 'text', required: true },
    {
      name: 'field',
      label: 'Terület / bemutatás',
      type: 'text',
      admin: { description: 'Pl. „Nobel-díjas fizikus”, „Költő”.' },
    },
    { name: 'date', label: 'A beszélgetés dátuma', type: 'date' },
    {
      name: 'photo',
      label: 'Fotó',
      type: 'upload',
      relationTo: 'media',
      admin: { description: 'Csak a vendég engedélyével használt kép.' },
    },
    { name: 'summary', label: 'Rövid leírás', type: 'textarea' },
    {
      name: 'news',
      label: 'Beszámoló',
      type: 'relationship',
      relationTo: 'news',
    },
    {
      name: 'featured',
      label: 'Kiemelt a kezdőlapon',
      type: 'checkbox',
      defaultValue: false,
      admin: { position: 'sidebar' },
    },
  ],
}
