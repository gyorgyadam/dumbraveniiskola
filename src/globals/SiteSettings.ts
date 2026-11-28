import type { GlobalConfig } from 'payload'

import { anyone, authenticated } from '../access'
import { linkFields } from '../fields/link'

export const SiteSettings: GlobalConfig = {
  slug: 'settings',
  label: 'Beállítások',
  admin: { group: 'Oldalfelépítés' },
  access: { read: anyone, update: authenticated },
  fields: [
    { name: 'siteName', label: 'Oldal neve', type: 'text', defaultValue: 'Dumbravéni Iskola' },
    { name: 'tagline', label: 'Alcím (keresőknek)', type: 'text' },
    {
      name: 'draftBanner',
      label: 'Munkaváltozat-sáv szövege',
      type: 'text',
      admin: { description: 'Ha ki van töltve, az oldal tetején megjelenik (élesítés előtt).' },
    },
    {
      name: 'contact',
      label: 'Elérhetőség',
      type: 'group',
      fields: [
        { name: 'address', label: 'Cím', type: 'textarea' },
        { name: 'email', label: 'E-mail', type: 'email' },
        { name: 'phone', label: 'Telefon', type: 'text' },
        { name: 'facebook', label: 'Facebook-oldal', type: 'text' },
      ],
    },
    {
      name: 'partners',
      label: 'Fenntartó és támogatók (lábléc)',
      type: 'array',
      fields: [
        { name: 'role', label: 'Szerep', type: 'text', required: true },
        { name: 'name', label: 'Név', type: 'text', required: true },
        { name: 'logo', label: 'Logó', type: 'upload', relationTo: 'media' },
        { name: 'url', label: 'Weboldal', type: 'text' },
      ],
    },
    {
      name: 'footerLinks',
      label: 'Lábléc-hivatkozások',
      type: 'array',
      fields: linkFields(),
    },
  ],
}
