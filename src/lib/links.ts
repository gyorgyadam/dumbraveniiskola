type LinkLike =
  | {
      type?: 'page' | 'news' | 'url' | null
      page?: unknown
      url?: string | null
      label?: string | null
    }
  | null
  | undefined

/** A link-mezőcsoportból kész href-et készít. */
export const resolveHref = (link: LinkLike): string | null => {
  if (!link) return null
  if (link.type === 'news') return '/hirek'
  if (link.type === 'url') return link.url || null
  const page = link.page as { slug?: string | null } | number | string | null | undefined
  if (page && typeof page === 'object' && page.slug) return `/${page.slug}`
  return null
}

export const isExternal = (href: string): boolean => /^https?:\/\//.test(href)
