/**
 * A már behozott Facebook-hírek utólagos rendbetétele (a 2026-12-05-i importhoz).
 *
 *   pnpm fix:import                  # csak kiírja, mit változtatna (próbafuttatás)
 *   FIX_APPLY=1 pnpm fix:import      # el is menti
 *
 * Mit csinál:
 *   1. URL-részlet: az importált, még PISZKOZAT hírek hosszú (≈90 karakteres) URL-részletét
 *      rövidre cseréli (a cím első legfeljebb 6 szava + a nap). A megjelent hírekhez nem nyúl,
 *      mert azokra már mutathat link; a kézzel átírt URL-részleteket is békén hagyja.
 *   2. Alternatív szöveg: azoknál a képeknél, ahol az import a Facebook-képleírás első
 *      160 karakterét szó közepén vágta el, szóhatáron rövidített változatra cseréli.
 *      A kézzel átírt alt szövegekhez nem nyúl.
 *
 * Semmit nem publikál és nem töröl.
 */
import { getPayload } from 'payload'

import config from '@payload-config'

import { slugify } from '../fields/slug'
import { altFrom, slugFrom } from '../import/facebook'

const apply = process.env.FIX_APPLY === '1'

const run = async () => {
  const payload = await getPayload({ config })
  const log = (s: string) => payload.logger.info(s)
  log(apply ? 'Mentés (FIX_APPLY=1).' : 'Próbafuttatás – semmit nem ment. Mentéshez: FIX_APPLY=1')

  // 1. URL-részletek
  const news = await payload.find({
    collection: 'news',
    where: { importId: { exists: true } },
    draft: true,
    limit: 5000,
    pagination: false,
    depth: 0,
  })
  const taken = new Set(news.docs.map((n) => n.slug).filter(Boolean))
  let slugs = 0
  for (const n of news.docs) {
    if (n._status !== 'draft' || !n.slug || !n.publishedAt) continue
    const day = n.publishedAt.slice(0, 10)
    // Csak az import által adott (régi stílusú) URL-részletet cseréljük.
    const old = slugify(`${n.title}-${day}`).slice(0, 90)
    if (n.slug !== old && !n.slug.startsWith(`${old}-`)) continue
    let next = slugFrom(n.title, day)
    if (next === n.slug) continue
    if (taken.has(next)) next = `${next}-${(n.importId || String(n.id)).slice(-4)}`
    if (taken.has(next)) continue
    log(`hír #${n.id}: ${n.slug}  →  ${next}`)
    if (apply) {
      await payload.update({ collection: 'news', id: n.id, data: { slug: next }, draft: true })
    }
    taken.delete(n.slug)
    taken.add(next)
    slugs++
  }

  // 2. Alternatív szövegek
  const media = await payload.find({
    collection: 'media',
    where: { caption: { exists: true } },
    limit: 10000,
    pagination: false,
    depth: 0,
  })
  let alts = 0
  for (const m of media.docs) {
    const caption = m.caption?.trim()
    if (!caption || caption.length <= 160) continue
    if (m.alt !== caption.slice(0, 160)) continue
    const next = altFrom(caption, '', 0)
    log(`kép #${m.id}: alt → „${next}”`)
    if (apply) await payload.update({ collection: 'media', id: m.id, data: { alt: next } })
    alts++
  }

  log(
    `${apply ? 'Kész' : 'Próbafuttatás vége'}: ${slugs} URL-részlet, ${alts} alternatív szöveg` +
      `${apply ? ' frissítve.' : ' változna.'}`,
  )
}

await run()
process.exit(0)
