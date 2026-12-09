#!/usr/bin/env bash
set -euo pipefail

# Limpa o banco SQLite local do FastWork e recria o schema.
# Uso:
#   bash scripts/clean-db.sh
#   bash scripts/clean-db.sh --no-seed

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
API_DIR="$ROOT_DIR/apps/api"
DB_FILE="$API_DIR/prisma/dev.db"

SEED=1
for arg in "$@"; do
  case "$arg" in
    --no-seed) SEED=0 ;;
    -h|--help)
      echo "Uso: bash scripts/clean-db.sh [--no-seed]"
      exit 0
      ;;
    *)
      echo "Argumento desconhecido: $arg"
      echo "Uso: bash scripts/clean-db.sh [--no-seed]"
      exit 1
      ;;
  esac
done

echo "==> Limpando banco de dados do FastWork"
echo "    DB: $DB_FILE"

rm -f "$DB_FILE" "$DB_FILE-journal" "$DB_FILE-shm" "$DB_FILE-wal"
echo "==> Arquivos SQLite removidos"

cd "$API_DIR"

echo "==> Aplicando migrations (prisma migrate deploy)..."
npx prisma migrate deploy

if [ "$SEED" -eq 1 ]; then
  echo "==> Rodando seed..."
  npm run db:seed
else
  echo "==> Seed ignorado (--no-seed)"
fi

echo "==> Banco limpo com sucesso."
