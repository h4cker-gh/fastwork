# Database credencials (local only)

The real database password is **never committed to Git**. It lives in a local
secrets file that is ignored by `.gitignore`:

```
.secrets/database.env
```

## Retrieve the credentials

```bash
./scripts/show-db-credentials.sh          # prints all values
./scripts/show-db-credentials.sh --password  # prints only the password
```

## PostgreSQL URL note

The password contains `@`, which is reserved in a URL. It must be
percent-encoded as `%40`, otherwise the connection URL breaks:

```
postgresql://fastwork:%40Fastwork123@localhost:5432/fastwork
```

When setting the password in `apps/api/.env`, use the raw value:

```
DATABASE_URL="postgresql://fastwork:%40Fastwork123@localhost:5432/fastwork"
```

## Rules

- `.secrets/` and `.env` are ignored by Git. Keep it that way.
- Never paste the password into source files, docs, issues, or commits.
- Rotate the password if it is ever exposed (chat, logs, screenshots).
- For production, prefer a secrets manager (e.g. Docker secrets, Vault,
  systemd `EnvironmentFile` with `0600` permissions) instead of a plain file.
