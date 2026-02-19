import { createHash } from "crypto";
import type { UtilityProcess } from "electron";
import {
  app,
  BrowserWindow,
  ipcMain,
  net,
  session,
  shell,
  utilityProcess,
} from "electron";
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));

const DEV_URL = "http://localhost:3000";
const PROD_PORT = 3737;
const TILE_ORIGIN = "https://tiles.openfreemap.org";

let appUrl = DEV_URL;
let nextServer: UtilityProcess | null = null;

// In production the standalone Next.js server is packed into resources/app/server.js.
// We fork it using Electron's built-in Node.js runtime and poll until it accepts requests.
async function startNextServer(): Promise<void> {
  const serverPath = join(process.resourcesPath, "app", "server.js");
  appUrl = `http://127.0.0.1:${PROD_PORT}`;

  nextServer = utilityProcess.fork(serverPath, [], {
    env: {
      ...process.env,
      ELECTRON_MODE: "1",
      PORT: String(PROD_PORT),
      HOSTNAME: "127.0.0.1",
      NODE_ENV: "production",
    },
  });

  // Poll until the server is accepting connections (up to 15 s)
  for (let i = 0; i < 75; i++) {
    try {
      await net.fetch(appUrl);
      return;
    } catch {
      await new Promise<void>((r) => setTimeout(r, 200));
    }
  }
  console.error("[main] Next.js server did not start within 15 s");
}

// Persistent on-disk tile cache — survives app restarts and rebuilds
function setupTileCache(): void {
  const cacheDir = getCacheDir();
  if (!existsSync(cacheDir)) mkdirSync(cacheDir, { recursive: true });

  // IPC handler: clear all cached tiles
  ipcMain.handle("tile-cache:clear", () => {
    try {
      const files = readdirSync(cacheDir);
      files.forEach((f) => rmSync(join(cacheDir, f), { force: true }));
      return { ok: true };
    } catch (err) {
      console.error("[tile-cache] Failed to clear:", err);
      return { ok: false };
    }
  });

  session.defaultSession.webRequest.onBeforeRequest(
    { urls: [`${TILE_ORIGIN}/*`] },
    async (details, callback) => {
      const url = new URL(details.url);
      const key = createHash("sha256")
        .update(url.pathname + url.search)
        .digest("hex");
      const cachePath = join(getCacheDir(), key);

      // Serve from cache if available
      if (existsSync(cachePath)) {
        callback({
          redirectURL: `data:application/octet-stream;base64,${readFileSync(cachePath).toString("base64")}`,
        });
        return;
      }

      // Fetch, cache, then serve
      try {
        const res = await net.fetch(details.url);
        if (res.ok) {
          const buf = Buffer.from(await res.arrayBuffer());
          writeFileSync(cachePath, buf);
        }
      } catch {
        // cache miss — let the request proceed normally
      }
      callback({});
    },
  );
}

function getCacheDir(): string {
  return join(app.getPath("userData"), "tile-cache");
}

function createWindow(): void {
  const win = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 900,
    minHeight: 600,
    webPreferences: {
      // Security: disable node integration, enable context isolation and sandbox
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
      webSecurity: true,
      preload: join(__dirname, "preload.cjs"),
    },
    titleBarStyle: process.platform === "darwin" ? "hiddenInset" : "default",
    // Prevent flash of white before content loads
    show: false,
  });

  // Open all external links in the system browser instead of Electron
  win.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: "deny" };
  });

  // Prevent navigation outside of the local Next.js server
  win.webContents.on("will-navigate", (event, url) => {
    if (
      !url.startsWith("http://localhost:") &&
      !url.startsWith("http://127.0.0.1:")
    ) {
      event.preventDefault();
      shell.openExternal(url);
    }
  });

  win.once("ready-to-show", () => win.show());
  win.loadURL(appUrl);
}

app.whenReady().then(async () => {
  if (app.isPackaged) await startNextServer();
  setupTileCache();
  createWindow();
});

// Quit when all windows are closed, except on macOS
app.on("window-all-closed", () => {
  nextServer?.kill();
  if (process.platform !== "darwin") app.quit();
});

// Re-create window on dock click (macOS)
app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
