const { app, BrowserWindow } = require("electron");
const path = require("path");
const http = require("http");

const isDev = process.env.NODE_ENV !== "production";
const PORT = process.env.PORT || 3000;
const URL = `http://localhost:${PORT}`;

let mainWindow = null;
let nextProcess = null;

function waitForServer(maxAttempts = 30) {
  return new Promise((resolve) => {
    let attempts = 0;
    function tryReq() {
      http.get(URL, (r) => { r.resume(); resolve(true); }).on("error", () => {
        attempts++;
        if (attempts >= maxAttempts) return resolve(false);
        setTimeout(tryReq, 500);
      });
    }
    tryReq();
  });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1000,
    height: 700,
    minWidth: 800,
    minHeight: 500,
    title: "post.ai",
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
    },
    show: false,
  });

  mainWindow.once("ready-to-show", () => mainWindow.show());
  mainWindow.on("closed", () => {
    mainWindow = null;
    if (nextProcess) {
      nextProcess.kill();
      nextProcess = null;
    }
  });

  mainWindow.loadURL(URL).catch((err) => {
    console.error("Load failed:", err);
    mainWindow.loadFile(path.join(__dirname, "loading.html")).catch(() => {});
  });
}

function spawnNextInProd() {
  if (isDev) return;
  const { spawn } = require("child_process");
  const nextPath = path.join(app.getAppPath(), "node_modules", ".bin", "next");
  nextProcess = spawn(process.execPath, [nextPath, "start", "-p", String(PORT)], {
    cwd: app.getAppPath(),
    env: { ...process.env, PORT: String(PORT) },
    stdio: "ignore",
  });
  nextProcess.on("error", (e) => console.error("Next start error:", e));
}

app.whenReady().then(async () => {
  spawnNextInProd();
  if (isDev) {
    createWindow();
  } else {
    const ready = await waitForServer();
    createWindow();
    if (!ready) mainWindow.loadURL(URL);
  }
});

app.on("window-all-closed", () => {
  if (nextProcess) nextProcess.kill();
  app.quit();
});
