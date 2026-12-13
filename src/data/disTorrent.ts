export type ChordNodeInfo = {
  id: string
  label: string
  lab: 'Lab 1' | 'Lab 2'
  endpoint: string
  nodeIdHex: string
  angleDeg: number
  isInitialLeader?: boolean
}

export type DisTorrentFileSample = {
  id: string
  filename: string
  sizeLabel: string
  chunks: number
  objectIdHex: string
  ownerId: string
  lookupHops: string[]
  replicas: string[]
  p2pSeeder: string
  lz4Ratio: string
}

export type DisTorrentLayer = {
  checkpoint: string
  title: string
  subtitle: string
  description: string
  primitives: string[]
}

export const disTorrentOverview = {
  language: 'C99 / POSIX',
  dht: 'DHT-Chord 256-bit (SHA-256)',
  chunkSize: '4 MiB + LZ4 paralelo',
  lz4Throughput: '4–6 GB/s',
  replication: 'RF = 3 + P2P Seeder',
  warnings: '0 warnings (-Wall -Wextra -O2)',
}

export const chordNodes: ChordNodeInfo[] = [
  {
    id: 'SP1',
    label: 'Super Peer 1',
    lab: 'Lab 1',
    endpoint: '10.10.1.11:5101',
    nodeIdHex: '1A4F…90C2',
    angleDeg: -90,
  },
  {
    id: 'SP2',
    label: 'Super Peer 2',
    lab: 'Lab 1',
    endpoint: '10.10.1.12:5101',
    nodeIdHex: '4C81…1E09',
    angleDeg: -30,
  },
  {
    id: 'SP3',
    label: 'Super Peer 3',
    lab: 'Lab 1',
    endpoint: '10.10.1.13:5101',
    nodeIdHex: '7B03…AA44',
    angleDeg: 30,
  },
  {
    id: 'SP4',
    label: 'Super Peer 4',
    lab: 'Lab 2',
    endpoint: '10.20.2.21:5101',
    nodeIdHex: 'A912…55D1',
    angleDeg: 90,
  },
  {
    id: 'SP5',
    label: 'Super Peer 5',
    lab: 'Lab 2',
    endpoint: '10.20.2.22:5101',
    nodeIdHex: 'D3E7…82B0',
    angleDeg: 150,
  },
  {
    id: 'SP6',
    label: 'Super Peer 6 (Maior ID)',
    lab: 'Lab 2',
    endpoint: '10.20.2.23:5101',
    nodeIdHex: 'F8C0…FE19',
    angleDeg: 210,
    isInitialLeader: true,
  },
]

export const disTorrentFiles: DisTorrentFileSample[] = [
  {
    id: 'doc-a',
    filename: 'relatorio_redes.pdf',
    sizeLabel: '12,0 MiB',
    chunks: 3,
    objectIdHex: '8C21…49FA',
    ownerId: 'SP4',
    lookupHops: ['SP1', 'SP3', 'SP4'],
    replicas: ['SP4', 'SP5', 'SP6'],
    p2pSeeder: 'PEER_6201 (Lab 1)',
    lz4Ratio: '2,4× (4,8 GB/s)',
  },
  {
    id: 'doc-b',
    filename: 'documento_b.pdf',
    sizeLabel: '24,0 MiB',
    chunks: 6,
    objectIdHex: 'E104…B73D',
    ownerId: 'SP6',
    lookupHops: ['SP2', 'SP4', 'SP6'],
    replicas: ['SP6', 'SP1', 'SP2'],
    p2pSeeder: 'PEER_6202 (Lab 2)',
    lz4Ratio: '2,1× (5,4 GB/s)',
  },
  {
    id: 'doc-c',
    filename: 'documento_c.pdf',
    sizeLabel: '36,0 MiB',
    chunks: 9,
    objectIdHex: '3D90…02EC',
    ownerId: 'SP2',
    lookupHops: ['SP5', 'SP1', 'SP2'],
    replicas: ['SP2', 'SP3', 'SP4'],
    p2pSeeder: 'PEER_6201 (Lab 1)',
    lz4Ratio: '2,7× (5,1 GB/s)',
  },
]

export const disTorrentLayers: DisTorrentLayer[] = [
  {
    checkpoint: 'C1 · Framing Binário',
    title: 'Protocolo TCP/IP Determinístico',
    subtitle: 'MessageHeader + CRC32 + Network Byte Order',
    description:
      'Framing binário explícito sobre sockets POSIX com cabeçalho fixo (magic, version, msg_type, transaction_id, payload_size, checksum CRC32), leitura/escrita completas (send_all/recv_all) e imunidade a SIGPIPE.',
    primitives: ['MessageHeader', 'CRC32 frame', 'send_all / recv_all'],
  },
  {
    checkpoint: 'C2 · Storage & LZ4',
    title: 'Chunks de 4 MiB, SHA-256 & LZ4 Paralelo',
    subtitle: 'Pool de threads POSIX (4–6 GB/s) + pwrite() atômico',
    description:
      'Particionamento determinístico em blocos de 4 MiB comprimidos em lote por threads pthread com LZ4, gravados com pwrite() thread-safe e commit atômico via arquivo temporário + rename().',
    primitives: ['Chunks 4 MiB', 'LZ4 pthread pool', 'SHA-256 por bloco e arquivo'],
  },
  {
    checkpoint: 'C3 · DHT-Chord & Gossip',
    title: 'Anel Lógico O(log N) & Detecção SWIM',
    subtitle: 'Finger Table (256 entradas) + Auto-cura entre sub-redes',
    description:
      'Roteamento multi-hop iterativo sobre SHA-256 (0 → 2²⁵⁶−1), descoberta automática da rota IP LAN (network_get_route_ip), heartbeats periódicos e ciclo ALIVE → SUSPECT → FAILED → REMOVED.',
    primitives: ['Finger Table 256', 'Gossip SWIM', 'chord_worker_thread'],
  },
  {
    checkpoint: 'C4 · Bully & SMR',
    title: 'Eleição Dinâmica e Máquina de Estados Replicada',
    subtitle: 'Coordenador automático sem hardcode + log determinístico',
    description:
      'Se nenhum coordenador for fixado no .conf, após 3 s de boot os Super Peers elegem automaticamente o maior NodeID pelo algoritmo Bully, replicando entradas ordenadas por LogIndex e TransactionID 128-bit.',
    primitives: ['Bully (maior NodeID)', 'SMR LogIndex', 'Reintegração de líder'],
  },
  {
    checkpoint: 'C5 · 2PC, IST & LFU',
    title: 'Consenso Atômico, Delta Sync & Cache LFU',
    subtitle: 'Two-Phase Commit + WAL + 4 partições LFU em tempo real',
    description:
      'Alterações de metadados passam por votação PREPARE / COMMIT / ABORT com Write-Ahead Log. Nós reiniciados recuperam apenas deltas via IST, enquanto 4 partições LFU (METADATA, LOOKUP, FINGER, ROUTING) aceleram consultas.',
    primitives: ['2PC + WAL', 'IST incremental', 'Cache LFU (4 partições)'],
  },
  {
    checkpoint: 'C6 · P2P Híbrido Multi-Lab',
    title: 'Swarm Tracker, RF=3, Seeder P2P & Failover',
    subtitle: 'Mesma porta em hosts distintos + proxy remoto anti-loop',
    description:
      'Unificação em ambiente real entre dois laboratórios: prioridade para Peers P2P antes de Super Peers no MSG_SWARM_LIST, busca sob demanda anti-loop (seq_num=888), desacoplamento anti-deadlock AB-BA e failover transparente.',
    primitives: ['noderef_same_endpoint', 'Swarm RF=3', 'Proxy anti-loop 888'],
  },
]

export const disTorrentMultiLabHighlights = [
  {
    title: 'Mesma porta TCP em hosts distintos',
    detail:
      'Substituição de comparações port == my_port por noderef_same_endpoint(ip1, p1, ip2, p2) em Bully, SMR, 2PC e Swarm, permitindo rodar múltiplos daemons na porta 5101 entre laboratórios ou via --bind-ip.',
  },
  {
    title: 'Auto-detecção de IP Cross-LAN',
    detail:
      'network_resolve_ip consulta a rota kernel até o seed remoto (network_get_route_ip) antes do fallback, evitando anunciar interfaces virtuais como docker0 ou tun0.',
  },
  {
    title: 'Zero deadlocks e teardown seguro',
    detail:
      'collect_alive_superpeers libera chord.lock antes de consultar membership.lock (eliminando inversão AB-BA) e aguarda workers pthread_cond_wait antes de destruir contextos.',
  },
]

export const disTorrentDownloads = [
  {
    title: 'Relatório Técnico Checkpoint 6 (PDF)',
    kind: 'PDF · Integração C1–C6',
    size: '324 KB',
    description:
      'Documentação completa da arquitetura híbrida, decisões multi-máquina, partições LFU, TransferState e comandos CLI.',
    href: '/downloads/distorrent/DisTorrent-Checkpoint-6-Integracao.pdf',
    downloadName: 'DisTorrent-Checkpoint-6-Integracao.pdf',
  },
  {
    title: 'Código-fonte Completo DisTorrent (ZIP)',
    kind: 'ZIP · C99 / POSIX / Testes',
    size: '718 KB',
    description:
      'Inclui src/ (chord, gossip, bully, 2PC, SMR, IST, cache LFU, storage LZ4/SHA-256), Makefile e suíte de testes C1–C6.',
    href: '/downloads/distorrent/distorrent-codigo-fonte.zip',
    downloadName: 'distorrent-codigo-fonte.zip',
  },
]
