const { app, BrowserWindow } = require("electron");
const createTray = require("./tray");
const scheduler = require("./scheduler");
const logger = require("./logger");

let hiddenWindow;
let trayController;

function createHiddenWindow() {
  if (hiddenWindow) {
    logger.warn("Hidden window already exists, skipping creation");
    return;
  }

  logger.info("Creating hidden window for ZenTime");

  hiddenWindow = new BrowserWindow({
    show: false,
    width: 400,
    height: 300,
    transparent: true,
    skipTaskbar: true,
    webPreferences: {
      devTools: false,
      backgroundThrottling: false,
    },
  });

  hiddenWindow.loadURL("about:blank");

  hiddenWindow.on("closed", () => {
    logger.info("Hidden window closed");
    hiddenWindow = null;
  });

  logger.info("Hidden window created successfully");
}

function refreshTrayMenu() {
  if (trayController) {
    trayController.refreshMenu(scheduler.isRunning());
  }
}

function setupTray() {
  logger.info("Setting up tray controller");

  const onStart = async () => {
    logger.info("Start button clicked in tray menu");
    await scheduler.start();
    refreshTrayMenu();
    logger.info("ZenTime scheduler started via tray menu");
  };

  const onStop = () => {
    logger.info("Stop button clicked in tray menu");
    scheduler.stop();
    refreshTrayMenu();
    logger.info("ZenTime scheduler stopped via tray menu");
  };

  const onQuit = () => {
    logger.info("Quit button clicked in tray menu");
    app.quit();
  };

  trayController = createTray({
    onStart,
    onStop,
    onQuit,
    isRunning: scheduler.isRunning,
  });

  logger.info("Tray controller created successfully");

  scheduler.events.on("stopped", ({ reason }) => {
    logger.info("Scheduler stopped event received", { reason });
    refreshTrayMenu();
    if (reason === "completed") {
      logger.info("ZenTime scheduler completed the capture cycle and stopped automatically");
      console.log("ZenTime scheduler completed the capture cycle and stopped automatically.");
    }
  });
}

app.whenReady().then(async () => {
  logger.info("Electron app is ready, initializing ZenTime");

  createHiddenWindow();
  setupTray();

  logger.info("ZenTime initialization completed successfully");
  console.log("ZenTime ready. Look for the tray icon near the system clock.");
  console.log(`Log files are located at: ${logger.getLogDirectory()}`);
});

app.on("window-all-closed", (event) => {
  logger.info("All windows closed event received, preventing app quit");
  // Prevent the app from quitting when the hidden window closes.
  event.preventDefault();
});

app.on("activate", () => {
  logger.info("App activate event received");
  if (!hiddenWindow) {
    logger.info("Recreating hidden window on activate");
    createHiddenWindow();
  }
});

app.on("before-quit", () => {
  logger.info("App before-quit event received, cleaning up");
  scheduler.stop();
  if (trayController && trayController.tray) {
    logger.info("Destroying tray controller");
    trayController.tray.destroy();
  }
  logger.info("ZenTime cleanup completed, app will quit");
});
