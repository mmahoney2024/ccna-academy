# CCNA Academy

A study platform for the **Cisco CCNA 200-301** exam: timed practice exams in a
calm, test-day interface, adaptive practice that targets your weak topics, an
IOS CLI simulator, a subnetting game, spaced-repetition flashcards, progress
analytics with achievements, and an AI tutor. Ships as a web app and as an
Electron desktop app with offline support.

> Content is original or generated — no Cisco trademarks, exam questions, or
> documentation text are reproduced.

## Features

- **Exams** — full-length, timed exams with a Pearson-VUE-style navigator,
  flag-for-review, countdown with auto-submit, and a scored results screen with
  per-domain breakdown and answer review.
- **Adaptive practice & Daily 20** — question sets weighted toward your weakest
  topics, graded per question with instant feedback and explanations.
- **Question engine** — authored questions plus seeded generators (subnetting,
  routing, IPv6) that produce an effectively unlimited, reproducible bank.
- **Subnetting game** — an endless, instant-feedback drill built on the same
  generators, with streaks and accuracy.
- **IOS CLI Lab** — a command simulator that parses IOS syntax (with
  abbreviations), reports errors the way IOS does (`% Invalid input detected at
  '^' marker`), renders `show` output over device state, and **grades resulting
  state, not strings** — so `int g0/1` and `interface GigabitEthernet0/1` are
  equivalent.
- **Flashcards** — an SM-2 spaced-repetition deck; hard cards return sooner,
  known cards drift out.
- **Progress & gamification** — per-topic mastery, weak-topic detection, study
  streaks, and achievements.
- **AI tutor** — free-form CCNA chat powered by the Claude API (optional; the
  app runs fully without it).

## Stack

Next.js 14 (App Router) · React 18 · TypeScript (strict) · TailwindCSS ·
Framer Motion · Zustand · Prisma · SQLite (Postgres-ready) · Electron ·
pnpm workspaces + Turborepo.

Domain logic lives in `packages/core` and is **framework-free** and unit-tested
(80+ tests) — the exam engine, question generators, subnetting math, adaptive
model, IOS simulator, SM-2 scheduler, and gamification all run without React,
Next, or a database.

## Repository layout

```
apps/
  web/        Next.js app (also served by Electron)
  desktop/    Electron shell (thin — wraps the web build)
packages/
  core/       Pure domain logic (auth, exam-engine, question-engine,
              subnetting, adaptive, ios-sim, srs, gamification)
  db/         Prisma schema, migrations, and the CCNA 200-301 topic seed
```

## Getting started

Requires Node 20+. This project uses pnpm, but `npm` works for running scripts.

```bash
# 1. Install dependencies (from the repo root)
pnpm install        # or: npm install

# 2. Set up the database (creates dev.db, runs the migration + seed)
pnpm --filter @ccna/db migrate
pnpm --filter @ccna/db seed

# 3. Run the web app
npm run dev --prefix apps/web     # or: pnpm --filter @ccna/web dev
```

Open http://localhost:3000 and register an account (or use a seeded test login
if one exists in your local `dev.db`).

> **Windows + OneDrive note:** the build output (`.next`) is redirected outside
> the OneDrive-synced tree via a directory junction (`apps/web/scripts/
> link-build-dir.mjs`, run automatically by the dev/build scripts) to avoid a
> `EINVAL: readlink` error OneDrive causes.

### AI tutor (optional)

Add a key to `apps/web/.env` and restart the dev server:

```
ANTHROPIC_API_KEY="sk-ant-..."
# optional: TUTOR_MODEL="claude-sonnet-5"   (defaults to claude-opus-5)
```

Without a key, the tutor page shows a setup notice and everything else works.

### Desktop app

See [`apps/desktop/README.md`](apps/desktop/README.md) for the Electron dev,
production, and packaging workflows.

## Development

```bash
pnpm --filter @ccna/core test         # run the domain-logic unit tests
pnpm --filter @ccna/web build         # production build
pnpm --filter @ccna/web typecheck     # type-check
```

## Database

SQLite by default; Prisma makes PostgreSQL a provider swap. Everything
user-scoped serializes cleanly for progress export. To move to Postgres, change
the datasource `provider` in `packages/db/prisma/schema.prisma` and point
`DATABASE_URL` at your instance.
