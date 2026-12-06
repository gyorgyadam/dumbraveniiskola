'use client'

import QRCode from 'qrcode'
import { useEffect, useState } from 'react'

import { hctPayload } from '@/lib/hct'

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
  amounts: number[]
  allowCustom: boolean
  note?: string | null
}

const huf = (n: number) => `${n.toLocaleString('hu-HU')} Ft`

/** Érvényesség: 30 nap a megjelenítéstől (ha valaki elmenti a képet, egy hónapig használható). */
const VALID_DAYS = 30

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

export const DonationBox = (p: Props) => {
  const [choice, setChoice] = useState<number | 'custom' | null>(p.amounts[1] ?? p.amounts[0] ?? null)
  const [custom, setCustom] = useState('')
  const [svg, setSvg] = useState<string | null>(null)
  const [png, setPng] = useState<string | null>(null)

  const amount = choice === 'custom' ? Number(custom.replace(/\D/g, '')) || null : choice

  useEffect(() => {
    let alive = true
    // Az érvényesség a megjelenítés pillanatától számít, ezért itt, a hatásban számoljuk.
    const payload = hctPayload({
      bic: p.bic,
      name: p.beneficiary,
      iban: p.iban,
      amount,
      remittance: p.remittance,
      validUntil: new Date(Date.now() + VALID_DAYS * 86_400_000),
    })
    const opts = { errorCorrectionLevel: 'M' as const, margin: 2, color: { dark: '#1f1d1b', light: '#ffffff' } }
    QRCode.toString(payload, { ...opts, type: 'svg' }).then((s) => alive && setSvg(s))
    QRCode.toDataURL(payload, { ...opts, width: 720 }).then((u) => alive && setPng(u))
    return () => {
      alive = false
    }
  }, [p.bic, p.beneficiary, p.iban, amount, p.remittance])

  return (
    <section className="donate" aria-labelledby="donate-title">
      <div className="donate__main">
        {p.title ? <h2 id="donate-title">{p.title}</h2> : null}
        {p.intro ? <p className="donate__intro">{p.intro}</p> : null}

        <fieldset className="donate__amounts">
          <legend>Összeg</legend>
          {p.amounts.map((a) => (
            <button
              key={a}
              type="button"
              className="donate__chip"
              aria-pressed={choice === a}
              onClick={() => setChoice(a)}
            >
              {huf(a)}
            </button>
          ))}
          {p.allowCustom ? (
            <button
              type="button"
              className="donate__chip"
              aria-pressed={choice === 'custom'}
              onClick={() => setChoice('custom')}
            >
              Más összeg
            </button>
          ) : null}
          <button
            type="button"
            className="donate__chip donate__chip--plain"
            aria-pressed={choice === null}
            onClick={() => setChoice(null)}
          >
            Majd a bankappban írom be
          </button>
        </fieldset>

        {choice === 'custom' ? (
          <label className="donate__custom">
            <span>Összeg forintban</span>
            <input
              inputMode="numeric"
              autoComplete="off"
              placeholder="pl. 15 000"
              value={custom}
              onChange={(e) => setCustom(e.target.value.replace(/[^\d\s]/g, ''))}
            />
          </label>
        ) : null}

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
        {p.note ? <p className="donate__note">{p.note}</p> : null}
      </div>

      <figure className="donate__qr">
        <div
          className="donate__code"
          role="img"
          aria-label={`QR-kód: átutalás ${amount ? huf(amount) : 'tetszőleges összeggel'} – ${p.beneficiary}`}
          dangerouslySetInnerHTML={svg ? { __html: svg } : undefined}
        />
        <figcaption>
          <b>{amount ? huf(amount) : 'Tetszőleges összeg'}</b>
          <span>Nyisd meg a bankod appját, válaszd a QR-kódos fizetést/beolvasást, és olvasd be a kódot.</span>
          <span className="donate__mobile">
            Telefonon nézed? Mentsd el a képet, és ha a bankappod engedi, a beolvasásnál válaszd ki a
            galériából – vagy másold ki a számlaszámot.
          </span>
          {png ? (
            <a className="btn btn--light donate__save" href={png} download="dumbraven-adomany-qr.png">
              QR-kód mentése képként
            </a>
          ) : null}
        </figcaption>
      </figure>
    </section>
  )
}
