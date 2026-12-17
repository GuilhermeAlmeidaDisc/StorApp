# StorAPP — Aplicativo para Windows

O StorAPP também está disponível como aplicativo para Windows. Esta versão usa Electron e abre a interface do StorAPP em uma janela própria, sem precisar acessar o site pelo navegador.

## Requisitos

- Windows 10 ou Windows 11.
- Conexão com a internet para entrar na conta e utilizar os recursos que dependem do servidor.

> A interface do aplicativo fica instalada no computador. Porém, login, cadastro, profissionais, pedidos, mensagens e outros dados são consultados no servidor do StorAPP; por isso, essas funções precisam de internet.

## Como baixar

1. Acesse a página de [Actions do repositório StorAPP](https://github.com/GuilhermeAlmeidaDisc/StorApp/actions/workflows/desktop-windows.yml).
2. Abra a execução mais recente que esteja concluída com sucesso (indicada como **Success**).
3. Na seção **Artifacts**, clique em **StorAPP-Instalador-Windows** para baixar o arquivo ZIP.
4. Extraia o ZIP em uma pasta do computador.
5. Dentro da pasta extraída, localize e execute o arquivo de instalação `.exe`.

O instalador é disponibilizado como artefato do GitHub Actions e fica disponível por tempo limitado (atualmente, 14 dias). Se não houver um artefato disponível, aguarde uma nova compilação concluída com sucesso.

## Como instalar

1. Execute o instalador baixado.
2. Siga as instruções exibidas na tela.
3. Se desejar, escolha a pasta onde o StorAPP será instalado.
4. Ao finalizar, use o atalho criado na Área de Trabalho ou no Menu Iniciar para abrir o aplicativo.

Não é necessário instalar Node.js, Electron ou MySQL para usar a versão desktop.

## Como usar

- Abra o StorAPP pelo atalho instalado.
- Entre com sua conta normalmente.
- Mantenha a conexão com a internet enquanto utilizar os recursos que acessam o servidor.

A versão desktop utiliza o mesmo serviço online do site. Ela não possui um banco de dados independente instalado no computador.

## Como atualizar

As atualizações feitas no site não alteram automaticamente os arquivos da versão desktop já instalada.

Para atualizar o aplicativo:

1. Baixe o instalador de uma nova execução concluída com sucesso na página de [Actions](https://github.com/GuilhermeAlmeidaDisc/StorApp/actions/workflows/desktop-windows.yml).
2. Extraia o ZIP.
3. Execute o novo instalador. Ele instalará a versão atualizada do StorAPP.

Não é necessário desinstalar a versão anterior antes de executar o novo instalador.

## Como desinstalar

1. Abra **Configurações do Windows**.
2. Entre em **Aplicativos** > **Aplicativos instalados**.
3. Procure por **StorAPP**.
4. Clique no menu do aplicativo e selecione **Desinstalar**.

## Versão pelo navegador

Se preferir, você também pode acessar o StorAPP sem instalar o aplicativo:

**[Abrir StorAPP no navegador](https://storapp.vercel.app)**

## Projeto e código-fonte

- Repositório: [GuilhermeAlmeidaDisc/StorApp](https://github.com/GuilhermeAlmeidaDisc/StorApp)
- Branch da versão desktop: `versao-desktop`
- Tecnologia desktop: [Electron](https://www.electronjs.org/)
