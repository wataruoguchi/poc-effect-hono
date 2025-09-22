## Effect × Hono × Kysely – POC

This is a small, production-style proof of concept demonstrating how to build a web service with:

- Hono for the HTTP layer
- Effect for functional, typed, testable application logic
- Kysely for type-safe SQL and migrations

### What we achieved

- Used Effect across the codebase for unified error handling, resource safety, and composability.
- Implemented a clean database layer with Kysely and Postgres, exposed via `DatabaseService` (Effect service layer) for testability.
- Centralized migration paths in `.config/kysely.config.ts`; runtime migrations use the same directory.
- Built an ESM-friendly `ESMFileMigrationProvider` that loads migrations via file URLs.
- Added a real DB test utility `createTestDb` that creates a fresh database, runs migrations, and returns a live `Kysely` instance.
- Adopted `@effect/vitest` so tests are written as Effects (`it.effect`), removing the need for `runPromise` in tests.
- Wrote integration tests for the repository, service, and end-to-end HTTP routes (Hono `app.request`) against a real database.
- Exposed user-facing endpoints for checking existence, fetching by id, and creating users through application functions.

### Stack

- Runtime: Node.js + TypeScript (ESM)
- Web: Hono
- Services: Effect
- DB: Kysely + Postgres
- Tests: Vitest + @effect/vitest

### Endpoints (prefix: `/api`)

- `GET /users/:name/exists` – Returns `{ exists: boolean }`
- `GET /users/:id` – Returns `{ id, name } | null`
- `POST /users` – Body `{ id: UUID, name: string }` → Returns created user `{ id, name }`

### Local development

1) Install deps

```bash
npm install
```

2) Set database URL (example)

```bash
export DATABASE_URL="postgres://postgres:postgres@localhost:5432/postgres"
```

3) Start dev server

```bash
npm run dev
```

Open `http://localhost:3000` if your entry serves a web page. Otherwise, use a tool like curl or httpie to hit the API.

### Testing

- Test

```bash
npm run test
```

### Notable files

- `.config/kysely.config.ts` – Exports `MIGRATIONS_DIR`/`SEEDS_DIR` and configures Kysely-ctl
- `src/dev-tools/ESMFileMigrationProvider.ts` – ESM loader for migrations
- `src/dev-tools/create-test-db.ts` – Creates a test DB, runs migrations, returns live `Kysely`
- `src/modules/shared/infra/database.service.ts` – Effect-based DB service and error model
- `src/modules/user/infra/user.repository.impl.ts` – Repository implemented with Kysely using Effect helpers
- `src/modules/user/application/user.app.ts` – App-level functions `getUserById`, `createUser`
- `src/modules/user/interface/user.handler.ts` – Hono handlers (exists, get by id, create)
- `src/modules/user/tests/users.e2e.test.ts` – End-to-end tests via Hono `app.request`

### Design notes

- Everything is wired through Effect layers, so functions remain pure and testable.
- Database effects are funneled through `dbQuery` to consistently map errors to domain-specific types.
- Tests prefer `it.effect` to run Effects directly, improving clarity and eliminating `runPromise` boilerplate.
