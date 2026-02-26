import * as path from "path";
import { config } from "dotenv";

// Load .env from desktop/ or project root so GEMINI_API_KEY is available
config({ path: path.join(process.cwd(), ".env") });
config({ path: path.join(process.cwd(), "..", ".env") });

import { app, Tray, BrowserWindow, nativeImage, ipcMain, clipboard } from "electron";
import * as child_process from "child_process";
import { startServer } from "../server/index.js";
import { getOrCreateCurrentUserId } from "../memory/store.js";

const PORT = parseInt(process.env.POST_AI_PORT ?? "37421", 10);
const API_BASE = `http://127.0.0.1:${PORT}`;
let tray: Tray | null = null;
let popup: BrowserWindow | null = null;
let floatWin: BrowserWindow | null = null;

function getUiPath(relative: string): string {
  const base = app.isPackaged ? path.join(app.getAppPath(), "ui") : path.join(__dirname, "..", "..", "ui");
  return path.join(base, relative);
}

const FALLBACK_ICON = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAANElEQVQ4T2NkYGD4z0ABYBw1gGE0DBj+GzL8Z2RgYPjPwMDAwAAANpAHAR0i0NMAAAAASUVORK5CYII=";

function createTray(): void {
  const iconPath = getUiPath("icon.png");
  let icon = nativeImage.createFromPath(iconPath);
  if (icon.isEmpty()) icon = nativeImage.createFromDataURL(FALLBACK_ICON);
  tray = new Tray(icon.resize({ width: 16, height: 16 }));
  tray.setToolTip("post.ai");
  tray.on("click", () => togglePopup());
}

function togglePopup(): void {
  if (popup?.isVisible()) {
    popup.hide();
    return;
  }
  if (!popup) {
    popup = new BrowserWindow({
      width: 280,
      height: 320,
      show: false,
      frame: true,
      resizable: false,
      fullscreenable: false,
      webPreferences: {
        nodeIntegration: false,
        contextIsolation: true,
        preload: getUiPath("preload-popup.js"),
      },
    });
    popup.setMenu(null);
    popup.loadFile(getUiPath("popup.html"));
    popup.on("blur", () => popup?.hide());
    popup.on("closed", () => { popup = null; });
  }
  if (tray) {
    const bounds = tray.getBounds();
    const win = popup!;
    const [w, h] = win.getSize();
    win.setPosition(Math.round(bounds.x + bounds.width / 2 - w / 2), Math.round(bounds.y + bounds.height));
  }
  popup.show();
}

function simulatePaste(): void {
  const plat = process.platform;
  if (plat === "darwin") {
    child_process.exec(`osascript -e 'tell application "System Events" to keystroke "v" using command down'`, () => {});
  } else if (plat === "win32") {
    child_process.exec(`powershell -Command "Add-Type -AssemblyName System.Windows.Forms; [System.Windows.Forms.SendKeys]::SendWait('^v')"`, () => {});
  }
}

function createFloatWindow(): void {
  const preload = getUiPath("preload-float.js");
  floatWin = new BrowserWindow({
    width: 260,
    height: 180,
    show: false,
    frame: false,
    transparent: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    resizable: false,
    fullscreenable: false,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload,
    },
  });
  floatWin.setMenu(null);
  floatWin.loadFile(getUiPath("float.html"));
  floatWin.on("closed", () => { floatWin = null; });

  const { screen } = require("electron");
  const primary = screen.getPrimaryDisplay().workAreaSize;
  const x = primary.width - 280;
  const y = primary.height - 220;
  floatWin.setPosition(x, y);
  floatWin.show();
}

ipcMain.handle("get-clipboard", () => Promise.resolve(clipboard.readText()));

ipcMain.handle("focus-fill-overlay", () => {
  if (floatWin && !floatWin.isDestroyed()) {
    floatWin.focus();
    floatWin.show();
  }
  return Promise.resolve();
});

ipcMain.handle("open-website", () => {
  const { shell } = require("electron");
  shell.openExternal(process.env.POST_AI_WEB_URL || "https://post.ai");
  return Promise.resolve();
});

ipcMain.handle("fill", async (_event, question: string) => {
  const userId = getOrCreateCurrentUserId();
  try {
    const res = await fetch(`${API_BASE}/api/fill/preview`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, question }),
    });
    const data = await res.json();
    if (!res.ok) return { error: data.error || "Request failed" };
    const text = data.text;
    if (!text) return { error: "No answer generated" };
    clipboard.writeText(text);
    simulatePaste();
    await fetch(`${API_BASE}/api/fill/confirm`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, question, answer: text }),
    });
    return {};
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Network error" };
  }
});

async function main(): Promise<void> {
  await app.whenReady();
  await startServer();
  createTray();
  createFloatWindow();
}

app.on("window-all-closed", () => {});
app.on("before-quit", () => {
  popup?.destroy();
  floatWin?.destroy();
  tray?.destroy();
});

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
