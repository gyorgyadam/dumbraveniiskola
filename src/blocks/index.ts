import type { Block } from 'payload'

import { linkFields } from '../fields/link'

export const RichTextBlock: Block = {
  slug: 'richText',
  labels: { singular: 'Szöveg', plural: 'Szövegek' },
  fields: [{ name: 'content', label: 'Szöveg', type: 'richText', required: true }],
}

export const ImageBlock: Block = {
  slug: 'image',
  labels: { singular: 'Kép', plural: 'Képek' },
  fields: [
    { name: 'image', label: 'Kép', type: 'upload', relationTo: 'media', required: true },
    { name: 'caption', label: 'Képaláírás', type: 'text' },
    {
      name: 'width',
      label: 'Szélesség',
      type: 'select',
      defaultValue: 'normal',
      options: [
        { label: 'Szövegszélesség', value: 'normal' },
        { label: 'Széles', value: 'wide' },
      ],
    },
  ],
}

export const GalleryBlock: Block = {
  slug: 'gallery',
  labels: { singular: 'Galéria', plural: 'Galériák' },
  fields: [
    { name: 'title', label: 'Cím', type: 'text' },
    {
      name: 'images',
      label: 'Képek',
      type: 'upload',
      relationTo: 'media',
      hasMany: true,
      required: true,
    },
  ],
}

export const CallToActionBlock: Block = {
  slug: 'cta',
  labels: { singular: 'Felhívás', plural: 'Felhívások' },
  fields: [
    { name: 'title', label: 'Cím', type: 'text', required: true },
    { name: 'text', label: 'Szöveg', type: 'textarea' },
    { name: 'link', label: 'Gomb', type: 'group', fields: linkFields() },
  ],
}

export const GuestWallBlock: Block = {
  slug: 'guestWall',
  labels: { singular: 'Vendégtabló', plural: 'Vendégtablók' },
  fields: [
    { name: 'title', label: 'Cím', type: 'text', defaultValue: 'Vendégeink' },
    { name: 'intro', label: 'Bevezető', type: 'textarea' },
    {
      name: 'featuredOnly',
      label: 'Csak a kiemelt vendégek',
      type: 'checkbox',
      defaultValue: false,
    },
    { name: 'limit', label: 'Legfeljebb ennyi vendég', type: 'number', defaultValue: 100 },
  ],
}

export const NewsListBlock: Block = {
  slug: 'newsList',
  labels: { singular: 'Hírlista', plural: 'Hírlisták' },
  fields: [
    { name: 'title', label: 'Cím', type: 'text', defaultValue: 'Kapcsolódó hírek' },
    {
      name: 'tag',
      label: 'Csak ezzel a címkével',
      type: 'relationship',
      relationTo: 'tags',
    },
    { name: 'limit', label: 'Hírek száma', type: 'number', defaultValue: 3 },
  ],
}

export const TeachersBlock: Block = {
  slug: 'teachers',
  labels: { singular: 'Pedagógusok', plural: 'Pedagógusok' },
  fields: [{ name: 'title', label: 'Cím', type: 'text', defaultValue: 'Pedagógusaink' }],
}

export const QuoteBlock: Block = {
  slug: 'quote',
  labels: { singular: 'Idézet', plural: 'Idézetek' },
  fields: [
    { name: 'text', label: 'Idézet', type: 'textarea', required: true },
    { name: 'author', label: 'Ki mondta', type: 'text' },
    {
      name: 'role',
      label: 'Szerep / forrás',
      type: 'text',
      admin: { description: 'Pl. „tanító, TEDxUdvarhely”.' },
    },
  ],
}

export const VideoBlock: Block = {
  slug: 'video',
  labels: { singular: 'Videó', plural: 'Videók' },
  fields: [
    {
      name: 'url',
      label: 'YouTube- vagy Vimeo-link',
      type: 'text',
      required: true,
      validate: (value: unknown) =>
        typeof value === 'string' && /(youtube\.com|youtu\.be|vimeo\.com)\//.test(value)
          ? true
          : 'Csak YouTube- vagy Vimeo-link adható meg.',
    },
    { name: 'title', label: 'Cím', type: 'text', required: true },
    { name: 'caption', label: 'Képaláírás', type: 'text' },
    {
      name: 'poster',
      label: 'Előnézeti kép',
      type: 'upload',
      relationTo: 'media',
      admin: {
        description:
          'Nem kötelező. A videó csak kattintásra töltődik be, addig ez (vagy egy egyszerű lejátszó gomb) látszik – így a látogatótól kattintás nélkül nem megy adat a YouTube-nak.',
      },
    },
  ],
}

export const StatsBlock: Block = {
  slug: 'stats',
  labels: { singular: 'Számok', plural: 'Számok' },
  fields: [
    {
      name: 'items',
      label: 'Számok',
      type: 'array',
      minRows: 1,
      maxRows: 4,
      fields: [
        { name: 'value', label: 'Érték', type: 'text', required: true, admin: { description: 'Pl. „190+”' } },
        { name: 'label', label: 'Felirat', type: 'text', required: true },
      ],
    },
  ],
}

export const pageBlocks: Block[] = [
  RichTextBlock,
  ImageBlock,
  GalleryBlock,
  CallToActionBlock,
  GuestWallBlock,
  NewsListBlock,
  TeachersBlock,
  QuoteBlock,
  VideoBlock,
  StatsBlock,
]
