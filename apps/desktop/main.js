// Electron main process for CCNA Academy.
//
// The desktop app is a thin shell around the Next.js web app: it points a
// BrowserWindow at a running app server. That server can be:
//   * the dev server (pnpm dev in apps/web), during development, or
//   * a production `next start` (or standalone) server, which the shell can
//     spawn itself when CCNA_SERVER_CMD is set.
//
// Everything (auth, exams, practice, flashcards, CLI labs) runs locally against
// the local SQLite database, so the app works offline. The AI tutor is the only
// feature that needs the network + an ANTHROPIC_API_KEY.

const { app, BrowserWindow, shell } = require("electron");
const path = require("node:path");
const http = require("node:http");
const { spawn } = require("node:child_process");

const APP_URL = process.env.CCNA_APP_URL || "http://localhost:3000";
// Optional: a command the shell runs to start the app server (e.g.
// "pnpm --filter @ccna/web start"). If unset, the shell assumes a server is
// already listening at APP_URL.
const SERVER_CMD = process.env.CCNA_SERVER_CMD || "";

let serverProcess = null;

/** Resolve once the app URL responds (any HTTP status), or reject on timeout. */
function waitForServer(url, timeoutMs = 30000) {
  return new Promise((resolve, reject) => {
    const started = Date.now();
    const attempt = () => {
      const req = http.get(url, (res) => {
        res.resume();
        resolve();
      });
      req.on("error", () => {
        if (Date.now() - started > timeoutMs) reject(new Error("Server did not start in time"));
        else setTimeout(attempt, 500);
      });
    };
    attempt();
  });
}

function createWindow() {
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
  win.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: "deny" };
  });

  win.loadURL(APP_URL);
  return win;
}

function stopServer() {
  if (serverProcess) {
    serverProcess.kill();
    serverProcess = null;
  }
}

app.whenReady().then(async () => {
  if (SERVER_CMD) {
    const [cmd, ...args] = SERVER_CMD.split(" ");
    serverProcess = spawn(cmd, args, { stdio: "inherit", shell: true });
    try {
      await waitForServer(APP_URL);
    } catch {
      // Fall through — the window will show a connection error the user can retry.
    }
  }

  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  stopServer();
  if (process.platform !== "darwin") app.quit();
});

app.on("quit", stopServer);
