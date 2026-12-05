# Dumbravéni Magyar Ház – weboldal

A moldvai csángó Dumbravén Magyar Házának (Francesca Ház) weboldala.
**Payload CMS 3 + Next.js 16**, SQLite adatbázissal, egyetlen konténerben.

Az MVP szándékosan csak a Payload natív funkcióit használja: gyűjtemények, globálok,
blokkok, piszkozatok és verziók, időzített publikálás, előnézet, médiatár és a
hivatalos SEO-bővítmény. Nincs benne AI-feldolgozás, worker vagy külső szolgáltatás.

## Gyors indítás (fejlesztés)

```bash
cp .env.example .env          # PAYLOAD_SECRET-et írd át
pnpm install
pnpm seed                     # kezdőtartalom (oldalak, menü, kezdőlap, vendégek, minta-hírek)
pnpm dev
```

- weboldal: http://localhost:3000
- admin: http://localhost:3000/admin – az **első létrehozott felhasználó automatikusan admin**.

Képekkel együtt: `SEED_MEDIA_DIR=/út/a/képekhez pnpm seed` (a várt fájlnevek a
`src/seed/index.ts` elején). A képek **nem kerülnek a repóba**, mert gyermekeket ábrázolnak.

Fejlesztés közben az adatbázis-séma automatikusan követi a configot. Ha a gyűjtemények
mezői változnak, élesítés előtt migrációt kell készíteni:

```bash
pnpm payload migrate:create <rovid-nev>
```

## Helyi futtatás Dockerrel (Windows / Mac / Linux)

Csak a [Docker Desktop](https://www.docker.com/products/docker-desktop/) és a Git kell, Node.js nem.

```powershell
git clone https://github.com/gyorgyadam/dumbraveniiskola.git
cd dumbraveniiskola
# .env egy hosszú, véletlen titokkal (PowerShell):
"PAYLOAD_SECRET=$([guid]::NewGuid())$([guid]::NewGuid())" | Out-File -Encoding ascii .env

docker compose up -d --build                  # első build ~3–5 perc
docker compose --profile seed run --rm --build seed   # mintatartalom, egyszer
```

Ezután:
- oldal: http://localhost:3000
- admin: http://localhost:3000/admin – az első regisztrált felhasználó lesz az admin.

Mintaképek: ha a `seed-media/` mappába bemásolod a `hero.jpg`, `tanulas.jpg`, `glokalis.jpg`,
`kozosseg.jpg`, `hir1–3.jpg`, `meka-logo.png` fájlokat, a seed ezeket is feltölti. A képek nincsenek
a repóban (gyerekfotók, szülői hozzájárulás kell).

Hasznos parancsok:

```powershell
docker compose logs -f web      # napló
docker compose down             # leállítás (az adatok megmaradnak)
docker compose down -v          # leállítás + MINDEN adat törlése (tiszta lap)
git pull; docker compose up -d --build   # frissítés új kódra
```

## Élesítés

Éles szerver: **Rackhost VPS** (Ubuntu 24.04). A Docker-képet a GitHub Actions építi minden
`main`-re kerülő commit után (`ghcr.io/gyorgyadam/dumbraveniiskola`), a szerver csak letölti.
A HTTPS-t Caddy adja, automatikus Let's Encrypt-tanúsítvánnyal, és minden éjjel készül egy mentés
(SQLite + képek).

Lépésről lépésre: **[deploy/TELEPITES.md](deploy/TELEPITES.md)**. Frissítés a szerveren:

```bash
cd /opt/dumbraveniiskola/deploy && docker compose pull && docker compose up -d
```

- Az adatbázis és a feltöltött képek a `dumbraven-data` kötetben vannak (`/data`).
- Indításkor a `src/migrations` migrációi automatikusan lefutnak (`prodMigrations`).
- A betűtípusok (Inter, Roboto Slab) az oldallal együtt, saját kiszolgálásból mennek; nincs Google Fonts-kérés.
- A gyökérben lévő `compose.yml` a helyi (saját gépen buildelő) futtatásra való, a `deploy/compose.yml` az élesre.

## Tartalommodell

| Admin-menü | Mi ez | Megjegyzés |
|---|---|---|
| **Oldalak** | Rólunk, Tanulás nálunk, Glokális tanterem stb. | Blokkokból épül: Szöveg, Kép, Galéria, Felhívás, Vendégtabló, Hírlista, Pedagógusok, Idézet, Videó, Számok. Piszkozat + előnézet. A Videó blokk (YouTube/Vimeo) csak kattintásra töltődik be, addig a látogatótól nem megy adat a videómegosztóhoz. |
| **Hírek** | Bejegyzések címkékkel | Borítókép, galéria, címkék, kapcsolódó vendég, eredeti Facebook-link. Piszkozat, verziók, időzített megjelenés. |
| **Glokális vendégek** | A vendégtabló elemei | Név, terület, dátum, (engedélyezett) fotó, beszámoló-hír, „kiemelt a kezdőlapon”. |
| **Pedagógusok** | Tamás, Kinga | Fotó, szerep, bemutatkozás, sorrend. |
| **Címkék** | Hírek csoportosítása | A /hirek oldalon szűrőként jelenik meg. |
| **Médiatár** | Képek | Kötelező alt-szöveg, fókuszpont, „Nyilvánosan megjelenhet” jelölő (lásd lent). WebP-változatok automatikusan. |
| **Kezdőlap** (globál) | A nyitóoldal szakaszai | Nyitókép, 3 pillér, számok, vendégtabló, hírek, támogatási sáv. |
| **Menü** (globál) | Főmenü + almenü + kiemelt gomb | |
| **Beállítások** (globál) | Név, elérhetőség, lábléc, partnerek | Itt kapcsolható a „Munkaváltozat” sáv is. |
| **Felhasználók** | Admin / Szerkesztő | Felhasználót és szerepkört csak admin kezel. |

## Képek és szülői hozzájárulás

Egy kép **csak akkor jelenik meg a nyilvános oldalon, ha a Médiatárban be van pipálva a
„Nyilvánosan megjelenhet” jelölő** (van szülői hozzájárulás, vagy nincs a képen felismerhető gyermek).
Ezt két helyen is betartatjuk:

- az API és maguk a képfájlok (`/api/media/file/…`, a méretezett változatokkal együtt) bejelentkezés
  nélkül csak a jóváhagyott képeket adják ki;
- a frontend minden képet (borító, galéria, blokkok, szövegbe ágyazott kép, logók) a `src/lib/media.ts`
  `asMedia()` szűrőjén enged át, így a jóvá nem hagyott kép egyszerűen kimarad – az előnézetben is.

A logókat és egyéb, gyereket nem ábrázoló képeket is be kell pipálni, különben nem látszanak.

## Facebook-bejegyzések behozása

Az export Facebookon: *Beállítások → Adataid letöltése*, a **formátum JSON** (nem HTML), a médiaminőség
„Magas”; elég a *Bejegyzések* kategória. A letöltött zip-et csomagold ki, majd:

```bash
FB_EXPORT_DIR=/út/az/exporthoz FB_DRY_RUN=1 pnpm import:facebook   # csak listáz
FB_EXPORT_DIR=/út/az/exporthoz pnpm import:facebook                # behozza
```

- Minden posztból **piszkozat** hír lesz az eredeti dátummal; semmi nem publikálódik magától.
- A képek a Médiatárba kerülnek, **jóváhagyatlanul** – egyenként kell bepipálni őket.
- Az első kép a borító, a többi a galéria; az ékezeteket (a Facebook hibás kódolását) javítja.
- Szűkítés: `FB_SINCE=2022-09-01`, `FB_UNTIL=…`, `FB_MIN_CHARS=40` (ennél rövidebb, kép nélküli
  poszt kimarad), `FB_LIMIT=10`.
- Újrafuttatható: a már behozott posztokat (`importId`) kihagyja.

Dockerrel: másold az exportot pl. a `fb-export/` mappába, és
`docker compose --profile seed run --rm -v ./fb-export:/fb-export:ro -e FB_EXPORT_DIR=/fb-export seed node_modules/.bin/payload run src/scripts/import-facebook.ts`
(a `fb-export/` a `.gitignore`-ban van, hogy véletlenül se kerüljön a repóba).

## Útvonalak

`/` kezdőlap · `/<slug>` oldalak · `/hirek` (szűrés: `?cimke=<slug>`) · `/hirek/<slug>` ·
`/admin` · `/next/preview?path=…` (előnézet, csak bejelentkezve).

## Stílus

A megjelenés a projekt stílusirányát követi: vászonfehér háttér, erdőzöld és szőttespiros
kiemelés, öltésvonal-elválasztók, Roboto Slab címek, Inter szöveg. Minden a
`src/app/(frontend)/globals.css` fájlban van, külső CSS-keretrendszer nélkül.
