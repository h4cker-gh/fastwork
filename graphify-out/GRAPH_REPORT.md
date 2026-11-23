# Graph Report - fastwork  (2026-11-06)

## Corpus Check
- Corpus is ~10,561 words - fits in a single context window. You may not need a graph.

## Summary
- 373 nodes · 615 edges · 18 communities (17 shown, 1 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 20 edges (avg confidence: 0.84)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- UI Components & Layouts
- API Bootstrap & Seed
- Product Docs & Architecture
- Auth Core & Security
- Web App Dependencies
- Auth & Theme State
- Root Workspace Config
- API Test Harness
- Shared Package Config
- API Scripts
- API Runtime Dependencies
- API Dev Dependencies
- Base TypeScript Config
- Web TypeScript Config
- API TypeScript Config
- Brand Identity Assets
- Shared TypeScript Config
- Express Type Extensions

## God Nodes (most connected - your core abstractions)
1. `useAuth()` - 15 edges
2. `scripts` - 13 edges
3. `scripts` - 12 edges
4. `lucide-react` - 11 edges
5. `react` - 11 edges
6. `react-router-dom` - 11 edges
7. `ThemeToggle()` - 11 edges
8. `cn()` - 11 edges
9. `App()` - 10 edges
10. `Logo()` - 10 edges

## Surprising Connections (you probably didn't know these)
- `React Root Mount (#root -> /src/main.tsx)` --conceptually_related_to--> `React + Vite Frontend`  [INFERRED]
  apps/web/index.html → README.md
- `Fastwork Design System` --conceptually_related_to--> `Inline Critical Theme Colors`  [INFERRED]
  README.md → apps/web/index.html
- `Brazilian Portuguese Document Locale` --conceptually_related_to--> `Fastwork Freelance Marketplace`  [EXTRACTED]
  apps/web/index.html → README.md
- `Protected Payment and Wallet Slice` --semantically_similar_to--> `Protected Payment (Escrow)`  [INFERRED] [semantically similar]
  TODO.md → README.md
- `Google Fonts (Inter and Sora)` --conceptually_related_to--> `Fastwork Design System`  [EXTRACTED]
  apps/web/index.html → README.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Fastwork Foundation Technology Stack** — readme_react_spa, readme_express_api, readme_prisma_orm, readme_sqlite, readme_zod_shared_schemas [EXTRACTED 1.00]
- **Protected Payment and Contract Flow** — readme_freelance_marketplace, readme_protected_payment, readme_contract_model, readme_wallet_ledger, todo_payment_wallet [INFERRED 0.95]
- **Fastwork Delivery Slices Roadmap** — todo_profile_slice, todo_project_publisher, todo_project_search, todo_proposals_contract, todo_contract_conversations, todo_about_page [EXTRACTED 1.00]

## Communities (18 total, 1 thin omitted)

### Community 0 - "UI Components & Layouts"
Cohesion: 0.10
Nodes (43): App(), AppLayout(), AuthLayout(), AuthLayoutProps, benefits, Alert(), AlertProps, Button() (+35 more)

### Community 1 - "API Bootstrap & Seed"
Cohesion: 0.06
Nodes (35): @fastwork/shared, zod, name, prisma, seed, private, type, version (+27 more)

### Community 2 - "Product Docs & Architecture"
Cohesion: 0.06
Nodes (42): Web App HTML Entry Point, Google Fonts (Inter and Sora), Inline Critical Theme Colors, Brazilian Portuguese Document Locale, React Root Mount (#root -> /src/main.tsx), Pre-React Theme Bootstrap Script, REST API Surface under /api, Argon2id Password Hashing (+34 more)

### Community 3 - "Auth Core & Security"
Cohesion: 0.12
Nodes (23): AppError, createSessionToken(), secretKey, SESSION_COOKIE_NAME, sessionCookieOptions, verifySessionToken(), hashPassword(), verifyPassword() (+15 more)

### Community 4 - "Web App Dependencies"
Cohesion: 0.06
Nodes (32): dependencies, @fastwork/shared, lucide-react, react, react-dom, react-router-dom, @tanstack/react-query, zod (+24 more)

### Community 5 - "Auth & Theme State"
Cohesion: 0.08
Nodes (25): handleLogout(), AUTH_QUERY_KEY, AuthContext, AuthContextValue, AuthProvider(), login(), logout(), register() (+17 more)

### Community 6 - "Root Workspace Config"
Cohesion: 0.07
Nodes (26): description, devDependencies, concurrently, typescript, engines, node, npm, name (+18 more)

### Community 7 - "API Test Harness"
Cohesion: 0.21
Nodes (6): apiDirectory, apiDirectory, TEST_DATABASE_PATH, TEST_DATABASE_URL, TEST_JWT_SECRET, testsDirectory

### Community 8 - "Shared Package Config"
Cohesion: 0.15
Nodes (12): dependencies, zod, exports, zod, main, name, private, scripts (+4 more)

### Community 9 - "API Scripts"
Cohesion: 0.17
Nodes (12): scripts, build, db:generate, db:migrate, db:reset, db:seed, db:studio, dev (+4 more)

### Community 10 - "API Runtime Dependencies"
Cohesion: 0.20
Nodes (10): dependencies, argon2, cookie-parser, dotenv, express, @fastwork/shared, helmet, jose (+2 more)

### Community 11 - "API Dev Dependencies"
Cohesion: 0.20
Nodes (10): devDependencies, prisma, supertest, tsup, tsx, @types/cookie-parser, @types/express, @types/node (+2 more)

### Community 12 - "Base TypeScript Config"
Cohesion: 0.20
Nodes (9): compilerOptions, esModuleInterop, forceConsistentCasingInFileNames, module, moduleResolution, resolveJsonModule, skipLibCheck, strict (+1 more)

### Community 13 - "Web TypeScript Config"
Cohesion: 0.22
Nodes (8): compilerOptions, jsx, lib, noEmit, types, extends, include, ../../tsconfig.base.json

### Community 14 - "API TypeScript Config"
Cohesion: 0.29
Nodes (6): compilerOptions, noEmit, types, extends, include, ../../tsconfig.base.json

### Community 15 - "Brand Identity Assets"
Cohesion: 0.60
Nodes (6): Fastwork Brand Mark (Favicon), Dark-on-Yellow Color Palette (#1A1400 on #FFC633), Lightning Bolt Glyph, Scalable SVG Favicon Format, Speed and Energy Brand Concept, Yellow Rounded Square Badge

### Community 16 - "Shared TypeScript Config"
Cohesion: 0.33
Nodes (5): compilerOptions, noEmit, extends, include, ../../tsconfig.base.json

## Knowledge Gaps
- **28 isolated node(s):** `@fastwork/shared`, `zod`, `@types/cookie-parser`, `@types/express`, `@types/node` (+23 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 190 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `express` connect `Auth Core & Security` to `API Bootstrap & Seed`?**
  _High betweenness centrality (0.119) - this node is a cross-community bridge._
- **What connects `@fastwork/shared`, `zod`, `@types/cookie-parser` to the rest of the system?**
  _28 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `UI Components & Layouts` be split into smaller, more focused modules?**
  _Cohesion score 0.10218579234972677 - nodes in this community are weakly interconnected._
- **Why does `react` connect `UI Components & Layouts` to `Web App Dependencies`, `Auth & Theme State`?**
  _High betweenness centrality (0.059) - this node is a cross-community bridge._
- **Should `API Bootstrap & Seed` be split into smaller, more focused modules?**
  _Cohesion score 0.05708245243128964 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `API Bootstrap & Seed` to `API Test Harness`?**
  _High betweenness centrality (0.049) - this node is a cross-community bridge._
- **Should `Product Docs & Architecture` be split into smaller, more focused modules?**
  _Cohesion score 0.0627177700348432 - nodes in this community are weakly interconnected._