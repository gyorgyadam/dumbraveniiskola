/**
 * Kezdőtartalom feltöltése egy üres adatbázisba.
 *
 *   pnpm seed                      # csak szöveges tartalom
 *   SEED_MEDIA_DIR=./seed-media pnpm seed   # képekkel együtt
 *
 * A képek NEM részei a repónak (gyermekfotók, hozzájárulás-köteles anyag).
 * A SEED_MEDIA_DIR mappában ezeket a fájlneveket keresi: hero.jpg, tanulas.jpg,
 * glokalis.jpg, kozosseg.jpg, hir1.jpg, hir2.jpg, hir3.jpg, meka-logo.png.
 * Ha a tartalom már létezik (van legalább egy oldal), a szkript nem csinál semmit.
 */
import fs from 'fs'
import path from 'path'
import type { Payload } from 'payload'
import { getPayload } from 'payload'

import config from '@payload-config'

import { toLexical } from './lexical'
import newsSeed from './news.json'

const mediaDir = process.env.SEED_MEDIA_DIR

const upload = async (payload: Payload, file: string, alt: string, consent = false) => {
  if (!mediaDir) return null
  const full = path.resolve(mediaDir, file)
  if (!fs.existsSync(full)) return null
  const doc = await payload.create({ collection: 'media', data: { alt, consent }, filePath: full })
  return doc.id
}

const seed = async () => {
  const payload = await getPayload({ config })
  const existing = await payload.count({ collection: 'pages' })
  if (existing.totalDocs > 0) {
    payload.logger.info('Már van tartalom, a seed kimarad.')
    return
  }

  payload.logger.info('Címkék…')
  const tagNames = ['Glokális tanterem', 'Tábor', 'Verseny és sport', 'Ünnep', 'Robotika', 'Közösség']
  const tags: Record<string, number> = {}
  for (const name of tagNames) {
    const t = await payload.create({ collection: 'tags', data: { name } })
    tags[name] = t.id
  }

  payload.logger.info('Képek (ha van SEED_MEDIA_DIR)…')
  const img = {
    hero: await upload(payload, 'hero.jpg', 'Őszi kirándulás Dumbravén határában'),
    tanulas: await upload(payload, 'tanulas.jpg', 'Betűtanulás Makey Makey-vel a magyarórán'),
    glokalis: await upload(payload, 'glokalis.jpg', 'Online beszélgetés a dumbravéni tanteremben'),
    kozosseg: await upload(payload, 'kozosseg.jpg', 'Körtánc az őszi táncházban'),
    hir1: await upload(payload, 'hir1.jpg', 'Online beszélgetés és társasjáték a tanteremben'),
    hir2: await upload(payload, 'hir2.jpg', 'A dumbravéni asztalitenisz-csapat oklevelekkel'),
    hir3: await upload(payload, 'hir3.jpg', 'A gyerekek szívrajzai a falon'),
    meka: await upload(payload, 'meka-logo.png', 'Moldvai Értékekért és Közösségekért Alapítvány logója', true),
  }

  payload.logger.info('Pedagógusok…')
  await payload.create({
    collection: 'teachers',
    data: {
      name: 'Majzik Tamás',
      role: 'Tanító, 2011 óta Dumbravénben',
      order: 1,
      bio: toLexical('[Rövid bemutatkozás – Tamással egyeztetve]'),
    },
  })
  await payload.create({
    collection: 'teachers',
    data: {
      name: 'Majzik-Daczó Kinga',
      role: '[Szerep]',
      order: 2,
      bio: toLexical('[Rövid bemutatkozás – Tamással egyeztetve]'),
    },
  })

  payload.logger.info('Hírek…')
  const covers = [img.hir1, img.hir3, null, null, null, null]
  const newsIds: (number)[] = []
  for (const [i, n] of newsSeed.entries()) {
    const doc = await payload.create({
      collection: 'news',
      data: {
        title: n.title,
        excerpt: n.text.split('\n').find((l) => l.trim().length > 60)?.trim().slice(0, 220),
        content: toLexical(n.text),
        publishedAt: new Date(`${n.date}T12:00:00Z`).toISOString(),
        tags: [tags['Glokális tanterem']],
        coverImage: covers[i] ?? undefined,
        facebookUrl: n.link ?? undefined,
        _status: 'published',
      },
    })
    newsIds.push(doc.id)
  }

  payload.logger.info('Glokális vendégek…')
  const guests: [string, string, string | null, boolean][] = [
    ['Arató Vilja', 'Emberség Erejével Alapítvány – pályaorientáció', '2026-11-18', false],
    ['Deák Kristóf', 'Oscar-díjas filmrendező', '2026-11-11', true],
    ['Hais Dorottya', 'Színésznő, a Mindenki főszereplője', '2026-11-11', false],
    ['Rakonczay Gábor', 'Extrémsportoló', '2026-11-05', true],
    ['Krasznahorkai László', 'Nobel-díjas író', '2026-10-13', true],
    ['Lackfi János', 'Költő', '2026-10-01', false],
    ['Lannert Judit', 'Oktatási és gyermekügyi miniszter', '2026-09-03', false],
    ['Jukka Sinnemäki', 'Finn tanár, Global Teacher Award 2019', '2026-05-27', true],
    ['Matthew Sona (Aranyossy Mátyás)', 'DJ és producer', '2026-04-02', false],
    ['Molnár Janka Sára', 'Fizikus, tudománykommunikátor', '2026-03-04', true],
    ['Varró Dániel', 'Költő', '2026-02-20', true],
    ['Spacejunkie (Tamási Dávid, Nagy Szabolcs)', 'Űrkutatási szerkesztők', '2026-02-05', false],
    ['Papp Eszter', 'Fizikus, ELTE', '2026-01-20', false],
    ['Katreiner Hanga', 'Űrszoftver-mérnök', '2025-11-06', false],
    ['Horváth Krisztián (Chriss Ronson)', 'DJ', '2025-04-17', false],
    ['Dr. Fodor Réka', 'Missziós orvos', '2025-03-03', false],
    ['Krausz Ferenc', 'Nobel-díjas fizikus', '2024-10-17', true],
    ['Kapu Tibor', 'Kutatóűrhajós', null, true],
    ['W. Szabó Péter', 'Mesterségesintelligencia-kutató', null, false],
    ['Fenyvesi Kristóf', 'Élményalapú tanulás', null, false],
    ['Váczi Dorka', 'Demokratikus nevelés', null, false],
  ]
  const newsByGuest: Record<string, number> = {
    'Arató Vilja': newsIds[0],
    'Deák Kristóf': newsIds[1],
    'Hais Dorottya': newsIds[1],
    'Rakonczay Gábor': newsIds[2],
    'Krasznahorkai László': newsIds[3],
    'Lackfi János': newsIds[4],
    'Jukka Sinnemäki': newsIds[5],
  }
  for (const [name, field, date, featured] of guests) {
    await payload.create({
      collection: 'guests',
      data: {
        name,
        field,
        featured,
        date: date ? new Date(`${date}T12:00:00Z`).toISOString() : undefined,
        news: newsByGuest[name],
      },
    })
  }

  payload.logger.info('Oldalak…')
  const placeholder = (t: string) => ({ blockType: 'richText' as const, content: toLexical(t) })
  const mkPage = async (data: Record<string, unknown>) =>
    payload.create({ collection: 'pages', data: { _status: 'published', ...data } as never })

  const rolunk = await mkPage({
    title: 'Rólunk',
    eyebrow: 'Dumbravéni Magyar Ház',
    intro: 'Magyar nyelvű oktatás és közösségi élet egy kis moldvai csángó faluban, 2011 óta.',
    layout: [
      placeholder(
        'Dumbravén (Dumbrăveni) kis moldvai csángó falu Bákó megyében. A Francesca Házban óvodától középiskoláig tanulnak magyarul a gyerekek.\n[Bővebb bemutatkozás – Tamással egyeztetve]',
      ),
      { blockType: 'teachers', title: 'Pedagógusaink' },
    ],
  })
  const csangok = await mkPage({
    title: 'Dumbravén és a csángók',
    intro: 'A falu, a közösség és a magyar nyelv helyzete Moldvában.',
    layout: [placeholder('[Tartalom – Tamással egyeztetve]')],
  })
  const iskola = await mkPage({
    title: 'A Magyar Ház',
    intro: 'A Francesca Ház: tanterem, napközis óvoda és közösségi ház.',
    layout: [placeholder('[Hogyan működik, korosztályok, egy nap nálunk – Tamással egyeztetve]')],
  })
  const tanulas = await mkPage({
    title: 'Tanulás nálunk',
    eyebrow: 'Pedagógiai szemlélet',
    intro: 'Fonomimika, robotika, projektek és egymástól tanulás: modern pedagógia egy kis faluban is.',
    heroImage: img.tanulas ?? undefined,
    layout: [
      placeholder(
        'Fejlődésfókuszú szemlélet: a hiba a tanulás természetes része.\nMagyar mint idegen nyelv: a gyerekek első nyelve többnyire a román.\nKomplex elvű fonomimika: hang, mozdulat és kép együtt.\nRobotika és diáktárssal támogatott tanulás: a dumbravéni gyerekek tanítják a kódolást más iskolák diákjainak.\n[Végleges szöveg – Tamással egyeztetve]',
      ),
      {
        blockType: 'stats',
        items: [
          { value: '190+', label: 'gyerek ismerkedett meg egy év alatt a robotikával a dumbravéni diákok tanításával' },
          { value: '8–11', label: 'évesek a kis tanítók' },
        ],
      },
      { blockType: 'newsList', title: 'Kapcsolódó hírek', tag: tags['Robotika'], limit: 3 },
    ],
  })
  const glokalis = await mkPage({
    title: 'Glokális tanterem',
    eyebrow: 'Dumbravén és a világ közt csak egy kattintás a távolság',
    intro:
      'Online beszélgetések kiemelkedő emberekkel: a gyerekek felkészülnek, maguk kérdeznek, magyarul.',
    heroImage: img.glokalis ?? undefined,
    layout: [
      placeholder(
        'A Glokális tanterem célja, hogy a gyerekek hiteles példaképekkel találkozzanak. Minden alkalom felkészüléssel kezdődik: megismerjük a vendég életútját vagy műveit, mindenki saját kérdést fogalmaz meg, majd a gyerekek maguk beszélgetnek a vendéggel.',
      ),
      {
        blockType: 'quote',
        text: 'Minden tanítványomban ott szunnyad egy szuperhős.',
        author: 'Majzik Tamás',
        role: 'tanító, TEDxUdvarhely',
      },
      { blockType: 'guestWall', title: 'Vendégeink', featuredOnly: false, limit: 100 },
      { blockType: 'newsList', title: 'Beszámolók', tag: tags['Glokális tanterem'], limit: 6 },
    ],
  })
  const kozosseg = await mkPage({
    title: 'Közösségi élet',
    intro: 'Ünnepek, táncház, táborok és versenyek a moldvai csángó hagyományok mentén.',
    heroImage: img.kozosseg ?? undefined,
    layout: [placeholder('[Tartalom – Tamással egyeztetve]'), { blockType: 'newsList', title: 'Hírek', limit: 6 }],
  })
  const tamogatas = await mkPage({
    title: 'Támogatás',
    intro: 'Keresztszülő- és Őrangyal-program, adó 1%, adomány.',
    layout: [
      placeholder(
        'Keresztszülő-program: éves találkozó Budapesten és karácsonyi csomag a dumbravéni gyerekeknek.\nŐrangyal-program: az óvodások anyanyelvi nevelésének támogatása, kapcsolattartás rajzokkal és videóüzenetekkel.\nAdó 1%: Moldvai Értékekért és Közösségekért Alapítvány, adószám: 18742019-1-11.\n[Végleges szöveg és elérhetőségek – egyeztetendő]',
      ),
    ],
  })
  const kapcsolat = await mkPage({
    title: 'Kapcsolat',
    intro: 'Dumbrăveni, Fundu Răcăciuni község, Bákó megye, Románia',
    layout: [placeholder('[E-mail, telefon, térkép – egyeztetendő]\nFenntartó: Moldvai Csángómagyarok Szövetsége.')],
  })
  const adatvedelem = await mkPage({
    title: 'Adatvédelem és képhasználat',
    layout: [placeholder('[Adatkezelési tájékoztató és képhasználati szabály – egyeztetendő]')],
  })

  payload.logger.info('Menü, kezdőlap, beállítások…')
  const pageLink = (label: string, page: { id: number }) => ({ label, type: 'page' as const, page: page.id })
  await payload.updateGlobal({
    slug: 'navigation',
    data: {
      items: [
        {
          ...pageLink('Rólunk', rolunk),
          children: [pageLink('Dumbravén és a csángók', csangok), pageLink('A Magyar Ház', iskola)],
        },
        pageLink('Tanulás nálunk', tanulas),
        pageLink('Glokális tanterem', glokalis),
        pageLink('Közösségi élet', kozosseg),
        { label: 'Hírek', type: 'news' as const },
        pageLink('Támogatás', tamogatas),
      ],
      cta: pageLink('Kapcsolat', kapcsolat),
    },
  })

  await payload.updateGlobal({
    slug: 'home',
    data: {
      _status: 'published',
      hero: {
        eyebrow: 'Magyar oktatás Csángóföldön, 2011 óta',
        title: 'Egy kis moldvai faluból a nagyvilágba',
        text: 'A Dumbravéni Magyar Ház a csángó gyerekek magyar nyelvű tanulásának, játékának és közösségének otthona a Francesca Házban.',
        image: img.hero ?? undefined,
        imageCaption: img.hero ? 'Őszi kirándulás Dumbravén határában' : undefined,
        buttons: [pageLink('Ismerj meg minket', rolunk), pageLink('A Glokális tanterem', glokalis)],
      },
      pillars: [
        {
          title: 'Tanulás nálunk',
          text: 'Fonomimika, robotika, projektek és egymástól tanulás: modern pedagógia egy kis faluban is.',
          image: img.tanulas ?? undefined,
          link: pageLink('Szemléletünk →', tanulas),
        },
        {
          title: 'Glokális tanterem',
          text: 'Online találkozások Nobel-díjasokkal, űrhajóssal, írókkal és tudósokkal, magyarul.',
          image: img.glokalis ?? undefined,
          link: pageLink('Vendégeink →', glokalis),
        },
        {
          title: 'Közösségi élet',
          text: 'Ünnepek, táncház, táborok és versenyek a moldvai csángó hagyományok mentén.',
          image: img.kozosseg ?? undefined,
          link: pageLink('Mi történik nálunk →', kozosseg),
        },
      ],
      stats: [
        { value: '2011', label: 'óta tanítunk Dumbravénben' },
        { value: '[XX]', label: 'gyerek óvodától középiskoláig' },
        { value: '21+', label: 'online vendég a Glokális tanteremben' },
        { value: '~250', label: 'diák, akinek tanítványaink robotikát tanítottak' },
      ],
      guests: {
        eyebrow: 'Glokális tanterem',
        title: 'Dumbravén és a világ közt csak egy kattintás a távolság',
        limit: 8,
        link: pageLink('Mind a vendégtabló →', glokalis),
      },
      news: { title: 'Legfrissebb hírek', limit: 3 },
      showTeachers: true,
      support: {
        title: 'Légy te is a dumbravéni gyerekek támogatója',
        text: 'Keresztszülő- és Őrangyal-program, adó 1%, adomány.',
        link: pageLink('Így segíthetsz', tamogatas),
      },
    },
  })

  await payload.updateGlobal({
    slug: 'settings',
    data: {
      siteName: 'Dumbravéni Magyar Ház',
      tagline: 'Magyar nyelvű tanulás és közösség a moldvai csángó Dumbravénben, a Francesca Házban',
      draftBanner: 'Munkaváltozat – nem végleges. A [szögletes zárójelek] kitöltendő adatokat jelölik.',
      contact: {
        address: 'Dumbrăveni, Fundu Răcăciuni község\nBákó megye, Románia',
        facebook: 'https://www.facebook.com/dumbravenigyerekek',
      },
      partners: [
        { role: 'Fenntartó', name: 'Moldvai Csángómagyarok Szövetsége', url: 'https://csango.ro' },
        {
          role: 'Támogató',
          name: 'Moldvai Értékekért és Közösségekért Alapítvány',
          logo: img.meka ?? undefined,
        },
      ],
      footerLinks: [pageLink('Adatvédelem és képhasználat', adatvedelem), pageLink('Kapcsolat', kapcsolat)],
    },
  })

  payload.logger.info('Kész. Az első felhasználót az /admin oldalon hozd létre – ő lesz az admin.')
}

await seed()
process.exit(0)
