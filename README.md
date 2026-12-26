# UrbanVerse

**An AI-powered digital twin city simulator.** Create a city, and watch its traffic, air quality, electricity grid, water supply, population, weather, and public transport evolve in real time — with an embedded AI analyst (Gemini) that explains anomalies and answers questions about what's happening.

![stack](https://img.shields.io/badge/frontend-Next.js%20%2B%20TypeScript-black) ![stack](https://img.shields.io/badge/backend-Express%20%2B%20Socket.IO-green) ![stack](https://img.shields.io/badge/db-PostgreSQL%20%2B%20Prisma-blue) ![stack](https://img.shields.io/badge/AI-Gemini-orange)

## Explore Neo Harbor in 3D

Start the frontend and visit /lab/index.html, or serve frontend/public as a static directory to try the simulator without the backend. Drag to rotate the city and select a flood, power failure or earthquake. Apply a suggested transit plan to see the six-hour forecast change. Sign in from the full Next.js app for the existing authenticated dashboard.

The browser trains a regression model on 672 synthetic hours and evaluates 168 separate synthetic hours. Its optimizer ranks 12 transit and detour plans by predicted congestion and resource cost. Recommendations use fixed language and simulated data. They are for demonstration only.

Run `node --test frontend/tests/forecast.test.mjs` from the root to check the browser model.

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

## Monorepo layout

```
urbanverse/
├── backend/     Express + Socket.IO + Prisma API, simulation engine, Gemini integration
├── frontend/    Next.js 14 (App Router) + TypeScript + Tailwind + Mapbox + Chart.js
├── infra/       Optional nginx and Kubernetes configurations
└── docs/        Architecture and deployment documentation
```

See `docs/ARCHITECTURE.md` for the full system design and data-flow diagram.

## Quick start (local development)

Install Node.js 20+ and PostgreSQL, or use a managed PostgreSQL database. Create an empty development database named `urbanverse` owned by your database user.

1. Copy `backend/.env.example` to `backend/.env` and `frontend/.env.example` to `frontend/.env`.
2. Set `DATABASE_URL` to your connection string. Set distinct random JWT secrets, your Gemini key and the public Mapbox token in their respective files.
3. Run these commands from the repository root against the development database only.

```sh
npm ci
npm run prisma:generate
npm run prisma:deploy
npm run prisma:seed
npm run dev:backend
```

In a second terminal at the repository root, run `npm run dev:frontend`. Open http://localhost:3000 and sign in with the local demo account `admin@urbanverse.io` / `Admin@12345` to explore Neo Harbor. The API listens on port 4000.

## Deployment

See [Deployment](docs/DEPLOYMENT.md) for Node.js hosting and database migrations.

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | Next.js, TypeScript, Tailwind CSS, Framer Motion, Chart.js, Mapbox GL |
| Backend | Node.js, Express, Socket.IO |
| Database | PostgreSQL, Prisma ORM |
| AI | Google Gemini API |
| Runtime | Node.js 20+ |

## License

MIT — build on it freely.
