# Activate chat APIs on aathilducky.com

The Ubuntu desktop app is an HTTPS API client. It has no database connection and no separate username/password database. Both `/admin` and `POST /api/desk/session` use the same credential validator against the running website's admin environment variables.

## Preserve production configuration

Keep the production server's existing `DATABASE_URL`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, and `SESSION_SECRET`. Set:

```dotenv
SITE_URL=https://aathilducky.com
COOKIE_SECURE=true
APP_HOST=127.0.0.1
PORT=3000
```

Use the production credentials that already work at `/admin`. The local `.env` and ignored desktop credential file are development configuration; they should not replace the server's configuration. Do not upload `desktop-local/`.

## Release on the server

Use your existing deployment mechanism to put the updated website source on the server. In the server checkout, back up the database with its production environment, build, and restart the service:

```bash
node --env-file=.env scripts/backup.mjs
git pull
npm run build
sudo systemctl restart ducky
```

`npm run build` automatically installs locked dependencies when needed, including development tools required for compilation. It applies and verifies the database upgrades, builds Next.js, and checks that the required website and desktop API routes are present. No separate `npm ci` or `db:setup` is needed. Keep your usual backup policy before upgrades. A running process still needs a restart to load the new build.

These commands assume the sample `ducky` service and a production `.env`; adapt them to the existing deployment. `npm run build` creates the new chat/desktop tables and imports existing contacts without replacing admin settings or authored content. The earlier requested forum removal remains part of database setup, so retain the backup before upgrading.

Nginx must pass `Host`, `X-Forwarded-Host`, and `X-Forwarded-Proto`. Its request ceiling needs to be 51 MB to allow 50 MB work videos plus multipart overhead. Preserve the site's existing TLS certificate configuration. Do not cache `/api/chat/*` or `/api/desk/*` in a reverse proxy or CDN; the API responses already send `private, no-store`. No new public port, WebSocket service, or database port is needed.

## Verify without credentials

```bash
node scripts/check-chat-production.mjs
```

Expected results: health 200, desktop capability 200 with `authentication: website-admin`, private inbox 401, guest session 200, and `/chat` 200. A 404 on the chat/API routes means the old website version is still deployed. This check never asks for or transmits a password.

Then open Ducky Desk from Ubuntu's applications menu and sign in with the live website's `/admin` credentials. The app refuses to send credentials until the compatibility check succeeds. Development testing can explicitly enable localhost with `DUCKY_DESK_ALLOW_LOCAL=1`.
