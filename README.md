# data-f1

Dashboard de Fórmula 1 feito em Vue 3, como projeto pessoal de estudo. Ele reúne calendário, classificação, resultados, perfis de pilotos, comparações e análise de corrida com telemetria, incluindo um replay das posições dos carros na pista.

O visual segue os gráficos das transmissões de TV da F1: escuro por padrão, tipografia condensada, cantos chanfrados e tabelas no estilo torre de tempos.

> Projeto de fã, sem vínculo com a Formula One Group, a FIA ou qualquer equipe. "Formula 1", "F1" e marcas relacionadas pertencem aos seus donos.

## Funcionalidades

| Rota | Página | O que mostra |
|---|---|---|
| `/` | Início | Próxima corrida com contagem regressiva ou, com a temporada encerrada, o campeão. Também traz a última corrida, o progresso da temporada, o top 5 de pilotos e construtores e atalhos |
| `/calendario` | Calendário | Etapas da temporada com horários no fuso local, fim de semana com sprint e próxima corrida |
| `/classificacao` | Classificação | Pilotos e construtores de qualquer temporada |
| `/corridas/:temporada/:etapa` | Corrida | Pódio, resultado, classificação e grid, voltas mais rápidas |
| `/corridas/:temporada/:etapa/analise` | Análise | Tempos de volta, posições volta a volta e estratégia de pneus (a partir de 2023) |
| `/corridas/:temporada/:etapa/replay` | Replay | Mapa da pista com os carros em movimento, classificação ao vivo, status da pista, clima e mensagens da direção de prova (a partir de 2023) |
| `/pilotos/:id` | Piloto | Carreira completa: números totais, resumo por temporada e todas as corridas |
| `/comparar` | Comparar | Dois pilotos lado a lado numa temporada, com pontos acumulados. Os parâmetros ficam na URL, então dá para compartilhar o link |

## Fontes de dados

O app roda só no navegador, sem backend próprio. Ele consome duas APIs públicas e gratuitas:

| API | Uso | Cobertura | Limite |
|---|---|---|---|
| [Jolpica-F1](https://github.com/jolpica/jolpica-f1) (sucessora da Ergast) | Calendário, resultados, classificação, pilotos | 1950 até hoje | ~4 req/s e 500 req/h |
| [OpenF1](https://openf1.org) | Voltas, pneus, pit stops, posições na pista, clima, direção de prova | A partir de 2023 | 3 req/s e 30 req/min |

Para respeitar os limites:

- Cada API tem uma fila própria, com intervalo mínimo entre requisições ([src/api/http.ts](src/api/http.ts)).
- Respostas 403 ou 429, e também falhas de rede que o navegador mostra como erro de CORS, são tentadas de novo com espera.
- O cache fica com o [TanStack Query](https://tanstack.com/query). Dados de temporadas passadas nunca ficam velhos, então são buscados uma vez só.
- Se o limite estourar mesmo assim, aparece um aviso (toast) e um botão "Tentar novamente".

A Jolpica bloqueia chamadas feitas pelo Node para URLs que ainda não estão em cache (responde 403). Para testar endpoints fora do app, use o navegador ou `curl`.

## Stack

- **[Vue 3](https://vuejs.org)** com `<script setup>` e TypeScript, **[Vite](https://vite.dev)**, **[Vue Router](https://router.vuejs.org)** e **[Pinia](https://pinia.vuejs.org)**. O Pinia guarda só estado de interface: os pilotos vistos recentemente.
- **[TanStack Query](https://tanstack.com/query/latest/docs/framework/vue/overview)** para dados do servidor: cache, estados de carregamento e erro, e queries dependentes.
- **[PrimeVue](https://primevue.org) 4 + [Volt](https://volt.primevue.org)** no modo unstyled, estilizado com **[Tailwind CSS 4](https://tailwindcss.com)**. Os componentes Volt ficam em [src/volt/](src/volt/) e são código do projeto.
- **[Chart.js](https://www.chartjs.org)** (pelo componente Chart do PrimeVue) para os gráficos. O mapa do replay é SVG próprio.
- **[Vitest](https://vitest.dev)** + **[Vue Test Utils](https://test-utils.vuejs.org)** para testes. **ESLint**, **Oxlint** e **Prettier** para qualidade e formatação.

O PrimeVue fica fixo na versão 4, de licença MIT. A versão 5 exige chave de licença.

## Como rodar

Requisitos: Node `^22.18.0` ou `>=24.12.0` e [pnpm](https://pnpm.io).

```sh
pnpm install
pnpm dev          # servidor de desenvolvimento em http://localhost:5173
```

| Comando | O que faz |
|---|---|
| `pnpm dev` | Servidor de desenvolvimento com hot reload |
| `pnpm build` | Checagem de tipos + build de produção em `dist/` |
| `pnpm preview` | Serve o build de produção localmente |
| `pnpm test:unit` | Testes com Vitest (em modo observação; use `pnpm test:unit run` para rodar uma vez) |
| `pnpm lint` | Oxlint + ESLint, com correção automática |
| `pnpm format` | Prettier em `src/` (também ordena as classes do Tailwind) |
| `pnpm volt:add <Componente>` | Adiciona um componente Volt em `src/volt/`. Se o componente já existir, ele é sobrescrito e as personalizações se perdem |

## Estrutura

```
src/
├── api/           clientes HTTP (fila + novas tentativas), Jolpica e OpenF1
├── queries/       queries do TanStack Query (chaves, cache, staleTime)
├── composables/   lógica reutilizável: relógio e posições do replay, tema, query string...
├── utils/         funções puras e testáveis: estatísticas, análise, replay, direção de prova
├── stores/        Pinia (pilotos recentes)
├── router/        rotas, incluindo rotas aninhadas da página de corrida
├── views/         páginas
├── components/    componentes por área (home, race, replay, analysis, compare...)
├── volt/          componentes PrimeVue Volt, estilizados com Tailwind
├── assets/        CSS global, tema e utilitários próprios (chamfer, num)
└── test/          configuração dos testes, montagem com plugins e dados falsos
```

Os testes ficam em pastas `__tests__/` ao lado do código que testam.

## Referências de design

Usadas como inspiração de layout e organização. Nenhuma marca, logo ou fonte proprietária foi copiada.

- **Gráficos das transmissões de TV da F1:** a torre de tempos, os letreiros em caixa alta e as faixas com a cor de cada equipe.
- **[f1-dash.com](https://f1-dash.com):** live timing de código aberto, com informação densa e visual escuro.
- **[f1dash.net](https://f1dash.net/dashboard):** faixa de status da sessão (pista e clima) e painel da direção de prova, que inspiraram os do replay.
- **[formula1.com](https://www.formula1.com):** organização da home (próxima corrida, classificação, último resultado).
- **[f1tempo.com](https://www.f1tempo.com) e [tracinginsights.com](https://tracinginsights.com):** gráficos de ritmo, pneus e estratégia, referência para a aba Análise.

## Créditos e licenças de terceiros

- Fontes [Titillium Web](https://fonts.google.com/specimen/Titillium+Web) e [Barlow Condensed](https://fonts.google.com/specimen/Barlow+Condensed), ambas com licença SIL OFL, via [Fontsource](https://fontsource.org).
- Ícones [Lucide](https://lucide.dev) (ISC).
- Bandeiras [flag-icons](https://github.com/lipis/flag-icons) (MIT).
- Dados de [Jolpica-F1](https://github.com/jolpica/jolpica-f1) e [OpenF1](https://openf1.org). Veja os termos de uso de cada projeto.

## Limitações conhecidas

- Não há dados ao vivo durante as sessões: o app mostra dados que a OpenF1 já publicou.
- Telemetria, análise e replay só existem a partir de 2023, que é quando a OpenF1 começa.
- As mensagens da direção de prova aparecem no original, em inglês. Só os rótulos (bandeira, punição...) são traduzidos.
- A ordem final pode ser diferente da ordem na pista por causa de punições aplicadas depois da corrida. O app usa o resultado oficial da Jolpica quando existe.

## Roteiro de estudo

O projeto foi construído em etapas, cada uma com conceitos novos de Vue:

1. Calendário: reatividade, `computed`, composables
2. Classificação: `watch`, `emits`, `v-model` em componente
3. Página da corrida: rotas dinâmicas e aninhadas
4. Perfil do piloto: Pinia, DataTable
5. Comparação: `defineModel`, vários `v-model`, slots com escopo, gráficos
6. Análise de corrida: dados da OpenF1, queries dependentes
7. Replay: `requestAnimationFrame`, `shallowRef`, carregamento em blocos
8. Interface: identidade visual, `<Transition>`, `<TransitionGroup>`, acessibilidade, responsividade

Ainda pendente: minissetores no replay e na análise, e mais testes.
