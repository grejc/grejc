# José Gregório — Universo do Conhecimento (Código do Portfólio)

Portfólio interativo em 3D para explorar as áreas de estudo, pesquisas e projetos de José Gregório (Ciência da Computação — UEMS). Construído com React, TypeScript, Vite, Three.js (`@react-three/fiber` + `@react-three/drei`), **Motion for React** (`motion/react`), **GSAP ScrollTrigger** e **Lenis**.

## Requisitos

- Node.js 20.19+ ou 22.12+
- npm

## Desenvolvimento

```sh
npm install
npm run dev
```

Em telas desktop (com movimento habilitado), a Home utiliza capítulos fixos conduzidos pelo scroll (`Hero`, `Universo 3D`, `Sobre` e vitrine interativa de `Projetos`). O portfólio inclui quatro subpáginas SPA dedicadas:
- `/research/alf-moe`: TCC **ALF-MoE** (dois fluxos luminosos animados percorrendo coleta `NFStream`, 5 especialistas, `Gating Network`, pesos reais, auditoria EDA em 16,23M fluxos, desempenho em 7 cenários, downloads do PDF, EDA, códigos e modelo `.keras`, além de 39 referências).
- `/hpc/mst`: **Computação de Alto Desempenho — Árvore Geradora Mínima** (Borůvka Híbrido em C + MPI, memória distribuída, simulador das 8 passagens reais, infraestrutura do cluster UEMS, benchmarks e Lei de Amdahl).
- `/systems/distorrent`: **DisTorrent** (sistema P2P híbrido em C99/POSIX, simulador interativo do anel DHT-Chord + eleição Bully + IST, camadas C1–C6 e downloads).
- `/compilers/lr1-vs-ll1`: **Compiladores LR(1) vs. LL(1)** (experimento *blind development* comparando parser ascendente `LR(1)` canônico em Python com 89 estados contra `LL(1)` em C++17 por IA).

## Build e pré-visualização

```sh
npm run build
npm run preview
```

Os arquivos de produção são gerados em `dist/`. O comando `npm run build` executa a verificação estrita de TypeScript (`tsc -b`) antes do empacotamento com o Vite. O arquivo `public/404.html` garante o fallback SPA em servidores estáticos ao recarregar diretamente subrotas como `/research/alf-moe` ou `/hpc/mst`.

## Estrutura do projeto

```text
public/
  404.html            # Fallback SPA para hosts estáticos
  downloads/
    alf-moe/          # TCC (PDF), EDA Report (PDF), códigos (ZIP), modelo (.keras) e arquitetura (JSON)
    mst/              # Relatório técnico (PDF), sequencial.c e paralelo.c
    distorrent/       # Checkpoint 6 (PDF) e código-fonte completo (ZIP)
    compiladores/     # Relatório comparativo LR(1) vs LL(1) (PDF) e implementações (ZIP)
src/
  components/         # Header, Footer, DomainPanel, Reveal, SceneErrorBoundary + módulos alfmoe/, mst/, distorrent/
  data/               # portfolio.ts, alfMoe.ts, mstHpc.ts, disTorrent.ts e compiladores.ts
  hooks/              # useReducedMotion, useInViewOnce e useRoute (History API)
  lib/                # Configuração centralizada do GSAP + ScrollTrigger + @gsap/react e Lenis (smoothScroll.ts)
  pages/              # AlfMoePage, MstHpcPage, DisTorrentPage e CompiladoresPage (lazy-loaded)
  scenes/             # Cena 3D modular (KnowledgeScene, CentralCore, DomainNode, AnimatedConnections, Starfield, CameraRig)
  sections/           # Seções da Home (Hero, Universe, About, Technologies, Projects, Contact)
  styles/             # tokens.css, global.css, sections.css e pages.css
  types/              # Definições TypeScript do portfólio
```
