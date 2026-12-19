# ShotSure | Vaccination tracker

[![ShotSure CI](https://github.com/Ranjeet2122/vaccination-tracker/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Ranjeet2122/vaccination-tracker/actions/workflows/ci.yml)
[Code tour](#code-tour) · [Run locally](#run-locally) · [Tests](#automated-checks) · [API reference](docs/api.md)

ShotSure gives parents, community health workers (ASHAs) and administrators separate views of the same follow-up process. When several records need attention, the reminder service groups them by child so the parent gets one in-app message.

| User | Main workflow |
| --- | --- |
| Administrator | Manage areas and worker accounts, review dashboards and reports |
| ASHA | Register families, review priority lists and record completed visits |
| Parent | View linked children, upcoming entries and personal reminders |

**Demo scope** · Use synthetic data only. This project has no clinical validation. Its sample schedule and reminder rules are demonstration data. In-app notifications work locally. SMS and WhatsApp delivery are placeholders.

## Code tour

```mermaid
flowchart LR
  UI[React + Redux Toolkit] -->|JSON / Bearer token| API[Express API]
  API --> Auth[Account and role checks]
  Auth --> Controllers[Controllers]
  Controllers --> DB[(MongoDB)]
  Cron[Daily scheduler] --> Service[Reminder service]
  Service --> DB
```

- **Dashboard access.** The [React guard](client/src/components/ProtectedRoute.jsx) redirects users to the right dashboard. [Express middleware](server/src/middleware/auth.js) verifies the token, reloads the account and checks the role. Only the password update route accepts a temporary account.
- **Loading cost.** [React lazy loading](client/src/App.jsx) keeps admin reports and charts out of the initial JavaScript bundle. Parents can open their dashboard without loading the admin chart library.
- **Notification ownership.** The [inbox controller](server/src/controllers/parent.controller.js) uses the authenticated account ID for both listing and marking messages as read. The [MongoDB integration test](server/integration/account.js) checks that a second account’s notification remains unread.
- **Reminder grouping.** The [service](server/src/services/reminder.service.js) orders records by due date and checks recent notifications for the same child and recipient. The lookback is one day for a high-priority group and three days otherwise. Templates cover English, Hindi and Marathi.

The [scheduler](server/src/jobs/dailyCheck.job.js) runs at 08:00 Asia/Kolkata inside the API process. Keep one instance running for the demo. Multiple instances could create duplicates because checking and writing notifications are separate operations.

## Run locally

Install Node.js 22, npm and MongoDB 7. Clone the repository and install both packages from the root.

```sh
git clone https://github.com/Ranjeet2122/vaccination-tracker.git
cd vaccination-tracker
npm ci --prefix server
npm ci --prefix client
```

Copy [server/.env.example](server/.env.example) to `server/.env`. Replace the example credentials before seeding. Keep this file out of Git.

| Variable | Local value or purpose |
| --- | --- |
| MONGO_URI | `mongodb://127.0.0.1:27017/shotsure_demo` with a dedicated local database |
| JWT_SECRET | A fresh random secret. Generate one with `node -p "require('node:crypto').randomBytes(32).toString('hex')"` |
| JWT_EXPIRES_IN | `1d` |
| ADMIN_LOGIN_ID, ADMIN_PASSWORD | Choose unique local credentials. Seeding preserves an existing account with that ID. |
| CLIENT_URL, PORT | `http://localhost:5173` and `5000` |

Start MongoDB, then run the following from the repository root. Seeding writes to the configured database.

```sh
npm run seed:admin --prefix server
npm run seed:schedule --prefix server
npm run dev --prefix server
```

In a second terminal run `npm run dev --prefix client`. Open [the client](http://localhost:5173) and sign in with the seeded admin account. The [health endpoint](http://localhost:5000/api/health) returns a JSON response. For a different API address, set `VITE_API_URL` in `client/.env` including the `/api` suffix and restart Vite.

## Automated checks

[GitHub Actions](.github/workflows/ci.yml) runs on pull requests, pushes to main and manual dispatch. Each job installs from the committed lockfile. No project secrets are needed.

| Command from repository root | Scope |
| --- | --- |
| `npm test --prefix client` | Dashboard redirect logic for all three roles, missing sessions and temporary passwords |
| `npm test --prefix server` | HTTP requests to Express with mocked model calls, JWT checks, reminder windows and multilingual templates |
| `npm run test:integration --prefix server` | Real HTTP and MongoDB account lifecycle, password change and inbox ownership |
| `npm run build --prefix client` | Production build in client/dist |

The integration test connects only to MongoDB on `127.0.0.1:27017` without authentication. It creates a randomly named test database and removes that database during teardown. CI provides a dedicated service container. The other tests run without MongoDB.

**Manual browser check** · Sign in as the seeded administrator, open Reports and verify the charts load. Sign out, then revisit `/admin/reports` and confirm the login page appears. Client tests exercise redirect decisions without rendering a browser.
