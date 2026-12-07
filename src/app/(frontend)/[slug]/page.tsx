import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { Blocks } from '@/components/Blocks'
import { mediaUrl } from '@/lib/media'
import { isPreview, payloadClient } from '@/lib/payload'
import { getGlobals } from '@/lib/queries'
import { pageMetadata, stripSiteSuffix } from '@/lib/seo'

type Props = { params: Promise<{ slug: string }> }

const getPage = async (slug: string) => {
  const payload = await payloadClient()
  const draft = await isPreview()
  const res = await payload.find({
    collection: 'pages',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 2,
    draft,
    overrideAccess: draft,
  })
  return res.docs[0] || null
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = await getPage((await params).slug)
  if (!page) return {}
  const { home, settings } = await getGlobals()
  return pageMetadata({
    title: stripSiteSuffix(page.meta?.title, settings.siteName || undefined) || page.title,
    description: page.meta?.description || page.intro,
    path: `/${page.slug}`,
    images: [page.meta?.image, page.heroImage],
    fallbackImage: home.hero?.image,
    siteName: settings.siteName,
  })
}

export default async function Page({ params }: Props) {
  const page = await getPage((await params).slug)
  if (!page) notFound()
  const hero = mediaUrl(page.heroImage, 'hero')
  return (
    <>
      <section
        className="page-head"
        style={
          hero
            ? {
                backgroundImage: `linear-gradient(90deg, rgba(28,40,30,.88), rgba(28,40,30,.55)), url(${hero})`,
              }
            : undefined
        }
      >
        <div className="wrap page-head__inner">
          {page.eyebrow ? <span className="eyebrow">{page.eyebrow}</span> : null}
          <h1>{page.title}</h1>
          {page.intro ? <p>{page.intro}</p> : null}
        </div>
        <div className="hero__stitch" aria-hidden="true" />
      </section>
      <div style={{ paddingBottom: 48 }}>
        <Blocks blocks={page.layout} />
      </div>
    </>
  )
}
