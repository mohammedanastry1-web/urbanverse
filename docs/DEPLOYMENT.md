# Deploy UrbanVerse with Node.js

Use two long-running Node.js services and PostgreSQL. Run npm commands from the repository root with Node.js 20 or newer. For local development, see the [README](../README.md).

## Configuration

- Configure the backend using backend/.env.example as a checklist. Set NODE_ENV to production, CLIENT_URL to the frontend origin, and DATABASE_URL to the PostgreSQL connection string. Use separate random JWT secrets. Keep private credentials on the backend.
- Set NEXT_PUBLIC_API_URL to the browser-accessible API origin and NEXT_PUBLIC_MAPBOX_TOKEN to a public map token before building the frontend.
- Use npm ci --include=dev for the build so TypeScript and Prisma CLI are available.

## Build and release

```sh
npm ci --include=dev
npm run prisma:generate
npm run build:backend
npm run build:frontend
```

Back up the database and run `npm run prisma:deploy` once per release before starting the new version. Skip the local demo seed in production.

Start each service in a separate process under a process manager.

- API on port 4000 by default — `npm run start --workspace=backend`
- Web on port 3000 by default — `npm run start --workspace=frontend`

Use HTTPS and enable WebSocket upgrades for Socket.IO. The optional nginx example in infra/nginx assumes both processes run on the same host behind TLS termination. Run one simulation process to avoid duplicate ticks.

The optional infra/k8s templates are independent of this setup. They require separately supplied application images and configuration.
