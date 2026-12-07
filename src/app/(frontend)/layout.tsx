import type { Metadata } from 'next'
import React from 'react'

import { Footer } from '@/components/Footer'
import { Header } from '@/components/Header'
import { getGlobals } from '@/lib/queries'
import { DEFAULT_SITE_NAME, pageMetadata, siteUrl } from '@/lib/seo'

// Saját kiszolgálású betűk (nincs Google Fonts-kérés a látogatók felől).
import '@fontsource-variable/inter/index.css'
import '@fontsource/roboto-slab/latin-500.css'
import '@fontsource/roboto-slab/latin-ext-500.css'
import '@fontsource/roboto-slab/latin-700.css'
import '@fontsource/roboto-slab/latin-ext-700.css'
import './globals.css'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const { settings, home } = await getGlobals()
  const name = settings.siteName || DEFAULT_SITE_NAME
  // Alapértékek azokra az útvonalakra, amelyek nem adnak meg sajátot (pl. 404).
  const base = pageMetadata({
    title: name,
    absoluteTitle: true,
    description: settings.tagline,
    path: '/',
    fallbackImage: home.hero?.image,
    siteName: name,
  })
  return {
    ...base,
    metadataBase: new URL(siteUrl()),
    title: { default: name, template: `%s – ${name}` },
    alternates: { types: base.alternates?.types },
  }
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { nav, settings } = await getGlobals()
  return (
    <html lang="hu">
      <body>
        <Header nav={nav} settings={settings} />
        <main>{children}</main>
        <Footer settings={settings} />
      </body>
    </html>
  )
}
