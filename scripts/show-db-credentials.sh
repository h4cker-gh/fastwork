#!/usr/bin/env bash
# Prints the local database credentials stored outside Git.
# Usage: ./scripts/show-db-credentials.sh [--password]
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SECRETS_FILE="$ROOT/.secrets/database.env"

if [[ ! -f "$SECRETS_FILE" ]]; then
  echo "No secrets file found at: $SECRETS_FILE" >&2
  echo "Create it with DB_PASSWORD=<value> and DATABASE_URL=<url>." >&2
  exit 1
fi

# shellcheck disable=SC1090
source "$SECRETS_FILE"

if [[ "${1:-}" == "--password" ]]; then
  printf '%s\n' "${DB_PASSWORD:?DB_PASSWORD is not set}"
  exit 0
fi

cat <<EOF
Database credentials (local only, never commit):
  Host:     ${DB_HOST:-localhost}
  Port:     ${DB_PORT:-5432}
  User:     ${DB_USER:-fastwork}
  Database: ${DB_NAME:-fastwork}
  Password: ${DB_PASSWORD:?DB_PASSWORD is not set}
  URL:      ${DATABASE_URL:?DATABASE_URL is not set}
EOF
