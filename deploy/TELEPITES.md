# Telepítés a Rackhost VPS-re

Felállás: **Rackhost VPS 2GB** (Ubuntu 24.04 LTS) + heti Rackhost-mentés. A Docker-képet a **GitHub
építi** (`.github/workflows/docker.yml`), a szerver csak letölti, így a 2 GB RAM bőven elég.

```
internet ──▶ Caddy (80/443, automatikus HTTPS) ──▶ web (Payload + Next.js, :3000)
                                                    │
                                     dumbraven-data kötet (SQLite + képek)
                                                    │
                                     backup (minden éjjel → deploy/backups/)
```

Becsült idő: kb. 30–45 perc, plusz a DNS terjedése.

---

## 0. Előfeltételek

- Megrendelt VPS, ismert **IP-cím** és root-hozzáférés (jelszó vagy SSH-kulcs).
- A domain (pl. `dumbravenimagyarhaz.org`) a Rackhostnál.
- Legalább egyszer lefutott a GitHubon a **Docker-kép** workflow (Actions fül, zöld pipa).
  Utána nézd meg: *GitHub → a profilod → Packages → dumbraveniiskola → Package settings →
  Danger Zone → Change visibility → **Public***. Ha a csomag privát, a szerver nem tudja letölteni.

## 1. DNS a Rackhostnál

A Rackhost felületén a domain DNS-beállításainál vegyél fel két **A rekordot**:

| Név | Típus | Érték |
|---|---|---|
| `@` (maga a domain) | A | a VPS IP-címe |
| `www` | A | a VPS IP-címe |

Ha a VPS-nek van IPv6-címe, ugyanezt **AAAA** rekorddal is. A terjedés néhány perctől pár óráig tart.
Ellenőrzés a saját gépeden: `nslookup dumbravenimagyarhaz.org` → a VPS IP-címét kell mutatnia.

> A HTTPS-tanúsítványt a Caddy csak akkor tudja megkérni, ha a DNS már a szerverre mutat.
> Előbb a DNS, utána az 5. lépés.

## 2. A szerver alapbeállítása

Belépés (Windows PowerShellben is működik):

```bash
ssh root@<IP-CÍM>
```

Frissítés, tűzfal és egy kis swap a biztonság kedvéért:

```bash
apt update && apt -y upgrade
apt -y install ufw git unattended-upgrades
ufw allow OpenSSH && ufw allow 80/tcp && ufw allow 443 && ufw --force enable

# 2 GB swap – ha egyszer elfogyna a memória, ne álljon le az oldal
fallocate -l 2G /swapfile && chmod 600 /swapfile && mkswap /swapfile && swapon /swapfile
echo '/swapfile none swap sw 0 0' >> /etc/fstab

timedatectl set-timezone Europe/Budapest
```

**SSH-kulcs (erősen ajánlott).** Ha még nincs kulcsod, a saját gépeden: `ssh-keygen -t ed25519`,
majd: `ssh-copy-id root@<IP-CÍM>`. Windows alatt `ssh-copy-id` nincs; ott a
`C:\Users\<név>\.ssh\id_ed25519.pub` tartalmát kell a szerveren a `/root/.ssh/authorized_keys`
fájlba másolni. **Csak ha a kulcsos belépés már bizonyosan működik** (új ablakban kipróbáltad),
kapcsold ki a jelszavas belépést:

```bash
sed -i 's/^#\?PasswordAuthentication .*/PasswordAuthentication no/' /etc/ssh/sshd_config
systemctl restart ssh
```

## 3. Docker telepítése

```bash
curl -fsSL https://get.docker.com | sh
docker --version && docker compose version
```

## 4. A beállítások letöltése

```bash
git clone https://github.com/gyorgyadam/dumbraveniiskola.git /opt/dumbraveniiskola
cd /opt/dumbraveniiskola/deploy
cp .env.example .env
sed -i "s/^PAYLOAD_SECRET=.*/PAYLOAD_SECRET=$(openssl rand -hex 32)/" .env
nano .env        # DOMAIN ellenőrzése, mentés: Ctrl+O, Enter, kilépés: Ctrl+X
```

A `PAYLOAD_SECRET`-et **ne változtasd meg később**, mert akkor minden bejelentkezés érvényét veszti.
A `.env` fájlról legyen egy másolatod a jelszókezelődben.

## 5. Indítás

```bash
cd /opt/dumbraveniiskola/deploy
docker compose pull
docker compose up -d
docker compose logs -f web caddy      # kilépés: Ctrl+C
```

Akkor van rendben, ha a `web` naplóban látszik a `Ready`, a `caddy` naplóban pedig a
`certificate obtained successfully`. Ezután nyisd meg: `https://<DOMAIN>`.

## 6. Első admin – azonnal!

Nyisd meg a `https://<DOMAIN>/admin` címet, és **rögtön hozd létre a saját fiókodat**: az első
regisztrált felhasználó lesz az admin. Amíg ez nincs meg, elvileg bárki megteheti.
Utána az adminban: *Felhasználók → Új* → Tamás és Majzik-Daczó Kinga szerkesztőként.

Mintatartalom (opcionális, csak üres adatbázisra):

```bash
docker compose run --rm tools
```

## 7. Frissítés

Minden `main`-re kerülő változás után a GitHub kb. 5–8 perc alatt elkészíti az új képet. Utána:

```bash
cd /opt/dumbraveniiskola/deploy
git pull                                   # ha a deploy/ beállításai változtak
docker compose pull && docker compose up -d
docker image prune -f                      # régi képek törlése
```

Az adatbázis-migrációk induláskor maguktól lefutnak.

**Visszaállás egy korábbi verzióra:** a `.env`-ben `TAG=<commit SHA>` (a GitHubon a commit
azonosítója), majd `docker compose pull && docker compose up -d`. Ha közben adatbázis-migráció
is futott, előbb az adatbázist is vissza kell állítani (lásd lent).

## 8. Mentések

| Mi | Mikor | Hol |
|---|---|---|
| Adatbázis + képek | minden nap 3:00-kor, 14 napig | `/opt/dumbraveniiskola/deploy/backups/<dátum>/` |
| A teljes szerver | hetente (Rackhost) | Rackhost felület |

Kézi mentés: `docker compose exec backup sh /backup.sh`.

**Legyen másolat a szerveren kívül is**, például havonta a saját gépedre:

```bash
scp -r root@<IP-CÍM>:/opt/dumbraveniiskola/deploy/backups/<dátum> .
```

**Visszaállítás** egy mentésből:

```bash
cd /opt/dumbraveniiskola/deploy
docker compose stop web
D=backups/<dátum>
docker run --rm -v deploy_dumbraven-data:/data -v "$PWD/$D":/b alpine sh -c \
  'cp /b/dumbraven.db /data/dumbraven.db && rm -rf /data/media && tar -xzf /b/media.tar.gz -C /data && chown -R 1001:1001 /data'
docker compose start web
```

(A kötet neve: `docker volume ls`; ha a mappa neve `deploy`, akkor `deploy_dumbraven-data`.)

## 9. Facebook-import a szerveren

Másold fel a kicsomagolt exportot, majd:

```bash
scp -r ./facebook-export root@<IP-CÍM>:/root/fb-export
cd /opt/dumbraveniiskola/deploy
docker compose run --rm -v /root/fb-export:/fb-export:ro -e FB_DRY_RUN=1 tools \
  node_modules/.bin/payload run src/scripts/import-facebook.ts      # csak listáz
docker compose run --rm -v /root/fb-export:/fb-export:ro tools \
  node_modules/.bin/payload run src/scripts/import-facebook.ts      # behozza
```

Az export gyerekfotókat tartalmaz: a behozatal után töröld a szerverről (`rm -rf /root/fb-export`).

## 10. Az importált hírek utólagos rendbetétele

A 2026-12-05-i Facebook-import hosszú (≈90 karakteres) URL-részleteket és szó közepén
elvágott alternatív képszövegeket adott. Ez a szkript rövidre cseréli az URL-részletet a még
**piszkozat** hírekben (a megjelentekhez nem nyúl), és szóhatáron vágja az alt szövegeket.
Futtatás előtt készíts mentést (8. pont).

```bash
cd /opt/dumbraveniiskola/deploy
docker compose run --rm tools node_modules/.bin/payload run src/scripts/fix-import.ts   # csak listáz
docker compose run --rm -e FIX_APPLY=1 tools \
  node_modules/.bin/payload run src/scripts/fix-import.ts                                # elmenti
```

## 11. Keresők és megosztás

- **Oldaltérkép:** `https://<DOMAIN>/sitemap.xml`, **robots:** `/robots.txt`, **RSS:** `/hirek/feed.xml`.
  Mindhárom magától frissül; a piszkozatok nem kerülnek bele.
- **Megosztási kép:** minden oldal és hír `og:image`-e egy 1200×630-as JPEG (`/og/<kép-azonosító>.jpg`),
  a kép fókuszpontja körül kivágva. A forrás sorrendben: a SEO-fül képe → borító- vagy fejléckép →
  a hír galériája → a kezdőlap nyitóképe. Csak „Nyilvánosan megjelenhet” jelölésű kép lehet.
  Ha a Facebook a régi előnézetet mutatja: <https://developers.facebook.com/tools/debug/> → „Scrape Again”.
- **Google Search Console:** <https://search.google.com/search-console> → *Tartomány* típusú tulajdon
  (`dumbravenimagyarhaz.org`) → a kapott TXT-rekordot vedd fel a Rackhost DNS-kezelőjében → igazolás →
  *Webhelytérképek* → `sitemap.xml`. A régi domaint (`dumbraveniskola.org`) is vedd fel ugyanígy, majd a
  régi tulajdon *Beállítások → Címváltozás* menüjében jelezd az átköltözést.
- **Bing Webmaster Tools:** <https://www.bing.com/webmasters> → „Importálás a Google Search Console-ból”.

## Hibaelhárítás

- **Nincs HTTPS / tanúsítványhiba:** a DNS még nem a szerverre mutat (`nslookup`), vagy a 80/443-as
  port zárva van (`ufw status`). Javítás után: `docker compose restart caddy`.
- **`denied` / `unauthorized` a `pull`-nál:** a GHCR-csomag privát, lásd a 0. lépést.
- **Az oldal 502-t ad:** a web még indul vagy leállt, lásd `docker compose logs web`.
- **Elfogyott a hely:** `df -h`, `docker system df`, illetve a régi mentések (`deploy/backups`).
