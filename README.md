<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/4b91651a-9e37-4013-9cbd-682accacc8b8

## Run Locally

**Prerequisites:** Node.js


1. Install dependencies:
   `npm install`
2. Copy `.env.example` to `.env.local`. Set `GEMINI_API_KEY` for AI chat; optionally set `GOOGLE_MAPS_PLATFORM_KEY` for map pins (`GOOGLE_MAPS_PLATFORM_KEY` is injected into the client via Vite).
3. Run the app:
   `npm run dev`

This starts the SQLite-backed REST API (default port **8787**) and the Vite dashboard on port **3000**, with `/api` proxied to the API.

- Web UI only (no API): `npm run dev:web` — requires `npm run server` in another terminal unless you change setup.

Open `android/` in Android Studio for the Room-powered native module (tables mirror the API).
