# UrbanVerse public simulator

[Explore the deployment](https://urbanverse-neo-harbor-anas.amicableinn512.chatgpt.site/?city=hyderabad)

Use Node 24 here. Run node build.mjs and node test.mjs. Deploy dist/server/index.js with a D1 binding named DB. Apply the numbered migrations before traffic. This site uses a separate runtime from the Express and PostgreSQL app.

## Access

Deploy only behind the Sites identity gateway which supplies verified oai-authenticated-user-id and oai-authenticated-user-email headers. Never trust those headers from a direct client. Set ADMIN_EMAIL privately to the verified owner email. Sign in through ChatGPT for an account. The owner can assign editor or viewer roles. Visitors can run the simulation and save public scenarios. Account email and pseudonymous ID are stored on first sign-in for role management.

## Data

City geometry and forecasts are simulated. Open-Meteo supplies weather, CAMS air quality and GeoNames population where available. MET Norway supplies fallback weather. Wikipedia descriptions supplement local city notes. Population boundaries and reference years vary. Optional server secrets TOMTOM_API_KEY for a nearby road segment, GEMINI_API_KEY and GEMINI_MODEL for owner-only Copilot. Redeploy after secret changes. Do not commit keys.