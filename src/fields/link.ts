import type { Field } from 'payload'

/** Belső oldalra vagy külső címre mutató hivatkozás. */
export const linkFields = (opts: { withLabel?: boolean } = {}): Field[] => [
  ...(opts.withLabel !== false
    ? [{ name: 'label', label: 'Felirat', type: 'text', required: true } as Field]
    : []),
  {
    name: 'type',
    label: 'Hivatkozás típusa',
    type: 'radio',
    defaultValue: 'page',
    options: [
      { label: 'Belső oldal', value: 'page' },
      { label: 'Hírek oldal', value: 'news' },
      { label: 'Külső cím', value: 'url' },
    ],
    admin: { layout: 'horizontal' },
  },
  {
    name: 'page',
    label: 'Oldal',
    type: 'relationship',
    relationTo: 'pages',
    admin: { condition: (_, sibling) => sibling?.type === 'page' },
  },
  {
    name: 'url',
    label: 'Cím',
    type: 'text',
    admin: { condition: (_, sibling) => sibling?.type === 'url' },
  },
]
