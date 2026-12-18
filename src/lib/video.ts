/** „90”, „90s”, „1m30s”, „1h2m3s” → másodperc. */
const toSeconds = (t: string): number => {
  if (/^\d+s?$/.test(t)) return parseInt(t, 10)
  const m = t.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/)
  return m ? Number(m[1] ?? 0) * 3600 + Number(m[2] ?? 0) * 60 + Number(m[3] ?? 0) : 0
}

export type VideoProvider = 'YouTube' | 'Vimeo' | 'Facebook'

export type Embed = {
  src: string
  provider: VideoProvider
  /** 'wide' = 16:9 lejátszó; 'post' = álló, Facebook-bejegyzés beágyazva. */
  shape: 'wide' | 'post'
}

const FB_HOSTS = new Set(['facebook.com', 'fb.watch', 'fb.com'])

/** Facebook-videó, -reel vagy -bejegyzés link → a Facebook beágyazó lejátszója. */
const facebookEmbed = (u: URL, host: string): Embed | null => {
  // A követőkódokat (mibextid, rdid, __tn__ stb.) levágjuk, a permalink.php / watch azonosítóit megtartjuk.
  const keep = ['v', 'story_fbid', 'id', 'fbid']
  const clean = new URL(`https://${host === 'fb.watch' ? 'fb.watch' : 'www.facebook.com'}${u.pathname}`)
  for (const k of keep) {
    const v = u.searchParams.get(k)
    if (v) clean.searchParams.set(k, v)
  }
  const href = encodeURIComponent(clean.toString())
  const path = u.pathname
  const isVideo =
    host === 'fb.watch' ||
    /\/(videos|reel|reels|watch)(\/|$)/.test(path) ||
    /^\/share\/(v|r)\//.test(path)
  if (isVideo) {
    return {
      src: `https://www.facebook.com/plugins/video.php?href=${href}&show_text=false&autoplay=true&width=1280`,
      provider: 'Facebook',
      shape: 'wide',
    }
  }
  const isPost =
    /\/(posts|permalink\.php|story\.php|photo|photo\.php)(\/|$)/.test(path) ||
    /^\/share\/p\//.test(path)
  if (isPost) {
    return {
      src: `https://www.facebook.com/plugins/post.php?href=${href}&show_text=true&width=500`,
      provider: 'Facebook',
      shape: 'post',
    }
  }
  return null
}

/**
 * YouTube/Vimeo/Facebook linkből beágyazható URL. YouTube-nál az adatkímélő
 * youtube-nocookie, Vimeónál a dnt=1 változatot használjuk.
 */
export const embedFor = (url: string | null | undefined): Embed | null => {
  if (!url) return null
  try {
    const u = new URL(url.trim())
    const host = u.hostname.replace(/^(www|m|web|mbasic)\./, '')
    let yt: string | null = null
    if (host === 'youtu.be') yt = u.pathname.slice(1)
    else if (host === 'youtube.com') {
      yt = u.searchParams.get('v') ?? u.pathname.match(/^\/(?:embed|shorts|live)\/([^/?]+)/)?.[1] ?? null
    }
    if (yt && /^[\w-]{6,}$/.test(yt)) {
      const start = u.searchParams.get('t') ?? u.searchParams.get('start')
      const s = start ? toSeconds(start) : 0
      return {
        src: `https://www.youtube-nocookie.com/embed/${yt}?autoplay=1&rel=0${s ? `&start=${s}` : ''}`,
        provider: 'YouTube',
        shape: 'wide',
      }
    }
    if (host === 'vimeo.com' || host === 'player.vimeo.com') {
      const id = u.pathname.match(/(\d{6,})/)?.[1]
      if (id) {
        return {
          src: `https://player.vimeo.com/video/${id}?autoplay=1&dnt=1`,
          provider: 'Vimeo',
          shape: 'wide',
        }
      }
    }
    if (FB_HOSTS.has(host)) return facebookEmbed(u, host)
  } catch {
    /* érvénytelen link */
  }
  return null
}

/** Visszafelé kompatibilis: csak a beágyazható URL. */
export const embedUrl = (url: string): string | null => embedFor(url)?.src ?? null
