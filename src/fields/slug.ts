import type { Field, FieldHook } from 'payload'

/** Ékezetmentes, kisbetűs URL-részlet magyar szövegből. */
export const slugify = (value: string): string =>
  value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

const formatSlug =
  (fallbackField: string): FieldHook =>
  ({ value, data }) => {
    if (typeof value === 'string' && value.length > 0) return slugify(value)
    const fallback = data?.[fallbackField]
    if (typeof fallback === 'string' && fallback.length > 0) return slugify(fallback)
    return value
  }

export const slugField = (fallbackField = 'title'): Field => ({
  name: 'slug',
  label: 'URL-részlet',
  type: 'text',
  index: true,
  unique: true,
  admin: {
    position: 'sidebar',
    description: 'Üresen hagyva a címből készül automatikusan.',
  },
  hooks: {
    beforeValidate: [formatSlug(fallbackField)],
  },
})
