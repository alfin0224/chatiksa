# Chatiksa

Enterprise AI agent + omnichannel CRM platform (WhatsApp-first).

Brand: **Chatiksa** (`chat` + `aksi`)  
Blueprint: [`docs/CHATIKSA_BLUEPRINT.md`](./docs/CHATIKSA_BLUEPRINT.md) · F1 design: [`docs/F1_CHANNEL_SPINE.md`](./docs/F1_CHANNEL_SPINE.md)

## Monorepo layout

```text
apps/
  api/       NestJS HTTP + WhatsApp webhooks + queue producer
  worker/    BullMQ consumers (inbound + agent stub)
  web/       Next.js inbox shell
packages/
  shared/    enums, zod schemas, errors
  db/        Drizzle schema + client (Postgres + pgvector)
  agent/     agent runtime stub + policy gate
  channels/  WhatsApp Cloud API adapters
docs/        product & engineering blueprint
infra/       docker init + terraform placeholder
```

## Prerequisites

- Node.js 20+
- pnpm 9+
- Docker (Postgres + Redis)

## Quick start

```bash
# 1) Install
pnpm install

# 2) Env
cp .env.example .env

# 3) Infra (Postgres host port 5433 — 5432 often already used)
docker compose up -d

# 4) Build packages
pnpm build

# 5) Apply DB migrations (uses DATABASE_ADMIN_URL / superuser)
pnpm db:migrate

# 6) Run (separate terminals or turbo parallel)
pnpm dev:api
pnpm dev:worker
pnpm dev:web
```

- Web: http://localhost:3000
- API health: http://localhost:3001/health
- Inbox shell: http://localhost:3000/inbox (login first)

**DB roles:** runtime apps use `chatiksa_app` (non-superuser) so Postgres RLS is enforced.
Migrations use `chatiksa` via `DATABASE_ADMIN_URL`.

## Useful scripts

| Script | Description |
|---|---|
| `pnpm dev` | Run all `dev` tasks via Turborepo |
| `pnpm build` | Build all apps/packages |
| `pnpm typecheck` | Typecheck workspace |
| `pnpm db:generate` | Drizzle generate migrations |
| `pnpm db:migrate` | Apply migrations |
| `pnpm db:studio` | Drizzle Studio |

## Current scaffold status

- [x] Turborepo + pnpm workspaces
- [x] Shared contracts + DB schema
- [x] WhatsApp webhook verify/normalize stubs
- [x] Queue wiring (API → inbound → agent)
- [x] Agent policy + stub runtime
- [x] Web landing + inbox shell
- [x] Auth / multi-tenant login + Postgres RLS (F0)
- [ ] Persist conversations in DB (F1) — [design doc](./docs/F1_CHANNEL_SPINE.md)
- [ ] Realtime inbox (F2)
- [ ] Real LLM tool-calling (F3)

## F0 Auth endpoints

| Method | Path | Description |
|---|---|---|
| POST | `/auth/register` | Create user + tenant + workspace + session cookie |
| POST | `/auth/login` | Login + session cookie |
| POST | `/auth/logout` | Revoke session |
| GET | `/auth/me` | Current user + workspaces |
| POST | `/auth/workspace/select` | Switch active workspace |
| GET | `/workspaces` | List workspaces |
| GET | `/rls/proof` | Prove tenant RLS context |

Web routes: `/register`, `/login`, `/inbox` (protected).

## License

Private — all rights reserved.
