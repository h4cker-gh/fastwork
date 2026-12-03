# TODO — Fastwork

Short index of what is done, what comes next and in which order.
Detailed product rules live in `README.md`; this file tracks delivery state only.

**Conventions:** code/comments/docs in English · UI copy in Brazilian Portuguese · money in integer cents · all input validated with shared Zod schemas.

**Status:** `[ ]` todo · `[~]` in progress · `[x]` done
**Priority:** P0 = blocks other features · P1 = current milestone · P2 = polish/after MVP

> The numbered checklists below preserve the original delivery plan. The MVP flow is live;
> see `README.md` for the shipped surface and the **Known gaps** list for verified remaining work.

---

## Known gaps (verified before the UI pass)

- [ ] `GET /projects` has no text search, budget-range or skills filters; it also returns every
      status by default instead of only `OPEN` public projects.
- [ ] Wallet mutations are not wrapped in database transactions and deposits have no idempotency
      key. `release` credits the freelancer even when the client balance is insufficient, and
      `refund` can run for `AWAITING_DEPOSIT`, so the ledger can create or lose money.
- [ ] Messages have no unread state, unread counters or pagination; the thread polls every 5 s.
- [ ] Reviews are client → freelancer only; there is no `GET /users/:id/reviews` yet.
- [ ] `GET /projects` sorting accepts `deadline` and `budget`, but the UI does not expose it.
- [ ] Route naming: the TODO says `/sobre`, the app serves `/sobre-nos`.

---

## Already shipped

- [x] Monorepo, Prisma schema, SQLite database and seed
- [x] Registration, login, logout, session restore
- [x] Landing page, themes (light/dark) and dashboard shell
- [x] Perfil: edit name/bio/skills, avatar upload + removal, public profile page
- [x] Shared Zod schemas and auth integration tests

---

## 1. Perfil — Public profile & account page (P0)

Replaces the static "Sua conta" card in `DashboardPage` and gives every user a real identity page.

**Backend**
- [x] `PATCH /api/users/me` (name, bio, skills) — `GET` uses the existing `/api/auth/me`
- [x] `GET /api/users/:id` public profile (no email/private fields)
- [x] `POST` / `DELETE /api/users/me/avatar` — raw upload, magic-byte check, 2 MB limit
- [ ] `GET /api/users/:id/reviews` (paginated; wired after reviews exist)
- [x] Shared `updateProfileSchema` in `packages/shared`
- [ ] Hourly rate, location and portfolio fields (need a Prisma migration)

**Frontend**
- [x] `/perfil` — view + edit form (name, bio, skills), success/error feedback
- [x] `/perfil/:id` — public profile page (portfolio and reviews still pending)
- [x] Avatar upload with size/type validation, preview and initials fallback

**Acceptance:** met — the public page omits the email, validation errors render per field, and the
header/dashboard update immediately after a save.

---

## 2. Publicador de projetos — Project publisher (P1)

**Backend**
- [ ] `POST /api/projects` — title, description, category, budget (cents), deadline, skills
- [ ] `PATCH /api/projects/:id` and `DELETE /api/projects/:id` (owner only)
- [ ] `GET /api/projects?mine=true` — client's own projects with status
- [ ] Status transitions: `DRAFT → OPEN → IN_PROGRESS → COMPLETED / CANCELLED`
- [ ] Authorization: only the owning client can edit/publish

**Frontend**
- [ ] `/projetos/novo` — form with budget, deadline and skill inputs
- [ ] `/meus-projetos` — list with status badges and edit/publish actions
- [ ] "Publicar projeto" CTA on dashboard and project list

**Acceptance:** a client publishes a project and sees it in their list and in the public search.

---

## 3. Buscador de projetos — Project search & detail (P1)

**Backend**
- [ ] `GET /api/projects` — text search, category, budget range, skills, sort, pagination
- [ ] `GET /api/projects/:id` — detail with client summary and proposal count
- [ ] Only `OPEN` projects appear publicly

**Frontend**
- [ ] `/projetos` — search bar, filters, sort, pagination, loading/empty/error states
- [ ] `/projetos/:id` — detail page with "Enviar proposta" placeholder until proposals ship
- [ ] Filter state kept in the URL (shareable/back-button friendly)

**Acceptance:** search and filters return correct subsets; URL reflects the current filters; empty state is useful.

---

## 4. Contratação — Proposals & contract (P0 enabler)

> **Dependency:** conversations and payments are scoped to a `Contract`. This slice must exist before items 5 and 6. It is the README's "Proposals and hiring" milestone.

- [ ] `POST /api/projects/:id/proposals` — freelancer sends proposal (amount, deadline, message)
- [ ] `GET /api/projects/:id/proposals` — client sees proposals
- [ ] `POST /api/proposals/:id/accept` — creates `Contract` atomically, rejects the rest
- [ ] Contract state machine: `ACTIVE → DELIVERED → COMPLETED` (+ cancellation)
- [ ] Frontend: proposal form, proposal list, contract page

---

## 5. Conversa — Contract conversations (P1)

**Backend**
- [ ] `GET /api/contracts/:id/messages` (paginated) and `POST /api/contracts/:id/messages`
- [ ] Authorization: only contract participants can read/write
- [ ] Read state per participant and unread counters
- [ ] `GET /api/conversations` — inbox grouped by contract with last message
- [ ] Transport: polling first; SSE/WebSocket only if time allows

**Frontend**
- [ ] `/mensagens` — inbox with unread badges
- [ ] `/mensagens/:contractId` — thread, composer, auto-scroll, empty state
- [ ] Messages never leak across contracts; safe rendering (no raw HTML)

**Acceptance:** two participants exchange messages in a contract; unread counts update; third parties get `403`.

---

## 6. Pagamento — Protected payment & wallet (P1)

> **Dependency:** needs item 4 (contract) and wallet ledger. Balance changes must run inside DB transactions.

**Backend**
- [ ] `GET /api/wallet` — balance and recent transactions
- [ ] `POST /api/wallet/deposit` — simulated deposit with idempotency key
- [ ] Escrow: `POST /api/contracts/:id/pay` holds funds; release on approval
- [ ] Release/refund on completion or cancellation; append-only `Transaction` ledger
- [ ] Reject insufficient balance, double payment and non-participant actions
- [ ] Tests: atomicity, negative-balance prevention, idempotent retries

**Frontend**
- [ ] `/carteira` — balance, deposit, transaction history
- [ ] Checkout/escrow panel on the contract page with clear states
      (`Aguardando pagamento`, `Valor protegido`, `Liberado`, `Reembolsado`)
- [ ] Confirmation modals and Portuguese status copy

**Acceptance:** paying moves money into escrow exactly once; approval releases to the freelancer; history is consistent.

---

## 7. Sobre nós — About us (P2)

- [ ] `/sobre` — mission, how Fastwork works, team and contact
- [ ] Links from landing page footer and authenticated header/footer
- [ ] Fully responsive, both themes, semantic headings

---

## 8. Navigation & information architecture (P1, small)

- [x] Replace the "Sua conta" dashboard card with a profile summary + link to `/perfil`
- [x] Header: Painel · Perfil, with the avatar linking to `/perfil`
- [ ] Header menu: add Projetos · Meus projetos · Mensagens · Carteira
- [ ] Footer: Sobre nós · Termos · Privacidade (last two as placeholders)
- [ ] Keep routes in Portuguese; keep component/file names in English
- [ ] Mobile navigation drawer

---

## Cross-cutting (apply to every slice)

- [ ] Accessibility: keyboard navigation, focus states, labels, `aria-*`
- [ ] Loading, empty and error states for every new screen
- [ ] API integration tests for happy path + authorization + validation failures
- [ ] Update `README.md` API table, roadmap and demo data
- [ ] Seed demo projects/contracts so the flows are testable without manual setup
- [ ] Portuguese copy review for all new UI text

---

## Suggested order

1. Perfil (unblocks identity across the app)
2. Navigation change "Sua conta" → Perfil
3. Publicador → Buscador de projetos
4. Contratação (enabler)
5. Conversa
6. Pagamento
7. Sobre nós + polish

## Definition of done

A feature is done when: schema + shared validation exist, API enforces authorization, UI handles loading/empty/error, tests pass (`npm test`, `npm run typecheck`), README updated, and the flow works for both a client and a freelancer account.
