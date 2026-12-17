# StorAPP Desktop

Aplicativo desktop do StorAPP, desenvolvido com Electron.

## Requisitos

- Node.js LTS
- npm

## Executar em desenvolvimento

Na raiz do repositório:

```bash
npm install
npm start
```

O Electron inicia um servidor HTTP local ligado somente ao próprio computador e abre os arquivos de `Frontend`. A interface fica empacotada no aplicativo; a API e o banco de dados continuam hospedados online.

## Gerar instalador para Windows

```bash
npm run dist:win
```

O instalador será criado na pasta `dist`.

## Internet e serviços

É necessária conexão com a internet para login, cadastro, consultas, pedidos, mensagens, notificações, pagamentos e demais recursos que dependem da API. O endereço da API está configurado em `Frontend/js/config.js`.

O backend já permite origens `http://localhost:<porta>` pelo CORS. O servidor local do Electron utiliza esse endereço e uma porta dinâmica.

## Observações

- A interface desktop usa os mesmos arquivos do frontend web, mas é carregada localmente.
- Alterações feitas no site publicado não atualizam automaticamente o aplicativo instalado. Para distribuir mudanças da interface, é necessário gerar e publicar uma nova versão do instalador.
- Bibliotecas e fontes carregadas por CDN ainda dependem de internet.
