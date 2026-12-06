import type { Page } from '@/payload-types'
import { focal, mediaUrl } from '@/lib/media'
import { getGuests, getLatestNews, getTeachers } from '@/lib/queries'

import { GuestWall } from './GuestWall'
import { NewsCard } from './NewsCard'
import { RichText } from './RichText'
import { SmartLink } from './SmartLink'
import { TeachersList } from './Teachers'
import { VideoEmbed } from './VideoEmbed'
import { DonationBox } from './DonationBox'
import { embedUrl } from '@/lib/video'
import { formatAccount, formatIban, toIban } from '@/lib/hct'

type Block = NonNullable<Page['layout']>[number]

const BlockView = async ({ block }: { block: Block }) => {
  switch (block.blockType) {
    case 'richText':
      return (
        <div className="wrap block">
          <RichText data={block.content} />
        </div>
      )
    case 'image': {
      const src = mediaUrl(block.image, block.width === 'wide' ? 'hero' : 'card')
      if (!src) return null
      const alt = typeof block.image === 'object' ? block.image?.alt || '' : ''
      return (
        <div className={`${block.width === 'wide' ? 'wrap' : 'narrow'} block`}>
          <figure className="figure">
            <img src={src} alt={alt} style={{ objectPosition: focal(block.image) }} />
            {block.caption ? <figcaption>{block.caption}</figcaption> : null}
          </figure>
        </div>
      )
    }
    case 'gallery':
      return (
        <div className="wrap block">
          {block.title ? <h2 style={{ marginBottom: 16 }}>{block.title}</h2> : null}
          <div className="gallery">
            {(block.images || []).map((img, i) => {
              const src = mediaUrl(img, 'card')
              if (!src) return null
              const alt = typeof img === 'object' ? img?.alt || '' : ''
              return <img key={i} src={src} alt={alt} loading="lazy" />
            })}
          </div>
        </div>
      )
    case 'cta':
      return (
        <div className="wrap block">
          <div className="cta">
            <div>
              <h2>{block.title}</h2>
              {block.text ? <p>{block.text}</p> : null}
            </div>
            {block.link?.label ? <SmartLink link={block.link} className="btn btn--red" /> : null}
          </div>
        </div>
      )
    case 'guestWall': {
      const guests = await getGuests({
        limit: block.limit ?? 100,
        featuredOnly: Boolean(block.featuredOnly),
      })
      return (
        <div className="wrap block">
          <div className="sec-head">
            <div>
              {block.title ? <h2>{block.title}</h2> : null}
              <span className="stitch" aria-hidden="true" />
            </div>
          </div>
          {block.intro ? <p style={{ maxWidth: 680, marginTop: 0 }}>{block.intro}</p> : null}
          <GuestWall guests={guests} />
        </div>
      )
    }
    case 'newsList': {
      const tagId = typeof block.tag === 'object' ? block.tag?.id : block.tag
      const news = await getLatestNews(block.limit ?? 3, tagId)
      if (!news.length) return null
      return (
        <div className="wrap block">
          {block.title ? <h2 style={{ marginBottom: 20 }}>{block.title}</h2> : null}
          <div className="grid">
            {news.map((n) => (
              <NewsCard key={n.id} item={n} />
            ))}
          </div>
        </div>
      )
    }
    case 'teachers': {
      const teachers = await getTeachers()
      return (
        <div className="wrap block">
          <div className="sec-head">
            <div>
              {block.title ? <h2>{block.title}</h2> : null}
              <span className="stitch" aria-hidden="true" />
            </div>
          </div>
          <TeachersList teachers={teachers} />
        </div>
      )
    }
    case 'quote':
      return (
        <div className="wrap block">
          <figure className="quote">
            <blockquote>{block.text}</blockquote>
            {block.author ? (
              <figcaption>
                <span className="stitch" aria-hidden="true" />
                <b>{block.author}</b>
                {block.role ? <span>{block.role}</span> : null}
              </figcaption>
            ) : null}
          </figure>
        </div>
      )
    case 'video': {
      const src = embedUrl(block.url)
      if (!src) return null
      return (
        <div className="wrap block">
          <figure className="figure">
            <VideoEmbed src={src} title={block.title} poster={mediaUrl(block.poster, 'card')} />
            {block.caption ? <figcaption>{block.caption}</figcaption> : null}
          </figure>
        </div>
      )
    }
    case 'stats':
      if (!block.items?.length) return null
      return (
        <div className="wrap block">
          <div className="stats">
            {block.items.map((s, i) => (
              <div key={s.id || i}>
                <b>{s.value}</b>
                <span>{s.label}</span>
              </div>
            ))}
          </div>
        </div>
      )
    case 'donation': {
      const iban = toIban(block.account)
      if (!iban) return null
      const qrSrc = mediaUrl(block.qrImage, 'card')
      return (
        <div className="wrap block">
          <DonationBox
            title={block.title}
            intro={block.intro}
            beneficiary={block.beneficiary}
            bank={block.bank}
            account={formatAccount(block.account)}
            iban={iban}
            ibanPretty={formatIban(iban)}
            bic={block.bic.trim().toUpperCase()}
            remittance={block.remittance}
            qr={
              qrSrc
                ? { src: qrSrc, alt: `qvik-QR-kód: átutalás – ${block.beneficiary}` }
                : null
            }
            qrCaption={block.qrCaption}
            payLink={
              block.payLinkUrl && block.payLinkLabel
                ? { label: block.payLinkLabel, url: block.payLinkUrl }
                : null
            }
            note={block.note}
          />
        </div>
      )
    }
    default:
      return null
  }
}

export const Blocks = ({ blocks }: { blocks?: Page['layout'] }) => (
  <>
    {(blocks || []).map((b, i) => (
      <BlockView key={b.id || i} block={b} />
    ))}
  </>
)
