import type { Block } from 'payload'

import { linkFields } from '../fields/link'
import { normalizeAccount } from '../lib/hct'
import { embedFor } from '../lib/video'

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
      name: 'source',
      label: 'Honnan?',
      type: 'radio',
      defaultValue: 'link',
      options: [
        { label: 'Link (YouTube, Vimeo, Facebook)', value: 'link' },
        { label: 'Feltöltött videó (Videótár)', value: 'upload' },
      ],
      admin: { layout: 'horizontal' },
    },
    {
      name: 'url',
      label: 'Videó linkje',
      type: 'text',
      admin: {
        condition: (_, siblingData) => siblingData?.source !== 'upload',
        description:
          'YouTube, Vimeo vagy Facebook. Facebooknál a legjobb a videó saját linkje ' +
          '(jobb klikk a videón → „Videó URL-jének másolása”), de egy nyilvános bejegyzés linkje is működik.',
      },
      validate: (value: unknown, { siblingData }: { siblingData: Partial<{ source: string }> }) => {
        if (siblingData?.source === 'upload') return true
        if (typeof value !== 'string' || !value.trim()) return 'Add meg a videó linkjét.'
        return embedFor(value)
          ? true
          : 'Ezt a linket nem tudom beágyazni. YouTube-, Vimeo- vagy Facebook-videó (vagy nyilvános Facebook-bejegyzés) linkje kell.'
      },
    },
    {
      name: 'file',
      label: 'Videó',
      type: 'upload',
      relationTo: 'videos',
      admin: {
        condition: (_, siblingData) => siblingData?.source === 'upload',
        description:
          'Válassz a Videótárból, vagy tölts fel újat (MP4, legfeljebb 200 MB). ' +
          'A nyilvános oldalon csak „Nyilvánosan megjelenhet” jelölésű videó látszik.',
      },
      validate: (value: unknown, { siblingData }: { siblingData: Partial<{ source: string }> }) =>
        siblingData?.source !== 'upload' || value ? true : 'Válassz vagy tölts fel egy videót.',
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
          'Nem kötelező. Linkes videónál a videó csak kattintásra töltődik be, addig ez (vagy egy egyszerű lejátszó gomb) látszik – így a látogatótól kattintás nélkül nem megy adat a YouTube-nak vagy a Facebooknak. Feltöltött videónál ez a nyitókép.',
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
  labels: { singular: 'Adomány (banki adatok)', plural: 'Adomány (banki adatok)' },
  fields: [
    { name: 'title', label: 'Cím', type: 'text', defaultValue: 'Támogass átutalással' },
    {
      name: 'intro',
      label: 'Bevezető',
      type: 'textarea',
      defaultValue: 'Az adatokat egy kattintással kimásolhatod, és beillesztheted a bankod alkalmazásába.',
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
      name: 'qrImage',
      label: 'qvik-QR kép (nem kötelező)',
      type: 'upload',
      relationTo: 'media',
      admin: {
        description:
          'Csak a bank vagy egy fizetési szolgáltató (pl. SimplePay, Barion) által kiadott qvik-QR tölthető fel. Saját készítésű QR-kódot a bankappok 2024. szeptember 1. óta nem fogadnak el.',
      },
    },
    { name: 'qrCaption', label: 'Felirat a QR-kód alatt', type: 'text' },
    {
      type: 'row',
      fields: [
        {
          name: 'payLinkLabel',
          label: 'Fizetési link felirata',
          type: 'text',
          admin: { description: 'Pl. „Adományozok bankkártyával”.' },
        },
        {
          name: 'payLinkUrl',
          label: 'Fizetési link (URL)',
          type: 'text',
          admin: { description: 'A fizetési szolgáltató adományoldala (SimplePay, Barion, PayPal stb.).' },
          validate: (value: unknown) =>
            !value || (typeof value === 'string' && /^https:\/\//.test(value)) ? true : 'https:// kezdetű címet adj meg.',
        },
      ],
    },
    {
      name: 'note',
      label: 'Megjegyzés a doboz alján',
      type: 'textarea',
      admin: { description: 'Nem kötelező. Pl. adószám az 1%-hoz, keresztszülő-befizetés közleménye.' },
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
