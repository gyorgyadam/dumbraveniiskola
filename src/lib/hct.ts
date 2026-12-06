/**
 * Magyar bankszámlaszám-segédfüggvények: ellenőrzés, IBAN-számítás, formázás.
 *
 * Megjegyzés: saját QR-kódot az átutaláshoz nem generálunk. A régi (2019-es)
 * MNB QR-formátumot 2024. szeptember 1. óta egyetlen bankapp sem olvassa be, az
 * új qvik-QR-t pedig csak GIRO-szerződéses fizetési szolgáltató állíthat elő.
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
