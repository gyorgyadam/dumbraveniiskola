import type { Where } from 'payload'

import type { Guest, News, Teacher } from '@/payload-types'

import { isPreview, payloadClient } from './payload'

export const getGlobals = async () => {
  const payload = await payloadClient()
  const draft = await isPreview()
  const [nav, settings, home] = await Promise.all([
    payload.findGlobal({ slug: 'navigation', depth: 1 }),
    payload.findGlobal({ slug: 'settings', depth: 1 }),
    payload.findGlobal({ slug: 'home', depth: 2, draft }),
  ])
  return { nav, settings, home }
}

export const getLatestNews = async (limit = 3, tagId?: number | string | null): Promise<News[]> => {
  const payload = await payloadClient()
  const where: Where = { _status: { equals: 'published' } }
  if (tagId) where.tags = { in: [tagId] }
  const res = await payload.find({
    collection: 'news',
    where,
    sort: '-publishedAt',
    limit,
    depth: 1,
  })
  return res.docs
}

export const getGuests = async (opts: { limit?: number; featuredOnly?: boolean } = {}): Promise<Guest[]> => {
  const payload = await payloadClient()
  const res = await payload.find({
    collection: 'guests',
    where: opts.featuredOnly ? { featured: { equals: true } } : undefined,
    sort: '-date',
    limit: opts.limit ?? 100,
    depth: 1,
  })
  return res.docs
}

export const getTeachers = async (): Promise<Teacher[]> => {
  const payload = await payloadClient()
  const res = await payload.find({ collection: 'teachers', sort: 'order', limit: 20, depth: 1 })
  return res.docs
}
