/**
 * Glokális vendégek ↔ beszámoló-hírek automatikus párosítása. Tiszta függvények,
 * adatbázis nélkül – a szkript (src/scripts/link-guests.ts) ezekből dolgozik.
 */

export type GuestLite = { id: number | string; name: string; date?: string | null; hasNews: boolean }
export type NewsLite = { id: number | string; title: string; date: string; status: string; text: string }
export type Match = { guest: GuestLite; news: NewsLite | null; candidates: number; reason: string }

/** Ennyi napon belüli hírt fogadunk el, ha a vendégnek van dátuma. */
export const MAX_DAYS = 21

const DAY = 86_400_000

/** Lexical rich text → sima szöveg. */
export const lexicalText = (node: unknown): string => {
  if (!node || typeof node !== 'object') return ''
  const n = node as { text?: unknown; children?: unknown[]; root?: unknown }
  if (n.root) return lexicalText(n.root)
  const own = typeof n.text === 'string' ? n.text : ''
  const kids = Array.isArray(n.children) ? n.children.map(lexicalText).join(' ') : ''
  return `${own} ${kids}`
}

/**
 * A név szótövei. A magyar toldalékok miatt („Lannert Judittal”, „Fodor Rékával”) a
 * magánhangzóra végződő tagok utolsó betűjét levágjuk. A sorrend nem számít, mert a
 * Facebook-jelölések néha nyugati sorrendben írják a nevet („Hanga Katreiner”).
 */
const tokens = (part: string): string[] =>
  part
    .replace(/\bdr\.\s*/gi, '')
    .split(/[\s,]+/)
    .map((t) => t.trim())
    .filter((t) => t.length > 1 && !/^[A-ZÁÉÍÓÖŐÚÜŰ]\.$/.test(t))
    .map((t) => (t.length > 3 && /[aeáé]$/i.test(t) ? t.slice(0, -1) : t))

/** A név és a zárójeles alternatívák („Horváth Krisztián (Chriss Ronson)”) külön-külön. */
export const nameVariants = (name: string): string[][] => {
  const main = name.split('(')[0]
  const alt = [...name.matchAll(/\(([^)]+)\)/g)].flatMap((m) => m[1].split(/,/))
  return [tokens(main), ...alt.map(tokens)].filter((v) => v.length > 0)
}

export const mentions = (text: string, name: string): boolean =>
  nameVariants(name).some((variant) => variant.every((t) => text.includes(t)))

export const matchGuest = (guest: GuestLite, news: NewsLite[]): Match => {
  const hits = news.filter((n) => mentions(n.text, guest.name))
  if (hits.length === 0) return { guest, news: null, candidates: 0, reason: 'nincs hír, amely említi' }

  const published = (n: NewsLite) => (n.status === 'published' ? 0 : 1)
  if (guest.date) {
    const g = new Date(guest.date).getTime()
    const near = hits
      .map((n) => ({ n, d: Math.abs(new Date(n.date).getTime() - g) / DAY }))
      .filter((x) => x.d <= MAX_DAYS)
      .sort((a, b) => published(a.n) - published(b.n) || a.d - b.d || b.n.text.length - a.n.text.length)
    if (near.length === 0) return { guest, news: null, candidates: hits.length, reason: `van említés, de ${MAX_DAYS} napon kívül` }
    return { guest, news: near[0].n, candidates: hits.length, reason: `${Math.round(near[0].d)} nap eltérés` }
  }
  // Dátum nélkül: az első találkozás (legkorábbi hír), azon belül a közzétett.
  const first = [...hits].sort((a, b) => a.date.localeCompare(b.date) || published(a) - published(b))[0]
  return { guest, news: first, candidates: hits.length, reason: 'dátum nélkül: a legkorábbi említés' }
}
