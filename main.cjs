const { app, BrowserWindow, dialog } = require("electron");
const { spawn } = require("node:child_process");
const path = require("node:path");

const port = 32173;
let server;
let mainWindow;

async function waitForServer(child) {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    if (child.exitCode !== null) {
      throw new Error("The local app server stopped before it was ready.");
    }
    try {
      const response = await fetch(`http://127.0.0.1:${port}`);
      if (response.ok) return;
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error("The local app server did not start in time.");
}

async function start() {
  const serverRoot = app.isPackaged
    ? path.join(process.resourcesPath, "app")
    : path.join(__dirname, ".next", "standalone");
  const serverPath = path.join(serverRoot, "server.js");

  server = spawn(process.execPath, [serverPath], {
    cwd: serverRoot,
    env: {
      ...process.env,
      ELECTRON_RUN_AS_NODE: "1",
      HOSTNAME: "127.0.0.1",
      PORT: String(port),
    },
    stdio: "ignore",
    windowsHide: true,
  });

  try {
    await waitForServer(server);
    mainWindow = new BrowserWindow({
      width: 1280,
      height: 860,
      minWidth: 900,
      minHeight: 650,
      title: "Prezentownik",
      webPreferences: {
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: true,
      },
    });
    await mainWindow.loadURL(`http://127.0.0.1:${port}`);
  } catch (error) {
    dialog.showErrorBox("Nie można uruchomić Prezentownika", error.message);
    app.quit();
  }
}

app.whenReady().then(start);
app.on("before-quit", () => {
  if (server && server.exitCode === null) server.kill();
});
app.on("window-all-closed", () => {
  app.quit();
});
