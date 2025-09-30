const { app, BrowserWindow, dialog, ipcMain } = require('electron');
const path = require('path');
const isDev = process.env.NODE_ENV === 'development';

function createWindow() {
  // Hauptfenster erstellen
  const mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      enableRemoteModule: false,
      webSecurity: false, // Für lokale Dateizugriffe
    },
    icon: path.join(__dirname, 'assets', 'icon.png'), // Optional: App-Icon
    title: 'Produktkatalog Suche',
    show: false, // Erst anzeigen wenn geladen
  });

  // App laden
  if (isDev) {
    mainWindow.loadURL('http://localhost:5174');
    mainWindow.webContents.openDevTools(); // DevTools für Entwicklung
  } else {
    mainWindow.loadFile('dist/index.html');
  }

  // Fenster anzeigen wenn bereit
  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
    
    // Willkommensnachricht
    if (!isDev) {
      dialog.showMessageBox(mainWindow, {
        type: 'info',
        title: 'Willkommen!',
        message: 'Produktkatalog Suche',
        detail: 'Diese App hilft Ihnen dabei, Ihre Produktkataloge zu durchsuchen.\n\nWählen Sie einfach einen Ordner aus und starten Sie die Suche!',
        buttons: ['OK']
      });
    }
  });

  // Menü entfernen für einfachere Bedienung
  mainWindow.setMenuBarVisibility(false);
}

// App ist bereit
app.whenReady().then(createWindow);

// Alle Fenster geschlossen
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

// Sicherheit: Verhindern neuer Fenster
app.on('web-contents-created', (event, contents) => {
  contents.on('new-window', (event, navigationUrl) => {
    event.preventDefault();
  });
});