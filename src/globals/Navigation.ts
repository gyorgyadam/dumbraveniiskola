import type { GlobalConfig } from 'payload'

import { anyone, authenticated } from '../access'
import { linkFields } from '../fields/link'

export const Navigation: GlobalConfig = {
  slug: 'navigation',
  label: 'Menü',
  admin: { group: 'Oldalfelépítés' },
  access: { read: anyone, update: authenticated },
  fields: [
    {
      name: 'items',
      label: 'Menüpontok',
      type: 'array',
      maxRows: 7,
      fields: [
        ...linkFields(),
        {
          name: 'children',
          label: 'Almenü',
          type: 'array',
          fields: linkFields(),
        },
      ],
    },
    {
      name: 'cta',
      label: 'Kiemelt gomb (jobbra)',
      type: 'group',
      fields: linkFields(),
    },
  ],
}
