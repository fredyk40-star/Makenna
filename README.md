# Makenna Learning Lab

### Watch • Play • Learn • Grow

A progressive web application designed for children aged 5-8 to explore, learn, and grow through interactive educational content.

## 🎯 Features

- **Responsive Design**: Mobile-first, optimized for iPad and desktop
- **Offline Capable**: Works without internet connection
- **PWA Support**: Install on any device
- **Accessibility**: WCAG compliant with high contrast and reduced motion options
- **Theme System**: Light, Dark, and Auto modes
- **Smooth Animations**: Built with Framer Motion
- **Kid-Friendly UI**: Large touch targets, colorful design, Disney-inspired aesthetics
- **Child Accounts**: Secure PIN-based accounts with local storage
- **Cloud Sync**: Optional Supabase integration for cross-device sync

## 🛠️ Tech Stack

- React 18
- Vite
- Tailwind CSS
- React Router v7
- Framer Motion
- React Icons
- PWA (Workbox)
- Supabase (server-side, for cloud sync and account recovery)

## ☁️ Cloud Sync Setup

Cloud access is entirely server-side. The browser has **no** Supabase table grants and never receives credential hashes.

1. Create a project at [supabase.com](https://supabase.com).
2. Run **`supabase-schema.sql` once** in the Supabase SQL Editor. It is idempotent and replaces the older deprecated `supabase-*.sql` scripts.
3. Copy `.env.example` to `.env` for local development. Do **not** set `VITE_SUPABASE_URL` or `VITE_SUPABASE_ANON_KEY` — the client no longer uses them.

```bash
cp .env.example .env
```

Serverless functions need these server-only variables:

```
DATA_STORE=supabase
SUPABASE_URL=https://YOUR-PROJECT.supabase.co
SUPABASE_SERVICE_ROLE_KEY=YOUR-SERVICE-ROLE-KEY
DEVELOPER_JWT_SECRET=<random 48-byte base64url value>
CHILD_SESSION_SECRET=<another random 48-byte base64url value>
DEVELOPER_BACKUP_ENCRYPTION_KEY=<random 32-byte hexadecimal value>
```

Generate the backup key with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`.
Store it only as a server environment variable and keep a protected copy: encrypted
backups cannot be restored if this key is lost.

`DATA_STORE` defaults to `supabase`. TiDB Cloud MySQL-compatible mode is implemented
behind the same server-side store contract but is only selected with
`DATA_STORE=tidb` after its server-only credentials are configured and the full
`tidb-schema.sql` has been run against the selected database with a DDL-capable
account. The runtime application user does not have DDL privileges. The schema is
additive and safe to re-run; errors such as `Table 'makenna.<name>' doesn't exist`
mean the schema is missing from the database selected by `TIDB_DATABASE`. Never
expose `TIDB_PASSWORD`, `TIDB_CA`, or any other database secret with a `VITE_` prefix.
The video catalog and uploaded video bytes use TiDB directly and require the
same server-side TiDB credentials, independent of the global store selection.
With a local `.env` containing the TiDB connection settings, apply the canonical
schema using `npm run db:tidb:apply`. The runner connects with TLS verification,
requires `TIDB_DATABASE=makenna`, and only executes additive `CREATE` statements
and `ALTER ... ADD COLUMN IF NOT EXISTS`; review and run destructive or other
unsupported migrations manually.

Child registration, login, credential reset, cloud sync and support requests are handled by `api/child-auth.js`, `api/child-sync.js` and `api/support.js`. Browser calls carry signed device tokens or developer session tokens.

The developer portal’s **Videos** tab publishes hosted HTTPS URLs or MP4/WebM files (up to 20 MB) to the child-facing **Watch & Learn** library. Uploaded file bytes are sent in bounded chunks and stored in TiDB Cloud; playback is served by a first-party byte-range API. Run `tidb-schema.sql` against the TiDB Cloud MySQL-compatible database before using video uploads. Optional HTTPS WebVTT captions can be attached to direct video files; the captions host must allow cross-origin track requests. In-app notifications update live, sync across tabs, and announce newly published videos when a child returns to Watch & Learn. Vite’s `npm run dev` serves only the client; use `vercel dev` with the server environment configured to test `/api/learning-videos` locally.

Push notifications are opt-in per signed-in child and device. Settings allows families to enable new-video, learning-milestone, app-update, and optional daily-mission alerts. Background delivery requires browser/OS support and notification permission; on iOS, install the supported web app to the Home Screen first. The in-app notification bell continues to work when push is unavailable or disabled.

Run `supabase-schema.sql` against Supabase (or `tidb-schema.sql` against TiDB when `DATA_STORE=tidb`) to create the private subscription and delivery-idempotency tables. Learning videos remain TiDB-backed independently of `DATA_STORE`, so run `tidb-schema.sql` as well for video publication push delivery. Configure these server-only Vercel environment variables:

```
VAPID_PUBLIC_KEY=<generated public key>
VAPID_PRIVATE_KEY=<generated private key>
VAPID_SUBJECT=mailto:your-admin-email@example.com
PUSH_CRON_SECRET=<random secret>
```

Generate a VAPID key pair with `node --input-type=module -e "import * as webpush from 'web-push'; console.log(JSON.stringify(webpush.generateVAPIDKeys(), null, 2))"`. Keep the private key and cron secret only in server environment settings; never use a `VITE_` prefix. Vercel runs the protected mission-reminder endpoint daily at 16:00 UTC. Reminders are sent only to opted-in devices after 20–40 hours without account activity, at most once per 23 hours. For local testing, use `vercel dev` and configure the same server variables.

The staged migration plan and manual TiDB setup/shadow-test steps are in
[`docs/tidb-migration-plan.md`](docs/tidb-migration-plan.md). Supabase remains
authoritative for the rest of the app until the TiDB-backed deployment is verified
and cutover is explicitly approved.

## 🔐 Accounts, Recovery, and Developer Access

- New accounts get a `kid########` Child ID, require a parent email, and are written to Supabase by the server at registration.
- PIN/password hashes are created and verified only in serverless functions; they are never returned to the browser.
- Account creation requires the user to copy/acknowledge the generated Child ID.
- `/support` lets a parent submit a forgot-PIN request with the Child ID + parent email. A one-time code is emailed to that parent address and must be entered before the request is stored.
- The developer portal has a **Support** tab. Only verified recovery requests can be used, and issuing a one-time password signs out existing devices. The child must log in with that password and choose a new PIN or password before continuing.
- Legacy PIN/password hashes are upgraded to salted scrypt hashes automatically on the next successful verification. Developer reset links are single-use, and sign-in/recovery/tutor throttles are shared across serverless instances via Supabase.
- Developer login is restricted to `addaifrederick72@gmail.com` and a strong password. Reset links are only sent to that mailbox.
- Children already signed in on a device can keep using the app offline; signing in on a new device requires a network connection.
- Installed PWAs check for updates at launch, reconnect, and when returning to the app. Updates download automatically and apply at a safe transition; uninstalling and reinstalling is not required.

Production setup in Vercel:

1. Run `supabase-schema.sql` in the Supabase SQL editor (once; safe to re-run).
2. Generate the developer password hash:

   ```bash
   node scripts/hash-developer-password.js "your-strong-password"
   ```

3. Add the printed `DEVELOPER_PASSWORD_HASH` / `DEVELOPER_PASSWORD_SALT`, plus `DATA_STORE=supabase`, `DEVELOPER_JWT_SECRET`, `CHILD_SESSION_SECRET`, `DEVELOPER_BACKUP_ENCRYPTION_KEY`, `DEVELOPER_EMAIL`, `SUPABASE_URL`, and `SUPABASE_SERVICE_ROLE_KEY` as **server-only** Vercel env vars.
4. Add `GMAIL_USER`, `GMAIL_APP_PASSWORD` (Google App Password), `GMAIL_FROM`, and `APP_URL`. Gmail SMTP is handled by `api/mail.js`; browser code never sees these secrets.
5. Add `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`, and `PUSH_CRON_SECRET` as **server-only** env vars to enable Web Push.
6. Add only `VITE_DEVELOPER_EMAIL` and `VITE_ENABLE_CLOUD_SYNC` as client env vars. Never expose `SUPABASE_SERVICE_ROLE_KEY`, `TIDB_PASSWORD`, `TIDB_CA`, the VAPID private key, cron secret, or any other database/JWT/SMTP secret with a `VITE_` prefix.
7. If Gmail is not configured locally, the developer portal shows the one-time password on screen so the flow can still be tested.

## 🎨 Branding Assets

The two root source PNGs are intentionally not committed. To regenerate PWA icons, splash screens, favicon and in-app logos from them:

```bash
powershell -ExecutionPolicy Bypass -File scripts/prepare-brand-assets.ps1
```

## 📁 Project Structure
src/
├── assets/ # Images, videos, audio, animations
├── components/ # Reusable components
│ ├── buttons/
│ ├── cards/
│ ├── layout/
│ ├── navigation/
│ ├── common/
│ └── animations/
├── pages/ # Page components
├── hooks/ # Custom React hooks
├── services/ # API and service functions
├── data/ # Static data
├── styles/ # Global styles
├── context/ # React context providers
├── utils/ # Utility functions
├── routes/ # Route configuration
├── pwa/ # PWA configuration
├── constants/ # Constants and configuration
└── config/ # App configuration


## 🚀 Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn

### Installation

1. Clone the repository
```bash
git clone https://github.com/yourusername/makenna-learning-lab.git
cd makenna-learning-lab



npm install

npm run dev

npm run build

npm run preview