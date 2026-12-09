# AADP

Anticipatory Aid Disbursement Platform. See `AADP_AGENT_HANDOFF.md` for the full design, API contracts, schema, and roadmap.

## Quickstart

Requires Node 20+ and Docker with Compose v2.

```bash
cp .env.example .env
npm ci
npm run infra:up     # Postgres, RabbitMQ (management UI on :15672), Redis
npm run infra:down   # stop and remove volumes
```

If host port 5432 is already in use, set `POSTGRES_PORT` in `.env` to a free port and update the `*_DATABASE_URL` values to match.

## Common commands

```bash
npm run lint
npm run typecheck
npm test
npm run build
```
