// Electron main process for CCNA Academy.
//
// The desktop app is a thin shell around the Next.js web app. There are two
// modes:
//
//   * Development (not packaged) — you run the web dev server yourself and the
//     shell just points a window at it (CCNA_APP_URL, default :3000).
//
//   * Packaged — the shell runs the bundled Next standalone server itself
//     (spawned via Electron-as-node), against a writable SQLite database it
//     keeps in the OS user-data directory, seeded from a bundled template on
//     first launch. Everything runs locally, so the app works offline; only the
//     AI tutor needs the network + an ANTHROPIC_API_KEY.

const { app, BrowserWindow, shell } = require("electron");
const path = require("node:path");
const fs = require("node:fs");
const http = require("node:http");
const { spawn } = require("node:child_process");

const PROD_PORT = 34117; // fixed high port for the bundled server
const DEV_URL = process.env.CCNA_APP_URL || "http://localhost:3000";
const DEV_SERVER_CMD = process.env.CCNA_SERVER_CMD || "";

let serverProcess = null;

/** Resolve once the URL responds (any HTTP status), or reject on timeout. */
function waitForServer(url, timeoutMs = 40000) {
  return new Promise((resolve, reject) => {
    const started = Date.now();
    const attempt = () => {
      const req = http.get(url, (res) => {
        res.resume();
        resolve();
      });
      req.on("error", () => {
        if (Date.now() - started > timeoutMs) reject(new Error("Server did not start"));
        else setTimeout(attempt, 500);
      });
    };
    attempt();
  });
}

/**
 * Writable SQLite path under the user-data dir. On first run, copy the bundled
 * pre-seeded template database there so the app has content offline without
 * running migrations at runtime.
 */
function resolveDatabaseUrl() {
  const dbPath = path.join(app.getPath("userData"), "ccna.db");
  if (!fs.existsSync(dbPath)) {
    const template = path.join(process.resourcesPath, "template.db");
    if (fs.existsSync(template)) fs.copyFileSync(template, dbPath);
  }
  // Absolute file: URL with forward slashes for cross-platform Prisma/SQLite.
  return `file:${dbPath.replace(/\\/g, "/")}`;
}

/** Start the bundled Next standalone server using Electron's built-in Node. */
function startBundledServer() {
  const serverEntry = path.join(process.resourcesPath, "server", "apps", "web", "server.js");
  serverProcess = spawn(process.execPath, [serverEntry], {
    env: {
      ...process.env,
      ELECTRON_RUN_AS_NODE: "1",
      NODE_ENV: "production",
      PORT: String(PROD_PORT),
      HOSTNAME: "127.0.0.1",
      DATABASE_URL: resolveDatabaseUrl(),
    },
    stdio: "inherit",
  });
  return `http://127.0.0.1:${PROD_PORT}`;
}

function createWindow(url) {
  const win = new BrowserWindow({
    width: 1200,
    height: 820,
    minWidth: 900,
    minHeight: 640,
    backgroundColor: "#0c1322",
    title: "CCNA Academy",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });
  // Open external links (e.g. the Anthropic Console) in the system browser.
  win.webContents.setWindowOpenHandler(({ url: target }) => {
    shell.openExternal(target);
    return { action: "deny" };
  });
  win.loadURL(url);
  return win;
}

function stopServer() {
  if (serverProcess) {
    serverProcess.kill();
    serverProcess = null;
  }
}

app.whenReady().then(async () => {
  let url = DEV_URL;

  if (app.isPackaged) {
    url = startBundledServer();
  } else if (DEV_SERVER_CMD) {
    const [cmd, ...args] = DEV_SERVER_CMD.split(" ");
    serverProcess = spawn(cmd, args, { stdio: "inherit", shell: true });
  }

  try {
    await waitForServer(url);
  } catch {
    // Fall through — the window will show a connection error the user can retry.
  }

  createWindow(url);

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow(url);
  });
});

app.on("window-all-closed", () => {
  stopServer();
  if (process.platform !== "darwin") app.quit();
});

app.on("quit", stopServer);
