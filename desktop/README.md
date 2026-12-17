# StorAPP Desktop

Aplicativo desktop do StorAPP, desenvolvido com Electron.

## Gerar o instalador para Windows pelo GitHub

1. Abra a aba **Actions** do repositório.
2. Selecione **Gerar instalador Windows**.
3. Clique em **Run workflow** e confirme a execução na branch `versao-desktop`.
4. Aguarde o processo terminar com sucesso.
5. Abra a execução concluída e baixe o artefato **StorAPP-Instalador-Windows**.
6. Extraia o ZIP baixado e execute o arquivo `.exe`.

O instalador permite escolher a pasta de instalação e cria atalhos na área de trabalho e no menu Iniciar. O artefato fica disponível por 14 dias.

Também é possível gerar uma versão automaticamente criando e enviando uma tag com o padrão `desktop-v*`.

## Gerar localmente

Requisitos: Node.js LTS e npm.

Na raiz do repositório:

```bash
npm install
npm start
```

Para gerar o instalador:

```bash
npm run dist:win
```

O instalador será criado na pasta `dist`.

## Como o aplicativo funciona

O Electron inicia um servidor HTTP local ligado somente ao próprio computador e abre os arquivos de `Frontend`. A interface fica empacotada no aplicativo; a API e o banco de dados continuam hospedados online.

É necessária conexão com a internet para login, cadastro, consultas, pedidos, mensagens, notificações, pagamentos e demais recursos que dependem da API. O endereço da API está configurado em `Frontend/js/config.js`.

## Observações

- A interface desktop usa os mesmos arquivos do frontend web, mas é carregada localmente.
- Alterações feitas no site publicado não atualizam automaticamente o aplicativo instalado. Para distribuir mudanças da interface, é necessário gerar e publicar uma nova versão do instalador.
- Bibliotecas e fontes carregadas por CDN ainda dependem de internet.
- O instalador gerado pela automação ainda precisa ser instalado e testado em um computador Windows antes de ser distribuído aos usuários.
