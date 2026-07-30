// Minimal, safe bridge. Exposes only a read-only flag the web app can use to
// detect it's running inside the desktop shell. No Node APIs are exposed.
const { contextBridge } = require("electron");

contextBridge.exposeInMainWorld("ccnaDesktop", {
  isDesktop: true,
  platform: process.platform,
});
