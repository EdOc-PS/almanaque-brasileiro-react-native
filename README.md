# Almanaque Brasileiro

Aplicativo mobile sobre o **folclore brasileiro**. Ele reúne e conta as histórias de criaturas e animais do nosso folclore, cada um com uma página própria de texto e ilustração.

Em cada página, uma **IA** pode ser aberta para conversar sobre o tema e contar curiosidades além do que está no texto.

## Stack

- [Expo](https://expo.dev) (SDK 58) + React Native
- Expo Router como entrada (`src/app/index.tsx`) e React Navigation para as telas (`src/routes/`)
- React Native Reanimated, Gesture Handler e Skia para animações e gráficos

## Estrutura

```
assets/fonts/            fontes do app
src/app/index.tsx        entrada do app (fontes, splash, rotas)
src/routes/              navegação (stack e tipos das rotas)
src/screens/             telas (cada uma em sua pasta com index.tsx)
src/database/            dados dos personagens (characters.json) e registros de imagens e ícones
src/components/ui/       elementos de interface (ex.: GlobalText, VideoPlayer, AnimatedIcons)
src/components/layout/   componentes de estrutura (ex.: ArcHeader, SectionDivider, Reveal)
src/hooks/               hooks (ex.: useScrollReveal)
src/utils/               utilitários (ex.: useAppNavigation)
src/styles/theme.ts      cores e fontes
```

## Fontes

- **Glacial Indifference** (regular e bold): fonte padrão dos textos.
- **Some Time Later**: usada em títulos.

Use sempre o componente `GlobalText`:

```tsx
<GlobalText>Texto comum</GlobalText>
<GlobalText bold>Texto em negrito</GlobalText>
<GlobalText font="some-time-later">Título</GlobalText>
```

## Rodando

```bash
npm install
npx expo start
```
