import type { Metadata } from 'next'

import { GuestWall } from '@/components/GuestWall'
import { NewsCard } from '@/components/NewsCard'
import { SmartLink } from '@/components/SmartLink'
import { TeachersList } from '@/components/Teachers'
import { focal, mediaUrl } from '@/lib/media'
import { getGlobals, getGuests, getLatestNews, getTeachers } from '@/lib/queries'
import { absoluteUrl, DEFAULT_SITE_NAME, jsonLd, pageMetadata, siteUrl } from '@/lib/seo'

export async function generateMetadata(): Promise<Metadata> {
  const { home, settings } = await getGlobals()
  const name = settings.siteName || DEFAULT_SITE_NAME
  return pageMetadata({
    title: name,
    absoluteTitle: true,
    description: settings.tagline || home.hero?.text,
    path: '/',
    images: [home.hero?.image],
    siteName: name,
  })
}

/** Szervezet-leírás a keresőknek (név, cím, Facebook-oldal). */
const organizationLd = (settings: Awaited<ReturnType<typeof getGlobals>>['settings']) => ({
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: settings.siteName || DEFAULT_SITE_NAME,
  url: siteUrl(),
  logo: absoluteUrl('/apple-icon.png'),
  description: settings.tagline || undefined,
  email: settings.contact?.email || undefined,
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Dumbrăveni',
    addressRegion: 'Bacău',
    addressCountry: 'RO',
  },
  sameAs: [settings.contact?.facebook].filter(Boolean),
})

export default async function HomePage() {
  const { home, settings } = await getGlobals()
  const hero = home.hero
  const heroImg = mediaUrl(hero?.image, 'hero')
  const [news, guests, teachers] = await Promise.all([
    getLatestNews(home.news?.limit ?? 3),
    getGuests({ limit: home.guests?.limit ?? 8, featuredOnly: true }),
    home.showTeachers ? getTeachers() : Promise.resolve([]),
  ])

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd(organizationLd(settings))}
      />
      <section
        className="hero"
        style={
          heroImg
            ? {
                backgroundImage: `linear-gradient(90deg, rgba(28,40,30,.86) 0%, rgba(28,40,30,.62) 55%, rgba(28,40,30,.25) 100%), url(${heroImg})`,
                backgroundPosition: focal(hero?.image),
              }
            : undefined
        }
      >
        <div className="wrap hero__inner">
          {hero?.eyebrow ? <span className="eyebrow">{hero.eyebrow}</span> : null}
          <h1>{hero?.title}</h1>
          {hero?.text ? <p>{hero.text}</p> : null}
          {hero?.buttons?.length ? (
            <div className="row" style={{ marginTop: 6 }}>
              {hero.buttons.map((b, i) => (
                <SmartLink
                  key={b.id}
                  link={b}
                  className={`btn ${i === 0 ? 'btn--light' : 'btn--ghost'}`}
                />
              ))}
            </div>
          ) : null}
          {hero?.imageCaption ? <span className="hero__caption">{hero.imageCaption}</span> : null}
        </div>
        <div className="hero__stitch" aria-hidden="true" />
      </section>

      {home.pillars?.length ? (
        <section className="wrap band">
          <div className="grid">
            {home.pillars.map((p) => {
              const img = mediaUrl(p.image, 'card')
              return (
                <article className="card" key={p.id}>
                  {img ? (
                    <img
                      className="card__img"
                      src={img}
                      alt=""
                      style={{ objectPosition: focal(p.image) }}
                    />
                  ) : (
                    <div className="card__ph" />
                  )}
                  <div className="card__body">
                    <h2>{p.title}</h2>
                    {p.text ? <p>{p.text}</p> : null}
                    {p.link?.label ? <SmartLink link={p.link} className="more" /> : null}
                  </div>
                </article>
              )
            })}
          </div>
        </section>
      ) : null}

      {home.stats?.length ? (
        <section className="wrap">
          <div className="stats">
            {home.stats.map((s) => (
              <div key={s.id}>
                <b>{s.value}</b>
                <span>{s.label}</span>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {guests.length ? (
        <section className="wrap band">
          <div className="sec-head">
            <div>
              {home.guests?.eyebrow ? <span className="label">{home.guests.eyebrow}</span> : null}
              {home.guests?.title ? <h2>{home.guests.title}</h2> : null}
              <span className="stitch" aria-hidden="true" />
            </div>
            {home.guests?.link?.label ? (
              <SmartLink link={home.guests.link} className="more" />
            ) : null}
          </div>
          <GuestWall guests={guests} />
        </section>
      ) : null}

      {news.length ? (
        <section className="sand">
          <div className="wrap band">
            <div className="sec-head">
              <h2>{home.news?.title || 'Legfrissebb hírek'}</h2>
              <SmartLink link={{ type: 'news', label: 'Összes hír →' }} className="more" />
            </div>
            <div className="grid">
              {news.map((n) => (
                <NewsCard key={n.id} item={n} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {teachers.length ? (
        <section className="wrap band">
          <div className="sec-head">
            <div>
              <h2>Pedagógusaink</h2>
              <span className="stitch" aria-hidden="true" />
            </div>
          </div>
          <TeachersList teachers={teachers} />
        </section>
      ) : null}

      {home.support?.title ? (
        <section className="support">
          <div className="wrap support__inner">
            <div>
              <h2>{home.support.title}</h2>
              {home.support.text ? <p>{home.support.text}</p> : null}
            </div>
            {home.support.link?.label ? (
              <SmartLink link={home.support.link} className="btn btn--light" />
            ) : null}
          </div>
        </section>
      ) : null}
    </>
  )
}
