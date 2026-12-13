export type BoruvkaPassMetric = {
  pass: number
  activeComponents: number
  remainingComponents: number
  unionsPerformed: number
  localEdgesStart: number
  discardedIntra: number
  phase0TimeS: number
  phase1TimeS: number
  phase2TimeS: number
  phase3TimeS: number
  note: string
}

export type SequentialBenchmark = {
  flag: string
  label: string
  readS: number
  processS: number
  writeS: number
  totalS: number
  summary: string
}

export type ParallelBenchmark = {
  processes: number
  readS: number
  sendS: number
  processS: number
  syncS: number
  totalS: number
  speedup: number
  efficiencyPct: number
  amdahlPred: number
  gustafsonPred: number
}

export type DistributedMemoryPillar = {
  id: string
  index: string
  title: string
  subtitle: string
  description: string
  highlights: string[]
}

export const mstOverview = {
  vertices: '10.000.000',
  edges: '800.000.000',
  binarySize: '12,8 GB (16 bytes/aresta)',
  mstEdges: '9.999.999',
  deterministicWeight: '75117.848736822314',
  maxSpeedup: '3,89×',
  peakEfficiency: '70,85% (4 processos)',
  amdahlSerialFraction: '19,1%',
}

export const mstTechnologies = [
  {
    name: 'Algoritmo Base',
    value: 'Borůvka Híbrido',
    detail: 'Contração paralela simultânea de todos os componentes em O(E log V), superando a dependência sequencial de Kruskal e Prim.',
  },
  {
    name: 'Linguagem & Compilação',
    value: 'C11 + GCC -O3 -flto',
    detail: 'Auto-vetorização SIMD, link-time optimization e compressão iterativa de caminhos no Union-Find.',
  },
  {
    name: 'Comunicação Distribuída',
    value: 'MPI (OpenMPI / LAM)',
    detail: 'Arquitetura SPMD com MPI_Iscatterv não bloqueante, tipos derivados e operador de redução customizado.',
  },
  {
    name: 'Build & I/O',
    value: 'CMake + POSIX I/O',
    detail: 'Leitura binária direta via stat(), fseeko() e fread(), além de proteção por sinais Unix e logs por rank.',
  },
]

export const clusterSpecs = {
  location: 'Laboratório 4 de Computação — Universidade Estadual de Mato Grosso do Sul (UEMS), Dourados/MS',
  nodeCountsTested: [4, 8, 12, 16],
  hardwarePerNode: [
    { label: 'Processador por nó', value: 'Intel Core i5-2400 @ 3.10 GHz (SIMD)' },
    { label: 'Memória RAM por nó', value: '8 GB (7.635 MB úteis reportados nos logs)' },
    { label: 'Interconexão de rede', value: 'Gigabit Ethernet (1000 Mbps · interface eth0)' },
    { label: 'Sistema e distribuição', value: 'Linux Kernel 6.x 64-bit · SSH + lamboot · --map-by node' },
  ],
  executionCommand: `mpicc -O3 -flto JoseCarlos_RGM42426_mstparalelo.c -o JoseCarlos_RGM42426_mstparalelo
mpirun --hostfile hosts --map-by node \\
       --mca btl_tcp_if_include eth0 --mca oob_tcp_if_include eth0 \\
       -np 16 JoseCarlos_RGM42426_mstparalelo`,
}

// Dados extraídos diretamente do log real ~/college/MST/logs/rank0_of_16.log
export const boruvkaPasses: BoruvkaPassMetric[] = [
  {
    pass: 1,
    activeComponents: 10000000,
    remainingComponents: 2499603,
    unionsPerformed: 7500397,
    localEdgesStart: 50000000,
    discardedIntra: 4,
    phase0TimeS: 0.1181,
    phase1TimeS: 5.4811,
    phase2TimeS: 5.1903,
    phase3TimeS: 0.5787,
    note: 'Todos os 10 milhões de vértices iniciam isolados; 75% das componentes já são fundidas na primeira passagem.',
  },
  {
    pass: 2,
    activeComponents: 2499603,
    remainingComponents: 512303,
    unionsPerformed: 1987300,
    localEdgesStart: 49999996,
    discardedIntra: 469170,
    phase0TimeS: 0.0342,
    phase1TimeS: 7.3281,
    phase2TimeS: 2.0287,
    phase3TimeS: 0.3697,
    note: 'O Mapeamento Denso reduz o MPI_Allreduce de 10M para 2,50M posições, cortando o tempo de sincronização em 61%.',
  },
  {
    pass: 3,
    activeComponents: 512303,
    remainingComponents: 88017,
    unionsPerformed: 424286,
    localEdgesStart: 49530826,
    discardedIntra: 124232,
    phase0TimeS: 0.0233,
    phase1TimeS: 6.907,
    phase2TimeS: 1.3024,
    phase3TimeS: 0.1157,
    note: 'Apenas ~512 mil componentes restam ativos; a compressão de caminhos no find_component acelera a Fase 1.',
  },
  {
    pass: 4,
    activeComponents: 88017,
    remainingComponents: 13269,
    unionsPerformed: 74748,
    localEdgesStart: 49406594,
    discardedIntra: 27373,
    phase0TimeS: 0.0209,
    phase1TimeS: 6.4183,
    phase2TimeS: 0.705,
    phase3TimeS: 0.0276,
    note: 'Vetor reduzido cai abaixo de 90 mil elementos — menos de 1% da rede original de 10 milhões de vértices.',
  },
  {
    pass: 5,
    activeComponents: 13269,
    remainingComponents: 1856,
    unionsPerformed: 11413,
    localEdgesStart: 49379221,
    discardedIntra: 10855,
    phase0TimeS: 0.0257,
    phase1TimeS: 5.0026,
    phase2TimeS: 0.6666,
    phase3TimeS: 0.0032,
    note: 'Componentes ativos caem para 13,2 mil; união na Fase 3 passa a custar apenas 3,2 milissegundos.',
  },
  {
    pass: 6,
    activeComponents: 1856,
    remainingComponents: 241,
    unionsPerformed: 1615,
    localEdgesStart: 49368366,
    discardedIntra: 48562,
    phase0TimeS: 0.0372,
    phase1TimeS: 3.8914,
    phase2TimeS: 0.9662,
    phase3TimeS: 0.0005,
    note: 'Com menos de 2 mil componentes, a filtragem in-place descarta quase 50 mil arestas internas só no Rank 0.',
  },
  {
    pass: 7,
    activeComponents: 241,
    remainingComponents: 27,
    unionsPerformed: 214,
    localEdgesStart: 49319804,
    discardedIntra: 351375,
    phase0TimeS: 0.0371,
    phase1TimeS: 3.4917,
    phase2TimeS: 0.634,
    phase3TimeS: 0.0001,
    note: '351 mil arestas intra-componente removidas em memória; restam apenas 27 super-componentes para fundir.',
  },
  {
    pass: 8,
    activeComponents: 27,
    remainingComponents: 1,
    unionsPerformed: 26,
    localEdgesStart: 48968429,
    discardedIntra: 4650296,
    phase0TimeS: 0.0357,
    phase1TimeS: 3.3707,
    phase2TimeS: 0.4448,
    phase3TimeS: 0.00001,
    note: 'Convergência final em 1 único componente conexo: 9.999.999 arestas e peso determinístico 75117.848736822314.',
  },
]

export const distributedMemoryPillars: DistributedMemoryPillar[] = [
  {
    id: 'cauda-local',
    index: '01',
    title: 'Distribuição Assimétrica: Cauda Local + MPI_Iscatterv',
    subtitle: 'Particionamento lógico de 12,8 GB sem auto-envio no mestre',
    description:
      'Como o grafo de 800 milhões de arestas (12,8 GB) excede os 8 GB de RAM de cada máquina, o Rank 0 lê a cauda final do arquivo diretamente via POSIX (fseeko/fread) sem passar pela pilha de rede, enquanto distribui os blocos iniciais aos ranks 1..N−1.',
    highlights: [
      'Chunk de 5 milhões de arestas por rodada com double buffering (buf[0]/buf[1])',
      'Sobreposição de I/O de disco com envio assíncrono não bloqueante (MPI_Iscatterv + MPI_Wait)',
      'Coluna de recebimento zerada (0,00 s) no Rank 0 em todos os cenários',
    ],
  },
  {
    id: 'preditivo-ram',
    index: '02',
    title: 'Alocação Preditiva em /proc/meminfo & Survivor Pool',
    subtitle: 'Proteção contra Out-Of-Memory e compactação in-place',
    description:
      'Antes de alocar vetores massivos, a rotina can_allocate consulta MemTotal e MemAvailable em /proc/meminfo, reservando 20% de margem de segurança. Na versão sequencial, o survivor_pool tenta migrar para modo 100% em RAM quando as arestas sobreviventes cabem no limite físico.',
    highlights: [
      'Na escala de 800M de arestas em 8 GB de RAM, o survivor_pool detecta o limite físico sem crash',
      'Em cada rank paralelo, a fatia de arestas cabe integralmente na RAM (~800 MB/nó em 16 processos)',
      'Eliminação completa de leituras repetidas de disco após a distribuição inicial no cluster',
    ],
  },
  {
    id: 'mapeamento-denso',
    index: '03',
    title: 'Mapeamento Denso Dinâmico (Fase 0)',
    subtitle: 'Redução de tráfego coletivo de 10M elementos para apenas componentes ativos',
    description:
      'Em um Borůvka distribuído ingênuo, cada rodada sincronizaria 10 milhões de posições no MPI_Allreduce. Na Fase 0, cada rank constrói tabelas de tradução esparsa-para-densa (root_to_dense e dense_to_root), comprimindo a mensagem coletiva ao número exato de componentes ainda ativos.',
    highlights: [
      'Passagem 1: 10.000.000 → Passagem 4: 88.017 → Passagem 8: apenas 27 elementos no Allreduce',
      'Uso de MPI_IN_PLACE evitando duplicação de buffers gigantes durante a redução',
      'Economia crescente de largura de banda Ethernet a cada contração do grafo',
    ],
  },
  {
    id: 'tipos-operadores',
    index: '04',
    title: 'Tipos Derivados, Operador Customizado e Filtragem In-Place',
    subtitle: 'Determinismo bit-a-bit entre execução sequencial e paralela',
    description:
      'Para trafegar struct edge_t { uint32_t src; uint32_t dst; double w; } e garantir a mesma árvore independente do número de ranks, registrou-se mpi_edge_t (MPI_Type_create_struct) e mpi_reduce_edges_op (MPI_Op_create) encapsulando a função determinística preferable_over.',
    highlights: [
      'Desempate determinístico por menor peso e menor par ordenado (min(src,dst), max(src,dst))',
      'Fase 1 descarta e compacta in-place arestas intra-componente (4,65M descartadas na passagem 8)',
      'Convergência exata: peso 75117.848736822314 idêntico em sequencial e em 4..16 processos',
    ],
  },
  {
    id: 'resiliencia',
    index: '05',
    title: 'Resiliência Unix e Logs Descentralizados',
    subtitle: 'Prevenção de deadlocks e diagnóstico pós-mortem por rank',
    description:
      'Cada processo intercepta sinais críticos (SIGSEGV, SIGFPE, SIGILL, SIGBUS, SIGINT, SIGTERM) via signal(). Em falha, grava o dump completo no arquivo local ./logs/rank<N>_of_<P>.log e dispara MPI_Abort para impedir travamento eterno dos demais nós.',
    highlights: [
      'Logs independentes por processo sincronizados na criação da pasta via MPI_Barrier',
      'Timestamps de microssegundos separando leitura, envio, processamento e sincronização',
      'Terminação coordenada do comunicador evitando processos zumbis no cluster',
    ],
  },
]

export const sequentialBenchmarks: SequentialBenchmark[] = [
  {
    flag: '-O0',
    label: 'Sequencial -O0',
    readS: 275.72,
    processS: 1678.33,
    writeS: 5.39,
    totalS: 1959.44,
    summary: 'Sem otimização: recargas constantes em memória no find_component e loops sem unrolling.',
  },
  {
    flag: '-O1',
    label: 'Sequencial -O1',
    readS: 278.46,
    processS: 687.35,
    writeS: 4.99,
    totalS: 970.81,
    summary: 'Alocação básica de registradores acelera a compressão de caminhos no Union-Find (-59% CPU).',
  },
  {
    flag: '-O2',
    label: 'Sequencial -O2',
    readS: 278.06,
    processS: 601.4,
    writeS: 5.37,
    totalS: 884.84,
    summary: 'Loop unrolling e inlining de preferable_over reduzem sobrecarga nos laços críticos.',
  },
  {
    flag: '-O3',
    label: 'Sequencial -O3 (Baseline)',
    readS: 278.32,
    processS: 566.82,
    writeS: 4.7,
    totalS: 849.85,
    summary: 'Auto-vetorização SIMD em varreduras lineares; leitura de disco permanece constante (~278 s).',
  },
]

// Usando F_serial ajustada f = 0.191 (19.1%) da Seção 6.5 do sn-article.tex
const SERIAL_FRACTION = 0.191

export const parallelBenchmarks: ParallelBenchmark[] = [
  {
    processes: 4,
    readS: 61.57,
    sendS: 80.52,
    processS: 148.54,
    syncS: 5.07,
    totalS: 299.88,
    speedup: 2.83,
    efficiencyPct: 70.85,
    amdahlPred: Number((1 / (SERIAL_FRACTION + (1 - SERIAL_FRACTION) / 4)).toFixed(2)),
    gustafsonPred: Number((4 - SERIAL_FRACTION * (4 - 1)).toFixed(2)),
  },
  {
    processes: 8,
    readS: 55.23,
    sendS: 93.61,
    processS: 78.61,
    syncS: 18.87,
    totalS: 251.51,
    speedup: 3.38,
    efficiencyPct: 42.24,
    amdahlPred: Number((1 / (SERIAL_FRACTION + (1 - SERIAL_FRACTION) / 8)).toFixed(2)),
    gustafsonPred: Number((8 - SERIAL_FRACTION * (8 - 1)).toFixed(2)),
  },
  {
    processes: 12,
    readS: 56.46,
    sendS: 98.21,
    processS: 54.66,
    syncS: 18.78,
    totalS: 231.55,
    speedup: 3.67,
    efficiencyPct: 30.58,
    amdahlPred: Number((1 / (SERIAL_FRACTION + (1 - SERIAL_FRACTION) / 12)).toFixed(2)),
    gustafsonPred: Number((12 - SERIAL_FRACTION * (12 - 1)).toFixed(2)),
  },
  {
    processes: 16,
    readS: 59.03,
    sendS: 100.64,
    processS: 42.99,
    syncS: 11.94,
    totalS: 218.69,
    speedup: 3.89,
    efficiencyPct: 24.29,
    amdahlPred: Number((1 / (SERIAL_FRACTION + (1 - SERIAL_FRACTION) / 16)).toFixed(2)),
    gustafsonPred: Number((16 - SERIAL_FRACTION * (16 - 1)).toFixed(2)),
  },
]

export const mstDownloads = [
  {
    title: 'Relatório Técnico Completo (PDF)',
    kind: 'PDF · Artigo científico',
    size: '514 KB',
    description:
      'Relatório completo com modelagem matemática, análise de flags (-O0..-O3), logs de execução e Lei de Amdahl.',
    href: '/downloads/mst/MST-Boruvka-MPI-Relatorio.pdf',
    downloadName: 'MST-Boruvka-MPI-Relatorio.pdf',
  },
  {
    title: 'Código Paralelo MPI (paralelo.c)',
    kind: 'C11 + MPI · 28 KB',
    size: '28 KB',
    description:
      'Implementação distribuída com MPI_Iscatterv, cauda local, Mapeamento Denso Dinâmico, mpi_edge_t e logs por rank.',
    href: '/downloads/mst/paralelo.c',
    downloadName: 'paralelo.c',
  },
  {
    title: 'Código Sequencial Híbrido (sequencial.c)',
    kind: 'C11 · 13 KB',
    size: '13 KB',
    description:
      'Implementação baseline com alocação preditiva via /proc/meminfo, survivor_pool e compactação in-place.',
    href: '/downloads/mst/sequencial.c',
    downloadName: 'sequencial.c',
  },
  {
    title: 'Repositório MinimumSpanningTree',
    kind: 'GitHub · Código aberto',
    size: 'Repositório',
    description:
      'Projeto completo com CMakeLists, Makefile, conversor binário e código-fonte no GitHub.',
    href: 'https://github.com/grejc/MinimumSpanningTree',
    external: true,
  },
]

export const mstBibliography = [
  {
    id: 'boruvka1926',
    authors: 'BORŮVKA, O.',
    year: '1926',
    title: 'O jistém problému minimálním',
    venue: 'Práce Moravské Přírodovědecké Společnosti, v. 3, p. 37–58',
  },
  {
    id: 'nesetril2001',
    authors: 'NEŠETŘIL, J.; MILKOVÁ, E.; NEŠETŘILOVÁ, H.',
    year: '2001',
    title: 'Otakar Borůvka on minimum spanning tree problem: Translation of both the 1926 papers, comments, history',
    venue: 'Discrete Mathematics, v. 233, n. 1–3, p. 3–36',
  },
  {
    id: 'amdahl1967',
    authors: 'AMDAHL, G. M.',
    year: '1967',
    title: 'Validity of the Single Processor Approach to Achieving Large Scale Computing Capabilities',
    venue: 'Proceedings of the Spring Joint Computer Conference (AFIPS), p. 483–485',
  },
  {
    id: 'gustafson1988',
    authors: 'GUSTAFSON, J. L.',
    year: '1988',
    title: "Reevaluating Amdahl's Law",
    venue: 'Communications of the ACM, v. 31, n. 5, p. 532–533',
  },
  {
    id: 'gropp2014',
    authors: 'GROPP, W.; LUSK, E.; SKJELLUM, A.',
    year: '2014',
    title: 'Using MPI: Portable Parallel Programming with the Message-Passing Interface (3rd ed.)',
    venue: 'MIT Press, Cambridge, MA',
  },
  {
    id: 'cormen2009',
    authors: 'CORMEN, T. H.; LEISERSON, C. E.; RIVEST, R. L.; STEIN, C.',
    year: '2009',
    title: 'Introduction to Algorithms (3rd ed.)',
    venue: 'MIT Press, Cambridge, MA',
  },
  {
    id: 'mpi40',
    authors: 'MESSAGE PASSING INTERFACE FORUM',
    year: '2021',
    title: 'MPI: A Message-Passing Interface Standard, Version 4.0',
    venue: 'University of Tennessee',
  },
  {
    id: 'chung1996',
    authors: 'CHUNG, S.-C.; CONDON, A.',
    year: '1996',
    title: "Parallel implementation of Borůvka's minimum spanning tree algorithm",
    venue: 'Proceedings of the 10th International Parallel Processing Symposium (IPPS), p. 302–308',
  },
]
