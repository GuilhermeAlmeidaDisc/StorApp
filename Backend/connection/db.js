require('dotenv').config();

const mysql = require('mysql2/promise');
const fs = require('fs');

const caminhoCertificado = process.env.DB_SSL_CA_PATH;

if (!caminhoCertificado || !fs.existsSync(caminhoCertificado)) {
    throw new Error('Certificado SSL do banco não encontrado. Verifique DB_SSL_CA_PATH.');
}

const conexao = mysql.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    ssl: {
        ca: fs.readFileSync(caminhoCertificado, 'utf8'),
        rejectUnauthorized: true
    },
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

module.exports = { conexao };
