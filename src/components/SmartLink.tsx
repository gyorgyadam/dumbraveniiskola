import Link from 'next/link'
import type { ReactNode } from 'react'

import { isExternal, resolveHref } from '@/lib/links'

type Props = {
  link: Parameters<typeof resolveHref>[0]
  className?: string
  children?: ReactNode
}

export const SmartLink = ({ link, className, children }: Props) => {
  const href = resolveHref(link)
  if (!href) return null
  const content = children ?? link?.label
  if (isExternal(href)) {
    return (
      <a href={href} className={className} rel="noopener noreferrer" target="_blank">
        {content}
      </a>
    )
  }
  return (
    <Link href={href} className={className}>
      {content}
    </Link>
  )
}
