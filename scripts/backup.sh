#!/bin/bash

BACKUP_DIR="./backups"
DATE=$(date +"%Y%m%d_%H%M%S")

mkdir -p $BACKUP_DIR

docker exec elbook-db mysqldump \
  -u elbook \
  -pelbookpass \
  --databases elbook \
  > $BACKUP_DIR/elbook_$DATE.sql

echo "バックアップ完了: $BACKUP_DIR/elbook_$DATE.sql"