import type { Block } from 'payload'

import { linkFields } from '../fields/link'
import { normalizeAccount } from '../lib/hct'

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

export const DonationBlock: Block = {
  slug: 'donation',
  labels: { singular: 'Adomány (QR-kód)', plural: 'Adomány (QR-kód)' },
  fields: [
    { name: 'title', label: 'Cím', type: 'text', defaultValue: 'Támogass egy QR-kóddal' },
    {
      name: 'intro',
      label: 'Bevezető',
      type: 'textarea',
      defaultValue:
        'Válassz összeget, és olvasd be a QR-kódot a bankod mobilalkalmazásával: az átutalás adatai maguktól kitöltődnek.',
    },
    {
      type: 'row',
      fields: [
        {
          name: 'beneficiary',
          label: 'Kedvezményezett',
          type: 'text',
          required: true,
          defaultValue: 'Moldvai Értékekért és Közösségekért Alapítvány',
          maxLength: 70,
        },
        { name: 'bank', label: 'Bank neve', type: 'text', defaultValue: 'OTP Bank' },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'account',
          label: 'Számlaszám',
          type: 'text',
          required: true,
          admin: { description: '16 vagy 24 jegyű magyar számlaszám. Az IBAN-t az oldal számolja ki belőle.' },
          validate: (value: unknown) =>
            typeof value === 'string' && normalizeAccount(value)
              ? true
              : 'Érvénytelen számlaszám (az ellenőrző számjegy nem stimmel).',
        },
        {
          name: 'bic',
          label: 'BIC (SWIFT)',
          type: 'text',
          required: true,
          defaultValue: 'OTPVHUHB',
          validate: (value: unknown) =>
            typeof value === 'string' && /^[A-Z0-9]{8}([A-Z0-9]{3})?$/i.test(value.trim())
              ? true
              : 'A BIC 8 vagy 11 karakter.',
        },
      ],
    },
    {
      name: 'remittance',
      label: 'Közlemény',
      type: 'text',
      defaultValue: 'Dumbravén adomány',
      maxLength: 70,
    },
    {
      name: 'amounts',
      label: 'Felkínált összegek (Ft)',
      type: 'array',
      labels: { singular: 'Összeg', plural: 'Összegek' },
      defaultValue: [{ value: 2000 }, { value: 5000 }, { value: 10000 }, { value: 20000 }],
      fields: [{ name: 'value', label: 'Összeg (Ft)', type: 'number', required: true, min: 100 }],
    },
    {
      name: 'allowCustom',
      label: '„Más összeg” lehetőség',
      type: 'checkbox',
      defaultValue: true,
    },
    {
      name: 'note',
      label: 'Megjegyzés a doboz alján',
      type: 'textarea',
      admin: { description: 'Nem kötelező. Pl. adóigazolás, keresztszülő-befizetés közleménye.' },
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
  DonationBlock,
]
