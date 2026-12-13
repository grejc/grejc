import { useState } from 'react'
import { motion } from 'motion/react'
import { chordNodes, disTorrentFiles } from '../../data/disTorrent'

export function ChordRingSimulator() {
  const [selectedFileId, setSelectedFileId] = useState(disTorrentFiles[0].id)
  const [leaderDown, setLeaderDown] = useState(false)
  const [istSynced, setIstSynced] = useState(false)

  const selectedFile =
    disTorrentFiles.find((f) => f.id === selectedFileId) ?? disTorrentFiles[0]

  const isSp6Failed = leaderDown && !istSynced
  const activeLeaderId = leaderDown ? 'SP5' : 'SP6'

  const getNodeStatus = (id: string) => {
    if (isSp6Failed && id === 'SP6') return 'FAILED (Gossip SWIM)'
    if (leaderDown && istSynced && id === 'SP6') return 'ACTIVE (Reintegrado via IST)'
    if (id === activeLeaderId) return 'Coordenador (Bully)'
    return 'ALIVE'
  }

  const getNodeCoords = (angleDeg: number) => {
    const rad = (angleDeg * Math.PI) / 180
    return {
      x: 180 + Math.cos(rad) * 118,
      y: 155 + Math.sin(rad) * 118,
    }
  }

  // Na queda de SP6, o anel Chord encaminha para o sucessor e réplica imediata SP1
  const effectiveHops = selectedFile.lookupHops.map((hop) =>
    isSp6Failed && hop === 'SP6' ? 'SP1' : hop,
  )

  return (
    <section className="page-section section-wrap" id="simulador-chord">
      <div className="section-heading">
        <div>
          <p className="eyebrow">01 — Simulador Interativo · DHT-Chord + Bully + IST</p>
          <h2>Anel de Super Peers, roteamento O(log N) e tolerância a falhas</h2>
        </div>
        <p>
          Escolha um arquivo indexado ou simule a queda de SP6 para observar a
          detecção via Gossip SWIM, eleição Bully (SP5), failover no sucessor
          Chord e recuperação delta por IST.
        </p>
      </div>

      <div className="boruvka-controls">
        <div className="boruvka-pass-pills" role="group" aria-label="Selecionar arquivo no swarm">
          {disTorrentFiles.map((file) => (
            <button
              key={file.id}
              type="button"
              aria-pressed={selectedFileId === file.id}
              className={`mini-tab-btn ${selectedFileId === file.id ? 'is-active' : ''}`}
              onClick={() => setSelectedFileId(file.id)}
            >
              {file.filename}
            </button>
          ))}
        </div>

        <div className="boruvka-playback">
          <button
            type="button"
            className={`mini-tab-btn ${leaderDown ? 'is-active' : ''}`}
            onClick={() => {
              setLeaderDown((prev) => !prev)
              setIstSynced(false)
            }}
          >
            {leaderDown ? 'Restaurar cenário inicial (SP6)' : 'Simular queda do Coordenador (SP6)'}
          </button>
          {leaderDown && (
            <button
              type="button"
              className={`mini-tab-btn ${istSynced ? 'is-active' : ''}`}
              disabled={istSynced}
              onClick={() => setIstSynced(true)}
            >
              {istSynced ? 'IST Delta Sincronizado ✓' : 'Executar IST Delta Sync'}
            </button>
          )}
        </div>
      </div>

      <div className="boruvka-grid">
        <div className="boruvka-canvas-card">
          <div className="boruvka-canvas-top">
            <span>Anel Chord 256-bit (Lab 1 ↔ Lab 2)</span>
            <span>Coordenador atual: {activeLeaderId}</span>
          </div>

          <svg viewBox="0 0 360 310" className="boruvka-svg" aria-label="Diagrama interativo do anel Chord DisTorrent">
            <circle
              cx="180"
              cy="155"
              r="118"
              fill="none"
              stroke="rgba(182, 142, 255, 0.25)"
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />

            {/* Lookup hops */}
            {effectiveHops.slice(0, -1).map((fromId, idx) => {
              const toId = effectiveHops[idx + 1]
              const fromNode = chordNodes.find((n) => n.id === fromId)
              const toNode = chordNodes.find((n) => n.id === toId)
              if (!fromNode || !toNode) return null
              const a = getNodeCoords(fromNode.angleDeg)
              const b = getNodeCoords(toNode.angleDeg)
              return (
                <line
                  key={`${fromId}-${toId}`}
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke="#78c7e3"
                  strokeWidth="2.4"
                />
              )
            })}

            {chordNodes.map((node) => {
              const pos = getNodeCoords(node.angleDeg)
              const isFailed = isSp6Failed && node.id === 'SP6'
              const isLeader = node.id === activeLeaderId
              const isReplica = selectedFile.replicas.includes(node.id)
              const fill = isFailed
                ? '#d96b88'
                : isLeader
                  ? '#82d4c2'
                  : isReplica
                    ? '#b68eff'
                    : '#5a5075'

              return (
                <g key={node.id}>
                  <circle
                    cx={pos.x}
                    cy={pos.y}
                    r={isLeader ? 14 : 11}
                    fill={fill}
                    stroke={isReplica && !isFailed ? '#ffffff' : 'none'}
                    strokeWidth="1.5"
                  />
                  <text
                    x={pos.x}
                    y={pos.y + 4}
                    fill="#08070d"
                    fontSize="9.5"
                    fontWeight="700"
                    textAnchor="middle"
                  >
                    {node.id}
                  </text>
                  <text
                    x={pos.x}
                    y={pos.y + (pos.y < 155 ? -18 : 24)}
                    fill="#c2bad0"
                    fontSize="9"
                    textAnchor="middle"
                  >
                    {node.lab} · {node.nodeIdHex}
                  </text>
                </g>
              )
            })}

            <text x="180" y="148" fill="#e9e3ef" fontSize="11" textAnchor="middle">
              {selectedFile.filename}
            </text>
            <text x="180" y="165" fill="#78c7e3" fontSize="9.5" textAnchor="middle">
              ObjectID {selectedFile.objectIdHex}
            </text>
          </svg>

          <div className="chart-legend">
            <span><i className="flow-legend-dot is-cyan" /> Saltos Finger Table ({effectiveHops.join(' → ')})</span>
            <span><i className="flow-legend-dot is-violet" /> Réplicas RF=3</span>
          </div>
        </div>

        <div className="boruvka-metrics-card">
          <div className="boruvka-stat-row">
            <div>
              <span className="panel-label">Arquivo &amp; Chunks (4 MiB)</span>
              <strong>{selectedFile.sizeLabel} ({selectedFile.chunks} chunks)</strong>
            </div>
            <div>
              <span className="panel-label">Compressão LZ4 paralela</span>
              <strong>{selectedFile.lz4Ratio}</strong>
            </div>
          </div>

          <div className="boruvka-compression">
            <span className="panel-label">Fontes no Swarm (Prioridade [P2P] → [SP])</span>
            <p className="memory-desc">
              Seeder ativo: <strong>{selectedFile.p2pSeeder}</strong> · Réplicas em
              Super Peers:{' '}
              <strong>
                {selectedFile.replicas
                  .map((r) => {
                    if (isSp6Failed && r === 'SP6') return 'SP6 (falhou · sucessor Chord SP1)'
                    if (leaderDown && istSynced && r === 'SP6') return 'SP6 (recuperado via IST)'
                    return r
                  })
                  .join(', ')}
              </strong>
            </p>
          </div>

          <div className="lfu-grid">
            <div className="lfu-card">
              <span>LFU · METADATA</span>
              <strong>HIT (2PC Commit)</strong>
            </div>
            <div className="lfu-card">
              <span>LFU · LOOKUP</span>
              <strong>{effectiveHops.length - 1} saltos O(log N)</strong>
            </div>
            <div className="lfu-card">
              <span>LFU · FINGER</span>
              <strong>{isSp6Failed ? 'Auto-curado (SP1)' : 'Ativo'}</strong>
            </div>
            <div className="lfu-card">
              <span>LFU · ROUTING</span>
              <strong>
                {isSp6Failed
                  ? 'Invalidado p/ failover'
                  : leaderDown && istSynced
                    ? 'Sincronizado (IST)'
                    : 'Swarm cacheado'}
              </strong>
            </div>
          </div>

          <motion.div
            key={`${leaderDown}-${istSynced}`}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className="boruvka-discarded"
          >
            <span>
              Estado de <code>SP6</code>: <strong>{getNodeStatus('SP6')}</strong> · Estado de{' '}
              <code>SP5</code>: <strong>{getNodeStatus('SP5')}</strong>
            </span>
            <span>
              {leaderDown
                ? istSynced
                  ? 'SP6 reingressou no anel e recebeu apenas os deltas de log SMR via ist_boot_worker_thread (SP5 segue como coordenador Bully).'
                  : 'Gossip detectou timeout (15 s), Bully elegeu SP5 e chord_on_node_failed redirecionou o sucessor de SP6 para SP1.'
                : 'Anel estável entre Lab 1 e Lab 2; consenso 2PC com Write-Ahead Log operando normalmente.'}
            </span>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
