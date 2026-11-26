# Servidor do Almanaque Brasileiro

Back-end em Express que conversa com o Gemini para o chat sobre o folclore.

## Rodando localmente

1. Copie `.env.example` para `.env` e preencha `GEMINI_API_KEY`.
2. Instale e rode:

```bash
npm install
npm run dev
```

O servidor sobe em `http://localhost:3333`.

## Rotas

- `GET /health`: verifica se o servidor está no ar.
- `POST /chat`: recebe `{ "characterId": "saci", "summary": "...", "messages": [{ "role": "user", "content": "..." }] }` e devolve `{ "reply": "..." }`. O chat é sobre o folclore em geral; `characterId` é opcional e só indica a página onde a pessoa está.
  - Conversas com mais de 30 mensagens são compactadas: a resposta traz `compacted: { summary, keep }`. O app deve guardar o `summary`, manter só as últimas `keep` mensagens e enviar o `summary` nas próximas perguntas.
  - Limites: 1 pergunta a cada 5 segundos, 10 por minuto e até 100 mensagens por conversa.

## Dados dos personagens

O servidor lê `data/characters.json`, uma cópia de `src/database/characters.json` do app.
Sempre que mudar os personagens no app, rode:

```bash
npm run sync-data
```

## Render

- Tipo: Web Service
- Root Directory: `server`
- Build Command: `npm install`
- Start Command: `npm start`
- Variáveis de ambiente: `GEMINI_API_KEY` (e, se quiser, `GEMINI_MODEL`)
