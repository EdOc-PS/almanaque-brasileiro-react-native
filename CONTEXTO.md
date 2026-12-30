# Almanaque Brasileiro — contexto do projeto

## O que é

App mobile (Expo / React Native) sobre o **folclore brasileiro**. Cada personagem tem uma página de lenda ilustrada, e o usuário pode conversar com o **Tio Barnabé**, um velho contador de causos da roça, movido por IA (Gemini).

Personagens (9): Saci-Pererê, Curupira, Iara, Cuca, Mula sem Cabeça, Boi-Bumbá, Capelobo, Boitatá e Boto.

## Como o app funciona

1. **Carrossel** (`src/screens/CharacterPicker`): escolhe o personagem. Arrastar para cima abre a lenda com transição em parallax, na mesma tela.
2. **Página da lenda** (`src/screens/Legend`):
   - hero com imagem e decorações;
   - cabeçalho curvo fixo (`ArcHeader`) com ícone animado por seção;
   - seções: parágrafo com capitular, badges de fatos, citação, cards, lista numerada, mosaico em parallax;
   - vídeo, referências e crédito do autor.
   - Puxar para baixo no topo fecha a lenda.
3. **Menu inferior** (`BottomNav`): LENDA (volta ao topo), FOTOS (decorativo, ainda sem função) e BARNABÉ (abre o chat).
4. **Chat** (`src/screens/Chat` + `src/components/layout/BarnabeChat`):
   - bolhas com data e hora, carinha do Barnabé alternando, 3 bolinhas em onda enquanto carrega, botão de envio em avião de papel;
   - carinha **brava** quando o usuário xinga, **surpresa** quando a pergunta foge do folclore;
   - conversa **salva no celular** (AsyncStorage), uma por personagem, com botão de lixeira para apagar;
   - ao abrir o chat, o app "acorda" o servidor; se ele estiver dormindo, tenta de novo por até 90 s e mostra "O Tio Barnabé estava cochilando na rede…".

## Stack

- Expo SDK 58, React Native 0.88, React 19.3
- Expo Router só como entrada (`src/app/index.tsx`); telas com React Navigation (`src/routes/`)
- Reanimated 4 + react-native-worklets, Gesture Handler 3, react-native-svg (SVG importado como componente), Skia
- Ícones: Solar (`@solar-icons/react-native`), só estilo **Bold**
- Fontes: Glacial Indifference e Some Time Later, sempre via `GlobalText`

## Estrutura

```
src/app/index.tsx          entrada (fontes, splash, rotas)
src/routes/                stack e tipos das rotas
src/screens/<Tela>/        index.tsx + style.ts
src/components/ui/         GlobalText, RichText, FactBadge, PullQuote, VideoPlayer...
src/components/layout/     ArcHeader, BottomNav, BarnabeChat, ReferencesFooter, HeroDecorations...
src/database/              characters.json (conteúdo), images.ts, icons.ts, author.json
src/services/              chat.ts (API + retry), chatStorage.ts (AsyncStorage)
src/styles/theme.ts        paleta, cores da página, do chat e de cada personagem
assets/images/barnabe/     carinhas do Barnabé (normal 1 e 2, bravo, surpreso)
server/                    API do chat (Node + Express + Gemini)
```

## Servidor (`server/`)

- Node 22 (ESM), Express 5, `@google/genai`, modelo `gemini-3.5-flash-lite`.
- `POST /chat` recebe `{ characterId, messages, summary }` e devolve `{ reply, mood?, compacted? }`.
- `GET /health` para checar se está no ar.
- Proteções: spam, tamanho, pergunta repetida, tentativas de role-play/jailbreak, filtro de palavrões (resposta fixa com `mood: 'angry'`).
- Fora do tema: o Gemini marca `[FORA]`, o servidor remove a marca e devolve `mood: 'surprised'`.
- Limites: 1 pergunta a cada 5 s e 10 por minuto.
- Conversas longas (> 30 mensagens) são resumidas; ficam as 10 últimas.
- Persona e regras em `server/src/prompt.js`. `npm run sync-data` copia o `characters.json` do app para o servidor.

## Variáveis de ambiente

- App (`.env` na raiz): `EXPO_PUBLIC_API_URL` — URL da API (local `http://<ip>:3333` ou a do Render, sem `/` no final).
- Servidor (`server/.env` local ou no painel do Render): `GEMINI_API_KEY`, `GEMINI_MODEL`.
- A chave do Gemini **nunca** vai para o app nem para o git (`.env` está no `.gitignore`).

## Deploy (Render)

- Tipo: **Web Service**, plano Free.
- Repositório `EdOc-PS/almanaque-brasileiro-react-native`, branch `almanac-brasileiro-react-native`.
- Root Directory `server`, Build `npm install`, Start `npm start`, Health Check `/health`.
- O plano grátis dorme após 15 min sem uso e leva ~1 min para acordar (o app já lida com isso).
- 750 h/mês por conta, divididas entre todos os serviços gratuitos; até 2 ambientes por projeto.

## Rodando

```powershell
npm install
npx expo start -c
```

Servidor local:

```powershell
cd server; npm install; npm run dev
```

Antes de dar algo por pronto: `npx tsc --noEmit` e `npx expo lint`.

## Combinados de código

- Sem comentários no código (mas nunca remover os comentários existentes do autor).
- Estilos com `StyleSheet.create`; nas telas, em `style.ts`.
- Ícones só no estilo Bold.
- Cor `main` do personagem para nome e detalhes; `accent` como cor secundária.
- Commits sem coautoria de IA.

## Pendências

- Pegar a URL do Render, colocar no `.env` do app e testar o chat contra o servidor publicado.
- Commitar as mudanças de retry/acordar servidor (`src/services/chat.ts` e `BarnabeChat`).
- Botão FOTOS do menu ainda é só decorativo.
- Testar no aparelho as carinhas brava/surpresa e o salvamento da conversa.
