# ShotSure API

Base URL for local development is `http://localhost:5000/api`. Send JSON request bodies with `Content-Type: application/json`. Protected requests require `Authorization: Bearer <token>`.

## Sign-in flow

1. POST `/auth/login` with string fields `loginId` and `password`. Read `data.token` and `data.user` from the successful response.
2. If `data.user.mustChangePassword` is true, PUT `/auth/change-password` with `currentPassword` and a different `newPassword` of at least eight characters.
3. Use the authenticated role to choose a dashboard. The server checks the account again on each request.

## Selected endpoints

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| GET | /health | Public | Check HTTP availability |
| GET | /admin/stats | Admin | Dashboard totals |
| GET | /admin/areas | Admin | List operational areas |
| GET | /asha/dashboard | ASHA | Worker dashboard |
| GET | /asha/priority-list | ASHA | Follow-up list |
| GET | /parent/children | Parent | Linked children and records |
| GET | /notifications | Parent or ASHA | Up to 50 newest messages for this account |
| PUT | /notifications/read | Parent or ASHA | Mark this account’s unread messages as read |

## Response examples

```sh
curl http://localhost:5000/api/health
```

```json
{"success":true,"message":"OK"}
```

A request without the required session returns HTTP 401.

```json
{"success":false,"message":"Not logged in"}
```

Invalid input can return 400. A role mismatch or required password change returns 403. The login limiter returns 429 after ten failed attempts from the same IP in a 15-minute window. Unexpected server errors return a generic 500 response.

[Route definitions](../server/src/routes/index.js) · [Application middleware](../server/src/app.js) · [Back to README](../README.md)
