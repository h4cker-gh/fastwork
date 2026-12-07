# Fastwork

Fastwork is a freelance marketplace where clients publish projects and freelancers send proposals. The payment stays protected by the platform until the client approves the delivery.

This is an academic project for the System Development course.

- **UI language:** Brazilian Portuguese
- **Code, comments and documentation:** English

## Current status

The full MVP flow is implemented:

- Public landing page, project browsing/detail and about page in Portuguese
- Light and dark themes with system-preference detection
- Registration, login, logout and session restoration
- Responsive authenticated shell with a shared wide content rail
- Dashboard with profile summary, stats, quick actions and recent contracts
- Editable profile with bio, skills and avatar upload, plus public profile pages
- Project publishing, category filters, pagination and proposals per project
- Proposal inbox with accept/reject flow that creates the contract
- Contracts with status transitions, delivery, revision, approval and cancellation
- Contract messaging inbox and threads (5-second polling, no push transport)
- Wallet with simulated deposits, escrow release/refund and transaction history
- Client-to-freelancer reviews on completed contracts
- SQLite database schema and demo seed for the whole product
- Shared Zod schemas between frontend and backend
- Integration tests for the authentication API

Known product gaps are tracked in `TODO.md`.

## Stack

| Layer | Technology |
| --- | --- |
| Frontend | React, TypeScript, Vite, Tailwind CSS, React Router, TanStack Query |
| Backend | Node.js, Express, TypeScript, Zod |
| Database | SQLite with Prisma ORM |
| Authentication | Argon2id password hashing and JWT in an `httpOnly` cookie |
| Monorepo | npm workspaces |

## Repository layout

```text
fastwork/
├── apps/
│   ├── api/                 # Express API
│   │   ├── prisma/          # Schema, migrations and seed
│   │   └── src/
│   │       ├── config/      # Environment validation
│   │       ├── db/          # Prisma client
│   │       ├── lib/         # Password, JWT and error helpers
│   │       ├── middleware/  # Authentication and error handling
│   │       ├── modules/     # Feature modules
│   │       └── types/       # Express type extensions
│   └── web/                 # React single-page application
│       └── src/
│           ├── components/  # Shared UI and layout components
│           ├── features/    # Auth context, route guards and theme provider
│           ├── lib/         # API client and helpers
│           └── pages/       # Landing, auth and dashboard pages
└── packages/
    └── shared/              # Zod schemas and types shared by both apps
```

## Requirements

- Node.js 22 or newer
- npm 10 or newer

## Getting started

```bash
npm install
cp apps/api/.env.example apps/api/.env
```

Open `apps/api/.env` and replace `JWT_SECRET` with a random value:

```bash
openssl rand -hex 32
```

Then create the database, seed demo data and start both apps:

```bash
npm run db:migrate
npm run db:seed
npm run dev
```

- Frontend: <http://localhost:5174> (Vite prints the actual URL if the port is busy)
- API: <http://localhost:3333/api>

`npm install` runs `prisma generate` automatically through the root `postinstall` script.

### Testing from another device on the same network

Both servers listen on all network interfaces, so other devices on the private LAN can open the
`Network` URL that Vite prints on startup, for example `http://192.168.0.10:5174`. All API calls
go through the Vite proxy, so there is no extra CORS or cookie configuration.

If other devices cannot connect, allow Node.js through the Windows Firewall for private networks
(Windows usually shows a prompt the first time the dev server starts).

Because every device goes through the Vite proxy, the API sees all requests coming from the host
machine. When several people test at the same time, raise `AUTH_RATE_LIMIT_MAX` and
`API_RATE_LIMIT_MAX` in `apps/api/.env` (the local development file already uses higher values).

### Password reset

The login screen links to `/recuperar-senha`. Reset tokens are random, single-use, stored only as a
SHA-256 hash and expire after `PASSWORD_RESET_TTL_MINUTES`.

- Configure `SMTP_HOST` (and credentials when needed) in `apps/api/.env` to send real emails.
- Without SMTP, development prints the reset link to the API console. This is enough to test the
  whole flow locally and on the LAN.
- Set `APP_URL` to the address other testers use to open the app, otherwise email links point to
  `localhost` on their own machine.

### Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Client | `ana@fastwork.dev` | `fastwork123` |
| Freelancer | `bruno@fastwork.dev` | `fastwork123` |
| Administrator | `admin@fastwork.dev` | `fastwork123` |

Demo accounts are created by the seed script and are only intended for local development.

## Environment variables

The API reads `apps/api/.env`.

| Variable | Required | Description |
| --- | --- | --- |
| `NODE_ENV` | No | `development`, `test` or `production`. Defaults to `development`. |
| `PORT` | No | API port. Defaults to `3333`. |
| `DATABASE_URL` | Yes | SQLite connection string, for example `file:./dev.db`. |
| `JWT_SECRET` | Yes | Secret used to sign session tokens. Must have at least 32 characters. |
| `UPLOADS_DIR` | No | Where uploaded avatars are stored. Defaults to `apps/api/uploads`. |
| `AUTH_RATE_LIMIT_MAX` | No | Login/register attempts per IP every 15 minutes. Defaults to `5`. |
| `API_RATE_LIMIT_MAX` | No | API requests per IP per hour. Defaults to `1000`. |
| `APP_URL` | No | Public frontend URL used in password reset emails. Defaults to `http://localhost:5174`. |
| `PASSWORD_RESET_TTL_MINUTES` | No | Lifetime of a password reset link. Defaults to `60`. |
| `SMTP_HOST` | No | SMTP server. Without it, reset links are printed to the API console in development. |
| `SMTP_PORT` | No | SMTP port. Defaults to `587`. |
| `SMTP_SECURE` | No | `true` for implicit TLS (usually port 465). Defaults to `false`. |
| `SMTP_USER` / `SMTP_PASS` | No | SMTP credentials when the server requires authentication. |
| `SMTP_FROM` | No | Sender shown in reset emails. Defaults to `Fastwork <no-reply@fastwork.dev>`. |

If you change `PORT`, update the proxy target in `apps/web/vite.config.ts`.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Starts the API and frontend together. |
| `npm run dev:api` | Starts only the API with hot reload. |
| `npm run dev:web` | Starts only the frontend. |
| `npm run build` | Builds the API and frontend for production. |
| `npm run typecheck` | Type-checks the shared package, API and frontend. |
| `npm test` | Runs the API integration tests. |
| `npm run db:migrate` | Creates and applies Prisma migrations. |
| `npm run db:seed` | Inserts demo accounts and wallets. |
| `npm run db:studio` | Opens Prisma Studio. |
| `npm run db:reset` | Drops the database, reapplies migrations and runs the seed. |

## Design system

Fastwork has a light "warm paper" theme and a dark "deep navy" theme. Both use the same semantic CSS variables, so components do not need duplicated `dark:` classes for every color.

### Palette

| Token | Light | Dark | Role |
| --- | --- | --- | --- |
| `background` | `#F8F7F2` | `#0B1220` | Page background |
| `card` | `#FFFFFF` | `#111B2B` | Cards and raised surfaces |
| `surface` | `#F1EFE8` | `#162235` | Subtle grouped areas |
| `foreground` | `#111827` | `#F5F7FB` | Primary text |
| `muted-foreground` | `#5F6B7E` | `#9AA8BE` | Supporting text |
| `primary` | `#2356E8` | `#3665F5` | Primary actions |
| `link` | `#1D4ED8` | `#8AA6FF` | Text links |
| `brand` | `#FFC633` | `#FFC633` | Thunder/speed accent |
| `brand-foreground` | `#1A1400` | `#1A1400` | Text and icons on yellow |
| `border` | `#E3E0D7` | `#25344C` | Dividers and outlines |

Yellow is used for brand moments, progress markers and the "Em breve" state. Blue carries the primary actions, links and professional structure. Status colors stay semantic: green for protected/success, amber for warnings and red for errors.

### Theme behavior

- The first visit follows `prefers-color-scheme`.
- A manual choice is stored in `localStorage` under `fastwork-theme`.
- The inline script in `apps/web/index.html` applies the theme before React renders, preventing a flash of the wrong theme.
- The toggle is available on the landing page, authentication screens and the authenticated app header.
- The selected theme is applied as a `.dark` class on `<html>`; colors are defined in `apps/web/src/index.css`.

### Type and surfaces

Headings use **Sora** and body text uses **Inter**, both loaded through Google Fonts. The design uses a warm neutral light theme, a deep navy dark theme, a 56 px technical grid atmosphere in hero areas, and restrained glows rather than heavy shadows.

The main reusable tokens are exposed as Tailwind utilities:

```text
bg-background  bg-card  bg-surface
text-foreground  text-muted-foreground  text-link
border-border  bg-primary  bg-brand  bg-brand-soft
```

Buttons support `primary`, `secondary`, `ghost` and `brand` variants, with `default`, `sm` and `lg` sizes. The `ButtonLink` component keeps router links visually consistent with buttons.

## API

All current endpoints are under `/api`.

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/health` | Health check. |
| `POST` | `/auth/register` | Creates an account, wallet and session. |
| `POST` | `/auth/login` | Validates credentials and starts a session. |
| `POST` | `/auth/logout` | Clears the session cookie. |
| `POST` | `/auth/forgot-password` | Sends a single-use password reset link when the email exists. |
| `POST` | `/auth/reset-password` | Replaces the password using a valid reset token. |
| `GET` | `/auth/me` | Returns the authenticated user. |
| `PATCH` | `/users/me` | Updates the signed-in user's profile. |
| `POST` | `/users/me/avatar` | Uploads an avatar (`image/png`, `image/jpeg` or `image/webp`, max 2 MB). |
| `DELETE` | `/users/me/avatar` | Removes the avatar. |
| `GET` | `/users/:id` | Returns a public profile (no email). |
| `GET` | `/projects` | Lists projects with `page`, `limit`, `category`, `status` and `sortBy`; returns `{ items, pagination }`. |
| `GET` | `/projects/my` | Lists projects owned by the signed-in client; returns `{ items }`. |
| `GET` | `/projects/:id` | Returns a project with client and assigned freelancer. |
| `POST` | `/projects` | Creates a project for the signed-in client. |
| `PATCH` | `/projects/:id` | Updates an open project (owner only). |
| `DELETE` | `/projects/:id` | Deletes an open project (owner only). |
| `PATCH` | `/projects/:id/status` | Applies a project status transition. |
| `GET` | `/proposals/mine` | Lists proposals sent by the signed-in freelancer. |
| `GET` | `/proposals/project/:projectId` | Lists proposals for a project (participants only). |
| `GET` | `/proposals/:id` | Returns one proposal (participants only). |
| `POST` | `/proposals/project/:projectId` | Sends a proposal to an open project. |
| `POST` | `/proposals/:id/accept` | Accepts a proposal and creates the contract atomically. |
| `POST` | `/proposals/:id/reject` | Rejects a proposal (client only). |
| `GET` | `/contracts` | Lists the user's contracts; optional `role=all\|client\|freelancer`. |
| `GET` | `/contracts/:id` | Returns contract detail for a participant. |
| `GET` | `/contracts/:id/status-labels` | Returns the Portuguese contract status labels. |
| `GET` | `/contracts/:id/transitions` | Returns the allowed contract status transitions. |
| `PATCH` | `/contracts/:id/status` | Applies a contract status transition. |
| `POST` | `/contracts/:id/deliver` | Marks the contract as delivered (freelancer only). |
| `POST` | `/contracts/:id/approve` | Approves the delivery and completes the contract (client only). |
| `POST` | `/contracts/:id/revision` | Requests a revision (client only). |
| `POST` | `/contracts/:id/cancel` | Cancels the contract (participants only). |
| `POST` | `/contracts/:id/review` | Writes the client's review for a completed contract. |
| `GET` | `/contracts/:id/review` | Returns the review for a contract, if present. |
| `GET` | `/messages/inbox` | Lists the user's contract threads with the last message. |
| `GET` | `/messages/contract/:contractId` | Returns the message thread (participants only). |
| `POST` | `/messages/contract/:contractId` | Sends a message in a contract thread. |
| `GET` | `/wallet/balance` | Returns the balance and recent transactions. |
| `GET` | `/wallet/transactions` | Returns transactions; optional `limit` up to 200. |
| `POST` | `/wallet/deposit` | Simulates a wallet deposit. |
| `POST` | `/wallet/release` | Releases contract funds to the freelancer. |
| `POST` | `/wallet/refund` | Refunds contract funds to the client. |
| `GET` | `/network/ip` | Returns the caller's network address (diagnostics). |
| `GET` | `/uploads/avatars/:file` | Serves an uploaded avatar. |

The avatar upload sends the image as the **raw request body** with the image content type, so no
multipart dependency is needed. Files are validated by their magic bytes, stored under
`apps/api/uploads/avatars` and served from `/api/uploads`. Override the directory with `UPLOADS_DIR`.

### Registration example

```http
POST /api/auth/register
Content-Type: application/json
```

```json
{
  "name": "Ana Souza",
  "email": "ana@example.com",
  "password": "minha-senha",
  "passwordConfirmation": "minha-senha"
}
```

```json
{
  "user": {
    "id": "cm...",
    "name": "Ana Souza",
    "email": "ana@example.com",
    "role": "USER",
    "bio": null,
    "avatarUrl": null,
    "skills": null,
    "createdAt": "2026-10-20T01:00:00.000Z"
  }
}
```

### Error format

Errors use a consistent shape:

```json
{
  "error": {
    "code": "EMAIL_IN_USE",
    "message": "Este e-mail já está cadastrado."
  }
}
```

Validation errors also include a `fields` object with messages per field.

## Testing

```bash
npm test
```

The API integration tests run against an isolated SQLite database at `apps/api/prisma/test.db`. The database is recreated and migrated before each run, so the development database is never touched. The suite covers registration, login, sessions, logout and validation errors.

## Data model

| Model | Responsibility |
| --- | --- |
| `User` | Account, profile data and role (`USER` or `ADMIN`). |
| `Wallet` | Available balance in cents. |
| `Project` | Project published by a client. |
| `Proposal` | Freelancer offer for a project. |
| `Contract` | Accepted proposal and its delivery state. |
| `Transaction` | Wallet ledger entries. |
| `Review` | Ratings exchanged after a contract is completed. |
| `Message` | Messages inside a contract. |
| `Notification` | In-app notifications. |

The schema is already in place for the next slices, even though only authentication is wired to the frontend today.

Money is stored as integer cents to avoid floating-point errors. Dates are stored as UTC and returned in ISO 8601 format.

## Security decisions

Implemented now:

- Passwords are hashed with Argon2id.
- Sessions use a signed JWT stored in an `httpOnly`, `SameSite=Lax` cookie.
- The cookie uses `Secure` when `NODE_ENV=production`.
- Sessions expire after 7 days.
- Every input is validated with shared Zod schemas on the server.
- Emails are normalized to lowercase before storage.
- API errors never expose stack traces or database details.
- Authentication middleware protects private routes.

Planned for the next slices:

- Rate limiting on authentication endpoints.
- Email verification and password reset.
- Server-side authorization for every project, proposal, contract and wallet action.
- Atomic database transactions for every balance change.
- Immutable transaction history and an audit log.
- File upload validation and size limits.
- Dispute and administrative resolution flow.
- LGPD-oriented account deletion and data export.

## Roadmap

- [x] Foundation: monorepo, database schema, authentication
- [x] Profiles: public profile, bio, skills and avatar (portfolio still pending)
- [ ] Projects: publish, browse, search and detail
- [ ] Proposals and hiring: send proposal, choose freelancer, create contract
- [ ] Protected payment: deposit into escrow, wallet and transaction history
- [ ] Delivery and approval: submit work, request revision, release payment
- [ ] Reviews, notifications and contract messages
- [ ] Admin, hardening, deployment and demo data

## Team

| Member | Role |
| --- | --- |
| Gusthavo Henrick | Project lead and backend |
| Michel | Full stack |
| Alex | Frontend |
| Rafael | Frontend |
| Bruno | Product manager and backend support |
| Henrique | QA and testing |

## Development conventions

- Code in English; user-facing text in Brazilian Portuguese.
- Functions and modules have docstrings when their behavior is not obvious from the name.
- Keep files focused on one responsibility.
- Validate data at the boundary and keep business rules in services.
- Store money as integer cents.
- Do not commit `.env`, SQLite files or build output.

## Troubleshooting

**The frontend opens on a different port.**
Vite automatically picks the next free port. Use the URL printed in the terminal. The `/api` proxy still points to port `3333`.

**Prisma Client is missing.**
Run `npm run db:generate`.

**The database is in an inconsistent state.**
Run `npm run db:reset` to recreate it and reseed the demo accounts.

**The API fails on startup with an environment error.**
Check that `apps/api/.env` exists and that `JWT_SECRET` has at least 32 characters.
