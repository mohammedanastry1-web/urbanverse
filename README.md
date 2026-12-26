# UrbanVerse

**An AI-powered digital twin city simulator.** Create a city, and watch its traffic, air quality, electricity grid, water supply, population, weather, and public transport evolve in real time — with an embedded AI analyst (Gemini) that explains anomalies and answers questions about what's happening.

![stack](https://img.shields.io/badge/frontend-Next.js%20%2B%20TypeScript-black) ![stack](https://img.shields.io/badge/backend-Express%20%2B%20Socket.IO-green) ![stack](https://img.shields.io/badge/db-PostgreSQL%20%2B%20Prisma-blue) ![stack](https://img.shields.io/badge/AI-Gemini-orange)

## Try the scenario lab

Download [scenario.html](frontend/public/scenario.html) and open it locally, or visit /scenario.html on the frontend. No API keys, account or database needed. Choose Green commute, then compare congestion and grid demand against the same weekday hour. Export all 24 hours as CSV. These synthetic examples are separate from your saved cities and do not predict real-world outcomes.

## Features

- 🔐 JWT authentication with refresh-token rotation
- 🧑‍🤝‍🧑 Role-based access control — `SUPER_ADMIN`, `CITY_ADMIN`, `ANALYST`, `VIEWER`, scoped per city
- 📊 Real-time dashboard for 7 city systems: traffic, pollution, electricity, water, population, weather, public transport
- 🗺️ Interactive Mapbox map with a live pollution/density heatmap layer
- 🔌 Socket.IO push updates — no polling
- 🤖 Gemini-powered anomaly detection and a "City Copilot" chat assistant
- 🔔 Real-time notification center
- 🌓 Dark mode (dark-first "control tower" visual design)
- 🐳 Docker Compose + Kubernetes manifests + GitHub Actions CI/CD

## Monorepo layout

```
urbanverse/
├── backend/     Express + Socket.IO + Prisma API, simulation engine, Gemini integration
├── frontend/    Next.js 14 (App Router) + TypeScript + Tailwind + Mapbox + Chart.js
├── infra/       Dockerfiles, docker-compose, nginx, Kubernetes manifests
├── docs/        Architecture and deployment documentation
└── .github/     CI/CD workflow
```

See `docs/ARCHITECTURE.md` for the full system design and data-flow diagram.

## Quick start (local development)

### 1. Database
```bash
docker run -d --name urbanverse-pg -e POSTGRES_USER=urbanverse -e POSTGRES_PASSWORD=urbanverse -e POSTGRES_DB=urbanverse -p 5432:5432 postgres:16-alpine
```

### 2. Backend
```bash
cd backend
cp .env.example .env        # fill in JWT secrets + GEMINI_API_KEY
npm install
npx prisma migrate dev
npm run prisma:seed         # creates admin@urbanverse.io / Admin@12345 + a demo city
npm run dev                 # http://localhost:4000
```

### 3. Frontend
```bash
cd frontend
cp .env.example .env        # set NEXT_PUBLIC_MAPBOX_TOKEN
npm install
npm run dev                 # http://localhost:3000
```

Log in with the seeded admin account and open the demo city ("Neo Harbor") to see the simulation ticking live.

## Deployment

See `docs/DEPLOYMENT.md` for Docker Compose, Kubernetes, and managed-platform (Vercel/Render/Railway) instructions.

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | Next.js, TypeScript, Tailwind CSS, Framer Motion, Chart.js, Mapbox GL |
| Backend | Node.js, Express, Socket.IO |
| Database | PostgreSQL, Prisma ORM |
| AI | Google Gemini API |
| Infra | Docker, Kubernetes, nginx, GitHub Actions |

## License

MIT — build on it freely.
