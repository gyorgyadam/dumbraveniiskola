import Link from 'next/link'

import type { Navigation, Setting } from '@/payload-types'

import { SmartLink } from './SmartLink'

type Props = { nav: Navigation; settings: Setting }

export const Header = ({ nav, settings }: Props) => (
  <>
    {settings.draftBanner ? <div className="draft-banner">{settings.draftBanner}</div> : null}
    <header className="site-header">
      <div className="wrap site-header__inner">
        <Link href="/" className="brand">
          {settings.siteName || 'Dumbravéni Magyar Ház'}
          <span className="stitch" aria-hidden="true" />
        </Link>
        <nav aria-label="Főmenü" className="nav">
          {nav.items?.map((item) => (
            <div className="nav__item" key={item.id}>
              <SmartLink link={item} className="nav__link" />
              {item.children && item.children.length > 0 ? (
                <div className="nav__sub">
                  {item.children.map((child) => (
                    <SmartLink key={child.id} link={child} />
                  ))}
                </div>
              ) : null}
            </div>
          ))}
          {nav.cta?.label ? <SmartLink link={nav.cta} className="btn btn--red" /> : null}
        </nav>
      </div>
    </header>
  </>
)
