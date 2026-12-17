# StorAPP Desktop

Aplicativo Windows baseado em Electron que abre a versão web publicada do StorAPP.

## Requisitos
- Node.js LTS
- npm

## Executar em desenvolvimento
Na raiz do repositório:

```bash
npm install
npm start
```

## Gerar instalador Windows
```bash
npm run dist:win
```

O instalador será gerado na pasta `dist`.

A aplicação utiliza a versão web hospedada em https://storapp.vercel.app e a API de produção configurada no frontend. Alterações publicadas no site também ficam disponíveis no aplicativo.
