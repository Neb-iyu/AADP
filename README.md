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

## Registry service

The registry runs on port 3001 and owns its own `registry` database. `start:prod` applies pending Prisma migrations before booting, so the database tables are created automatically.

```bash
npm run build --workspace=@aadp/registry-service
DATABASE_URL=postgresql://aadp:aadp@localhost:5432/registry \
  npm run start:prod --workspace=@aadp/registry-service
```

Adjust the URL if `POSTGRES_PORT` or the credentials in `.env` differ. Endpoints:

```bash
curl http://localhost:3001/health

curl -X POST http://localhost:3001/beneficiaries \
  -H 'Content-Type: application/json' \
  -d '{"nationalId":"123456789012","fullName":"Abebe Bikila","region":"Oromia"}'

curl http://localhost:3001/beneficiaries/<id>/eligibility
```

`POST /beneficiaries` returns the new `id`; the raw national ID is hashed with SHA-256 and only `nationalIdHash` is stored.
