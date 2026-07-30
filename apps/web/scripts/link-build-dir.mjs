// Point the Next build output (.next) at a folder OUTSIDE the OneDrive-synced
// project tree, using a Windows directory junction. OneDrive virtualizes files
// under the synced path into reparse points, which makes Next's startup cleanup
// throw `EINVAL: readlink`. Keeping `.next` as a junction means the path stays
// in-project (so TypeScript resolves route types normally) while the actual
// bytes live outside OneDrive.
//
// No-op on non-Windows. Override the target with CCNA_DIST_DIR.
import { existsSync, lstatSync, mkdirSync, rmSync, symlinkSync } from "node:fs";
import os from "node:os";
import path from "node:path";

if (process.platform !== "win32") process.exit(0);

const projectNext = path.join(process.cwd(), ".next");
const target =
  process.env.CCNA_DIST_DIR ?? path.join(os.homedir(), ".ccna-next", "web");

mkdirSync(target, { recursive: true });

if (existsSync(projectNext)) {
  let isLink = false;
  try {
    isLink = lstatSync(projectNext).isSymbolicLink();
  } catch {
    /* fall through and try to replace */
  }
  if (isLink) process.exit(0); // already our junction

  // A real .next directory exists — remove it so we can link. Best-effort:
  // if removal fails, leave it and let Next use it as a normal directory.
  try {
    rmSync(projectNext, { recursive: true, force: true });
  } catch {
    process.exit(0);
  }
}

try {
  symlinkSync(target, projectNext, "junction");
  console.log(`[ccna] .next -> ${target}`);
} catch (err) {
  // Non-fatal: fall back to an in-project .next.
  console.warn(`[ccna] could not link .next (${err.code ?? err}); using local .next`);
}
