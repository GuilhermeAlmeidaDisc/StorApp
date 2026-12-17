const { app, BrowserWindow, shell } = require('electron');
const { iniciarServidor } = require('./server');

let servidorLocal;

async function criarJanela() {
    const endereco = await iniciarServidor();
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

    janela.loadURL(endereco);

    janela.webContents.setWindowOpenHandler(({ url }) => {
        if (/^https?:\/\//i.test(url)) shell.openExternal(url);
        return { action: 'deny' };
    });

    janela.webContents.on('will-navigate', (event, url) => {
        if (!url.startsWith(endereco)) {
            event.preventDefault();
            if (/^https?:\/\//i.test(url)) shell.openExternal(url);
        }
    });
}

app.whenReady().then(async () => {
    try {
        await criarJanela();
        app.on('activate', () => {
            if (BrowserWindow.getAllWindows().length === 0) criarJanela().catch(console.error);
        });
    } catch (erro) {
        console.error('Não foi possível iniciar o StorAPP:', erro);
        app.quit();
    }
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
});

app.on('before-quit', () => {
    if (servidorLocal) servidorLocal.close();
});
