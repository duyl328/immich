# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Immich is a self-hosted photo and video management solution. It is a monorepo managed with **pnpm workspaces** containing:

- **`server/`** — NestJS backend (TypeScript), handles API, background jobs, and business logic
- **`web/`** — SvelteKit frontend (TypeScript)
- **`mobile/`** — Flutter mobile app (iOS + Android)
- **`machine-learning/`** — Python/FastAPI ML service (face recognition, CLIP, OCR)
- **`cli/`** — Node.js CLI tool (`@immich/cli`)
- **`open-api/typescript-sdk/`** — Auto-generated TypeScript SDK (`@immich/sdk`)
- **`e2e/`** — End-to-end tests (Vitest + Playwright)

## Development Commands

### Start Development Environment
```bash
make dev          # Start all services via Docker Compose (with hot reload)
make dev-update   # Rebuild and start (use after dependency changes)
make dev-down     # Stop all services
```

### Per-package commands (using pnpm filters)

**Server:**
```bash
pnpm --filter immich run test              # Unit tests
pnpm --filter immich run test:medium       # Integration tests (requires Docker)
pnpm --filter immich run lint:fix
pnpm --filter immich run format:fix
pnpm --filter immich run check            # TypeScript type check
pnpm --filter immich run build
```

**Web:**
```bash
pnpm --filter immich-web run test
pnpm --filter immich-web run lint:fix
pnpm --filter immich-web run check:svelte
pnpm --filter immich-web run check:typescript
pnpm --filter immich-web dev              # Dev server on port 3000
```

**CLI:**
```bash
pnpm --filter @immich/cli run test
pnpm --filter @immich/cli run build
```

**SDK (must build before web/CLI):**
```bash
make build-sdk    # or: pnpm --filter @immich/sdk run build
```

### Makefile shortcuts
```bash
make test-server        # Run server unit tests
make lint-server        # Lint server
make check-web          # TypeScript + Svelte checks for web
make build-web          # Build web (also builds SDK)
make format-all         # Format all packages
make lint-all           # Lint all packages
make open-api           # Regenerate OpenAPI specs (Dart + TypeScript)
make sql                # Sync SQL queries (run after changing @GenerateSql decorated methods)
make hygiene-all        # Full hygiene check (audit + format + check + sql)
```

### Machine Learning
```bash
cd machine-learning
uv run pytest           # Run tests
uv run pytest test_main.py::test_name  # Run single test
```

### E2E Tests
```bash
make e2e                # Start e2e environment
pnpm --filter immich-e2e run test       # API e2e tests
pnpm --filter immich-e2e run test:web   # Playwright web tests
```

## Architecture

### Server Architecture (NestJS)

The server runs two separate workers:
- **API worker** (`src/workers/api.ts`) — handles HTTP requests
- **Microservices worker** (`src/workers/microservices.ts`) — processes background jobs via BullMQ queues

**Layered structure:**
- `src/controllers/` — HTTP controllers, request/response DTOs, routing
- `src/services/` — Business logic (one service per domain)
- `src/repositories/` — Data access layer (database, external services)
- `src/schema/` — Database schema definitions using `@immich/sql-tools` decorators
- `src/queries/` — Pre-generated SQL query files (auto-generated via `make sql`)
- `src/cores/` — Shared business logic utilities (e.g., `storage.core.ts`)
- `src/dtos/` — Shared DTOs
- `src/enum.ts` — Central enum definitions
- `src/decorators.ts` — Custom decorators including `@GenerateSql`

**Database:** PostgreSQL via Kysely (query builder). Schema tables are defined in `src/schema/tables/`, with migrations in `src/schema/migrations/`. SQL queries are auto-generated from repository methods decorated with `@GenerateSql` — always run `make sql` after modifying these.

**Queue system:** BullMQ backed by Redis. Job names and queue names are defined in `src/enum.ts`.

**Machine Learning integration:** The server communicates with the Python ML service via HTTP (`MachineLearningRepository`).

### Web Architecture (SvelteKit)

- `src/lib/` — Shared components, stores, services, utilities
- `src/lib/components/` — Reusable Svelte components
- `src/lib/stores/` — Svelte stores for state management
- `src/lib/services/` — API-calling services (wrapping the SDK)
- `src/routes/` — SvelteKit file-based routing
  - `(user)/` — Authenticated user routes (photos, albums, search, etc.)
  - `admin/` — Admin panel routes
  - `auth/` — Authentication routes
- `src/i18n/` — Internationalization (Weblate managed, do not edit translation files directly)

The web app uses `@immich/sdk` (the auto-generated TypeScript SDK) for all API calls.

### OpenAPI / SDK Flow

1. Server defines API via NestJS/Swagger decorators on controllers
2. `make open-api` generates `open-api/immich-openapi-specs.json` and regenerates:
   - `open-api/typescript-sdk/src/` — TypeScript SDK used by web and CLI
   - `mobile/openapi/` — Dart SDK used by the mobile app
3. After API changes, run `make open-api` and commit the generated files

### Machine Learning Service (Python/FastAPI)

- `immich_ml/` — Main package with FastAPI app, model cache, and inference logic
- Models are downloaded from HuggingFace and cached; supports ONNX runtime with CPU/CUDA/OpenVINO/ROCm backends
- Tasks: CLIP (visual/text search), face detection/recognition, OCR

### Mobile App (Flutter)

- `lib/` — Dart source with clean architecture:
  - `domain/` — Domain entities and interfaces
  - `infrastructure/` — Repository implementations
  - `presentation/` — UI (pages, widgets)
  - `services/` — Business logic services
  - `providers/` — Riverpod state management
- `openapi/` — Auto-generated Dart API client (do not edit manually)

## Key Conventions

- **SQL queries:** Methods in repositories that use raw SQL should be decorated with `@GenerateSql`. After changing these, run `make sql` to regenerate the `.sql` files in `src/queries/`.
- **Database migrations:** Run `pnpm --filter immich run migrations:generate` to generate migrations from schema changes.
- **Translations:** All i18n strings are managed in `i18n/` via Weblate. Add new keys to `i18n/en.json`; do not add other language files.
- **Feature freezes:** PRs targeting **Sharing/Asset ownership** or **(External) libraries** are not accepted.
- **Package manager:** Use `pnpm` (v10+). Do not use npm or yarn.
- **Node version:** 24.x (see `mise.toml`).
