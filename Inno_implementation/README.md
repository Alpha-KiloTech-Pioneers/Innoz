# Innoz

KBU TechCare is the KBU DTI student digital service desk. It uses React, TypeScript, Vite, Tailwind CSS, and a Node server with file storage.

## V1 roles

| Role | Actions |
| --- | --- |
| Admin | See all requests, filter overdue or reported work, assign or reassign students, clear reports, and cancel requests. |
| Teacher & Staff | Post a campus request, track their own requests, approve deliveries, ask for revisions, cancel a request, and send a report. |
| Student | Browse open requests, accept up to two active tasks, submit work, respond to revisions, and send a report. |

Each account has one role. Requests record who changed them and when. The workspaces refresh automatically. Official certificates and credits are planned for a later release.

## Run locally

Use Node.js 22.12 or later. From `Inno_implementation`, run the following commands.

```sh
npm ci
npm run demo:accounts
npm run dev
```

Sign in at [KBU TechCare](http://127.0.0.1:8443/). Use these shared credentials for local demos.

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@innoz.test` | `admin@1234` |
| Teacher & Staff | `staff@innoz.test` | `staff@1234` |
| Student | `student@innoz.test` | `student@1234` |

Run the demo setup once on the server that devices will connect to. Use a separate browser profile or device for each role when testing simultaneous access.

## Create individual accounts

For a real pilot, replace the example emails, names, and departments with the participants’ details.

```sh
npm run account -- admin admin@example.test "Pilot Coordinator" "DTI"
npm run account -- staff teacher@example.test "Pilot Teacher" "Faculty of Tourism"
npm run account -- student student@example.test "Pilot Student" "DTI"
```

Each account command prints a unique password once. Share it privately with that account holder.

## Run the built app

```sh
npm run build
npm start
```

For multiple devices, point all users at the same Node server. The server defaults to `127.0.0.1:8443`. Use `TECHCARE_HOST` and `PORT` to change where it listens. For an actual campus pilot, serve it through HTTPS with `TECHCARE_SECURE_COOKIES=1` and have the HTTPS proxy preserve the request host.

Accounts and requests are stored in `.techcare/` by default. Set `TECHCARE_DATA_DIR` to an absolute path on a private, persistent volume for hosting and use that same value when creating accounts. Run one server instance against that directory and back it up. Requests survive restarts. Users sign in again after a restart.

The React entry point is `src/main.tsx`, and the app is in `src/App.tsx`. The Node API is in `server/api.ts`. The built app needs the Node server for sign-in and shared requests.
