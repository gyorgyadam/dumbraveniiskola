import type { Metadata } from 'next'
import React from 'react'

import { Footer } from '@/components/Footer'
import { Header } from '@/components/Header'
import { getGlobals } from '@/lib/queries'

// Saját kiszolgálású betűk (nincs Google Fonts-kérés a látogatók felől).
import '@fontsource-variable/inter/index.css'
import '@fontsource/roboto-slab/latin-500.css'
import '@fontsource/roboto-slab/latin-ext-500.css'
import '@fontsource/roboto-slab/latin-700.css'
import '@fontsource/roboto-slab/latin-ext-700.css'
import './globals.css'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getGlobals()
  const name = settings.siteName || 'Dumbravéni Magyar Ház'
  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'),
    title: { default: name, template: `%s – ${name}` },
    description: settings.tagline || undefined,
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
