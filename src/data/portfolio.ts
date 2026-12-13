import type {
  DomainConnection,
  KnowledgeDomain,
  ProjectItem,
  SocialLink,
  TechnologyGroup,
} from '../types/portfolio'

export const knowledgeDomains: KnowledgeDomain[] = [
  {
    id: 'security',
    index: '01',
    name: 'Cibersegurança',
    color: '#b68eff',
    glowColor: '#d7beff',
    visualKind: 'shield-octahedron',
    orbitRadius: 2.55,
    orbitSpeed: 0.14,
    orbitTilt: [0.34, -0.22],
    initialAngle: 0.45,
    description:
      'Investigo formas de identificar atividades maliciosas em redes e mitigar vulnerabilidades de software com revisão sistemática de código e aprendizado profundo.',
    concepts: ['Detecção de intrusão (NIDS)', 'Revisão segura de código', 'Análise de tráfego'],
    tools: ['Python', 'NFStream', 'NestJS', 'Deep learning'],
    projectIds: ['alf-moe', 'acadevent'],
  },
  {
    id: 'machine-learning',
    index: '02',
    name: 'Machine Learning',
    color: '#8f84ff',
    glowColor: '#b9b2ff',
    visualKind: 'neural-icosahedron',
    orbitRadius: 2.95,
    orbitSpeed: 0.11,
    orbitTilt: [-0.28, 0.31],
    initialAngle: 1.5,
    description:
      'Estudo misturas de especialistas (MoE), mecanismos de atenção e arquiteturas neurais heterogêneas aplicadas à classificação multiclasse sob desbalanceamento severo.',
    concepts: ['Mixture of Experts', 'Refinamento atencional', 'Focal Loss'],
    tools: ['Python', 'TensorFlow', 'Redes neurais', 'Dask'],
    projectIds: ['alf-moe'],
  },
  {
    id: 'data-science',
    index: '03',
    name: 'Ciência de Dados',
    color: '#78c7e3',
    glowColor: '#a7e2f6',
    visualKind: 'data-dodecahedron',
    orbitRadius: 3.35,
    orbitSpeed: 0.095,
    orbitTilt: [0.22, 0.42],
    initialAngle: 2.65,
    description:
      'Da auditoria EDA em 16,23 milhões de fluxos (5,91 GB) ao pré-processamento robusto por percentis, transformo grandes volumes de telemetria em evidências estatísticas reproduzíveis.',
    concepts: ['Auditoria EDA (16,23M fluxos)', 'RobustScaler', 'Avaliação Macro F1'],
    tools: ['Python', 'Dask', 'PostgreSQL'],
    projectIds: ['alf-moe'],
  },
  {
    id: 'distributed',
    index: '04',
    name: 'Sistemas Distribuídos',
    color: '#9b93e8',
    glowColor: '#c9c4ff',
    visualKind: 'distributed-cluster',
    orbitRadius: 3.65,
    orbitSpeed: 0.08,
    orbitTilt: [-0.38, -0.26],
    initialAngle: 3.7,
    description:
      'Exploro coordenação entre processos em memória distribuída, redes P2P híbridas com anel DHT-Chord, consenso 2PC, eleição Bully e Gossip SWIM.',
    concepts: ['DHT-Chord & Gossip SWIM', 'Consenso 2PC & Eleição Bully', 'Troca de mensagens MPI'],
    tools: ['C', 'POSIX / Sockets', 'MPI (OpenMPI)', 'SHA-256 / LZ4'],
    projectIds: ['distorrent', 'mst-hpc', 'rosy'],
  },
  {
    id: 'software',
    index: '05',
    name: 'Engenharia de Software',
    color: '#7daee8',
    glowColor: '#b3d4fb',
    visualKind: 'software-lattice',
    orbitRadius: 2.8,
    orbitSpeed: 0.125,
    orbitTilt: [0.46, 0.18],
    initialAngle: 4.75,
    description:
      'Gestão técnica de equipes, levantamento de escopo e requisitos, construção de compiladores, arquitetura back-end em camadas e code reviews orientadas à segurança.',
    concepts: ['Gestão de escopo e requisitos', 'Compiladores LR(1) & LL(1)', 'Code review seguro'],
    tools: ['TypeScript', 'NestJS', 'React', 'PostgreSQL'],
    projectIds: ['acadevent', 'compiladores-lr1', 'digitalbarber', 'rosy'],
  },
  {
    id: 'hpc',
    index: '06',
    name: 'Computação de Alto Desempenho',
    color: '#82d4c2',
    glowColor: '#b4efe2',
    visualKind: 'hpc-torus',
    orbitRadius: 3.2,
    orbitSpeed: 0.105,
    orbitTilt: [-0.18, 0.45],
    initialAngle: 5.7,
    description:
      'Paralelização de algoritmos em grafos massivos com memória distribuída, compressão paralela LZ4 via pthreads, otimização de comunicação coletiva e inferência em GPU.',
    concepts: ['Borůvka paralelo', 'Memória distribuída', 'Lei de Amdahl'],
    tools: ['C', 'MPI (OpenMPI)', 'C++', 'CUDA / GPU'],
    projectIds: ['mst-hpc', 'distorrent', 'alf-moe'],
  },
]

export const domainConnections: DomainConnection[] = [
  { from: 'security', to: 'machine-learning', label: 'Detecção inteligente' },
  { from: 'security', to: 'data-science', label: 'Auditoria e análise de tráfego' },
  { from: 'security', to: 'software', label: 'Code review e segurança' },
  { from: 'machine-learning', to: 'data-science', label: 'Modelagem e dados' },
  { from: 'machine-learning', to: 'hpc', label: 'Inferência em GPU' },
  { from: 'data-science', to: 'hpc', label: 'Escala em grandes volumes' },
  { from: 'hpc', to: 'distributed', label: 'Cluster e sistemas P2P' },
  { from: 'distributed', to: 'software', label: 'Arquitetura conectada' },
  { from: 'security', to: 'distributed', label: 'Integridade criptográfica e telemetria' },
]

export const projects: ProjectItem[] = [
  {
    id: 'alf-moe',
    name: 'ALF-MoE',
    shortLabel: 'ALF-MoE',
    code: 'N° 01 / TCC · CONCLUÍDO',
    glyph: '⌘',
    category: 'Pesquisa acadêmica (TCC)',
    status: 'Concluído e apresentado',
    headlineMetric: '99,87% Acurácia · 0,9623 F1',
    shortSummary:
      'Mistura de 5 especialistas neurais com Gating Network atencional para detecção de intrusões em tempo real (TCC — UEMS), com auditoria EDA em 16,23M fluxos.',
    accentClass: 'alfmoe',
    detailRoute: 'alf-moe',
    description:
      'Arquitetura de Mistura de Especialistas com Fusão Aprendível por Atenção (TCC — UEMS) para NIDS em tempo real, precedida por auditoria EDA em 16,23M de fluxos e alcançando 99,87% de acurácia e Macro F1 de 0,9623.',
    concepts: [
      '5 especialistas heterogêneos (DNN, CNN, GRU, CAE, LSTM)',
      'Gating Network com refinamento atencional e WeightedSumFusion',
      'Auditoria EDA em 16,23M fluxos + inferência GPU (54,23 ms)',
    ],
    tools: ['Python', 'TensorFlow', 'NFStream', 'Dask', 'CUDA'],
    links: [
      { label: 'Explorar página interativa do TCC', href: '/research/alf-moe', kind: 'page' },
      { label: 'Repositório A.L.E.P.H.', href: 'https://github.com/grejc/A.L.E.P.H.', kind: 'repository' },
    ],
  },
  {
    id: 'mst-hpc',
    name: 'Árvore Geradora Mínima (MPI)',
    shortLabel: 'MST · MPI',
    code: 'N° 02 / HPC · MEMÓRIA DISTRIBUÍDA',
    glyph: '❖',
    category: 'Computação de Alto Desempenho',
    status: 'Concluído',
    headlineMetric: '3,89× Speedup · 800M arestas',
    shortSummary:
      'Borůvka Híbrido em C + MPI para grafos de 12,8 GB em memória distribuída, escalando até 16 nós físicos com 70,85% de eficiência em 4 processos.',
    accentClass: 'mst',
    detailRoute: 'mst',
    description:
      'Implementação sequencial e paralela distribuída do Algoritmo de Borůvka Híbrido em C + MPI para grafos com 10M de vértices e 800M de arestas (12,8 GB), escalando até 16 nós com speedup de 3,89× e 70,85% de eficiência em 4 processos.',
    concepts: [
      'Cauda local no Rank 0 + MPI_Iscatterv com double buffering',
      'Mapeamento Denso Dinâmico na Fase 0 + compactação in-place',
      'Convergência determinística (75117.848736822314) e resiliência Unix',
    ],
    tools: ['C', 'MPI (OpenMPI)', 'CMake', 'GCC -O3 -flto'],
    links: [
      { label: 'Explorar página interativa de HPC', href: '/hpc/mst', kind: 'page' },
      { label: 'Repositório MinimumSpanningTree', href: 'https://github.com/grejc/MinimumSpanningTree', kind: 'repository' },
    ],
  },
  {
    id: 'distorrent',
    name: 'DisTorrent',
    shortLabel: 'DisTorrent',
    code: 'N° 03 / SISTEMAS DISTRIBUÍDOS · P2P',
    glyph: '◎',
    category: 'Sistemas Distribuídos',
    status: 'Concluído (C1–C6)',
    headlineMetric: 'DHT-Chord · 4–6 GB/s LZ4',
    shortSummary:
      'Rede P2P híbrida em C99/POSIX com anel DHT-Chord 256-bit, Gossip SWIM, eleição Bully, consenso 2PC, SMR/IST, cache LFU e replicação RF=3.',
    accentClass: 'distorrent',
    detailRoute: 'distorrent',
    description:
      'Sistema distribuído P2P híbrido completo em C99/POSIX para execução multi-máquina: anel DHT-Chord com SHA-256 O(log N), detecção Gossip SWIM, eleição Bully, consenso 2PC, replicação SMR/IST, cache LFU e chunks com LZ4 paralelo.',
    concepts: [
      'Overlay DHT-Chord 256-bit + Gossip SWIM + Eleição Bully',
      'Consenso 2PC com WAL, SMR/IST delta e 4 partições LFU',
      'Transferência multi-origem (RF=3) com LZ4 paralelo (4–6 GB/s)',
    ],
    tools: ['C99', 'POSIX Sockets', 'DHT-Chord', 'LZ4', 'SHA-256'],
    links: [
      { label: 'Explorar simulador e arquitetura P2P', href: '/systems/distorrent', kind: 'page' },
    ],
  },
  {
    id: 'acadevent',
    name: 'AcadEvent',
    shortLabel: 'AcadEvent',
    code: 'N° 04 / GESTÃO & BACK-END',
    glyph: '◈',
    category: 'Engenharia de Software',
    status: 'Concluído',
    headlineMetric: '~20 devs · NestJS & Security',
    shortSummary:
      'Plataforma de eventos acadêmicos. Atuei na gerência de projeto (~20 programadores, escopo, requisitos, planos de execução e apresentação), no back-end em NestJS + PostgreSQL e em code reviews focadas em segurança.',
    accentClass: 'acadevent',
    description:
      'Plataforma de eventos acadêmicos em monorepo (MVC em 3 camadas). Atuei como gerente de projeto coordenando ~20 programadores — escopo, requisitos, plano de execução e apresentação — além de desenvolver back-end em NestJS + PostgreSQL e code reviews de segurança.',
    concepts: [
      'Gestão técnica de ~20 programadores, escopo, requisitos e cronograma',
      'Desenvolvimento back-end com NestJS, Prisma ORM e PostgreSQL 17',
      'Code reviews sistemáticas com foco em prevenção de vulnerabilidades',
    ],
    tools: ['NestJS', 'TypeScript', 'PostgreSQL', 'Docker'],
    links: [
      { label: 'Organização github.com/AcadEvent', href: 'https://github.com/AcadEvent', kind: 'repository' },
      { label: 'Conversar sobre o projeto', kind: 'contact' },
    ],
  },
  {
    id: 'compiladores-lr1',
    name: 'Compiladores: LR(1) vs. LL(1)',
    shortLabel: 'Compiladores',
    code: 'N° 05 / COMPILADORES · EXPERIMENTO',
    glyph: 'λ',
    category: 'Compiladores & Linguagens Formais',
    status: 'Concluído e validado',
    headlineMetric: '89 estados LR(1) · 20,6×',
    shortSummary:
      'Experimento blind development comparando parser LR(1) canônico feito do zero em Python contra parser LL(1) em C++17 gerado por IA.',
    accentClass: 'compiladores',
    detailRoute: 'compiladores',
    description:
      'Estudo experimental em blind development comparando um analisador sintático ascendente LR(1) canônico feito do zero em Python (89 estados J₀–J₈₈ e tabelas ACTION/GOTO) contra um parser descendente recursivo LL(1) em C++17 gerado por IA.',
    concepts: [
      'Coleção canônica LR(1) com FIRST, CLOSURE, GOTO e recuperação',
      'Validação cruzada de 41 símbolos em 5 algoritmos clássicos',
      'Benchmark comparativo: 37,70 ms (Python) vs. 1,83 ms (C++17 · 20,6×)',
    ],
    tools: ['Python', 'C++17', 'LR(1) Canônico', 'LL(1)', 'Regex / AFD'],
    links: [
      { label: 'Explorar comparador interativo', href: '/compilers/lr1-vs-ll1', kind: 'page' },
    ],
  },
  {
    id: 'digitalbarber',
    name: 'DigitalBarber',
    shortLabel: 'DigitalBarber',
    code: 'N° 06 / CONCEITO DE PRODUTO',
    glyph: '✳',
    category: 'Projeto em desenvolvimento',
    status: 'Em desenvolvimento',
    headlineMetric: 'React · TS · PostgreSQL',
    shortSummary:
      'Conceito de plataforma de gestão para barbearias reunindo agendamentos, reservas online, pagamentos e organização administrativa.',
    accentClass: 'digitalbarber',
    description:
      'Conceito de plataforma para gestão de barbearias, reunindo agendamentos, reservas online, pagamentos e organização administrativa do negócio.',
    concepts: ['Sistemas de agendamento', 'Reservas online', 'Gestão e pagamentos'],
    tools: ['React', 'TypeScript', 'PostgreSQL'],
    links: [
      { label: 'Repositório no GitHub', href: 'https://github.com/grejc/digitalbarber', kind: 'repository' },
      { label: 'Conversar sobre o projeto', kind: 'contact' },
    ],
  },
  {
    id: 'rosy',
    name: 'ROSY',
    shortLabel: 'ROSY',
    code: 'N° 07 / CONCEITO IOT',
    glyph: '⌁',
    category: 'Ideia em planejamento',
    status: 'Em planejamento',
    headlineMetric: 'IoT · Sensores Solares',
    shortSummary:
      'Automação modular de jardim inteligente com sensores sem fio de umidade e temperatura, irrigação automatizada e módulos solares.',
    accentClass: 'rosy',
    description:
      'Projeto modular de automação para jardins inteligentes, combinando sensores sem fio de umidade e temperatura, irrigação automatizada, controle de bomba d’água e módulos alimentados por energia solar.',
    concepts: [
      'Sensores sem fio de umidade e temperatura',
      'Irrigação automatizada e controle de bomba d’água',
      'Módulos com energia solar',
    ],
    tools: ['IoT', 'Sensores sem fio', 'Energia solar'],
    links: [
      { label: 'Repositório Rosy', href: 'https://github.com/grejc/Rosy', kind: 'repository' },
      { label: 'Conversar sobre a ideia', kind: 'contact' },
    ],
  },
]

export const technologyGroups: TechnologyGroup[] = [
  {
    name: 'Linguagens e Web',
    items: ['Python', 'C', 'C++', 'TypeScript', 'React', 'NestJS'],
  },
  {
    name: 'Inteligência e Dados',
    items: ['Machine Learning', 'Redes Neurais', 'TensorFlow', 'Dask', 'NFStream'],
  },
  {
    name: 'Sistemas, HPC e Escrita',
    items: ['MPI (OpenMPI)', 'POSIX / LZ4', 'PostgreSQL', 'Docker', 'LaTeX'],
  },
]

export const socialLinks: SocialLink[] = [
  { label: 'GitHub', href: 'https://github.com/grejc' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/gregoriojosec' },
  { label: 'Email', href: 'mailto:me@gregorios.dev' },
]
