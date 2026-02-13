# Jobharbor Webfrontend

Minimal Vue 3 frontend for browsing job postings from Jobharbor API.

## Stack

- Vue 3 + Vite + TypeScript
- Pinia + Vue Router
- Axios
- Vitest + ESLint + Prettier + vue-tsc
- Docker + Docker Compose
- GitHub Actions

## Prerequisites

- Node.js 20+
- npm 10+
- Docker + Docker Compose

## Environment Variables

- `VITE_API_BASE_URL` (default: `http://localhost:8000`)

Copy `.env.example` to `.env` and adjust if needed.

## Run Locally (Node)

```bash
npm ci
npm run dev
```

App runs at `http://localhost:5173`.

## Quality Gates

```bash
npm run lint
npm run format:check
npm run typecheck
npm run test
```

## Run With Docker Compose

```bash
docker compose up --build
```

App runs at `http://localhost:8080`.

Runtime approach: build-time injection for `VITE_API_BASE_URL` via Docker build arg and compose variable. Changing API URL requires rebuild.

## Routes

- `/jobs`: list with search + filters (`q`, `location`, `source`, `tag`)
- `/jobs/:id`: detail page

## CI

Workflow: `.github/workflows/ci.yml`

Runs on pull requests and pushes to `main`:

1. `npm ci`
2. `npm run lint`
3. `npm run format:check`
4. `npm run typecheck`
5. `npm run test`
6. `docker build`

## Evidence Artifacts

Add screenshots in `docs/evidence/`:

- CI green run
- `docker compose up` output and running app
