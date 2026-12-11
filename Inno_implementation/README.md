# Innoz

KBU TechCare is the KBU DTI student digital service desk. It uses React, TypeScript, Vite, Tailwind CSS, and a Node server with file storage.

## Project structure

| Path | Purpose |
| --- | --- |
| `src/` | React entry point and application shell |
| `src/components/` | Shared icons and profile photo controls |
| `src/features/recognition/` | Profiles, portfolios, and appreciation letters |
| `src/styles/` and `src/assets/` | App styles and branding |
| `server/` | Node API, authentication, storage, and notifications |
| `server/scripts/` | Account creation and demo setup |
| `shared/` | Workflow rules and types used by the app and API |
| `api/` and `vercel.json` | Vercel function and routing configuration |
| `Dockerfile` and `.dockerignore` | Container build and build context |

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

If `npm run dev` reports that another Vite process is already running, open the URL shown in the error first; the existing server may already be available. If it is not responding, verify that the reported process is a stale Vite server for this project, stop that process, and rerun `npm run dev`. Avoid `--bypass-lock` when another server is active.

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

Run the demo setup once on the server that devices will connect to. You can use multiple accounts in separate tabs in the same browser: open the app in another tab and sign in with the next account. Each tab keeps its own session. Use **Switch account** to change the account in the current tab.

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

## Run with Docker

From `Inno_implementation`, build the image and start the container.

```sh
docker build --tag innoz .
docker run -d --name innoz -p 127.0.0.1:8443:8443 --mount type=volume,source=innoz-data,target=/app/data innoz
docker exec innoz npm run demo:accounts
```

Open [KBU TechCare](http://127.0.0.1:8443/) and use one of the demo accounts above. The `innoz-data` volume holds accounts, sessions, profiles, requests, and notification state across container replacements. For an individual account, run `docker exec innoz npm run account --` followed by the same role, email, name, and department arguments used above.

## Deploy with Vercel

Deploy the full source repository. Vercel serves the React page and runs the Innoz API under the same URL. The API saves accounts, sessions, requests, and notifications as JSON files in a [private Vercel Blob store](https://vercel.com/docs/vercel-blob/private-storage).

1. Import the repository and set **Root Directory** to `Inno_implementation`. The project pins Node.js 22 and sets the Vite preset, `npm ci`, `npm run build`, and the `dist` output directory in `vercel.json`.
2. In Vercel **Storage**, create a **private** Blob store and connect it to the project. Include `BLOB_READ_WRITE_TOKEN` in the environment you deploy to, such as Production, before building the deployment.
3. In a private terminal inside `Inno_implementation`, set `BLOB_READ_WRITE_TOKEN` to the token for that same store. Run `npm run demo:accounts` to seed the 11 accounts listed above on a protected test deployment. For a campus pilot, use the `npm run account` commands in **Create individual accounts**.

All accounts created in the connected Blob store can sign in at the same Vercel URL, including in separate tabs in the same browser. Each tab has its own session, so signing into another account in a new tab does not sign out the first tab. Use **Switch account** to change the account in the current tab. After deploying this session update, sign in again in each tab. On a fresh store, create the accounts before signing in. A signed-out request to `/api/workspace` returns `401` with `{"error":"signIn"}`. A `503` with `{"error":"storageSetup"}` means the deployment needs its Blob token.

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
