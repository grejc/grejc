export type ExpertKey = 'dnn' | 'cnn' | 'gru' | 'cae' | 'lstm'

export type AlfExpert = {
  id: ExpertKey
  symbol: string
  name: string
  slice: string
  dims: string
  domain: string
  topology: string
  role: string
  color: string
}

export type FlowProfile = {
  id: 'benign' | 'web-attack' | 'ddos' | 'portscan'
  label: string
  badge: string
  protocolSummary: string
  telemetrySample: {
    durationMs: string
    packets: string
    bytes: string
    flags: string
    iatMean: string
  }
  gatingWeights: Record<ExpertKey, number>
  expertTopPreds: Record<ExpertKey, { pred: string; confidence: number }>
  finalVerdict: {
    label: string
    confidence: number
    action: string
    siemNote: string
  }
}

export type BenchmarkScenario = {
  id: string
  dataset: string
  scenario: string
  level: 'TL0' | 'TL1'
  classes: number
  accuracy: number
  macroF1: number
  weightedF1: number
  precision: number
  recall: number
  latencyMs: number
  throughputFps: number
}

export type ExpertComparisonRow = {
  scenarioId: string
  label: string
  dnn: { f1: number; acc: number }
  cnn: { f1: number; acc: number }
  gru: { f1: number; acc: number }
  cae: { f1: number; acc: number }
  lstm: { f1: number; acc: number }
  alfMoe: { f1: number; acc: number }
}

export type RealtimeStage = {
  stage: string
  component: string
  latencyMs: string
  share: string
  description: string
}

export type DownloadArtifact = {
  title: string
  kind: string
  size: string
  description: string
  href: string
  downloadName?: string
  external?: boolean
}

export type BibliographyEntry = {
  id: string
  authors: string
  year: string
  title: string
  venue: string
  topic: 'MoE & Atenção' | 'NIDS & Deep Learning' | 'Datasets & Telemetria' | 'Otimização & Perdas' | 'Sistemas & Segurança'
}

export const alfExperts: AlfExpert[] = [
  {
    id: 'dnn',
    symbol: 'K_DNN',
    name: 'Rede Densa Profunda',
    slice: 'x_g ∈ ℝ²⁷',
    dims: '27 atributos globais',
    domain: 'Contadores globais de volume, taxas e sinalizadores TCP/IP (SYN, ACK, FIN, RST, PSH)',
    topology: 'Dense(256) → BN → LeakyReLU(0,2) → Dropout(0,1) → Dense(128) → BN → LeakyReLU → h_dnn ∈ ℝ¹²⁸',
    role: 'Captura assinaturas volumétricas e anomalias lineares em varreduras, DDoS e força bruta.',
    color: '#b68eff',
  },
  {
    id: 'cnn',
    symbol: 'K_CNN',
    name: 'Rede Convolucional 2D',
    slice: 'x_s ∈ ℝ²⁰→¹⁶→⁴ˣ⁴ˣ¹',
    dims: 'Matriz espacial 4×4',
    domain: 'Estatísticas direcionais de comprimento de pacotes e segmentos (min, max, média, desvio)',
    topology: 'Reshape(4×4×1) → 2× Conv2D(2×2, 64→128, same) + BN + LeakyReLU → Flatten → Dense(128) → h_cnn ∈ ℝ¹²⁸',
    role: 'Detecta padrões morfológicos em tamanhos de pacotes típicos de payloads e ataques Web.',
    color: '#78c7e3',
  },
  {
    id: 'gru',
    symbol: 'K_GRU',
    name: 'Unidade Recorrente Bidirecional',
    slice: 'x_v ∈ ℝ³²→⁸ˣ⁴',
    dims: '8 etapas × 4 atributos',
    domain: 'Intervalos entre chegadas direcionais (Flow/Fwd/Bwd IAT), taxas e ciclos Active/Idle',
    topology: 'Reshape(8×4) → BiGRU(64×2 = 128) → BN → Dense(128) → LeakyReLU(0,2) → Dropout(0,1) → h_gru ∈ ℝ¹²⁸',
    role: 'Especialista líder em dinâmica sequencial curta e protocolos IoT (40,34% da atenção no BCCC-2024).',
    color: '#82d4c2',
  },
  {
    id: 'cae',
    symbol: 'K_CAE',
    name: 'Autoencoder Convolucional 1D',
    slice: 'x_f ∈ ℝ⁷³ → |RFFT| ∈ ℝ³⁷',
    dims: '73 atributos → espectro 37',
    domain: 'Fluxo completo transformado por janela periódica de Hann e RFFT para o domínio da frequência',
    topology: 'Hann + |RFFT| → Encoder Conv1D(16→32→64, k=5, L2=1e-4) → h_cae ∈ ℝ²³⁶⁸ | Decoder Conv1Dᵀ + Softmax',
    role: 'Regularizador indutivo (L_rec = 1/37‖s−ŝ‖²) que evita colapso latente sob desbalanceamento severo.',
    color: '#f0b87a',
  },
  {
    id: 'lstm',
    symbol: 'K_LSTM',
    name: 'LSTM Bidirecional',
    slice: 'x_t ∈ ℝ¹⁸→⁶ˣ³',
    dims: '6 etapas × 3 atributos',
    domain: 'Duração total, tempos acumulados de IAT, dispersão agregada e cadência pacotes/s',
    topology: 'Reshape(6×3) → BiLSTM(64×2 = 128) → BN → Dense(128) → LeakyReLU(0,2) → Dropout(0,1) → h_lstm ∈ ℝ¹²⁸',
    role: 'Modela dependências temporais acumuladas e conexões persistentes de longa duração.',
    color: '#ec9fc8',
  },
]

export const benignFlowProfile: FlowProfile = {
  id: 'benign',
  label: 'Fluxo A · Tráfego Legítimo (HTTPS)',
  badge: 'BENIGN',
  protocolSummary: 'TCP 443 · Sessão TLS estabelecida · Tráfego bidirecional equilibrado',
  telemetrySample: {
    durationMs: '418.2 ms',
    packets: '14 Fwd / 16 Bwd',
    bytes: '18.4 KB',
    flags: 'SYN=1 · ACK=28 · PSH=6 · FIN=2',
    iatMean: '14.4 ms (σ = 9.1 ms)',
  },
  // Pesos reais do arquivo gating_attention_heatmap.csv (CSE-CIC-IDS2018 Corrigido)
  gatingWeights: {
    dnn: 0.2527,
    cnn: 0.2941,
    gru: 0.1544,
    cae: 0.1755,
    lstm: 0.1233,
  },
  expertTopPreds: {
    dnn: { pred: 'BENIGN', confidence: 0.96 },
    cnn: { pred: 'BENIGN', confidence: 0.98 },
    gru: { pred: 'BENIGN', confidence: 0.95 },
    cae: { pred: 'BENIGN', confidence: 0.94 },
    lstm: { pred: 'BENIGN', confidence: 0.92 },
  },
  finalVerdict: {
    label: 'BENIGN (Tráfego Normal)',
    confidence: 0.994,
    action: 'Permitir · Sem disparo de alerta',
    siemNote: '{"flow_id":"f_a91c","pred":"BENIGN","prob":0.9942,"safeguard":"pass","latency_ms":54.1}',
  },
}

export const attackFlowProfiles: FlowProfile[] = [
  {
    id: 'web-attack',
    label: 'Fluxo B · Web Attack (Injeção / HTTP)',
    badge: 'Web Attack',
    protocolSummary: 'TCP 80/443 · Payloads assimétricos em camada de aplicação',
    telemetrySample: {
      durationMs: '912.6 ms',
      packets: '9 Fwd / 4 Bwd',
      bytes: '6.8 KB (payload HTTP anômalo)',
      flags: 'SYN=1 · ACK=11 · PSH=5 · RST=1',
      iatMean: '76.1 ms (rajada irregular)',
    },
    // Pesos reais do arquivo gating_attention_heatmap.csv (CSE-CIC-IDS2018 Corrigido)
    gatingWeights: {
      dnn: 0.1069,
      cnn: 0.3693,
      gru: 0.3701,
      cae: 0.0955,
      lstm: 0.0582,
    },
    expertTopPreds: {
      dnn: { pred: 'BENIGN', confidence: 0.58 },
      cnn: { pred: 'Web Attack', confidence: 0.94 },
      gru: { pred: 'Web Attack', confidence: 0.95 },
      cae: { pred: 'Web Attack', confidence: 0.78 },
      lstm: { pred: 'Web Attack', confidence: 0.71 },
    },
    finalVerdict: {
      label: 'Web Attack',
      confidence: 0.968,
      action: 'Alerta SIEM · Gating priorizou K_GRU (37,0%) e K_CNN (36,9%)',
      siemNote: '{"flow_id":"f_b72e","pred":"Web Attack","prob":0.9684,"top_experts":["GRU:0.370","CNN:0.369"],"latency_ms":54.2}',
    },
  },
  {
    id: 'ddos',
    label: 'Fluxo B · DDoS (Rajada Volumétrica)',
    badge: 'DDoS',
    protocolSummary: 'TCP/UDP Flood · Alta taxa de pacotes por segundo e janela TCP curta',
    telemetrySample: {
      durationMs: '28.4 ms',
      packets: '420 Fwd / 0 Bwd',
      bytes: '25.2 KB/s · Unidirecional',
      flags: 'SYN=420 · ACK=0 · RST=0',
      iatMean: '0.067 ms (rajada contínua)',
    },
    // Pesos reais do arquivo gating_attention_heatmap.csv (CSE-CIC-IDS2018 Corrigido)
    gatingWeights: {
      dnn: 0.4198,
      cnn: 0.1031,
      gru: 0.1063,
      cae: 0.2015,
      lstm: 0.1693,
    },
    expertTopPreds: {
      dnn: { pred: 'DDoS', confidence: 0.99 },
      cnn: { pred: 'DoS', confidence: 0.76 },
      gru: { pred: 'DDoS', confidence: 0.88 },
      cae: { pred: 'DDoS', confidence: 0.94 },
      lstm: { pred: 'DDoS', confidence: 0.91 },
    },
    finalVerdict: {
      label: 'DDoS (Negação de Serviço Distribuída)',
      confidence: 0.991,
      action: 'Alerta Crítico · Gating concentrou 42,0% em K_DNN + 20,2% em K_CAE',
      siemNote: '{"flow_id":"f_d401","pred":"DDoS","prob":0.9912,"top_experts":["DNN:0.420","CAE:0.202"],"latency_ms":53.8}',
    },
  },
  {
    id: 'portscan',
    label: 'Fluxo B · Infiltration (NMAP Portscan)',
    badge: 'NMAP Portscan',
    protocolSummary: 'TCP SYN/RST Probe · Conexões curtas não respondidas',
    telemetrySample: {
      durationMs: '1.9 ms',
      packets: '2 Fwd / 1 Bwd',
      bytes: '128 B (cabeçalhos puros)',
      flags: 'SYN=1 · RST=1 · ACK=1',
      iatMean: '0.95 ms',
    },
    // Pesos reais do arquivo gating_attention_heatmap.csv (CSE-CIC-IDS2018 Corrigido)
    gatingWeights: {
      dnn: 0.5135,
      cnn: 0.0762,
      gru: 0.2519,
      cae: 0.0857,
      lstm: 0.0727,
    },
    expertTopPreds: {
      dnn: { pred: 'NMAP Portscan', confidence: 0.97 },
      cnn: { pred: 'NMAP Portscan', confidence: 0.74 },
      gru: { pred: 'NMAP Portscan', confidence: 0.91 },
      cae: { pred: 'BENIGN', confidence: 0.54 },
      lstm: { pred: 'NMAP Portscan', confidence: 0.81 },
    },
    finalVerdict: {
      label: 'Infiltration — NMAP Portscan',
      confidence: 0.976,
      action: 'Alerta SIEM · Gating concentrou 51,4% em K_DNN (flags e janela TCP)',
      siemNote: '{"flow_id":"f_p883","pred":"Infiltration - NMAP Portscan","prob":0.9761,"top_experts":["DNN:0.514","GRU:0.252"],"latency_ms":54.4}',
    },
  },
]

// Tabela 3 do TCC
export const benchmarkScenarios: BenchmarkScenario[] = [
  {
    id: 'unsw-tl0',
    dataset: 'CIC-UNSW-NB15',
    scenario: 'TL0 (10 classes)',
    level: 'TL0',
    classes: 10,
    accuracy: 76.7,
    macroF1: 0.5099,
    weightedF1: 0.7695,
    precision: 0.5077,
    recall: 0.5821,
    latencyMs: 0.0569,
    throughputFps: 17572,
  },
  {
    id: 'bccc-tl0',
    dataset: 'CIC-BCCC-NRC-2024',
    scenario: 'TL0 (49 classes)',
    level: 'TL0',
    classes: 49,
    accuracy: 91.99,
    macroF1: 0.5828,
    weightedF1: 0.9274,
    precision: 0.5779,
    recall: 0.6851,
    latencyMs: 0.0265,
    throughputFps: 37767,
  },
  {
    id: 'bccc-tl1',
    dataset: 'CIC-BCCC-NRC-2024',
    scenario: 'TL1 (9 classes)',
    level: 'TL1',
    classes: 9,
    accuracy: 96.05,
    macroF1: 0.9027,
    weightedF1: 0.9612,
    precision: 0.8904,
    recall: 0.9231,
    latencyMs: 0.0246,
    throughputFps: 40707,
  },
  {
    id: 'cse-orig-tl0',
    dataset: 'CSE-CIC-IDS2018 (Orig.)',
    scenario: 'TL0 (15 classes)',
    level: 'TL0',
    classes: 15,
    accuracy: 98.93,
    macroF1: 0.8804,
    weightedF1: 0.9893,
    precision: 0.9031,
    recall: 0.8707,
    latencyMs: 0.0257,
    throughputFps: 38909,
  },
  {
    id: 'cse-orig-tl1',
    dataset: 'CSE-CIC-IDS2018 (Orig.)',
    scenario: 'TL1 (7 classes)',
    level: 'TL1',
    classes: 7,
    accuracy: 98.95,
    macroF1: 0.9405,
    weightedF1: 0.9896,
    precision: 0.9654,
    recall: 0.9272,
    latencyMs: 0.0251,
    throughputFps: 39855,
  },
  {
    id: 'cse-corr-tl0',
    dataset: 'CSE-CIC-IDS2018 (Corr.)',
    scenario: 'TL0 (15 classes)',
    level: 'TL0',
    classes: 15,
    accuracy: 99.87,
    macroF1: 0.9623,
    weightedF1: 0.9987,
    precision: 0.9623,
    recall: 0.9625,
    latencyMs: 0.0257,
    throughputFps: 38853,
  },
  {
    id: 'cse-corr-tl1',
    dataset: 'CSE-CIC-IDS2018 (Corr.)',
    scenario: 'TL1 (9 classes)',
    level: 'TL1',
    classes: 9,
    accuracy: 99.85,
    macroF1: 0.8917,
    weightedF1: 0.9985,
    precision: 0.8919,
    recall: 0.898,
    latencyMs: 0.019,
    throughputFps: 52749,
  },
]

// Tabela 4 do TCC
export const expertComparisons: ExpertComparisonRow[] = [
  {
    scenarioId: 'unsw-tl0',
    label: 'CIC-UNSW-NB15 (TL0)',
    dnn: { f1: 0.4596, acc: 72.47 },
    cnn: { f1: 0.391, acc: 64.67 },
    gru: { f1: 0.4465, acc: 73.87 },
    cae: { f1: 0.457, acc: 73.37 },
    lstm: { f1: 0.2879, acc: 66.71 },
    alfMoe: { f1: 0.5099, acc: 76.7 },
  },
  {
    scenarioId: 'bccc-tl0',
    label: 'CIC-BCCC-NRC-2024 (TL0)',
    dnn: { f1: 0.2162, acc: 51.49 },
    cnn: { f1: 0.2627, acc: 38.58 },
    gru: { f1: 0.4969, acc: 85.98 },
    cae: { f1: 0.0753, acc: 33.89 },
    lstm: { f1: 0.4405, acc: 81.34 },
    alfMoe: { f1: 0.5828, acc: 91.99 },
  },
  {
    scenarioId: 'bccc-tl1',
    label: 'CIC-BCCC-NRC-2024 (TL1)',
    dnn: { f1: 0.5114, acc: 41.64 },
    cnn: { f1: 0.4661, acc: 52.62 },
    gru: { f1: 0.8785, acc: 94.29 },
    cae: { f1: 0.1738, acc: 62.43 },
    lstm: { f1: 0.8248, acc: 89.3 },
    alfMoe: { f1: 0.9027, acc: 96.05 },
  },
  {
    scenarioId: 'cse-orig-tl0',
    label: 'CSE-CIC-IDS2018 Orig. (TL0)',
    dnn: { f1: 0.666, acc: 82.16 },
    cnn: { f1: 0.5362, acc: 54.18 },
    gru: { f1: 0.7751, acc: 88.77 },
    cae: { f1: 0.0355, acc: 36.32 },
    lstm: { f1: 0.7138, acc: 89.37 },
    alfMoe: { f1: 0.8804, acc: 98.93 },
  },
  {
    scenarioId: 'cse-orig-tl1',
    label: 'CSE-CIC-IDS2018 Orig. (TL1)',
    dnn: { f1: 0.8275, acc: 92.33 },
    cnn: { f1: 0.5975, acc: 62.12 },
    gru: { f1: 0.8287, acc: 89.05 },
    cae: { f1: 0.9111, acc: 98.54 },
    lstm: { f1: 0.7826, acc: 89.15 },
    alfMoe: { f1: 0.9405, acc: 98.95 },
  },
  {
    scenarioId: 'cse-corr-tl0',
    label: 'CSE-CIC-IDS2018 Corr. (TL0)',
    dnn: { f1: 0.9029, acc: 99.71 },
    cnn: { f1: 0.8629, acc: 91.49 },
    gru: { f1: 0.9038, acc: 99.04 },
    cae: { f1: 0.7174, acc: 99.42 },
    lstm: { f1: 0.7985, acc: 95.98 },
    alfMoe: { f1: 0.9623, acc: 99.87 },
  },
  {
    scenarioId: 'cse-corr-tl1',
    label: 'CSE-CIC-IDS2018 Corr. (TL1)',
    dnn: { f1: 0.8701, acc: 99.79 },
    cnn: { f1: 0.807, acc: 91.16 },
    gru: { f1: 0.8757, acc: 99.23 },
    cae: { f1: 0.8928, acc: 99.57 },
    lstm: { f1: 0.8352, acc: 96.71 },
    alfMoe: { f1: 0.8917, acc: 99.85 },
  },
]

// Tabela 6 do TCC (Bancada Física Streaming B = 1)
export const realtimeLatencyBreakdown: RealtimeStage[] = [
  {
    stage: 'Pré-processamento CPU',
    component: 'Host CPU (RobustScaler + ln(1+x))',
    latencyMs: '1,82 ms',
    share: '3,2%',
    description: 'Extração do vetor de 73 features pelo plugin NFStream e padronização robusta.',
  },
  {
    stage: 'Inferência Neural ALF-MoE',
    component: 'NVIDIA RTX 4050 6GB (CUDA 12.5)',
    latencyMs: '54,23 ms',
    share: '95,7%',
    description: 'Forward pass concorrente nos 5 especialistas + Gating Network + fusão ALF (1,2 GB VRAM).',
  },
  {
    stage: 'Auditoria e Salvaguarda SIEM',
    component: 'InferenceAuditor (JSON Lines)',
    latencyMs: '0,61 ms',
    share: '1,1%',
    description: 'Aplicação de salvaguardas perimetrais e gravação síncrona de telemetria em JSONL.',
  },
  {
    stage: 'Total Computacional Integrado',
    component: 'Pipeline CPU + GPU + SIEM',
    latencyMs: '56,66 ms',
    share: '100,0%',
    description: 'Vazão sustentada unitária de ~17,6 fluxos/s sem falsos positivos pós-calibração.',
  },
]

export const edaAuditSummary = {
  totalFlows: '16.232.943',
  rawSize: '5,91 GB CSV (~9,8 GB em RAM)',
  totalColumns: 80,
  completeness: '99,9954%',
  benignShare: '83,07% (13,48M)',
  maliciousShare: '16,93% (2,75M · 14 assinaturas)',
  zeroVarianceColumns: [
    'Bwd PSH Flags',
    'Bwd URG Flags',
    'Fwd Byts/b Avg',
    'Fwd Pkts/b Avg',
    'Fwd Blk Rate Avg',
    'Bwd Byts/b Avg',
    'Bwd Pkts/b Avg',
    'Bwd Blk Rate Avg',
  ],
  findings: [
    {
      title: 'Desbalanceamento extremo multi-escala',
      metric: '87 vs. 686.012 fluxos',
      detail:
        'Ataques volumétricos como DDOS attack-HOIC (686.012) e DoS Hulk (461.912) dominam, enquanto SQL Injection (87 fluxos · 0,00054%) e Brute Force - XSS (230 · 0,00142%) seriam apagados sem Focal Loss balanceada.',
    },
    {
      title: 'Micro-fluxos com divisão por zero e clock-skew',
      metric: '95.760 fluxos (0,59%)',
      detail:
        'Registros com Flow Duration == 0 µs produzem 59.721 NaN e 36.039 +Inf em Flow Byts/s e 95.760 +Inf em Flow Pkts/s, além de durações negativas de até −8,28×10¹¹ µs por rollover do CICFlowMeter.',
    },
    {
      title: 'Colinearidade e cauda pesada (Pareto)',
      metric: 'Skewness > 15 · Curtose > 1.000',
      detail:
        'Mais de 70% das métricas seguem distribuições Pareto de cauda pesada e subfluxos têm r = 1,0 com totais globais — fundamentando ln(1+x), RobustScaler e o descarte das 8 colunas de variância zero.',
    },
  ],
}

export const alfDownloads: DownloadArtifact[] = [
  {
    title: 'Trabalho de Conclusão de Curso (PDF)',
    kind: 'PDF · Texto completo',
    size: '7,4 MB',
    description:
      'Documento final apresentado na UEMS (José Carlos da Silva Filho, 2026), com fundamentação matemática, protocolo experimental e resultados completos.',
    href: '/downloads/alf-moe/Jose-Carlos-da-Silva-Filho-TCC-ALF-MoE.pdf',
    downloadName: 'Jose-Carlos-da-Silva-Filho-TCC-ALF-MoE.pdf',
  },
  {
    title: 'Relatório de Auditoria EDA — CSE-CIC-IDS2018 (PDF)',
    kind: 'PDF · Ciência de Dados (16,23M fluxos)',
    size: '4,6 MB',
    description:
      'Análise Exploratória completa sobre 5,91 GB (80 colunas), diagnosticando variância zero, artefatos Inf/NaN, clock-skew e cauda Pareto.',
    href: '/downloads/alf-moe/CSE-CIC-IDS2018-EDA-Report.pdf',
    downloadName: 'CSE-CIC-IDS2018-EDA-Report.pdf',
  },
  {
    title: 'Códigos-fonte do Pipeline & Redes (ZIP)',
    kind: 'ZIP · Python / TensorFlow / NFStream',
    size: '74 KB',
    description:
      'Código modular completo (preprocessing, train, evaluate, inference, domain_features, plugin NFStream e modelos em src/neural/).',
    href: '/downloads/alf-moe/alf-moe-codigos.zip',
    downloadName: 'alf-moe-codigos.zip',
  },
  {
    title: 'Modelo Treinado ALF-MoE (.keras)',
    kind: 'Keras · CSE-CIC-IDS2018 Corr. (TL0)',
    size: '6,5 MB',
    description:
      'Pesos e grafo completo do melhor modelo treinado (99,87% de acurácia e Macro F1 de 0,9623 em 15 classes).',
    href: '/downloads/alf-moe/alf_moe_cse_cic_ids2018_tl0.keras',
    downloadName: 'alf_moe_cse_cic_ids2018_tl0.keras',
  },
  {
    title: 'Arquitetura Serializada (JSON)',
    kind: 'JSON · Topologia Keras',
    size: '67 KB',
    description:
      'Especificação estrutural completa das camadas SliceLayer, 5 especialistas, AttentionRefinement e WeightedSumFusion.',
    href: '/downloads/alf-moe/model_architecture.json',
    downloadName: 'model_architecture.json',
  },
  {
    title: 'Repositório Oficial no GitHub (A.L.E.P.H.)',
    kind: 'GitHub · Código aberto',
    size: 'Repositório',
    description:
      'Histórico completo de experimentos, scripts de amostragem e documentação técnica do projeto.',
    href: 'https://github.com/grejc/A.L.E.P.H.',
    external: true,
  },
]

export const alfBibliography: BibliographyEntry[] = [
  {
    id: 'chandroth2026',
    authors: 'CHANDROTH, J.; STOIAN, G.; DANCIULESCU, D.',
    year: '2026',
    title: 'ALF-MoE: An attention-based learnable fusion of specialized expert networks for accurate traffic classification',
    venue: 'Mathematics, MDPI AG, v. 14, n. 3, p. 525',
    topic: 'MoE & Atenção',
  },
  {
    id: 'jacobs1991',
    authors: 'JACOBS, R. A. et al.',
    year: '1991',
    title: 'Adaptive mixtures of local experts',
    venue: 'Neural Computation, MIT Press, v. 3, n. 1, p. 79–87',
    topic: 'MoE & Atenção',
  },
  {
    id: 'shazeer2017',
    authors: 'SHAZEER, N. et al.',
    year: '2017',
    title: 'Outrageously large neural networks: The sparsely-gated mixture-of-experts layer',
    venue: 'International Conference on Learning Representations (ICLR), p. 1–19',
    topic: 'MoE & Atenção',
  },
  {
    id: 'he2026',
    authors: 'HE, Q.; FU, X.; ZHANG, L.',
    year: '2026',
    title: 'Trafficmoe: Heterogeneity-aware mixture of experts for encrypted traffic classification',
    venue: 'arXiv preprint arXiv:2603.29520',
    topic: 'MoE & Atenção',
  },
  {
    id: 'yang2025',
    authors: 'YANG, X. et al.',
    year: '2025',
    title: 'One-for-all does not work! enhancing vulnerability detection by mixture-of-experts (moe)',
    venue: 'Proceedings of the ACM on Software Engineering, v. 2, n. FSE, p. 446–464',
    topic: 'MoE & Atenção',
  },
  {
    id: 'lin2017',
    authors: 'LIN, T.-Y. et al.',
    year: '2017',
    title: 'Focal loss for dense object detection',
    venue: 'IEEE International Conference on Computer Vision (ICCV), p. 2980–2988',
    topic: 'Otimização & Perdas',
  },
  {
    id: 'guo2017',
    authors: 'GUO, C. et al.',
    year: '2017',
    title: 'On calibration of modern neural networks',
    venue: 'International Conference on Machine Learning (ICML), PMLR, p. 1321–1330',
    topic: 'Otimização & Perdas',
  },
  {
    id: 'aouini2022',
    authors: 'AOUINI, Z.; PEKAR, A.',
    year: '2022',
    title: 'NFStream: A flexible network data analysis framework',
    venue: 'Computer Networks, v. 204, p. 108719',
    topic: 'Datasets & Telemetria',
  },
  {
    id: 'liu2022',
    authors: 'LIU, L. et al.',
    year: '2022',
    title: 'Error prevalence in NIDS datasets: A case study on CIC-IDS-2017 and CSE-CIC-IDS-2018',
    venue: 'IEEE Conference on Communications and Network Security (CNS), p. 254–262',
    topic: 'Datasets & Telemetria',
  },
  {
    id: 'sharafaldin2018',
    authors: 'SHARAFALDIN, I.; LASHKARI, A. H.; GHORBANI, A. A.',
    year: '2018',
    title: 'Toward generating a new intrusion detection dataset and intrusion traffic characterization',
    venue: 'International Conference on Information Systems Security and Privacy (ICISSP)',
    topic: 'Datasets & Telemetria',
  },
  {
    id: 'moustafa2015',
    authors: 'MOUSTAFA, N.; SLAY, J.',
    year: '2015',
    title: 'UNSW-NB15: a comprehensive data set for network intrusion detection systems',
    venue: 'IEEE Military Communications and Information Systems Conference (MilCIS), p. 1–6',
    topic: 'Datasets & Telemetria',
  },
  {
    id: 'sarhan2021',
    authors: 'SARHAN, M. et al.',
    year: '2021',
    title: 'Netflow datasets for machine learning-based network intrusion detection systems',
    venue: 'Lecture Notes of the Institute for Computer Sciences (LNICST), Springer, p. 117–135',
    topic: 'Datasets & Telemetria',
  },
  {
    id: 'sarhan2022',
    authors: 'SARHAN, M.; LAYEGHY, S.; PORTMANN, M.',
    year: '2022',
    title: 'Towards a standard feature set for network intrusion detection system datasets',
    venue: 'Mobile Networks and Applications, Springer, v. 27, n. 1, p. 357–370',
    topic: 'Datasets & Telemetria',
  },
  {
    id: 'neto2023',
    authors: 'NETO, E. C. P. et al.',
    year: '2023',
    title: 'CICIoT2023: A real-time dataset and benchmark for large-scale attacks in IoT environment',
    venue: 'Sensors, MDPI AG, v. 23, n. 13, p. 5941',
    topic: 'Datasets & Telemetria',
  },
  {
    id: 'macia2018',
    authors: 'MACIÁ-FERNÁNDEZ, G. et al.',
    year: '2018',
    title: 'UGR\'16: A new dataset for the evaluation of cyclostationarity-based network IDSs',
    venue: 'Computers & Security, Elsevier BV, v. 73, p. 411–424',
    topic: 'Datasets & Telemetria',
  },
  {
    id: 'cenys2025',
    authors: 'ČENYS, A.; HORA, S. K.; GORANIN, N.',
    year: '2025',
    title: 'Emulation-based dataset EmuIoT-VT for NIDS in IoT systems',
    venue: 'Sensors, MDPI AG, v. 25, n. 16, p. 5077',
    topic: 'Datasets & Telemetria',
  },
  {
    id: 'luay2025',
    authors: 'LUAY, M. et al.',
    year: '2025',
    title: 'Temporal analysis of netflow datasets for network intrusion detection systems',
    venue: 'arXiv preprint arXiv:2503.04404',
    topic: 'Datasets & Telemetria',
  },
  {
    id: 'luay2026',
    authors: 'LUAY, M. et al.',
    year: '2026',
    title: 'Time matters: Temporal netflow features for ML-based network intrusion detection',
    venue: 'IEEE Access, v. 14, p. 66899–66913',
    topic: 'Datasets & Telemetria',
  },
  {
    id: 'borgioli2024',
    authors: 'BORGIOLI, N. et al.',
    year: '2024',
    title: 'A convolutional autoencoder architecture for robust network intrusion detection in embedded systems',
    venue: 'Journal of Systems Architecture, Elsevier BV, v. 156, p. 103283',
    topic: 'NIDS & Deep Learning',
  },
  {
    id: 'cao2022',
    authors: 'CAO, B. et al.',
    year: '2022',
    title: 'Network intrusion detection model based on CNN and GRU',
    venue: 'Applied Sciences, MDPI, v. 12, n. 9, p. 4184',
    topic: 'NIDS & Deep Learning',
  },
  {
    id: 'sasi2025',
    authors: 'SASI, T. et al.',
    year: '2025',
    title: 'An efficient self attention-based 1D-CNN-LSTM network for IoT attack detection and identification using network traffic',
    venue: 'Journal of Information and Intelligence, Elsevier, v. 3, n. 4, p. 375–400',
    topic: 'NIDS & Deep Learning',
  },
  {
    id: 'abreu2022',
    authors: 'ABREU, D.; ABELÉM, A.',
    year: '2022',
    title: 'Sistema híbrido e on-line de detecção e classificação de tráfego malicioso',
    venue: 'Anais do XL Simpósio Brasileiro de Redes de Computadores e Sistemas Distribuídos (SBRC 2022), SBC, p. 322–335',
    topic: 'NIDS & Deep Learning',
  },
  {
    id: 'oliveira2025',
    authors: 'OLIVEIRA, J. A. de; GONÇALVES, V. P.; FILHO, G. P. R.',
    year: '2025',
    title: 'F-NIDS: Sistema de detecção de intrusão baseado em aprendizado federado',
    venue: 'Anais Estendidos do XLIII Simpósio Brasileiro de Redes de Computadores (SBRC 2025), SBC, p. 212–221',
    topic: 'NIDS & Deep Learning',
  },
  {
    id: 'guadarrama2025',
    authors: 'GUADARRAMA, J. C. M. et al.',
    year: '2025',
    title: 'Advanced IDS: a comparative study of datasets and machine learning algorithms for network flow-based intrusion detection systems',
    venue: 'Applied Intelligence',
    topic: 'NIDS & Deep Learning',
  },
  {
    id: 'noor2025',
    authors: 'NOOR, M. H. M.; IGE, A. O.',
    year: '2025',
    title: 'A survey on state-of-the-art deep learning applications and challenges',
    venue: 'Engineering Applications of Artificial Intelligence, Elsevier BV, v. 159, p. 111225',
    topic: 'NIDS & Deep Learning',
  },
  {
    id: 'silva2025',
    authors: 'SILVA, F. C. d.',
    year: '2025',
    title: 'HSAE: Um Autoencoder Híbrido Não Supervisionado para Detecção de Ataques Zero-Day e sua Extensão Ensemble',
    venue: 'Dissertação de Mestrado — Universidade Federal de Pernambuco (UFPE)',
    topic: 'NIDS & Deep Learning',
  },
  {
    id: 'souza2023',
    authors: 'SOUZA, C. A. d.',
    year: '2023',
    title: 'Detecção e prevenção de intrusão em computação de nevoeiro e Internet das Coisas',
    venue: 'Tese de Doutorado — Universidade Federal de Santa Catarina (UFSC)',
    topic: 'NIDS & Deep Learning',
  },
  {
    id: 'wang2023',
    authors: 'WANG, Y.-C.; HOUNG, Y.-C.; LIN, H.-X.',
    year: '2023',
    title: 'Network anomaly intrusion detection based on deep learning approach',
    venue: 'Sensors, MDPI, v. 23, n. 4, p. 2171',
    topic: 'NIDS & Deep Learning',
  },
  {
    id: 'sainis2018',
    authors: 'SAINIS, N.; SRIVASTAVA, D.; SINGH, R.',
    year: '2018',
    title: 'Feature classification and outlier detection to increased accuracy in intrusion detection system',
    venue: 'International Journal of Applied Engineering Research, v. 13, n. 10, p. 7249–7255',
    topic: 'NIDS & Deep Learning',
  },
  {
    id: 'dari2024',
    authors: 'DARI, S. S. et al.',
    year: '2024',
    title: 'Neural networks and cyber resilience: Deep insights into AI architectures for robust security framework',
    venue: 'Journal of Electrical Systems, v. 19, n. 3, p. 78–95',
    topic: 'NIDS & Deep Learning',
  },
  {
    id: 'jada2024',
    authors: 'JADA, I.; MAYAYISE, T. O.',
    year: '2024',
    title: 'The impact of artificial intelligence on organisational cyber security: An outcome of a systematic literature review',
    venue: 'Data and Information Management, Elsevier BV, v. 8, n. 2, p. 100063',
    topic: 'Sistemas & Segurança',
  },
  {
    id: 'chen2025',
    authors: 'CHEN, Y. et al.',
    year: '2025',
    title: 'P4-NIDS: High-performance network monitoring and intrusion detection in P4',
    venue: 'Lecture Notes in Networks and Systems, Springer Nature Switzerland, p. 355–373',
    topic: 'Sistemas & Segurança',
  },
  {
    id: 'mohammadian2024',
    authors: 'MOHAMMADIAN, H.; LASHKARI, A. H.; GHORBANI, A. A.',
    year: '2024',
    title: 'Poisoning and evasion: Deep learning-based NIDS under adversarial attacks',
    venue: 'IEEE 21st Annual International Conference on Privacy, Security and Trust (PST), p. 1–10',
    topic: 'Sistemas & Segurança',
  },
  {
    id: 'phan2026',
    authors: 'PHAN, T. V.; NGUYEN, T. G.; BAUSCHERT, T.',
    year: '2026',
    title: 'DeepStage: Learning autonomous defense policies against multi-stage APT campaigns',
    venue: 'arXiv preprint arXiv:2603.16969',
    topic: 'Sistemas & Segurança',
  },
  {
    id: 'ferraz2025',
    authors: 'FERRAZ, Á. L. R. et al.',
    year: '2025',
    title: 'The procedural semantics gap in structured CTI: A measurement-driven STIX analysis for APT emulation',
    venue: 'arXiv preprint arXiv:2512.12078',
    topic: 'Sistemas & Segurança',
  },
  {
    id: 'orbinato2024',
    authors: 'ORBINATO, V. et al.',
    year: '2024',
    title: 'Laccolith: Hypervisor-based adversary emulation with anti-detection',
    venue: 'IEEE Transactions on Dependable and Secure Computing, v. 21, n. 6, p. 5374–5387',
    topic: 'Sistemas & Segurança',
  },
  {
    id: 'dreyer2018',
    authors: 'DREYER, P. A. et al.',
    year: '2018',
    title: 'Estimating the Global Cost of Cyber Risk: Methodology and Examples',
    venue: 'RAND Corporation',
    topic: 'Sistemas & Segurança',
  },
  {
    id: 'kaur2016',
    authors: 'KAUR, D.; KAUR, P.',
    year: '2016',
    title: 'Empirical analysis of web attacks',
    venue: 'Procedia Computer Science, Elsevier BV, v. 78, p. 298–306',
    topic: 'Sistemas & Segurança',
  },
  {
    id: 'sharif2022',
    authors: 'SHARIF, M. H. U.',
    year: '2022',
    title: 'Web attacks analysis and mitigation techniques',
    venue: 'International Journal of Engineering Research & Technology (IJERT), v. 11, n. 02',
    topic: 'Sistemas & Segurança',
  },
]
