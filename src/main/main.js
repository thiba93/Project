const path = require('path');
const {
  app,
  BrowserWindow,
  Menu,
  Tray,
  dialog,
  globalShortcut,
  nativeImage,
  shell
} = require('electron');
const log = require('electron-log/main');

const database = require('./database');
const settingsStore = require('./settings-store');
const { registerIpc } = require('./ipc');

let mainWindow = null;
let tray = null;
let isQuitting = false;
let saveBoundsTimer = null;

log.initialize();
app.setAppUserModelId('com.quartiercaisse.desktop');

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
}

function sendCommand(command, payload = {}) {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('app:command', { command, payload });
  }
}

function saveWindowBounds() {
  if (!mainWindow || mainWindow.isDestroyed() || mainWindow.isMinimized()) return;
  clearTimeout(saveBoundsTimer);
  saveBoundsTimer = setTimeout(() => {
    settingsStore.update({ windowBounds: mainWindow.getBounds() });
  }, 250);
}

function createWindow() {
  const settings = settingsStore.getAll();
  const bounds = settings.windowBounds || {};

  mainWindow = new BrowserWindow({
    width: bounds.width || 1280,
    height: bounds.height || 820,
    x: bounds.x,
    y: bounds.y,
    minWidth: 1040,
    minHeight: 680,
    title: 'Quartier Caisse',
    show: false,
    webPreferences: {
      preload: path.join(__dirname, '..', 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true
    }
  });

  mainWindow.loadFile(path.join(__dirname, '..', 'renderer', 'index.html'));

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  if (process.env.E2E_SMOKE === '1') {
    mainWindow.webContents.once('did-finish-load', () => {
      setTimeout(() => {
        isQuitting = true;
        app.quit();
      }, 1200);
    });
  }

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });

  mainWindow.webContents.on('will-navigate', (event, url) => {
    if (!url.startsWith('file://')) {
      event.preventDefault();
    }
  });

  mainWindow.on('resize', saveWindowBounds);
  mainWindow.on('move', saveWindowBounds);

  mainWindow.on('close', (event) => {
    saveWindowBounds();
    if (!isQuitting && settingsStore.getAll().closeToTray) {
      event.preventDefault();
      mainWindow.hide();
    }
  });
}

function createMenu() {
  const template = [
    {
      label: 'Fichier',
      submenu: [
        {
          label: 'Nouvelle vente',
          accelerator: 'CommandOrControl+N',
          click: () => sendCommand('new-sale')
        },
        {
          label: 'Ajouter un produit',
          accelerator: 'CommandOrControl+P',
          click: () => sendCommand('new-product')
        },
        { type: 'separator' },
        {
          label: 'Exporter les ventes CSV',
          click: () => sendCommand('export-sales-csv')
        },
        {
          label: 'Exporter le rapport PDF',
          click: () => sendCommand('export-report-pdf')
        },
        { type: 'separator' },
        {
          label: 'Sauvegarder les donnees',
          click: () => sendCommand('backup-create')
        },
        {
          label: 'Restaurer une sauvegarde',
          click: () => sendCommand('backup-restore')
        },
        { type: 'separator' },
        process.platform === 'darwin' ? { role: 'close', label: 'Fermer' } : { role: 'quit', label: 'Quitter' }
      ]
    },
    {
      label: 'Edition',
      submenu: [
        { role: 'undo', label: 'Annuler' },
        { role: 'redo', label: 'Retablir' },
        { type: 'separator' },
        { role: 'cut', label: 'Couper' },
        { role: 'copy', label: 'Copier' },
        { role: 'paste', label: 'Coller' },
        { role: 'selectAll', label: 'Tout selectionner' }
      ]
    },
    {
      label: 'Affichage',
      submenu: [
        {
          label: 'Theme clair/sombre',
          accelerator: 'CommandOrControl+Shift+T',
          click: () => sendCommand('toggle-theme')
        },
        {
          label: 'Passer en francais',
          click: () => sendCommand('set-language', { language: 'fr' })
        },
        {
          label: 'Passer en anglais',
          click: () => sendCommand('set-language', { language: 'en' })
        },
        { type: 'separator' },
        { role: 'reload', label: 'Recharger' },
        { role: 'toggleDevTools', label: 'Outils de developpement' }
      ]
    },
    {
      label: 'Aide',
      submenu: [
        {
          label: 'Documentation OpenFoodFacts',
          click: () => shell.openExternal('https://world.openfoodfacts.org/data')
        },
        {
          label: 'A propos',
          click: () => {
            dialog.showMessageBox(mainWindow, {
              type: 'info',
              title: 'A propos',
              message: 'Quartier Caisse',
              detail: 'Logiciel de caisse Electron - projet final.'
            });
          }
        }
      ]
    }
  ];

  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

function trayIcon() {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32">
    <rect width="32" height="32" rx="7" fill="#0f766e"/>
    <path d="M8 10h16v10H8z" fill="#f8fafc"/>
    <path d="M10 22h12v3H10z" fill="#f8fafc"/>
    <path d="M11 13h10" stroke="#0f766e" stroke-width="2"/>
    <path d="M11 17h5" stroke="#0f766e" stroke-width="2"/>
  </svg>`;
  return nativeImage.createFromDataURL(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`);
}

function createTray() {
  try {
    const image = trayIcon();
    if (image.isEmpty()) return;

    tray = new Tray(image);
    tray.setToolTip('Quartier Caisse');
    tray.setContextMenu(Menu.buildFromTemplate([
      {
        label: 'Afficher Quartier Caisse',
        click: () => {
          if (mainWindow) {
            mainWindow.show();
            mainWindow.focus();
          }
        }
      },
      {
        label: 'Nouvelle vente',
        click: () => {
          if (mainWindow) mainWindow.show();
          sendCommand('new-sale');
        }
      },
      { type: 'separator' },
      {
        label: 'Quitter',
        click: () => {
          isQuitting = true;
          app.quit();
        }
      }
    ]));
  } catch (error) {
    log.error('Tray unavailable', error);
  }
}

function registerShortcuts() {
  globalShortcut.register('CommandOrControl+Alt+N', () => sendCommand('new-sale'));
  globalShortcut.register('CommandOrControl+Alt+P', () => sendCommand('new-product'));
}

app.on('second-instance', () => {
  if (!mainWindow) return;
  if (mainWindow.isMinimized()) mainWindow.restore();
  mainWindow.show();
  mainWindow.focus();
});

app.whenReady().then(async () => {
  try {
    settingsStore.init(app);
    await database.init(app);
    registerIpc();
    createWindow();
    createMenu();
    createTray();
    registerShortcuts();
  } catch (error) {
    log.error(error);
    dialog.showErrorBox('Erreur au demarrage', error.message);
    app.quit();
  }
});

app.on('before-quit', () => {
  isQuitting = true;
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});

app.on('will-quit', () => {
  globalShortcut.unregisterAll();
});

process.on('uncaughtException', (error) => {
  log.error('uncaughtException', error);
});

process.on('unhandledRejection', (error) => {
  log.error('unhandledRejection', error);
});
