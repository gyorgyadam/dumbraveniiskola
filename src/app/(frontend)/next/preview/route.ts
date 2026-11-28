import config from '@payload-config'
import { draftMode, headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { getPayload } from 'payload'

/** Előnézet bekapcsolása – csak bejelentkezett szerkesztőnek. */
export async function GET(request: Request) {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: await headers() })
  if (!user) return new Response('Előnézethez be kell jelentkezni.', { status: 403 })
  const path = new URL(request.url).searchParams.get('path') || '/'
  if (!path.startsWith('/') || path.startsWith('//')) return new Response('Hibás cím.', { status: 400 })
  ;(await draftMode()).enable()
  redirect(path)
}
