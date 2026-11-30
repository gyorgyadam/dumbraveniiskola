#!/bin/sh
# Napi mentés a backup konténerben. Kézzel is futtatható:
#   docker compose exec backup sh /backup.sh
set -eu

STAMP=$(date +%Y-%m-%d_%H%M)
DEST=/backups/$STAMP
mkdir -p "$DEST"

# 1) Adatbázis – az SQLite saját mentési parancsával, futás közben is konzisztens
sqlite3 /data/dumbraven.db ".backup '$DEST/dumbraven.db'"

# 2) Feltöltött képek
tar -czf "$DEST/media.tar.gz" -C /data media

# 3) Régi mentések törlése
find /backups -mindepth 1 -maxdepth 1 -type d -mtime +"${BACKUP_KEEP_DAYS:-14}" -exec rm -rf {} +

echo "$(date '+%F %T') mentés kész: $DEST ($(du -sh "$DEST" | cut -f1))"
