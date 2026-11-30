/** „90”, „90s”, „1m30s”, „1h2m3s” → másodperc. */
const toSeconds = (t: string): number => {
  if (/^\d+s?$/.test(t)) return parseInt(t, 10)
  const m = t.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/)
  return m ? Number(m[1] ?? 0) * 3600 + Number(m[2] ?? 0) * 60 + Number(m[3] ?? 0) : 0
}

/** YouTube/Vimeo linkből beágyazható, adatkímélő URL (youtube-nocookie). */
export const embedUrl = (url: string): string | null => {
  try {
    const u = new URL(url.trim())
    const host = u.hostname.replace(/^www\.|^m\./, '')
    let yt: string | null = null
    if (host === 'youtu.be') yt = u.pathname.slice(1)
    else if (host === 'youtube.com') {
      yt = u.searchParams.get('v') ?? u.pathname.match(/^\/(?:embed|shorts|live)\/([^/?]+)/)?.[1] ?? null
    }
    if (yt && /^[\w-]{6,}$/.test(yt)) {
      const start = u.searchParams.get('t') ?? u.searchParams.get('start')
      const s = start ? toSeconds(start) : 0
      return `https://www.youtube-nocookie.com/embed/${yt}?autoplay=1&rel=0${s ? `&start=${s}` : ''}`
    }
    if (host === 'vimeo.com' || host === 'player.vimeo.com') {
      const id = u.pathname.match(/(\d{6,})/)?.[1]
      if (id) return `https://player.vimeo.com/video/${id}?autoplay=1&dnt=1`
    }
  } catch {
    /* érvénytelen link */
  }
  return null
}
