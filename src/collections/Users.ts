import type { CollectionConfig } from 'payload'

import { adminOnly, adminOnlyField, authenticated } from '../access'

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Felhasználó', plural: 'Felhasználók' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'email', 'role'],
    group: 'Beállítások',
  },
  auth: true,
  access: {
    read: authenticated,
    create: adminOnly,
    update: ({ req: { user }, id }) =>
      Boolean(user && ((user as { role?: string }).role === 'admin' || user.id === id)),
    delete: adminOnly,
    admin: ({ req: { user } }) => Boolean(user),
  },
  hooks: {
    beforeChange: [
      // Az első felhasználó mindig admin lesz.
      async ({ data, operation, req }) => {
        if (operation === 'create') {
          const { totalDocs } = await req.payload.count({ collection: 'users', req })
          if (totalDocs === 0) data.role = 'admin'
        }
        return data
      },
    ],
  },
  fields: [
    { name: 'name', label: 'Név', type: 'text', required: true },
    {
      name: 'role',
      label: 'Szerepkör',
      type: 'select',
      required: true,
      defaultValue: 'editor',
      options: [
        { label: 'Admin', value: 'admin' },
        { label: 'Szerkesztő', value: 'editor' },
      ],
      access: { update: adminOnlyField },
      saveToJWT: true,
    },
  ],
}
