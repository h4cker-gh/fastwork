# Slice — Perfil (MVP)

Status: implemented (backend + frontend + tests) · Owner: General · Scope: profile only (projects come next)

## Goal

A signed-in user can view and edit their profile (name, bio, skills, avatar), any visitor can see a
public profile, and the dashboard "Sua conta" block becomes a real profile entry point.

## Decisions

- Avatar is a **real file upload** (MVP), stored on disk and served by the API.
- Raw binary upload (`Content-Type: image/*`), **no multipart**, so no new dependency is needed.
- Uploaded files are served from `/api/uploads/**` so the existing Vite `/api` proxy covers them.
- `skills` is stored in SQLite as a comma-separated string but exposed by the API as `string[]`.
- Profile routes are Portuguese (`/perfil`, `/perfil/:id`); code stays in English.
- No Prisma migration: `User.bio`, `User.avatarUrl` and `User.skills` already exist.

## API contract

| Method | Endpoint | Auth | Body | Success |
| --- | --- | --- | --- | --- |
| `PATCH` | `/api/users/me` | yes | `UpdateProfileInput` | `200 { user: AuthUser }` |
| `POST` | `/api/users/me/avatar` | yes | raw image (`png`, `jpeg`, `webp`, ≤ 2 MiB) | `200 { user: AuthUser }` |
| `DELETE` | `/api/users/me/avatar` | yes | — | `200 { user: AuthUser }` |
| `GET` | `/api/users/:id` | no | — | `200 { user: PublicProfile }` |

`UpdateProfileInput` = `{ name: string; bio?: string; skills?: string[] }` from
`@fastwork/shared` (`updateProfileSchema`). `undefined` leaves a field unchanged; `""` / `[]` clears it.

Error codes: `VALIDATION_ERROR` (400, with `fields`), `UNAUTHENTICATED` (401), `USER_NOT_FOUND` (404),
`UNSUPPORTED_MEDIA_TYPE` (415), `IMAGE_TOO_LARGE` (413), `INVALID_IMAGE` (400).

Avatar rules:

- Magic-byte check per format, never trust `Content-Type` or a filename.
- Filename is server-generated (`crypto.randomUUID()`), extension derived from the detected format.
- Uploading or deleting replaces/removes the previous file (missing file is not an error).
- Stored under `UPLOADS_DIR/avatars/`, default `apps/api/uploads`; `avatarUrl` = `/api/uploads/avatars/<file>`.

## Frontend contract

- `/perfil` (protected): view + edit, avatar upload/remove, skills chip editor, success/error feedback.
- `/perfil/:id` (public): read-only profile; "Editar perfil" when it is the signed-in user.
- Dashboard: "Sua conta" block becomes "Seu perfil" with avatar, bio, skills and a link to `/perfil`.
- Header: "Perfil" nav item, avatar links to `/perfil` and renders the uploaded image when present.
- `AuthContext` exposes `updateUser(user)` so the header updates after a save without a refetch.

## File ownership (parallel work)

- **Backend:** `packages/shared/**`, `apps/api/**`, `.gitignore`
- **Frontend:** `apps/web/**`

Do not edit outside your area. Shared types are already committed by the coordinator.

## QA verification — 2026-11-06

QA run against the working tree; no application/source files were changed.

- `npm run typecheck` — PASS (shared, api, web `tsc --noEmit`).
- `npm test` — PASS (2 files, 20 tests; vitest recreated `apps/api/prisma/test.db` via global setup).
- `npm run build` — PASS (API `tsup` + web `tsc --noEmit && vite build`, 2014 modules).
- Isolated API E2E (`/tmp/fastwork-qa.db`, `UPLOADS_DIR=/tmp/fastwork-qa-uploads`, port 3399) — PASS:
  register/login/session; PATCH full/partial/clear; public profile without `email`/`passwordHash`;
  unknown id 404; unauth 401; avatar 415 (no CT, `text/plain`, `image/gif`, octet-stream), 400
  `INVALID_IMAGE`, 413 >2 MiB, exact 2 MiB; magic-byte format detection; replace/delete file;
  avatar bytes match; static traversal attempts all 404. Temp DB/uploads removed and server stopped.

Findings (no hard contract failures):

- MEDIUM (UX): a skill typed in `SkillEditor` but not committed with Enter/“Adicionar” is silently
  discarded when “Salvar alterações” is clicked (`SkillEditor.tsx:17,23-35`;
  `ProfilePage.tsx:86,291`).
- LOW: `POST /api/users/me/avatar` with `Content-Type: application/json` and malformed JSON returns
  400 `INVALID_JSON` (global `express.json`, `app.ts:21`) instead of 415.
- LOW: `entity.too.large` maps to `IMAGE_TOO_LARGE` globally (`error-handler.ts:55-59`); an oversized
  JSON body on a non-avatar route would report the wrong code (inferred from code, not exercised).
- INFO: magic-byte checks are prefix-only; a 3-byte `FF D8 FF` body is accepted as JPEG
  (`avatar.service.ts:28-46`). Consistent with “magic-byte detection only”, but not real image validation.
- INFO: avatar upload/remove shows errors but no success alert; the image change is the only confirmation
  (`ProfilePage.tsx:151-180`).
- INFO: skill input `maxLength=30` truncates pasted comma-separated lists longer than 30 chars
  (`SkillEditor.tsx:79`).
- Not covered: no browser/frontend dev-server run; frontend checks above are code-level.

### Follow-up fixes applied after QA

- FIXED (D1): the skill draft now lives in `ProfilePage` and is merged into the payload on submit, so a
  typed-but-uncommitted skill is saved. The `SkillEditor` input no longer truncates pasted lists at 30
  characters; `parseSkills` still enforces 30 characters per skill and 10 skills.
- FIXED (INFO): avatar upload/removal now shows a success alert (`Foto de perfil atualizada/removida.`).
- WONTFIX (D2): malformed JSON on the avatar endpoint stays `INVALID_JSON` — the global JSON parser
  rejects it before the route, which is the correct generic error for a broken body.
- WONTFIX (D3): `entity.too.large` keeps the `IMAGE_TOO_LARGE` mapping; only the avatar route accepts
  large bodies today (the JSON limit is 1 MB, so the practical impact is theoretical).
