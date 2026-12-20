# PRO EXP GAMING

A responsive blue-cyber gaming community sign-in and registration site with a real server-side authentication backend.

## Requirements

- Node.js 20+
- npm

## Run locally

1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env`.
3. Put a long random value in `SESSION_SECRET` (at least 32 characters).
4. Set `NODE_ENV=development` and `DATA_DIR=./data` in `.env`.
5. Start the app: `npm start`
6. Open `http://localhost:3000`.

Node does not load `.env` files automatically. For local use, either set environment variables in your terminal or install/use a local environment loader. An easy option is to add `dotenv` and call `require("dotenv").config()` at the top of `server.js`, then run `npm install dotenv`. Alternatively set variables directly in your shell:

```bash
# macOS/Linux
export SESSION_SECRET="$(node -e "console.log(require('crypto').randomBytes(48).toString('hex'))")"
export NODE_ENV=development
export DATA_DIR=./data
npm start
```

PowerShell:
```powershell
$env:SESSION_SECRET = node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
$env:NODE_ENV = "development"
$env:DATA_DIR = "./data"
npm start
```

## Publish and get a shareable link (Render)

1. Create a GitHub account if you do not already have one.
2. Create a new GitHub repository and upload these project files. Do not upload `.env`, database files, or `node_modules`.
3. Sign in to Render and choose **New → Blueprint** (or create a Web Service).
4. Connect the GitHub repository. Render can use `render.yaml` to configure the Node service and persistent disk.
5. If creating the service manually, use:
   - Build command: `npm install`
   - Start command: `npm start`
   - Environment: `NODE_ENV=production`
   - `DATA_DIR=/var/data`
   - `SESSION_SECRET`: generate a long random secret in Render's environment settings.
   - Attach a persistent disk mounted at `/var/data` so the SQLite user and session databases survive deploys/restarts.
6. Deploy. Render will provide a public HTTPS URL such as `https://your-service-name.onrender.com`. Share that URL.

A persistent disk and a paid service plan may be required; check Render's current pricing and disk rules before deploying. The actual URL is assigned by Render and cannot be created from this project alone.

## Security included

- Passwords are hashed with bcrypt (12 rounds); plaintext passwords are never stored.
- Server-side sessions stored in SQLite, not browser local storage.
- HttpOnly, SameSite=Lax cookies; Secure cookies in production behind HTTPS.
- Session ID is regenerated after successful login/registration.
- CSRF token checks for state-changing requests.
- Rate limiting on login and registration.
- Helmet security headers and a restrictive Content Security Policy.
- Parameterized SQL queries and unique case-insensitive email addresses.
- Password length requirement (12–128 characters).

## Before inviting real users

This is a starter authentication app, not a fully featured production identity platform. Add email verification, password reset with single-use expiring tokens, account deletion, privacy notice/terms, monitoring and backups. Consider a managed identity provider (e.g. Auth0, Clerk, Supabase Auth) before handling a large user base. Never ask users to enter passwords for Roblox, Discord, Google, or any other third-party service here; this site should only authenticate accounts created for PRO EXP GAMING.
