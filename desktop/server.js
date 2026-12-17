const http = require('http');
const fs = require('fs');
const path = require('path');

const pastaFrontend = path.resolve(__dirname, '../Frontend');
const tipos = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.webp': 'image/webp',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon',
    '.woff': 'font/woff',
    '.woff2': 'font/woff2'
};

let servidor;

function iniciarServidor() {
    return new Promise((resolve, reject) => {
        servidor = http.createServer((req, res) => {
            if (req.method !== 'GET' && req.method !== 'HEAD') {
            res.writeHead(405, { Allow: 'GET, HEAD' }).end('Método não permitido.');
            return;
        }

        let caminho;

            try {
                caminho = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
            } catch {
                res.writeHead(400).end('Requisição inválida.');
                return;
            }

            if (caminho === '/') caminho = '/html/home.html';

            const arquivo = path.resolve(pastaFrontend, '.' + caminho);
            if (!arquivo.startsWith(pastaFrontend + path.sep)) {
                res.writeHead(403).end('Acesso negado.');
                return;
            }

            fs.stat(arquivo, (erro, info) => {
                if (erro || !info.isFile()) {
                    res.writeHead(404).end('Arquivo não encontrado.');
                    return;
                }

                res.writeHead(200, {
                    'Content-Type': tipos[path.extname(arquivo).toLowerCase()] || 'application/octet-stream',
                    'X-Content-Type-Options': 'nosniff',
                    'Cache-Control': 'no-cache'
                });

                if (req.method === 'HEAD') return res.end();
                fs.createReadStream(arquivo).pipe(res);
            });
        });

        servidor.on('error', reject);
        servidor.listen(0, '127.0.0.1', () => {
            const porta = servidor.address().port;
            resolve(`http://localhost:${porta}/html/home.html`);
        });
    });
}

module.exports = { iniciarServidor };
