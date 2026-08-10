# UrbanVerse — Deployment Guide

## Option A: Docker Compose (single host / staging)

1. Copy env files and fill in real values:
   ```bash
   cp backend/.env.example backend/.env
   cp frontend/.env.example frontend/.env
   ```
2. Export the secrets Compose needs (or put them in a `.env` at `infra/docker/`):
   ```bash
   export JWT_ACCESS_SECRET=$(openssl rand -hex 32)
   export JWT_REFRESH_SECRET=$(openssl rand -hex 32)
   export GEMINI_API_KEY=your_gemini_api_key
   export NEXT_PUBLIC_MAPBOX_TOKEN=your_mapbox_public_token
   ```
3. Build and start everything:
   ```bash
   npm run docker:up
   ```
   This brings up Postgres, the backend (runs `prisma migrate deploy` on boot), the Next.js frontend, and an nginx reverse proxy on port 80.
4. Seed demo data (optional):
   ```bash
   docker compose -f infra/docker/docker-compose.yml exec backend npm run prisma:seed
   ```
5. Visit `http://localhost` — nginx routes `/api/*` and `/socket.io/*` to the backend and everything else to the frontend.

## Option B: Kubernetes (production)

1. Create the namespace and secrets:
   ```bash
   kubectl create namespace urbanverse
   kubectl -n urbanverse create secret generic urbanverse-secrets \
     --from-literal=POSTGRES_USER=urbanverse \
     --from-literal=POSTGRES_PASSWORD=$(openssl rand -hex 16) \
     --from-literal=POSTGRES_DB=urbanverse \
     --from-literal=DATABASE_URL=postgresql://urbanverse:<same-password>@urbanverse-postgres:5432/urbanverse?schema=public \
     --from-literal=JWT_ACCESS_SECRET=$(openssl rand -hex 32) \
     --from-literal=JWT_REFRESH_SECRET=$(openssl rand -hex 32) \
     --from-literal=GEMINI_API_KEY=your_gemini_api_key
   ```
   (`infra/k8s/secrets.example.yaml` documents the expected keys — don't apply it directly with placeholder values.)
2. Apply manifests:
   ```bash
   kubectl -n urbanverse apply -f infra/k8s/postgres.yaml
   kubectl -n urbanverse apply -f infra/k8s/backend.yaml
   kubectl -n urbanverse apply -f infra/k8s/frontend.yaml
   kubectl -n urbanverse apply -f infra/k8s/ingress.yaml
   ```
3. Run the initial migration once the backend pod is healthy:
   ```bash
   kubectl -n urbanverse exec deploy/urbanverse-backend -- npx prisma migrate deploy
   ```
4. Point DNS for `urbanverse.example.com` and `api.urbanverse.example.com` at your ingress controller's external IP. `cert-manager` (referenced in `ingress.yaml`) will provision TLS certificates automatically if installed.

## Option C: Managed platforms (fastest to first deploy)

- **Frontend**: deploy `frontend/` directly to Vercel — it detects Next.js automatically. Set `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_MAPBOX_TOKEN` as project env vars.
- **Backend**: deploy `backend/` to Render, Railway, or Fly.io as a Docker service using `infra/docker/Dockerfile.backend`. Attach a managed Postgres instance and set the same env vars as `backend/.env.example`.
- **Database**: Neon, Supabase, or Render Postgres all work fine with Prisma — just point `DATABASE_URL` at the connection string and run `npx prisma migrate deploy` once from a shell or a one-off CI job.

## CI/CD

`.github/workflows/ci-cd.yml` runs on every push/PR to `main`:
1. Lints and type-checks both apps, runs backend tests against a throwaway Postgres service container.
2. On push to `main`, builds and pushes Docker images to GHCR.
3. Deploys by updating the image tag on the Kubernetes deployments (requires a `KUBE_CONFIG` repo secret — a base64-encoded kubeconfig — and a `NEXT_PUBLIC_MAPBOX_TOKEN` secret).

## Health checks

- Backend: `GET /api/health`
- Frontend: `GET /api/health` (Next.js route handler)

Both are used as readiness/liveness probes in the Kubernetes manifests and can be pointed at by any external uptime monitor.

## Zero-downtime notes

- The backend performs a graceful shutdown on `SIGTERM`/`SIGINT`: it stops the simulation tick, closes the HTTP server, then disconnects Prisma — safe for rolling Kubernetes deployments.
- Run `prisma migrate deploy` (never `migrate dev`) in any production or CI context; it only applies already-committed migrations and never prompts interactively.
