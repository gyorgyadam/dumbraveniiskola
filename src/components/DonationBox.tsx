'use client'

import { useState } from 'react'

type Props = {
  title?: string | null
  intro?: string | null
  beneficiary: string
  bank?: string | null
  account: string
  iban: string
  ibanPretty: string
  bic: string
  remittance?: string | null
  qr?: { src: string; alt: string } | null
  qrCaption?: string | null
  payLink?: { label: string; url: string } | null
  note?: string | null
}

const CopyRow = ({ label, value, copy }: { label: string; value: string; copy?: string }) => {
  const [done, setDone] = useState(false)
  return (
    <div className="donate__row">
      <dt>{label}</dt>
      <dd>
        <span>{value}</span>
        <button
          type="button"
          className="donate__copy"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(copy ?? value)
              setDone(true)
              setTimeout(() => setDone(false), 1600)
            } catch {
              /* a vágólap nem elérhető – a szöveg kijelölhető marad */
            }
          }}
          aria-label={`${label} másolása`}
        >
          {done ? 'Másolva ✓' : 'Másolás'}
        </button>
      </dd>
    </div>
  )
}

/**
 * Banki adatok másolható formában. QR-kódot csak akkor mutat, ha a bank vagy egy
 * fizetési szolgáltató által kiadott qvik-QR képet töltöttek fel – sajátot nem generál.
 */
export const DonationBox = (p: Props) => (
  <section className={`donate${p.qr ? '' : ' donate--single'}`} aria-labelledby="donate-title">
    <div className="donate__main">
      {p.title ? <h2 id="donate-title">{p.title}</h2> : null}
      {p.intro ? <p className="donate__intro">{p.intro}</p> : null}

      <dl className="donate__details">
        <CopyRow label="Kedvezményezett" value={p.beneficiary} />
        <CopyRow label="Számlaszám" value={p.account} copy={p.account.replace(/-/g, '')} />
        <CopyRow label="IBAN" value={p.ibanPretty} copy={p.iban} />
        <CopyRow label="BIC (SWIFT)" value={p.bic} />
        {p.remittance ? <CopyRow label="Közlemény" value={p.remittance} /> : null}
        {p.bank ? (
          <div className="donate__row">
            <dt>Bank</dt>
            <dd>
              <span>{p.bank}</span>
            </dd>
          </div>
        ) : null}
      </dl>

      {p.payLink ? (
        <a className="btn btn--red donate__pay" href={p.payLink.url} rel="noopener" target="_blank">
          {p.payLink.label}
        </a>
      ) : null}
      {p.note ? <p className="donate__note">{p.note}</p> : null}
    </div>

    {p.qr ? (
      <figure className="donate__qr">
        <div className="donate__code">
          <img src={p.qr.src} alt={p.qr.alt} />
        </div>
        <figcaption>
          <span>{p.qrCaption || 'Olvasd be a bankod alkalmazásával.'}</span>
        </figcaption>
      </figure>
    ) : null}
  </section>
)
