# UrbanVerse public simulator

[Open the live simulator](https://urbanverse-neo-harbor-anas.amicableinn512.chatgpt.site/?v=2)

This standalone deployment uses a Worker and D1 bound as DB. Saved scenarios are public. The separate Express, PostgreSQL and Gemini application remains outside this deployment.

Use Node 24 here. Run `node build.mjs` and `node test.mjs`. Deploy dist/server/index.js with a DB binding and apply the drizzle migration before traffic. The model uses synthetic data.