import type { Setting } from '@/payload-types'
import { mediaUrl } from '@/lib/media'

import { SmartLink } from './SmartLink'

export const Footer = ({ settings }: { settings: Setting }) => {
  const c = settings.contact
  return (
    <footer className="site-footer">
      <div className="weave" aria-hidden="true" />
      <div className="wrap site-footer__grid">
        <div>
          <b className="site-footer__name">{settings.siteName || 'Dumbravéni Magyar Ház'}</b>
          {c?.address ? <div className="address">{c.address}</div> : null}
          {c?.email ? (
            <div>
              <a href={`mailto:${c.email}`}>{c.email}</a>
            </div>
          ) : null}
          {c?.phone ? <div>{c.phone}</div> : null}
        </div>
        <div>
          {settings.partners?.map((p) => {
            const logo = mediaUrl(p.logo, 'thumbnail') || mediaUrl(p.logo)
            const inner = (
              <>
                <b style={{ display: 'block' }}>{p.role}</b>
                <span>{p.name}</span>
                {logo ? (
                  <div className="partner__logo">
                    <img src={logo} alt={p.name} />
                  </div>
                ) : null}
              </>
            )
            return (
              <div className="partner" key={p.id}>
                {p.url ? (
                  <a href={p.url} rel="noopener noreferrer" target="_blank">
                    {inner}
                  </a>
                ) : (
                  inner
                )}
              </div>
            )
          })}
        </div>
        <div>
          {settings.footerLinks?.map((l) => (
            <div key={l.id}>
              <SmartLink link={l} />
            </div>
          ))}
          {c?.facebook ? (
            <div>
              <a href={c.facebook} rel="noopener noreferrer" target="_blank">
                Facebook
              </a>
            </div>
          ) : null}
        </div>
      </div>
    </footer>
  )
}
