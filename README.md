# ShotSure

A vaccination tracker for parents, community health workers (ASHAs) and administrators. Each role has its own dashboard. A scheduled job groups records by child so parents receive one in-app reminder covering multiple doses.

**React 18 · Redux Toolkit · Tailwind CSS · Node.js · Express · MongoDB**

## How it works

| Layer | Implementation |
| --- | --- |
| [Web client](client/src/App.jsx) | React Router organizes the dashboards. [Redux Toolkit](client/src/app/store.js) manages application state. |
| [API](server/src/routes/index.js) | Express maps endpoints to controllers. [Middleware](server/src/middleware/auth.js) verifies JWTs, checks account status and enforces role restrictions. |
| [Data model](server/src/models) | Mongoose models separate child profiles, vaccination records, schedules and notifications. |
| [Background job](server/src/jobs/dailyCheck.job.js) | The API process starts a daily job at 08:00 Asia/Kolkata. The process must be running for the job to fire. |

### A design decision: grouping reminders

When multiple records are due, the [reminder service](server/src/services/reminder.service.js) sorts them by due date and combines their names in a single message. It checks recent notifications for that parent and child before creating another. The lookback window is one day for high-priority records and three days otherwise.

The service includes English, Hindi and Marathi templates and creates a follow-up for the assigned ASHA. In-app delivery is implemented. SMS and WhatsApp adapters are placeholders.

## Run locally

Use Node.js, npm and an isolated MongoDB database with synthetic data. Keep local environment files out of version control.

**1. Configure the API.** Copy [server/.env.example](server/.env.example) to `server/.env`. Set `MONGO_URI`, a new random `JWT_SECRET`, `ADMIN_LOGIN_ID` and a unique `ADMIN_PASSWORD`.

```sh
cd server
npm ci
npm run seed:admin
npm run dev
```

**2. Start the web client** in a second terminal from the repository root.

```sh
cd client
npm ci
npm run dev
```

Open the URL printed by Vite (normally http://localhost:5173) and sign in with the local admin account. The [API client](client/src/api/axios.js) defaults to `http://localhost:5000/api`. For a different endpoint, set `VITE_API_URL` in `client/.env` and restart Vite.

## Manual checks

- Open a protected page while signed out and confirm that the client redirects to login.
- Sign in as the seeded administrator and verify that the dashboard loads.
- Sign out and confirm that a protected page requires login again.
