# HabiTrackr

HabiTrackr is a full-stack social habit tracker built with React, Express, and MongoDB.

## Features

- Clerk email/password and email-code authentication, email verification, and password reset
- Habit CRUD, completion history, reminders, frequencies, and streaks
- Accountability partner requests, encouragement, and privacy settings
- Server-calculated global and friends leaderboards
- Real notification and analytics data
- Responsive light/dark UI with GSAP and Lenis

## Folder structure

```text
HabiTrackr/
├── Frontend/
├── Backend/
├── README.md
└── .gitignore
```

## Setup

1. Install MongoDB locally or create a MongoDB Atlas database.
2. Install dependencies:

```powershell
cd Frontend
npm install
cd ../Backend
npm install
```

3. Copy environment examples if you do not already have local `.env` files. Do not overwrite existing `.env` files:

```powershell
if (-not (Test-Path Frontend/.env)) { Copy-Item Frontend/.env.example Frontend/.env }
if (-not (Test-Path Backend/.env)) { Copy-Item Backend/.env.example Backend/.env }
```

Set `MONGODB_URI`, `CLERK_PUBLISHABLE_KEY`, and `CLERK_SECRET_KEY` in `Backend/.env`. Set `VITE_CLERK_PUBLISHABLE_KEY` in `Frontend/.env`. The publishable key is public; the secret key must never be added to frontend configuration. `CLERK_TELEMETRY_DISABLED=true` opts the backend SDK out of Clerk development telemetry; it does not suppress application errors or change authentication behavior.

### Clerk Dashboard setup

1. Create or select your Clerk application at [dashboard.clerk.com](https://dashboard.clerk.com/).
2. Open **API keys** and copy the Publishable Key and Secret Key. Put the Publishable Key in `Frontend/.env` as `VITE_CLERK_PUBLISHABLE_KEY` and in `Backend/.env` as `CLERK_PUBLISHABLE_KEY`; put the Secret Key only in `Backend/.env` as `CLERK_SECRET_KEY`.
3. In **User & authentication**, enable email addresses, sign-up with email, email verification codes, password sign-up, and password sign-in. Enable email verification codes as a sign-in strategy as well.
4. Ensure the application requires email verification at sign-up and has email-code sign-in enabled.
5. Add your local frontend URL (`http://localhost:5173`) to allowed development origins if the Dashboard requests it.

Clerk owns passwords, OTP generation, expiry, email delivery, throttling, and session lifecycle. HabiTrackr never stores Clerk passwords or codes in MongoDB. Existing MongoDB profiles are linked only when a verified Clerk primary email matches their existing email, preserving their habits and social records. Existing JWT sessions are invalidated by the auth cutover; users need to verify their email and set a Clerk password (or use email-code sign-in).

4. Start both applications:

```powershell
cd Backend
npm run dev
```

In another terminal:

```powershell
cd Frontend
npm run dev
```

Open `http://localhost:5173`.

## API

- `GET /api/auth/me`
- `/api/habits` and `/api/habits/:id`
- `/api/dashboard/stats`
- `/api/dashboard/activity`
- `/api/partners`
- `/api/leaderboard/global`
- `/api/leaderboard/friends`
- `/api/notifications`
- `/api/analytics/weekly`
- `/api/analytics/monthly`
- `/api/analytics/overview`
- `/api/users/profile`
- `/api/users/privacy`

All protected API requests must include the Clerk session token as a Bearer token. The frontend API client attaches this token automatically.
Sign-up, sign-in, email-code verification, password reset, and logout are handled by Clerk's React SDK and do not use local `/api/auth` credential endpoints.
