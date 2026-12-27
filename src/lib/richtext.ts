/** Lexical rich text → sima szöveg (bekezdések szóközzel elválasztva). */
export const richTextToPlain = (data: unknown): string => {
  const parts: string[] = []
  const walk = (node: unknown) => {
    if (!node || typeof node !== 'object') return
    const n = node as { type?: string; text?: unknown; children?: unknown[] }
    if (typeof n.text === 'string') parts.push(n.text)
    if (Array.isArray(n.children)) {
      n.children.forEach(walk)
      if (n.type === 'paragraph' || n.type === 'heading' || n.type === 'listitem') parts.push(' ')
    }
  }
  walk((data as { root?: unknown } | null)?.root)
  return parts.join('').replace(/\s+/g, ' ').trim()
}

const normalize = (s: string) =>
  s
    .replace(/https?:\/\/\S+/g, '')
    .replace(/[…]+$|\.{3}$/u, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()

/**
 * Igaz, ha az összefoglaló csak a szöveg elejének megismétlése (pl. a Facebook-importnál
 * az első ~200 karakter „…”-tal). Ilyenkor a cikkoldalon nem mutatjuk külön bevezetőként.
 */
export const excerptRepeatsContent = (
  excerpt: string | null | undefined,
  content: unknown,
): boolean => {
  if (!excerpt) return false
  const e = normalize(excerpt)
  if (e.length < 20) return false
  return normalize(richTextToPlain(content)).startsWith(e)
}

/**
 * A képhez írt rövid képaláírás (pl. „Fotó: …”). A Facebook-import a teljes bejegyzést is
 * beírhatta ebbe a mezőbe: a hosszú vagy a cikk szövegét ismétlő aláírást nem jelenítjük meg.
 */
export const shortCaption = (
  caption: string | null | undefined,
  content: unknown,
): string | null => {
  const text = caption?.trim()
  if (!text || text.length > 160) return null
  const c = normalize(text)
  if (c.length >= 20 && normalize(richTextToPlain(content)).includes(c)) return null
  return text
}
