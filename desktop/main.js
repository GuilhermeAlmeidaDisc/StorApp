const { app, BrowserWindow, shell } = require('electron');

const APP_URL = 'https://storapp.vercel.app/html/home.html';

function criarJanela() {
    const janela = new BrowserWindow({
        width: 1440,
        height: 900,
        minWidth: 1024,
        minHeight: 650,
        title: 'StorAPP',
        autoHideMenuBar: true,
        backgroundColor: '#0b1f33',
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            sandbox: true
        }
    });

    janela.loadURL(APP_URL);

    janela.webContents.setWindowOpenHandler(({ url }) => {
        if (url.startsWith('https://') || url.startsWith('http://')) {
            shell.openExternal(url);
        }
        return { action: 'deny' };
    });

    janela.webContents.on('will-navigate', (event, url) => {
        if (!url.startsWith('https://storapp.vercel.app/')) {
            event.preventDefault();
            if (url.startsWith('https://') || url.startsWith('http://')) {
                shell.openExternal(url);
            }
        }
    });
}

app.whenReady().then(() => {
    criarJanela();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) criarJanela();
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
});
