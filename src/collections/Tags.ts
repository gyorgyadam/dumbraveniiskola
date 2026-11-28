import type { CollectionConfig } from 'payload'

import { anyone, authenticated } from '../access'
import { slugField } from '../fields/slug'

export const Tags: CollectionConfig = {
  slug: 'tags',
  labels: { singular: 'Címke', plural: 'Címkék' },
  admin: { useAsTitle: 'name', group: 'Tartalom' },
  access: { read: anyone, create: authenticated, update: authenticated, delete: authenticated },
  fields: [{ name: 'name', label: 'Név', type: 'text', required: true }, slugField('name')],
}
