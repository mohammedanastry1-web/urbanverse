# UrbanVerse — Architecture

## Monorepo Layout

```
urbanverse/
├── backend/                        # Node.js + Express + Socket.IO API
│   ├── src/
│   │   ├── config/                 # env, db, redis, logger, socket config
│   │   ├── controllers/            # request handlers (thin, delegate to services)
│   │   ├── routes/                 # express routers per domain
│   │   ├── middleware/             # auth, RBAC, error handling, validation, rate-limit
│   │   ├── services/                # business logic (cities, metrics, users, notifications)
│   │   ├── sockets/                # Socket.IO namespaces/handlers (realtime metrics, alerts)
│   │   ├── ai/                     # Gemini API integration (insights, anomaly detection, chat)
│   │   ├── simulation/             # digital-twin simulation engine (traffic, pollution, etc.)
│   │   ├── jobs/                   # cron jobs (simulation tick, weather sync, cleanup)
│   │   ├── utils/                  # helpers (logger, response wrapper, async handler)
│   │   └── server.ts               # app entrypoint
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── migrations/
│   └── tests/
│
├── frontend/                       # Next.js 14 App Router + TypeScript
│   ├── src/
│   │   ├── app/
│   │   │   ├── (auth)/login, register
│   │   │   ├── (dashboard)/dashboard, cities, city/[id], settings, admin
│   │   │   └── api/health
│   │   ├── components/
│   │   │   ├── dashboard/  charts/  map/  layout/  ui/  notifications/
│   │   ├── hooks/                  # useSocket, useAuth, useCity, useTheme
│   │   ├── lib/                    # api client, socket client, mapbox config, utils
│   │   ├── store/                  # zustand stores (auth, city, ui, notifications)
│   │   ├── types/                  # shared TS types/interfaces
│   │   └── styles/                 # globals.css, tailwind layers
│   └── public/
│
├── infra/
│   ├── docker/                     # Dockerfiles
│   ├── nginx/                      # reverse proxy config
│   └── k8s/                        # k8s manifests (optional prod deploy)
│
└── .github/workflows/              # CI/CD pipelines
```

## System Design Overview

**Client (Next.js)** ⇄ **REST API (Express)** for CRUD (auth, cities, users, reports)
**Client (Next.js)** ⇄ **WebSocket (Socket.IO)** for real-time streams (traffic, pollution, power, water, transport, weather, notifications)
**Backend Simulation Engine** ticks every N seconds per city, generating synthetic-but-realistic metric deltas, persists snapshots to Postgres (time-series style table), and emits deltas over Socket.IO to subscribed clients.
**Gemini AI Service** consumes recent metric windows to produce natural-language insights, anomaly alerts, and answers to a "City Copilot" chat, callable both from a REST endpoint and proactively from the simulation job when thresholds are breached.
**RBAC**: roles `SUPER_ADMIN`, `CITY_ADMIN`, `ANALYST`, `VIEWER` enforced via middleware + Prisma-level scoping (city ownership/membership).

## Data Flow (Real-Time Metric)

1. `simulation/engine.ts` tick (setInterval / node-cron) computes next metric values per active city.
2. Values persisted via `services/metrics.service.ts` → Prisma → `MetricSnapshot` table.
3. `sockets/metrics.socket.ts` emits `metrics:update` to room `city:<id>`.
4. Frontend `useSocket` hook joins the room for the active city, updates Zustand store, Chart.js/heatmap components re-render.
5. If a value crosses a threshold, `ai/insightEngine.ts` calls Gemini to generate an explanation, stored as a `Notification` and pushed via `notifications:new` socket event.
