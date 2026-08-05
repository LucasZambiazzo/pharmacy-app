const { app, BrowserWindow } = require('electron');
const path = require('path');
const { initDB } = require('./db.cjs');
const { setupIPC } = require('./ipc.cjs');

// Initialize Database and IPC
try {
  initDB();
  setupIPC();
} catch (err) {
  console.error('Failed to initialize app services:', err);
}

// Handle creating/removing shortcuts on Windows when installing/uninstalling.
// if (require('electron-squirrel-startup')) {
//   app.quit();
// }

const createWindow = () => {
  // Create the browser window.
  const mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      nodeIntegration: true, // We will use contextBridge in preload, but enabling this for IPC availability in some setups
      contextIsolation: true, // Best practice
    },
  });

  // Load the index.html of the app.
  // In development (not packaged), load from Vite server
  if (!app.isPackaged) {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    // In production (packaged), load built file
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  // Clean up
  mainWindow.on('closed', () => {
    // Dereference the window object
  });
};

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    // On OS X it's common to re-create a window in the app when the
    // dock icon is clicked and there are no other windows open.
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

// Quit when all windows are closed, except on macOS.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
