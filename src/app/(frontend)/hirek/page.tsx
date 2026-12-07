import type { Metadata } from 'next'
import Link from 'next/link'
import type { Where } from 'payload'

import { NewsCard } from '@/components/NewsCard'
import { payloadClient } from '@/lib/payload'
import { getGlobals } from '@/lib/queries'
import { pageMetadata } from '@/lib/seo'

type Props = { searchParams: Promise<{ cimke?: string; oldal?: string }> }

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { cimke, oldal } = await searchParams
  const page = Math.max(1, Number(oldal) || 1)
  const { home, settings } = await getGlobals()
  let tagName: string | undefined
  if (cimke) {
    const payload = await payloadClient()
    const res = await payload.find({
      collection: 'tags',
      where: { slug: { equals: cimke } },
      limit: 1,
    })
    tagName = res.docs[0]?.name
  }
  // A kanonikus URL csak az érvényes címkét és a 2. oldaltól az oldalszámot tartja meg.
  const qs = new URLSearchParams({
    ...(tagName && cimke ? { cimke } : {}),
    ...(page > 1 ? { oldal: String(page) } : {}),
  }).toString()
  return pageMetadata({
    title: tagName ? `Hírek – ${tagName}` : page > 1 ? `Hírek – ${page}. oldal` : 'Hírek',
    description: 'Hírek és beszámolók a Dumbravéni Magyar Ház életéből.',
    path: `/hirek${qs ? `?${qs}` : ''}`,
    fallbackImage: home.hero?.image,
    siteName: settings.siteName,
  })
}

export default async function NewsIndex({ searchParams }: Props) {
  const { cimke, oldal } = await searchParams
  const page = Math.max(1, Number(oldal) || 1)
  const payload = await payloadClient()
  const tags = await payload.find({ collection: 'tags', sort: 'name', limit: 50 })
  const activeTag = cimke ? tags.docs.find((t) => t.slug === cimke) : undefined
  const where: Where = { _status: { equals: 'published' } }
  if (activeTag) where.tags = { in: [activeTag.id] }
  const res = await payload.find({
    collection: 'news',
    where,
    sort: '-publishedAt',
    limit: 12,
    page,
    depth: 1,
  })
  const qs = (p: number) =>
    `/hirek?${new URLSearchParams({ ...(cimke ? { cimke } : {}), oldal: String(p) })}`

  return (
    <>
      <section className="page-head">
        <div className="wrap page-head__inner">
          <span className="eyebrow">Dumbravéni Magyar Ház</span>
          <h1>{activeTag ? `Hírek – ${activeTag.name}` : 'Hírek'}</h1>
        </div>
        <div className="hero__stitch" aria-hidden="true" />
      </section>
      <section className="wrap band">
        {tags.docs.length ? (
          <nav className="tags" aria-label="Címkék" style={{ marginBottom: 28 }}>
            <Link href="/hirek" aria-current={!activeTag ? 'page' : undefined}>
              Összes
            </Link>
            {tags.docs.map((t) => (
              <Link
                key={t.id}
                href={`/hirek?cimke=${t.slug}`}
                aria-current={activeTag?.id === t.id ? 'page' : undefined}
              >
                {t.name}
              </Link>
            ))}
          </nav>
        ) : null}
        {res.docs.length ? (
          <div className="grid">
            {res.docs.map((n) => (
              <NewsCard key={n.id} item={n} />
            ))}
          </div>
        ) : (
          <p className="empty">Még nincs megjelent hír.</p>
        )}
        {res.totalPages > 1 ? (
          <div className="pager">
            {res.hasPrevPage ? <Link href={qs(page - 1)}>← Újabb hírek</Link> : <span />}
            {res.hasNextPage ? <Link href={qs(page + 1)}>Korábbi hírek →</Link> : <span />}
          </div>
        ) : null}
      </section>
    </>
  )
}
