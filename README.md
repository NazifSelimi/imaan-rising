# Imaan Rising Workspace

This repo is organized into three apps:

- `apps/web`: early mock-up with made-up prayer times; never publish it (the real web version is built from `apps/mobile`)
- `apps/mobile`: Expo app for phone and Expo web testing
- `apps/api`: Laravel API owned by the project

## Quick start

### 1. Install frontend dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy the example files you need:

```bash
cp apps/web/.env.example apps/web/.env.local
cp apps/mobile/.env.example apps/mobile/.env
cp apps/api/.env.example apps/api/.env
```

Notes:

- Leave `apps/mobile/.env` blank in development unless you need to override the backend manually.
- The Expo app auto-detects your LAN IP from the Metro bundle URL in development, so it keeps working when the local IP changes, including when your phone is connected through a hotspot.
- The React web app now falls back to `window.location.hostname` in development, so it can reach the API from another device on your LAN without hardcoding `127.0.0.1`.

### 3. Start the Laravel API

```bash
npm run serve:api
```

That script binds Laravel to `0.0.0.0:8000`, which is required if you want to reach it from your phone on the same LAN or hotspot.

Useful API endpoints:

- `GET /api/health`
- `GET /api/config`
- `GET /api/prayer-times?latitude=41.9981&longitude=21.4254&method=3`

### 4. Start the React web app

```bash
npm run dev:web
```

### 5. Start the mobile app

```bash
npm run dev:mobile
```

Then scan the Expo QR code from your phone, or press `w` for Expo web.

## Notes

- The mobile and web apps both read their backend URL from environment variables.
- The Laravel app is configured with SQLite by default for easy local setup.
- The Expo app is intentionally kept lightweight so it can be tested on device early while the feature set grows.

## Going live

`deploy/build.sh` builds everything the server needs into `deploy/out` and uploads nothing.
`deploy/vps/install.sh` is the first installation on a server (own user, PHP process and database).
Secrets are never in this repository: the server makes its own key, and its database has no password.
