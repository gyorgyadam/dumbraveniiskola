/**
 * MNB QR-kód szabvány (HCT, „átutalás indítására szolgáló QR-kód”).
 * A kedvezményezett készíti; a fizető a bankappjával beolvassa, és a kitöltött
 * átutalást jóváhagyja. Szerződés és közvetítő nélkül működik, minden magyar
 * banki alkalmazás köteles beolvasni (2024. szeptember 1. óta).
 *
 * Formátum: 17 mező, mindegyik után LF; az üres mezők is szerepelnek.
 * Forrás: MNB, „Útmutató a QR-kód alkalmazásához az azonnali fizetési rendszerben”.
 */

const WEIGHTS = [9, 7, 3, 1]

/** A magyar számlaszám 8-as blokkjainak ellenőrző számjegye (9-7-3-1 súlyozás). */
const blockOk = (digits: string) =>
  digits.split('').reduce((sum, d, i) => sum + Number(d) * WEIGHTS[i % 4], 0) % 10 === 0

/** „11763426-73037880-00000000” → 24 számjegy, vagy null, ha érvénytelen. */
export const normalizeAccount = (input: string): string | null => {
  const digits = input.replace(/[\s-]/g, '')
  if (!/^\d{16}(\d{8})?$/.test(digits)) return null
  const full = digits.padEnd(24, '0')
  return blockOk(full.slice(0, 8)) && blockOk(full.slice(8)) ? full : null
}

/** Magyar számlaszám → IBAN (HUkk + 24 számjegy). */
export const toIban = (account: string): string | null => {
  const bban = normalizeAccount(account)
  if (!bban) return null
  // H = 17, U = 30; a végére „00” kerül, majd 98 − (mod 97).
  const check = 98 - Number(BigInt(`${bban}173000`) % 97n)
  return `HU${String(check).padStart(2, '0')}${bban}`
}

/** Olvasható forma: „HU41 1176 3426 …” */
export const formatIban = (iban: string) => iban.replace(/(.{4})/g, '$1 ').trim()

/** Olvasható forma: „11763426-73037880-00000000” */
export const formatAccount = (account: string) => {
  const d = normalizeAccount(account)
  return d ? d.match(/.{8}/g)!.join('-') : account
}

/** Érvényesség vége: YYYYMMDDhhmmss+Z, budapesti idő szerint. */
export const validityString = (date: Date): string => {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/Budapest',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hourCycle: 'h23',
      timeZoneName: 'shortOffset',
    })
      .formatToParts(date)
      .map((p) => [p.type, p.value]),
  )
  const offset = Number(String(parts.timeZoneName).replace('GMT', '') || 0)
  return `${parts.year}${parts.month}${parts.day}${parts.hour}${parts.minute}${parts.second}+${offset}`
}

/** Csak az MNB által engedett karakterek: alap ASCII és magyar ékezetes betűk. */
const clean = (s: string, max: number) =>
  s
    .replace(/[^\x20-\x7EáéíóöőúüűÁÉÍÓÖŐÚÜŰ]/g, '')
    .trim()
    .slice(0, max)

export type HctInput = {
  bic: string
  name: string
  iban: string
  /** Forintban; üresen hagyva az adományozó maga írja be az összeget. */
  amount?: number | null
  remittance?: string | null
  validUntil: Date
}

export const hctPayload = ({ bic, name, iban, amount, remittance, validUntil }: HctInput): string => {
  const fields = [
    'HCT',
    '001',
    '1',
    bic.trim().toUpperCase(),
    clean(name, 70),
    iban.replace(/\s/g, '').toUpperCase(),
    amount && amount > 0 ? `HUF${String(Math.round(amount)).padStart(12, '0')}` : '',
    validityString(validUntil),
    '', // fizetési helyzet azonosító
    remittance ? clean(remittance, 70) : '',
    '', '', '', '', '', '', '', // bolt, eszköz, számla, ügyfél, tranzakció, hűség, NAV
  ]
  return fields.map((f) => `${f}\n`).join('')
}
