# CCNA Academy — Desktop (Electron)

A thin Electron shell that wraps the Next.js web app in a desktop window. All
study features run locally against the SQLite database, so the app works
offline; only the AI tutor needs the network and an `ANTHROPIC_API_KEY`.

## Run in development

Two processes — the web dev server, then the Electron shell pointed at it:

```bash
# terminal 1 — from the repo root
pnpm --filter @ccna/web dev            # serves http://localhost:3000

# terminal 2
pnpm --filter @ccna/desktop dev        # opens the desktop window on :3000
```

`dev` sets `CCNA_APP_URL=http://localhost:3000`. Requires a display (Electron
opens a real window), so it can't run in a headless CI shell.

## Run against a production server

Build the web app and let the shell start `next start` for you:

```bash
pnpm --filter @ccna/web build
CCNA_SERVER_CMD="pnpm --filter @ccna/web start" \
  pnpm --filter @ccna/desktop start
```

The shell waits for `CCNA_APP_URL` (default `http://localhost:3000`) to respond,
then loads it. With no `CCNA_SERVER_CMD` it assumes a server is already running.

## Packaging an installer

`pnpm --filter @ccna/desktop dist` runs electron-builder (config in
`electron-builder.yml`) to produce a Windows NSIS installer, macOS `.dmg`, or
Linux AppImage.

A fully self-contained offline installer additionally needs to bundle the web
app's server and its data:

1. Build the web app with `output: "standalone"` (set `DESKTOP_BUILD=1`, which
   `apps/web/next.config.mjs` reads) to produce `.next/standalone`.
2. Copy that standalone output plus the Prisma query engine into the desktop
   `build/` resources, and have `main.js` spawn `node server.js` from there
   (set `CCNA_SERVER_CMD` accordingly).
3. Point `DATABASE_URL` at a writable file under the OS user-data directory
   (`app.getPath('userData')`) and run `prisma migrate deploy` + the seed on
   first launch so the bundled DB is initialized.

That pipeline isn't wired into CI yet — the shell and builder config are in
place; steps 1–3 are the remaining packaging work.
