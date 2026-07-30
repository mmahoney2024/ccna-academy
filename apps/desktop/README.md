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

## Packaging an offline installer

The pipeline is wired up:

```bash
pnpm --filter @ccna/desktop dist
```

This runs `scripts/stage.mjs` (assemble the bundle) then electron-builder
(produce the installer per `electron-builder.yml`: Windows NSIS, macOS `.dmg`,
or Linux AppImage). `stage.mjs`:

1. Builds the web app with `output: "standalone"` (`DESKTOP_BUILD=1`, read by
   `apps/web/next.config.mjs`) → `.next/standalone`.
2. Stages `build/server/` from the standalone output plus the static assets,
   `public/`, and the Prisma query engine.
3. Migrates + seeds `packages/db/prisma/dev.db` and copies it to
   `build/template.db`.

At runtime (`app.isPackaged`), `main.js` copies `template.db` into a writable
file under the OS user-data directory on first launch, sets `DATABASE_URL` at
it, and spawns the bundled `server.js` via Electron-as-Node — so the app runs
fully offline against a local database.

### ⚠️ Build requirement: symlink privileges

`next build --output standalone` traces pnpm's `node_modules` by creating
**symlinks**. On Windows that needs elevated privilege — you'll otherwise see:

```
EPERM: operation not permitted, symlink ... node_modules/react
```

Fix it by enabling **Developer Mode** (Settings → Privacy & security → For
developers) or running an elevated shell — or build the installer on
**macOS/Linux**, where symlinks need no special privilege.

> This is why the staged bundle / installer could not be produced in the
> original OneDrive Windows dev environment (no symlink privilege there). The
> dev-mode shell and the runtime DB-relocation model are verified; the
> standalone bundle + installer must be built on a symlink-capable machine.
