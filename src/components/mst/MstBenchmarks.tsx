import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { motion, useInView } from 'motion/react'
import { parallelBenchmarks, sequentialBenchmarks } from '../../data/mstHpc'
import { useReducedMotion } from '../../hooks/useReducedMotion'

type BenchmarkTab = 'comparison' | 'breakdown' | 'amdahl'

const MAX_TOTAL_TIME = 1959.44
const RACE_DURATION_MS = 3600

export function MstBenchmarks() {
  const sectionRef = useRef<HTMLElement>(null)
  const isInView = useInView(sectionRef, { once: true, amount: 0.25 })
  const reducedMotion = useReducedMotion()

  const [activeTab, setActiveTab] = useState<BenchmarkTab>('comparison')
  const [selectedProcesses, setSelectedProcesses] = useState(4)
  const [raceRunId, setRaceRunId] = useState(0)
  const [simulatedClockS, setSimulatedClockS] = useState(() =>
    reducedMotion ? MAX_TOTAL_TIME : 0,
  )

  useEffect(() => {
    if (activeTab !== 'comparison' || !isInView) return
    if (reducedMotion) {
      setSimulatedClockS(MAX_TOTAL_TIME)
      return
    }

    let rafId = 0
    let startTime: number | null = null

    const step = (now: number) => {
      if (startTime === null) startTime = now
      const t = Math.min(1, (now - startTime) / RACE_DURATION_MS)
      // Leve desaceleração no final para leitura confortável
      const eased = 1 - Math.pow(1 - t, 1.45)
      setSimulatedClockS(eased * MAX_TOTAL_TIME)
      if (t < 1) {
        rafId = window.requestAnimationFrame(step)
      }
    }

    setSimulatedClockS(0)
    rafId = window.requestAnimationFrame(step)
    return () => window.cancelAnimationFrame(rafId)
  }, [activeTab, isInView, raceRunId, reducedMotion])

  const selectedRun =
    parallelBenchmarks.find((item) => item.processes === selectedProcesses) ??
    parallelBenchmarks[0]

  const amdalhPath = parallelBenchmarks
    .map((p, i) => {
      const x = 80 + i * 95
      const y = 185 - (p.amdahlPred / 6) * 155
      return `${i === 0 ? 'M' : 'L'} ${x} ${y}`
    })
    .join(' ')

  const measuredPath = parallelBenchmarks
    .map((p, i) => {
      const x = 80 + i * 95
      const y = 185 - (p.speedup / 6) * 155
      return `${i === 0 ? 'M' : 'L'} ${x} ${y}`
    })
    .join(' ')

  const tabOrder: BenchmarkTab[] = ['comparison', 'breakdown', 'amdahl']

  const handleTabKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
    event.preventDefault()
    const idx = tabOrder.indexOf(activeTab)
    const nextIdx =
      event.key === 'ArrowRight'
        ? (idx + 1) % tabOrder.length
        : (idx - 1 + tabOrder.length) % tabOrder.length
    setActiveTab(tabOrder[nextIdx])
  }

  return (
    <section className="page-section section-wrap" id="benchmarks-mst" ref={sectionRef}>
      <div className="section-heading">
        <div>
          <p className="eyebrow">05 — Resultados experimentais &amp; Lei de Amdahl</p>
          <h2>Sequencial (-O0..-O3) vs. Paralelo (4 a 16 máquinas)</h2>
        </div>
        <p>
          Métricas reais extraídas dos logs de execução sobre o grafo de 10
          milhões de vértices e 800 milhões de arestas usando{' '}
          <code>T_s = 849,85 s (-O3)</code> como baseline.
        </p>
      </div>

      <div
        className="dashboard-tabs"
        role="tablist"
        aria-label="Visões de benchmark MST"
        onKeyDown={handleTabKeyDown}
      >
        <button
          id="mst-tab-comparison"
          type="button"
          role="tab"
          aria-selected={activeTab === 'comparison'}
          aria-controls="mst-panel-comparison"
          className={`mini-tab-btn ${activeTab === 'comparison' ? 'is-active' : ''}`}
          onClick={() => setActiveTab('comparison')}
        >
          Corrida de Execução (Seq vs. MPI)
        </button>
        <button
          id="mst-tab-breakdown"
          type="button"
          role="tab"
          aria-selected={activeTab === 'breakdown'}
          aria-controls="mst-panel-breakdown"
          className={`mini-tab-btn ${activeTab === 'breakdown' ? 'is-active' : ''}`}
          onClick={() => setActiveTab('breakdown')}
        >
          Decomposição por Fase (Rank 0)
        </button>
        <button
          id="mst-tab-amdahl"
          type="button"
          role="tab"
          aria-selected={activeTab === 'amdahl'}
          aria-controls="mst-panel-amdahl"
          className={`mini-tab-btn ${activeTab === 'amdahl' ? 'is-active' : ''}`}
          onClick={() => setActiveTab('amdahl')}
        >
          Speedup, Eficiência &amp; Amdahl
        </button>
      </div>

      {activeTab === 'comparison' && (
        <div
          id="mst-panel-comparison"
          role="tabpanel"
          aria-labelledby="mst-tab-comparison"
          className="mst-bars-panel"
        >
          <div className="race-header">
            <div className="race-clock">
              <span>Tempo simulado (escala real)</span>
              <strong>{simulatedClockS.toFixed(0)} s</strong>
              <small>/ {MAX_TOTAL_TIME.toFixed(0)} s</small>
            </div>
            <button
              type="button"
              disabled={reducedMotion}
              title={
                reducedMotion
                  ? 'Animação desativada pela preferência de movimento reduzido'
                  : undefined
              }
              className={`mini-tab-btn ${reducedMotion ? '' : 'is-active'}`}
              onClick={() => setRaceRunId((id) => id + 1)}
            >
              {reducedMotion ? 'Movimento reduzido ativo' : '↺ Reproduzir corrida'}
            </button>
          </div>

          {sequentialBenchmarks.map((item) => {
            const done = simulatedClockS >= item.totalS - 0.5
            const progressRatio = Math.min(1, simulatedClockS / item.totalS)
            const barWidthPct = (Math.min(simulatedClockS, item.totalS) / MAX_TOTAL_TIME) * 100
            return (
              <div className={`mst-bar-row ${done ? 'is-finished' : ''}`} key={item.flag}>
                <div className="mst-bar-head">
                  <div>
                    <strong>
                      {item.label}{' '}
                      {done && <span className="race-badge-done">✓ Concluído</span>}
                    </strong>
                    <small>{item.summary}</small>
                  </div>
                  <span className="mst-time-val">
                    {done ? `${item.totalS.toFixed(2)} s` : `${Math.round(progressRatio * 100)}%`}
                  </span>
                </div>
                <div className="gating-track">
                  <div
                    className="gating-fill is-magenta"
                    style={{ width: `${barWidthPct}%` }}
                  />
                </div>
              </div>
            )
          })}

          {parallelBenchmarks.map((item) => {
            const done = simulatedClockS >= item.totalS - 0.5
            const progressRatio = Math.min(1, simulatedClockS / item.totalS)
            const barWidthPct = (Math.min(simulatedClockS, item.totalS) / MAX_TOTAL_TIME) * 100
            return (
              <div className={`mst-bar-row ${done ? 'is-finished' : ''}`} key={item.processes}>
                <div className="mst-bar-head">
                  <div>
                    <strong>
                      Paralelo MPI ({item.processes} máquinas){' '}
                      {done && (
                        <span className="race-badge-done is-fast">
                          ✓ {item.speedup.toFixed(2)}× speedup
                        </span>
                      )}
                    </strong>
                    <small>
                      Eficiência: {item.efficiencyPct.toFixed(1)}% · Tempo real:{' '}
                      {item.totalS.toFixed(2)} s
                    </small>
                  </div>
                  <span className="mst-time-val is-cyan-text">
                    {done ? `${item.totalS.toFixed(2)} s` : `${Math.round(progressRatio * 100)}%`}
                  </span>
                </div>
                <div className="gating-track">
                  <div
                    className="gating-fill is-cyan"
                    style={{ width: `${barWidthPct}%` }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      )}

      {activeTab === 'breakdown' && (
        <div
          id="mst-panel-breakdown"
          role="tabpanel"
          aria-labelledby="mst-tab-breakdown"
          className="breakdown-panel"
        >
          <div className="stacked-bars-card">
            <div className="stacked-legend">
              <span><i className="seg-dot seg-read" /> Leitura POSIX</span>
              <span><i className="seg-dot seg-send" /> Envio (MPI_Iscatterv)</span>
              <span><i className="seg-dot seg-proc" /> Processamento Local</span>
              <span><i className="seg-dot seg-sync" /> Sincronização (Allreduce)</span>
            </div>

            <div className="stacked-list">
              {parallelBenchmarks.map((row, idx) => {
                const maxParTime = 300
                return (
                  <div className="stacked-row" key={row.processes}>
                    <div className="stacked-row-label">
                      <strong>{row.processes} nós</strong>
                      <span>{row.totalS.toFixed(2)} s</span>
                    </div>
                    <div className="stacked-track">
                      <motion.div
                        className="stacked-seg seg-read"
                        title={`Leitura: ${row.readS.toFixed(2)} s`}
                        initial={{ width: 0 }}
                        animate={{ width: `${(row.readS / maxParTime) * 100}%` }}
                        transition={{ duration: 0.45, delay: idx * 0.06 }}
                      />
                      <motion.div
                        className="stacked-seg seg-send"
                        title={`Envio Iscatterv: ${row.sendS.toFixed(2)} s`}
                        initial={{ width: 0 }}
                        animate={{ width: `${(row.sendS / maxParTime) * 100}%` }}
                        transition={{ duration: 0.45, delay: 0.1 + idx * 0.06 }}
                      />
                      <motion.div
                        className="stacked-seg seg-proc"
                        title={`Processamento local: ${row.processS.toFixed(2)} s`}
                        initial={{ width: 0 }}
                        animate={{ width: `${(row.processS / maxParTime) * 100}%` }}
                        transition={{ duration: 0.45, delay: 0.2 + idx * 0.06 }}
                      />
                      <motion.div
                        className="stacked-seg seg-sync"
                        title={`Sincronização Allreduce: ${row.syncS.toFixed(2)} s`}
                        initial={{ width: 0 }}
                        animate={{ width: `${(row.syncS / maxParTime) * 100}%` }}
                        transition={{ duration: 0.45, delay: 0.3 + idx * 0.06 }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="data-table-wrap">
            <table className="metrics-table">
              <thead>
                <tr>
                  <th>Processos (Nós)</th>
                  <th>Leitura POSIX (Rank 0)</th>
                  <th>Envio (MPI_Iscatterv)</th>
                  <th>Recebimento (Rank 0)</th>
                  <th>Processamento Local</th>
                  <th>Sincronização (Allreduce)</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {parallelBenchmarks.map((row) => (
                  <tr key={row.processes} className={row.processes === 4 ? 'is-featured-row' : ''}>
                    <td><strong>{row.processes} nós</strong></td>
                    <td>{row.readS.toFixed(2)} s</td>
                    <td>{row.sendS.toFixed(2)} s</td>
                    <td>0,00 s (cauda local)</td>
                    <td><strong>{row.processS.toFixed(2)} s</strong></td>
                    <td>{row.syncS.toFixed(2)} s</td>
                    <td><strong>{row.totalS.toFixed(2)} s</strong></td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="panel-caption-note">
              O processamento local cai quase linearmente de <strong>148,54 s</strong> (4
              nós) para <strong>42,99 s</strong> (16 nós), mas o envio via{' '}
              <code>MPI_Iscatterv</code> sobe de <strong>80,52 s</strong> para{' '}
              <strong>100,64 s</strong> na rede Gigabit Ethernet — caracterizando a
              transição do gargalo de CPU para rede. A coluna Total inclui ainda a
              escrita da saída e inicialização/fechamento do MPI no Rank 0.
            </p>
          </div>
        </div>
      )}

      {activeTab === 'amdahl' && (
        <div
          id="mst-panel-amdahl"
          role="tabpanel"
          aria-labelledby="mst-tab-amdahl"
          className="amdahl-panel"
        >
          <div className="scenario-pills" role="group" aria-label="Selecionar configuração de processos">
            {parallelBenchmarks.map((item) => (
              <button
                key={item.processes}
                type="button"
                aria-pressed={selectedProcesses === item.processes}
                className={`mini-tab-btn ${selectedProcesses === item.processes ? 'is-active' : ''}`}
                onClick={() => setSelectedProcesses(item.processes)}
              >
                {item.processes} processos
              </button>
            ))}
          </div>

          <div className="amdahl-grid">
            <div className="amdahl-chart-box">
              <svg viewBox="0 0 420 220" className="amdahl-svg" aria-label="Gráfico comparativo Speedup real vs Amdahl">
                <line x1="46" y1="185" x2="395" y2="185" stroke="rgba(190,164,235,0.28)" />
                <line x1="46" y1="20" x2="46" y2="185" stroke="rgba(190,164,235,0.28)" />

                <motion.path
                  d={amdalhPath}
                  fill="none"
                  stroke="#b68eff"
                  strokeWidth="2"
                  strokeDasharray="5 4"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.85, ease: 'easeOut' }}
                />

                <motion.path
                  d={measuredPath}
                  fill="none"
                  stroke="#78c7e3"
                  strokeWidth="2.8"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 1.0, ease: 'easeOut', delay: 0.15 }}
                />

                {parallelBenchmarks.map((p, i) => {
                  const x = 80 + i * 95
                  const yMeas = 185 - (p.speedup / 6) * 155
                  const yAmd = 185 - (p.amdahlPred / 6) * 155
                  const isSel = p.processes === selectedProcesses
                  return (
                    <g
                      key={p.processes}
                      role="button"
                      tabIndex={0}
                      aria-label={`Selecionar ${p.processes} nós: speedup ${p.speedup.toFixed(2)}×`}
                      style={{ cursor: 'pointer' }}
                      onClick={() => setSelectedProcesses(p.processes)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault()
                          setSelectedProcesses(p.processes)
                        }
                      }}
                    >
                      <motion.circle
                        cx={x}
                        cy={yAmd}
                        r={3.5}
                        fill="#b68eff"
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 0.25 + i * 0.1 }}
                      />
                      <motion.circle
                        cx={x}
                        cy={yMeas}
                        r={isSel ? 6.5 : 4.5}
                        fill="#78c7e3"
                        stroke={isSel ? '#ffffff' : 'none'}
                        strokeWidth="1.5"
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 0.35 + i * 0.1 }}
                      />
                      <text x={x} y="203" fill="#c2bad0" fontSize="11" textAnchor="middle">
                        p={p.processes}
                      </text>
                      <text x={x} y={yMeas - 10} fill="#e9e3ef" fontSize="10" textAnchor="middle">
                        {p.speedup.toFixed(2)}×
                      </text>
                    </g>
                  )
                })}
                <text x="16" y="30" fill="#9e96ad" fontSize="10">6×</text>
                <text x="16" y="185" fill="#9e96ad" fontSize="10">0×</text>
              </svg>
              <div className="chart-legend">
                <span><i className="flow-legend-dot is-cyan" /> Speedup medido</span>
                <span><i className="flow-legend-dot is-violet" /> Modelo de Amdahl (f = 19,1%)</span>
              </div>
            </div>

            <div className="amdahl-metrics-box">
              <span className="eyebrow">Configuração selecionada · p = {selectedRun.processes} nós</span>
              <dl className="amdahl-dl">
                <div><dt>Tempo total</dt><dd>{selectedRun.totalS.toFixed(2)} s</dd></div>
                <div><dt>Speedup real (S_p)</dt><dd>{selectedRun.speedup.toFixed(2)}×</dd></div>
                <div><dt>Eficiência (E_p)</dt><dd>{selectedRun.efficiencyPct.toFixed(2)}%</dd></div>
                <div><dt>Previsto por Amdahl</dt><dd>{selectedRun.amdahlPred.toFixed(2)}×</dd></div>
                <div><dt>Referência Gustafson</dt><dd>{selectedRun.gustafsonPred.toFixed(2)}× (weak scaling)</dd></div>
              </dl>

              <div className="efficiency-meter">
                <div className="compare-bar-top">
                  <span>Eficiência vs. meta mínima (70%)</span>
                  <strong>{selectedRun.efficiencyPct.toFixed(1)}%</strong>
                </div>
                <div className="efficiency-track">
                  <div className="efficiency-target-line" title="Meta mínima 70%" />
                  <motion.div
                    className={`gating-fill ${selectedRun.efficiencyPct >= 70 ? 'is-mint' : 'is-cyan'}`}
                    initial={{ width: 0 }}
                    animate={{ width: `${selectedRun.efficiencyPct}%` }}
                    transition={{ duration: 0.45 }}
                  />
                </div>
              </div>

              <p className="panel-caption-note">
                Como o grafo permanece fixo (strong scaling), a Lei de Amdahl descreve
                corretamente a curva real; a meta de eficiência &gt; 70% é atingida em{' '}
                <strong>4 nós (70,85%)</strong>, caindo para 24,29% em 16 nós devido ao
                custo crescente de envio no Gigabit Ethernet.
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
