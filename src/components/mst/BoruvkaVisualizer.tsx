import { useEffect, useMemo, useState } from 'react'
import { motion } from 'motion/react'
import { boruvkaPasses } from '../../data/mstHpc'

type GraphVertex = {
  id: number
  label: string
  x: number
  y: number
}

type GraphEdge = {
  id: number
  src: number
  dst: number
  w: number
  curveOffset?: number
}

type EdgeVisualState = 'candidate' | 'selected' | 'mst' | 'discarded'

type BoruvkaStepSnapshot = {
  stepIndex: number
  round: number
  phaseTitle: string
  description: string
  componentRoots: number[]
  componentCount: number
  edgeStates: EdgeVisualState[]
  mstEdgeCount: number
  mstWeight: number
  discardedCount: number
  denseVectorSize: number
}

const VERTICES: GraphVertex[] = [
  { id: 0, label: 'v0', x: 56, y: 42 },
  { id: 1, label: 'v1', x: 158, y: 42 },
  { id: 2, label: 'v2', x: 262, y: 42 },
  { id: 3, label: 'v3', x: 364, y: 42 },
  { id: 4, label: 'v4', x: 56, y: 130 },
  { id: 5, label: 'v5', x: 158, y: 130 },
  { id: 6, label: 'v6', x: 262, y: 130 },
  { id: 7, label: 'v7', x: 364, y: 130 },
  { id: 8, label: 'v8', x: 56, y: 218 },
  { id: 9, label: 'v9', x: 158, y: 218 },
  { id: 10, label: 'v10', x: 262, y: 218 },
  { id: 11, label: 'v11', x: 364, y: 218 },
]

const EDGES: GraphEdge[] = [
  { id: 0, src: 0, dst: 1, w: 2 },
  { id: 1, src: 1, dst: 5, w: 4 },
  { id: 2, src: 0, dst: 4, w: 15 },
  { id: 3, src: 4, dst: 8, w: 1 },
  { id: 4, src: 8, dst: 9, w: 5 },
  { id: 5, src: 4, dst: 5, w: 14 },
  { id: 6, src: 5, dst: 9, w: 13 },
  { id: 7, src: 1, dst: 2, w: 16 },
  { id: 8, src: 5, dst: 6, w: 8 },
  { id: 9, src: 9, dst: 10, w: 12 },
  { id: 10, src: 2, dst: 6, w: 3 },
  { id: 11, src: 2, dst: 3, w: 6 },
  { id: 12, src: 3, dst: 7, w: 19 },
  { id: 13, src: 6, dst: 7, w: 7 },
  { id: 14, src: 6, dst: 10, w: 17 },
  { id: 15, src: 7, dst: 11, w: 18 },
  { id: 16, src: 10, dst: 11, w: 10 },
  { id: 17, src: 0, dst: 5, w: 20, curveOffset: -22 },
  { id: 18, src: 6, dst: 11, w: 21, curveOffset: 22 },
]

const COMPONENT_PALETTE = [
  '#b68eff',
  '#78c7e3',
  '#82d4c2',
  '#f0b87a',
  '#ec9fc8',
  '#a4b9ff',
  '#d7beff',
  '#9be3d2',
  '#c9c4ff',
  '#f4cc92',
  '#8fd8f2',
  '#c2a6ff',
] as const

function preferableOver(candidate: GraphEdge, current: GraphEdge | null): boolean {
  if (!current) return true
  if (candidate.w !== current.w) return candidate.w < current.w
  const cs = Math.min(candidate.src, candidate.dst)
  const cd = Math.max(candidate.src, candidate.dst)
  const os = Math.min(current.src, current.dst)
  const od = Math.max(current.src, current.dst)
  return cs < os || (cs === os && cd < od)
}

function computeBoruvkaSteps(): BoruvkaStepSnapshot[] {
  const parent = VERTICES.map((v) => v.id)
  const find = (x: number): number => {
    let root = x
    while (parent[root] !== root) root = parent[root]
    let curr = x
    while (curr !== root) {
      const next = parent[curr]
      parent[curr] = root
      curr = next
    }
    return root
  }

  const inMst = new Set<number>()
  const discarded = new Set<number>()
  let mstWeight = 0

  const getRootsSnapshot = () => VERTICES.map((v) => find(v.id))
  const countComponents = (roots: number[]) => new Set(roots).size

  const buildEdgeStates = (selectedIds: Set<number>): EdgeVisualState[] =>
    EDGES.map((e) => {
      if (inMst.has(e.id)) return 'mst'
      if (selectedIds.has(e.id)) return 'selected'
      if (discarded.has(e.id)) return 'discarded'
      return 'candidate'
    })

  const steps: BoruvkaStepSnapshot[] = []
  const initialRoots = getRootsSnapshot()

  steps.push({
    stepIndex: 0,
    round: 0,
    phaseTitle: 'Estado Inicial · 12 componentes isolados',
    description:
      'Cada vértice inicia como seu próprio componente (12 raízes ativas) com 19 arestas ponderadas candidatas.',
    componentRoots: initialRoots,
    componentCount: 12,
    edgeStates: buildEdgeStates(new Set()),
    mstEdgeCount: 0,
    mstWeight: 0,
    discardedCount: 0,
    denseVectorSize: 12,
  })

  let round = 1
  while (countComponents(getRootsSnapshot()) > 1 && round <= 6) {
    const rootsBefore = getRootsSnapshot()
    const activeSet = new Set(rootsBefore)
    const denseSize = activeSet.size

    // Fase 1: Filtragem local de ciclos intra-componente e escolha da melhor aresta por componente
    const bestPerRoot = new Map<number, GraphEdge>()
    for (const edge of EDGES) {
      if (inMst.has(edge.id) || discarded.has(edge.id)) continue
      const rSrc = find(edge.src)
      const rDst = find(edge.dst)
      if (rSrc === rDst) {
        discarded.add(edge.id)
        continue
      }
      const prevSrc = bestPerRoot.get(rSrc) ?? null
      if (preferableOver(edge, prevSrc)) {
        bestPerRoot.set(rSrc, edge)
      }
      const prevDst = bestPerRoot.get(rDst) ?? null
      if (preferableOver(edge, prevDst)) {
        bestPerRoot.set(rDst, edge)
      }
    }

    const selectedThisRound = new Set<number>()
    for (const edge of bestPerRoot.values()) {
      selectedThisRound.add(edge.id)
    }

    steps.push({
      stepIndex: steps.length,
      round,
      phaseTitle: `Rodada ${round} · Fases 0–2 (Eleição Paralela + Allreduce)`,
      description: `Mapa Denso comprime para ${denseSize} componentes ativos. Cada componente escolhe simultaneamente sua aresta de saída de menor peso.`,
      componentRoots: rootsBefore,
      componentCount: denseSize,
      edgeStates: buildEdgeStates(selectedThisRound),
      mstEdgeCount: inMst.size,
      mstWeight,
      discardedCount: discarded.size,
      denseVectorSize: denseSize,
    })

    // Fase 3: União paralela das arestas escolhidas
    for (const edgeId of selectedThisRound) {
      const edge = EDGES[edgeId]
      const rSrc = find(edge.src)
      const rDst = find(edge.dst)
      if (rSrc !== rDst) {
        parent[rDst] = rSrc
        inMst.add(edge.id)
        mstWeight += edge.w
      }
    }

    // Marca arestas internas após a união (como a Fase 1 da passagem seguinte)
    for (const edge of EDGES) {
      if (!inMst.has(edge.id) && !discarded.has(edge.id)) {
        if (find(edge.src) === find(edge.dst)) {
          discarded.add(edge.id)
        }
      }
    }

    const rootsAfter = getRootsSnapshot()
    const remaining = countComponents(rootsAfter)

    steps.push({
      stepIndex: steps.length,
      round,
      phaseTitle:
        remaining === 1
          ? `Rodada ${round} · Fase 3 (Árvore Geradora Mínima Completa)`
          : `Rodada ${round} · Fase 3 (União & Compactação In-Place)`,
      description:
        remaining === 1
          ? `Convergência determinística em 1 componente conexo: ${inMst.size} arestas na MST (peso total ${mstWeight}) e ${discarded.size} ciclos descartados.`
          : `Componentes contraídos de ${denseSize} para ${remaining}. Arestas internas aos novos grupos são descartadas in-place.`,
      componentRoots: rootsAfter,
      componentCount: remaining,
      edgeStates: buildEdgeStates(new Set()),
      mstEdgeCount: inMst.size,
      mstWeight,
      discardedCount: discarded.size,
      denseVectorSize: remaining,
    })

    round += 1
  }

  return steps
}

export function BoruvkaVisualizer() {
  const steps = useMemo(() => computeBoruvkaSteps(), [])
  const [stepIndex, setStepIndex] = useState(0)
  const [clusterPassIdx, setClusterPassIdx] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)

  useEffect(() => {
    if (!isPlaying) return
    if (stepIndex >= steps.length - 1) {
      setIsPlaying(false)
      return
    }
    const timer = window.setTimeout(() => {
      setStepIndex((prev) => Math.min(steps.length - 1, prev + 1))
    }, 1500)
    return () => window.clearTimeout(timer)
  }, [isPlaying, stepIndex, steps.length])

  const currentStep = steps[stepIndex] ?? steps[0]
  const currentPass = boruvkaPasses[clusterPassIdx] ?? boruvkaPasses[0]
  const compressionRatio = (1 - currentPass.activeComponents / 10000000) * 100
  const compressionFormatted =
    compressionRatio >= 99.99 && compressionRatio < 100
      ? compressionRatio.toFixed(4)
      : compressionRatio.toFixed(2)

  // Mapeia cada raiz para um índice de cor estável (0..11)
  const rootColorMap = useMemo(() => {
    const uniqueRoots = Array.from(new Set(currentStep.componentRoots)).sort((a, b) => a - b)
    const map = new Map<number, string>()
    uniqueRoots.forEach((root) => {
      map.set(root, COMPONENT_PALETTE[root % COMPONENT_PALETTE.length])
    })
    return map
  }, [currentStep.componentRoots])

  return (
    <section className="page-section section-wrap" id="simulador-boruvka">
      <div className="section-heading">
        <div>
          <p className="eyebrow">03 — Execução Real do Algoritmo de Borůvka</p>
          <h2>Contração paralela passo a passo + telemetria de 10M vértices</h2>
        </div>
        <p>
          À esquerda, o Algoritmo de Borůvka real executado com Union-Find e
          desempate <code>preferable_over</code> (12 → 4 → 2 → 1). À direita, as
          8 passagens reais medidas no cluster de 16 nós (<code>rank0_of_16.log</code>).
        </p>
      </div>

      <div className="boruvka-grid">
        {/* Esquerda: Grafo real com pesos e contração exata */}
        <div className="boruvka-canvas-card">
          <div className="boruvka-canvas-top">
            <span>{currentStep.phaseTitle}</span>
            <span>{currentStep.componentCount} comp.</span>
          </div>

          <div className="boruvka-playback boruvka-step-bar">
            <button
              type="button"
              className="mini-tab-btn"
              disabled={stepIndex === 0}
              onClick={() => {
                setIsPlaying(false)
                setStepIndex((prev) => Math.max(0, prev - 1))
              }}
            >
              ← Anterior
            </button>
            <button
              type="button"
              className="mini-tab-btn is-active"
              onClick={() => {
                if (stepIndex === steps.length - 1) {
                  setStepIndex(0)
                }
                setIsPlaying((prev) => !prev)
              }}
            >
              {isPlaying ? 'Pausar' : 'Animar contração'}
            </button>
            <button
              type="button"
              className="mini-tab-btn"
              disabled={stepIndex === steps.length - 1}
              onClick={() => {
                setIsPlaying(false)
                setStepIndex((prev) => Math.min(steps.length - 1, prev + 1))
              }}
            >
              Próxima →
            </button>
          </div>

          <svg
            viewBox="0 0 420 260"
            className="boruvka-svg"
            aria-label={currentStep.phaseTitle}
          >
            {EDGES.map((edge) => {
              const a = VERTICES[edge.src]
              const b = VERTICES[edge.dst]
              const state = currentStep.edgeStates[edge.id]
              const mx = (a.x + b.x) / 2
              const my = (a.y + b.y) / 2
              const curve = edge.curveOffset ?? 0
              const pathD = curve
                ? `M ${a.x} ${a.y} Q ${mx + curve} ${my + curve} ${b.x} ${b.y}`
                : `M ${a.x} ${a.y} L ${b.x} ${b.y}`
              const labelX = curve ? mx + curve * 0.55 : mx
              const labelY = curve ? my + curve * 0.55 : my

              const stroke =
                state === 'mst'
                  ? '#82d4c2'
                  : state === 'selected'
                    ? '#78c7e3'
                    : state === 'discarded'
                      ? '#d96b88'
                      : 'rgba(182, 142, 255, 0.28)'
              const strokeWidth =
                state === 'mst' ? 3 : state === 'selected' ? 3.2 : 1.2
              const opacity = state === 'discarded' ? 0.24 : 1

              return (
                <g key={edge.id} style={{ opacity }}>
                  <motion.path
                    d={pathD}
                    fill="none"
                    stroke={stroke}
                    strokeWidth={strokeWidth}
                    strokeDasharray={state === 'discarded' ? '4 4' : undefined}
                    initial={false}
                    animate={{ stroke, strokeWidth }}
                    transition={{ duration: 0.3 }}
                  />
                  <rect
                    x={labelX - 9}
                    y={labelY - 8}
                    width="18"
                    height="15"
                    rx="3"
                    fill="#090711"
                    stroke={
                      state === 'mst' || state === 'selected' ? stroke : 'rgba(190,164,235,0.18)'
                    }
                    strokeWidth="0.8"
                  />
                  <text
                    x={labelX}
                    y={labelY + 3}
                    fill={
                      state === 'mst'
                        ? '#b4efe2'
                        : state === 'selected'
                          ? '#bcecff'
                          : '#b4acc4'
                    }
                    fontSize="8.5"
                    fontWeight={state === 'mst' || state === 'selected' ? '700' : '400'}
                    textAnchor="middle"
                  >
                    {edge.w}
                  </text>
                </g>
              )
            })}

            {VERTICES.map((vertex) => {
              const root = currentStep.componentRoots[vertex.id]
              const color = rootColorMap.get(root) ?? '#b68eff'
              return (
                <g key={vertex.id}>
                  <motion.circle
                    cx={vertex.x}
                    cy={vertex.y}
                    r={12}
                    fill="#0d0a15"
                    stroke={color}
                    strokeWidth="2.4"
                    initial={false}
                    animate={{ stroke: color }}
                    transition={{ duration: 0.3 }}
                  />
                  <text
                    x={vertex.x}
                    y={vertex.y + 3.5}
                    fill="#f2edf8"
                    fontSize="9"
                    textAnchor="middle"
                  >
                    {vertex.label}
                  </text>
                </g>
              )
            })}
          </svg>

          <div className="boruvka-legend">
            <span><i className="flow-legend-dot is-cyan" /> Eleita na rodada (Fases 1–2)</span>
            <span><i className="flow-legend-dot is-mint" /> Confirmada na MST (Fase 3)</span>
            <span><i className="flow-legend-dot is-danger" /> Descartada (ciclo)</span>
          </div>

          <div className="boruvka-sim-summary">
            <span>MST: <strong>{currentStep.mstEdgeCount}/11 arestas</strong></span>
            <span>Peso acumulado: <strong>{currentStep.mstWeight}</strong></span>
            <span>Descartadas: <strong>{currentStep.discardedCount}</strong></span>
          </div>
          <p className="boruvka-note">{currentStep.description}</p>
        </div>

        {/* Direita: Telemetria real do cluster de 10M vértices */}
        <div className="boruvka-metrics-card">
          <div className="boruvka-canvas-top">
            <span>Escala Real: 10M vértices · 800M arestas</span>
            <span>Passagem {currentPass.pass} / 8</span>
          </div>

          <div className="boruvka-pass-pills" role="group" aria-label="Selecionar passagem real do cluster">
            {boruvkaPasses.map((item, idx) => (
              <button
                key={item.pass}
                type="button"
                aria-pressed={clusterPassIdx === idx}
                className={`mini-tab-btn ${clusterPassIdx === idx ? 'is-active' : ''}`}
                onClick={() => setClusterPassIdx(idx)}
              >
                P{item.pass}
              </button>
            ))}
          </div>

          <div className="boruvka-stat-row">
            <div>
              <span className="panel-label">Componentes ativos (início)</span>
              <strong>{currentPass.activeComponents.toLocaleString('pt-BR')}</strong>
            </div>
            <div>
              <span className="panel-label">Uniões realizadas (Fase 3)</span>
              <strong>{currentPass.unionsPerformed.toLocaleString('pt-BR')}</strong>
            </div>
          </div>

          <div className="boruvka-compression">
            <div className="compare-bar-top">
              <span>Compressão do MPI_Allreduce (Fase 0)</span>
              <strong>{compressionFormatted}% menor que 10M</strong>
            </div>
            <div className="gating-track">
              <motion.div
                className="gating-fill is-cyan"
                initial={{ width: 0 }}
                animate={{ width: `${Math.max(4, (1 - compressionRatio / 100) * 100)}%` }}
                transition={{ duration: 0.35 }}
              />
            </div>
            <small>
              Vetor denso trafegado na rede nesta passagem:{' '}
              <strong>{currentPass.activeComponents.toLocaleString('pt-BR')}</strong> entradas
            </small>
          </div>

          <div className="boruvka-phase-times">
            <div>
              <span>Fase 0 · Mapa Denso</span>
              <strong>{currentPass.phase0TimeS.toFixed(4)} s</strong>
            </div>
            <div>
              <span>Fase 1 · Local (Rank 0)</span>
              <strong>{currentPass.phase1TimeS.toFixed(4)} s</strong>
            </div>
            <div>
              <span>Fase 2 · Allreduce</span>
              <strong>{currentPass.phase2TimeS.toFixed(4)} s</strong>
            </div>
            <div>
              <span>Fase 3 · União</span>
              <strong>{currentPass.phase3TimeS.toFixed(5)} s</strong>
            </div>
          </div>

          <div className="boruvka-discarded">
            <span>Arestas locais no Rank 0: {currentPass.localEdgesStart.toLocaleString('pt-BR')}</span>
            <span>
              Descartadas in-place nesta passagem:{' '}
              <strong>{currentPass.discardedIntra.toLocaleString('pt-BR')}</strong>
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}
