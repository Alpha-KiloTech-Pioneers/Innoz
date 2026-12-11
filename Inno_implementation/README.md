# Innoz

KBU TechCare is the KBU DTI student digital service desk. It uses React, TypeScript, Vite, Tailwind CSS, and a Node server with file storage.

## V1 roles

| Role | Actions |
| --- | --- |
| Admin | See all requests, filter overdue or reported work, assign or reassign students, clear reports, and cancel requests. |
| Requester | Post a campus request, track their own requests, approve deliveries, ask for revisions, cancel a request, and send a report. |
| Tech Student | Browse open requests, accept up to two active tasks, submit work, respond to revisions, and send a report. |

Each account has one role. Requests record who changed them and when. The workspaces refresh automatically. Official certificates and credits are planned for a later release.

## Run locally

Use Node.js 22.12 or later. From `Inno_implementation`, run the following commands.

```sh
npm ci
npm run demo:accounts
npm run dev
```

Sign in at [KBU TechCare](http://127.0.0.1:8443/). The demo setup creates one Admin, five Requesters, and five Tech Students. Each account has its own profile.

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@innoz.test` | `admin@1234` |
| Requester 1 | `staff@innoz.test` | `staff@1234` |
| Requester 2 | `staff2@innoz.test` | `staff2@1234` |
| Requester 3 | `staff3@innoz.test` | `staff3@1234` |
| Requester 4 | `staff4@innoz.test` | `staff4@1234` |
| Requester 5 | `staff5@innoz.test` | `staff5@1234` |
| Tech Student 1 | `student@innoz.test` | `student@1234` |
| Tech Student 2 | `student2@innoz.test` | `student2@1234` |
| Tech Student 3 | `student3@innoz.test` | `student3@1234` |
| Tech Student 4 | `student4@innoz.test` | `student4@1234` |
| Tech Student 5 | `student5@innoz.test` | `student5@1234` |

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

Accounts, requests, and sessions are stored in `.techcare/` by default. Set `TECHCARE_DATA_DIR` to an absolute path on a private, persistent volume for hosting and use that same value when creating accounts. Run one server instance against that directory and back it up.

## Deploy with Vercel

Deploy the full source repository. Vercel serves the React page and runs the Innoz API under the same URL. The API saves accounts, sessions, requests, and notifications as JSON files in a [private Vercel Blob store](https://vercel.com/docs/vercel-blob/private-storage).

1. Set the Vercel **Root Directory** to `Inno_implementation` and select Node.js 22 or later.
2. In Vercel **Storage**, create a **private** Blob store and connect it to the project with `BLOB_READ_WRITE_TOKEN` in the Production environment. Redeploy the full project so the API receives the token.
3. To create accounts on the deployed store, set its `BLOB_READ_WRITE_TOKEN` in a private local terminal and run the `npm run account` commands in **Create individual accounts**. The commands write to Blob when the token is present. Use `npm run demo:accounts` with this token only for a protected test deployment because the demo passwords are shared.

All three devices use the same Vercel URL. On a fresh store, create the accounts before signing in. A signed-out request to `/api/workspace` returns `401` with `{"error":"signIn"}`. A `503` with `{"error":"storageSetup"}` means the deployment needs its Blob token.

Your local `.techcare/` folder holds the accounts and requests for local development. To bring existing records to the deployed app, upload the JSON files privately under `innoz/v1/` in the connected Blob store, preserving paths such as `innoz/v1/accounts/` and `innoz/v1/techcare-requests.json`. Exclude the temporary files, login attempt records, and session records.

## Student notifications

When a teacher or staff member publishes a request, students see a new-request alert in Innoz on the next workspace refresh. A student’s read status follows their account across devices.

For email notifications while students are away from the app, verify a sender domain in Resend and set these server environment variables.

| Variable | Value |
| --- | --- |
| `RESEND_API_KEY` | A Resend sending API key. Keep it in the host’s secrets settings. |
| `TECHCARE_EMAIL_FROM` | A sender on your verified domain, such as `Innoz <innoz@updates.example.edu>`. |
| `TECHCARE_PUBLIC_URL` | The deployed HTTPS address students open. |

Provision student accounts with their actual email addresses. Students with accounts created before email notifications need to sign in once so Innoz can record their address. Local `@innoz.test` accounts can test the in-app alert. On Vercel, add these variables to the project’s server environment. The API saves pending emails with the requests and processes them in the background after a post.

The React entry point is `src/main.tsx`, and the app is in `src/App.tsx`. The Node API is in `server/api.ts`. The built app needs the Node server for sign-in and shared requests.
