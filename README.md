# Dumbravéni Iskola – weboldal

A moldvai csángó Dumbravén magyar iskolájának és óvodájának weboldala.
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

## Élesítés (Docker)

```bash
echo "PAYLOAD_SECRET=$(openssl rand -hex 32)" > .env
echo "NEXT_PUBLIC_SERVER_URL=https://dumbraveniiskola.org" >> .env
docker compose up -d --build
```

- Az adatbázis és a feltöltött képek a `dumbraven-data` kötetben vannak (`/data`) – **ezt kell menteni**.
- Indításkor a `src/migrations` migrációi automatikusan lefutnak (`prodMigrations`).
- A betűtípusok (Inter, Roboto Slab) az oldallal együtt, saját kiszolgálásból mennek; nincs Google Fonts-kérés.
- A HTTPS-t a szerveren futó reverse proxy (pl. Caddy vagy Nginx) adja.

## Tartalommodell

| Admin-menü | Mi ez | Megjegyzés |
|---|---|---|
| **Oldalak** | Rólunk, Tanulás nálunk, Glokális tanterem stb. | Blokkokból épül: Szöveg, Kép, Galéria, Felhívás, Vendégtabló, Hírlista, Pedagógusok. Piszkozat + előnézet. |
| **Hírek** | Bejegyzések címkékkel | Borítókép, galéria, címkék, kapcsolódó vendég, eredeti Facebook-link. Piszkozat, verziók, időzített megjelenés. |
| **Glokális vendégek** | A vendégtabló elemei | Név, terület, dátum, (engedélyezett) fotó, beszámoló-hír, „kiemelt a kezdőlapon”. |
| **Pedagógusok** | Tamás, Kinga | Fotó, szerep, bemutatkozás, sorrend. |
| **Címkék** | Hírek csoportosítása | A /hirek oldalon szűrőként jelenik meg. |
| **Médiatár** | Képek | Kötelező alt-szöveg, fókuszpont, „szülői hozzájárulás rendben” jelölő. WebP-változatok automatikusan. |
| **Kezdőlap** (globál) | A nyitóoldal szakaszai | Nyitókép, 3 pillér, számok, vendégtabló, hírek, támogatási sáv. |
| **Menü** (globál) | Főmenü + almenü + kiemelt gomb | |
| **Beállítások** (globál) | Név, elérhetőség, lábléc, partnerek | Itt kapcsolható a „Munkaváltozat” sáv is. |
| **Felhasználók** | Admin / Szerkesztő | Felhasználót és szerepkört csak admin kezel. |

## Útvonalak

`/` kezdőlap · `/<slug>` oldalak · `/hirek` (szűrés: `?cimke=<slug>`) · `/hirek/<slug>` ·
`/admin` · `/next/preview?path=…` (előnézet, csak bejelentkezve).

## Stílus

A megjelenés a projekt stílusirányát követi: vászonfehér háttér, erdőzöld és szőttespiros
kiemelés, öltésvonal-elválasztók, Roboto Slab címek, Inter szöveg. Minden a
`src/app/(frontend)/globals.css` fájlban van, külső CSS-keretrendszer nélkül.
