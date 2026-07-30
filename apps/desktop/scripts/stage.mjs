// Assemble the offline app bundle that electron-builder ships as resources.
//
// Produces apps/desktop/build/:
//   server/        the Next.js standalone server + static assets + public
//   template.db    a pre-seeded SQLite database copied to user-data on first run
//
// NOTE: `next build` with output:"standalone" creates symlinks while tracing
// pnpm's node_modules. On Windows that requires Developer Mode or admin
// (SeCreateSymbolicLinkPrivilege); on macOS/Linux it just works. If you see
// "EPERM: operation not permitted, symlink", enable Developer Mode (Settings →
// For developers) or run the build on macOS/Linux.
//
// The Prisma query-engine binary is the one piece Next's tracer can miss — this
// script copies the generated `.prisma/client` (engine included) into the
// standalone output; adjust the path if your Prisma version differs.

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const desktopDir = path.resolve(here, "..");
const repoRoot = path.resolve(desktopDir, "..", "..");
const webDir = path.join(repoRoot, "apps", "web");
const dbDir = path.join(repoRoot, "packages", "db");
const buildDir = path.join(desktopDir, "build");

function run(cmd, args, cwd, env = {}) {
  console.log(`> ${cmd} ${args.join(" ")}  (in ${path.relative(repoRoot, cwd) || "."})`);
  execFileSync(cmd, args, { cwd, stdio: "inherit", env: { ...process.env, ...env }, shell: true });
}

function copyDir(from, to) {
  if (!fs.existsSync(from)) return false;
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.cpSync(from, to, { recursive: true });
  return true;
}

// 1. Standalone web build (no junction — build straight into apps/web/.next).
fs.rmSync(path.join(webDir, ".next"), { recursive: true, force: true });
run("next", ["build"], webDir, { DESKTOP_BUILD: "1" });

const standalone = path.join(webDir, ".next", "standalone");
const serverEntry = path.join(standalone, "apps", "web", "server.js");
if (!fs.existsSync(serverEntry)) {
  console.error(
    "\nStandalone server.js was not produced — the trace/copy step likely failed" +
      " (see the symlink note at the top of this script)."
  );
  process.exit(1);
}

// 2. Stage the server bundle.
fs.rmSync(buildDir, { recursive: true, force: true });
const serverOut = path.join(buildDir, "server");
copyDir(standalone, serverOut);
// Standalone omits static assets and public/ — copy them next to server.js.
copyDir(path.join(webDir, ".next", "static"), path.join(serverOut, "apps", "web", ".next", "static"));
copyDir(path.join(webDir, "public"), path.join(serverOut, "apps", "web", "public"));

// 3. Ensure the Prisma engine is present in the standalone client.
const prismaClientSrc = path.join(repoRoot, "node_modules", ".prisma", "client");
if (fs.existsSync(prismaClientSrc)) {
  copyDir(prismaClientSrc, path.join(serverOut, "node_modules", ".prisma", "client"));
}

// 4. Pre-seeded template database.
run("pnpm", ["--filter", "@ccna/db", "migrate:deploy"], repoRoot);
run("pnpm", ["--filter", "@ccna/db", "seed"], repoRoot);
const seededDb = path.join(dbDir, "prisma", "dev.db");
if (!fs.existsSync(seededDb)) {
  console.error("Seeded database not found at packages/db/prisma/dev.db");
  process.exit(1);
}
fs.copyFileSync(seededDb, path.join(buildDir, "template.db"));

console.log("\n✓ Staged offline bundle at apps/desktop/build/");
console.log("  Next: pnpm --filter @ccna/desktop dist");
