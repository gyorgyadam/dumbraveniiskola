import type { GlobalConfig } from 'payload'

import { anyone, authenticated } from '../access'
import { linkFields } from '../fields/link'

export const HomePage: GlobalConfig = {
  slug: 'home',
  label: 'Kezdőlap',
  admin: {
    group: 'Oldalfelépítés',
    preview: () => `${process.env.NEXT_PUBLIC_SERVER_URL || ''}/next/preview?path=/`,
  },
  access: { read: anyone, update: authenticated },
  versions: { drafts: true },
  fields: [
    {
      name: 'hero',
      label: 'Nyitókép',
      type: 'group',
      fields: [
        { name: 'eyebrow', label: 'Felső felirat', type: 'text' },
        { name: 'title', label: 'Cím', type: 'text', required: true },
        { name: 'text', label: 'Szöveg', type: 'textarea' },
        { name: 'image', label: 'Háttérkép', type: 'upload', relationTo: 'media' },
        { name: 'imageCaption', label: 'Képaláírás', type: 'text' },
        {
          name: 'buttons',
          label: 'Gombok',
          type: 'array',
          maxRows: 2,
          fields: linkFields(),
        },
      ],
    },
    {
      name: 'pillars',
      label: 'Pillérek',
      type: 'array',
      maxRows: 3,
      fields: [
        { name: 'title', label: 'Cím', type: 'text', required: true },
        { name: 'text', label: 'Szöveg', type: 'textarea' },
        { name: 'image', label: 'Kép', type: 'upload', relationTo: 'media' },
        { name: 'link', label: 'Hivatkozás', type: 'group', fields: linkFields() },
      ],
    },
    {
      name: 'stats',
      label: 'Számok',
      type: 'array',
      maxRows: 4,
      fields: [
        { name: 'value', label: 'Érték', type: 'text', required: true },
        { name: 'label', label: 'Felirat', type: 'text', required: true },
      ],
    },
    {
      name: 'guests',
      label: 'Glokális tanterem szakasz',
      type: 'group',
      fields: [
        { name: 'eyebrow', label: 'Felső felirat', type: 'text', defaultValue: 'Glokális tanterem' },
        { name: 'title', label: 'Cím', type: 'text' },
        { name: 'limit', label: 'Vendégek száma', type: 'number', defaultValue: 8 },
        { name: 'link', label: 'Hivatkozás', type: 'group', fields: linkFields() },
      ],
    },
    {
      name: 'news',
      label: 'Hírek szakasz',
      type: 'group',
      fields: [
        { name: 'title', label: 'Cím', type: 'text', defaultValue: 'Legfrissebb hírek' },
        { name: 'limit', label: 'Hírek száma', type: 'number', defaultValue: 3 },
      ],
    },
    {
      name: 'showTeachers',
      label: 'Pedagógusok megjelenítése',
      type: 'checkbox',
      defaultValue: true,
    },
    {
      name: 'support',
      label: 'Támogatási sáv',
      type: 'group',
      fields: [
        { name: 'title', label: 'Cím', type: 'text' },
        { name: 'text', label: 'Szöveg', type: 'textarea' },
        { name: 'link', label: 'Gomb', type: 'group', fields: linkFields() },
      ],
    },
  ],
}
