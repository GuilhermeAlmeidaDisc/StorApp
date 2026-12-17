<<<<<<< HEAD
# mobile

A new Flutter project.

## Getting Started

This project is a starting point for a Flutter application.

A few resources to get you started if this is your first Flutter project:

- [Learn Flutter](https://docs.flutter.dev/get-started/learn-flutter)
- [Write your first Flutter app](https://docs.flutter.dev/get-started/codelab)
- [Flutter learning resources](https://docs.flutter.dev/reference/learning-resources)

For help getting started with Flutter development, view the
[online documentation](https://docs.flutter.dev/), which offers tutorials,
samples, guidance on mobile development, and a full API reference.
=======
# StorAPP

Plataforma que conecta clientes a profissionais de serviços, permitindo encontrar colaboradores, solicitar atendimentos e acompanhar os pedidos em um só lugar.

O projeto possui uma aplicação web, uma API própria e uma versão desktop para Windows baseada em Electron.

## Aplicações

- **Web:** https://storapp.vercel.app
- **API:** https://backend-storapp.onrender.com
- **Verificação da API:** https://backend-storapp.onrender.com/health
- **Desktop:** aplicativo Electron que abre a versão web publicada do StorAPP. É necessário ter conexão com a internet para utilizar os recursos da plataforma.

## Funcionalidades

### Clientes
- Cadastro, login e gerenciamento de perfil.
- Busca de profissionais e visualização de seus perfis e serviços.
- Cadastro e seleção de endereços.
- Solicitação e acompanhamento de pedidos.
- Favoritos e avaliações de profissionais.
- Conversas com colaboradores.
- Notificações e consulta de informações da conta.

### Colaboradores
- Cadastro e gerenciamento do perfil profissional.
- Gerenciamento dos serviços oferecidos.
- Configuração de disponibilidade.
- Recebimento e atualização de pedidos.
- Conversas com clientes.
- Acompanhamento de avaliações e informações financeiras.

### Plataforma
- Autenticação com token JWT e controle de acesso por tipo de usuário.
- API REST com Node.js e Express.
- Banco de dados MySQL.
- Comunicação em tempo real com Socket.IO.
- Envio de mensagens de contato por e-mail, conforme configuração do serviço de e-mail.

> **Pagamentos:** o módulo de pagamentos depende da configuração das credenciais e dos serviços externos necessários. Não considere pagamentos habilitados em produção até concluir essa configuração e realizar os testes correspondentes.

## Tecnologias

| Camada | Tecnologias |
|---|---|
| Frontend | HTML5, CSS3, JavaScript, Bootstrap 5 |
| Backend | Node.js, Express |
| Banco de dados | MySQL, mysql2 |
| Autenticação | JSON Web Token (JWT), bcrypt |
| Tempo real | Socket.IO |
| E-mail | Resend |
| Desktop | Electron, electron-builder |
| Hospedagem | Vercel (web) e Render (API) |

## Estrutura do projeto

```text
StorApp/
├── Backend/
│   ├── Middleware/
│   ├── Server/
│   ├── connection/
│   ├── controllers/
│   ├── models/
│   ├── routers/
│   ├── services/
│   └── package.json
├── Frontend/
│   ├── css/
│   ├── html/
│   ├── js/
│   └── index.html
├── desktop/
│   ├── main.js
│   └── README.md
├── package.json
└── README.md
```

**Organização do backend**
- `routers/`: definição dos endpoints da API.
- `controllers/`: tratamento das requisições e respostas HTTP.
- `services/`: regras de negócio e validações.
- `models/`: acesso e operações no banco de dados.
- `Middleware/`: autenticação e outras proteções.
- `connection/`: configuração da conexão com o MySQL.
- `Server/`: inicialização do Express, Socket.IO e tarefas do servidor.

**Organização do frontend**
- `html/`: páginas da aplicação.
- `css/`: estilos das páginas e componentes.
- `js/`: scripts de integração com a API e comportamento das telas.

## Requisitos para desenvolvimento

- Node.js LTS e npm.
- MySQL compatível com o projeto.
- Certificado CA do banco de dados quando a conexão exigir SSL.
- Git.

## Executar o backend localmente

1. Clone o repositório e entre na pasta do projeto:

```bash
git clone https://github.com/GuilhermeAlmeidaDisc/StorApp.git
cd StorApp
```

2. Entre na pasta do backend e instale as dependências:

```bash
cd Backend
npm install
```

3. Crie o arquivo `.env` dentro de `Backend/` e configure as variáveis do ambiente:

```env
PORT=3000
FRONTEND_URL=http://localhost:5500
DB_HOST=
DB_PORT=
DB_USER=
DB_PASSWORD=
DB_NAME=
DB_SSL_CA_PATH=
```

Preencha os dados de conexão do seu banco. `DB_SSL_CA_PATH` deve apontar para o arquivo de certificado CA utilizado na conexão SSL. Configure também as demais credenciais exigidas pelos módulos habilitados no ambiente, como autenticação e envio de e-mail. Nunca compartilhe ou envie o arquivo `.env` ao Git.

4. Inicie o servidor:

```bash
npm run dev
```

A API ficará disponível, por padrão, em `http://localhost:3000`. A rota `/health` pode ser usada para verificar se o servidor iniciou.

## Executar o frontend

O frontend é estático e não possui etapa própria de compilação. Para desenvolvimento, sirva a pasta `Frontend/` com uma extensão/servidor local, como Live Server, e configure `Frontend/js/config.js` para apontar para a API desejada.

Exemplo para API local:

```js
window.CONFIG = {
    API_URL: 'http://localhost:3000'
};
```

Para produção, mantenha a URL pública da API configurada. O endereço do frontend também precisa estar autorizado em `FRONTEND_URL` no backend para as requisições de origem cruzada.

## Aplicativo desktop (Windows)

O aplicativo desktop utiliza Electron para abrir a versão web hospedada do StorAPP. Portanto, as alterações publicadas no site ficam disponíveis no aplicativo sem precisar empacotar uma nova versão a cada mudança de tela.

Na raiz do repositório:

```bash
npm install
npm start
```

Para gerar o instalador do Windows:

```bash
npm run dist:win
```

O instalador será gerado na pasta `dist/`.

Mais informações: [README do aplicativo desktop](desktop/README.md).

## Publicação

- **Frontend:** publicação da pasta `Frontend/` na Vercel.
- **Backend:** publicação da pasta `Backend/` no Render, com as variáveis de ambiente e o certificado SSL do banco configurados no serviço.
- **Desktop:** geração do instalador Windows pelo comando `npm run dist:win`.

As URLs e credenciais de produção devem ser configuradas nos respectivos ambientes de hospedagem. Não coloque senhas, tokens, certificados privados ou chaves de serviços no código-fonte.

## Segurança

- Não faça commit de arquivos `.env`, senhas, tokens ou certificados privados.
- Utilize HTTPS nos ambientes publicados.
- Restrinja as origens permitidas no CORS.
- Mantenha as credenciais de serviços externos somente nas variáveis de ambiente.
- Não confie em identificadores ou permissões enviados pelo navegador: as regras de acesso devem ser validadas pela API.

## Status do projeto

O frontend principal e os fluxos de clientes e colaboradores estão implementados. O projeto segue em fase de integração, validação funcional e ajustes. Recursos que dependem de serviços externos — especialmente pagamentos e envio de e-mails — precisam ter suas credenciais e configurações de produção verificadas antes de serem considerados plenamente operacionais.

---

Desenvolvido como projeto StorAPP.
>>>>>>> 0880c430adaadc7cecd6bf407494a8618151cb1b
