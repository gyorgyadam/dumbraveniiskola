/**
 * A Glokális vendégekhez automatikusan hozzárendeli a beszámoló-hírt.
 *
 *   pnpm link:guests                 # csak kiírja, mit párosítana (próbafuttatás)
 *   LINK_APPLY=1 pnpm link:guests    # el is menti
 *
 * Beállítások:
 *   LINK_APPLY=1   mentés (alapból csak próbafuttatás)
 *   LINK_FORCE=1   a már párosított vendégeket is újrapárosítja
 *
 * Hogyan párosít: a hír címében, kivonatában vagy szövegében szerepelnie kell a vendég
 * nevének (toldalékkal is), és ha a vendégnek van dátuma, a hír legfeljebb 21 napra lehet
 * tőle. Több találatnál a közzétett hír nyer (az importált piszkozatok közt duplikátumok is
 * lehetnek), azon belül a legközelebbi dátumú.
 * Ha a vendégnek nincs dátuma, a legkorábbi említést választja, és a dátumot is kitölti.
 * Piszkozat hírt is hozzárendel: a látogató csak akkor kap linket, ha a hír közzé van téve.
 */
import { getPayload } from 'payload'

import config from '@payload-config'

import { lexicalText, matchGuest, type NewsLite } from '../import/guests'

const apply = process.env.LINK_APPLY === '1'
const force = process.env.LINK_FORCE === '1'

const run = async () => {
  const payload = await getPayload({ config })

  const newsDocs = await payload.find({ collection: 'news', draft: true, limit: 1000, depth: 0, pagination: false })
  const news: NewsLite[] = newsDocs.docs.map((n) => ({
    id: n.id,
    title: n.title,
    date: String(n.publishedAt ?? n.createdAt),
    status: String(n._status ?? 'draft'),
    text: [n.title, n.excerpt ?? '', lexicalText(n.content)].join(' '),
  }))

  const guests = await payload.find({ collection: 'guests', limit: 1000, depth: 0, pagination: false })
  let linked = 0
  let missing = 0
  console.log(`${guests.docs.length} vendég, ${news.length} hír${apply ? '' : ' – PRÓBAFUTTATÁS, nem ment'}`)

  for (const g of guests.docs) {
    if (g.news && !force) {
      console.log(`= ${g.name}: már párosítva, kihagyva`)
      continue
    }
    const m = matchGuest({ id: g.id, name: g.name, date: g.date, hasNews: Boolean(g.news) }, news)
    if (!m.news) {
      missing++
      console.log(`✗ ${g.name}: ${m.reason}`)
      continue
    }
    const day = m.news.date.slice(0, 10)
    console.log(`✓ ${g.name} → ${day} „${m.news.title.slice(0, 60)}” [${m.news.status}] (${m.reason}; ${m.candidates} említés)`)
    if (apply) {
      await payload.update({
        collection: 'guests',
        id: g.id,
        data: { news: Number(m.news.id), ...(g.date ? {} : { date: m.news.date }) },
      })
    }
    linked++
  }
  console.log(`Kész: ${linked} párosítás${apply ? ' elmentve' : ' (próba)'}, ${missing} vendéghez nincs találat.`)
}

await run()
process.exit(0)
