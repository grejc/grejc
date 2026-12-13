import { useState } from 'react'
import type { KeyboardEvent } from 'react'
import { motion } from 'motion/react'
import {
  benchmarkScenarios,
  expertComparisons,
  realtimeLatencyBreakdown,
} from '../../data/alfMoe'

type DashboardTab = 'benchmarks' | 'experts' | 'realtime'

export function PerformanceDashboard() {
  const [activeTab, setActiveTab] = useState<DashboardTab>('benchmarks')
  const [selectedScenarioId, setSelectedScenarioId] = useState('cse-corr-tl0')
  const tabOrder: DashboardTab[] = ['benchmarks', 'experts', 'realtime']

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

  const selectedComparison =
    expertComparisons.find((row) => row.scenarioId === selectedScenarioId) ??
    expertComparisons[5]

  const expertSeries = [
    { name: 'K_DNN', f1: selectedComparison.dnn.f1, acc: selectedComparison.dnn.acc },
    { name: 'K_CNN', f1: selectedComparison.cnn.f1, acc: selectedComparison.cnn.acc },
    { name: 'K_GRU', f1: selectedComparison.gru.f1, acc: selectedComparison.gru.acc },
    { name: 'K_CAE', f1: selectedComparison.cae.f1, acc: selectedComparison.cae.acc },
    { name: 'K_LSTM', f1: selectedComparison.lstm.f1, acc: selectedComparison.lstm.acc },
    {
      name: 'ALF-MoE (Fusão)',
      f1: selectedComparison.alfMoe.f1,
      acc: selectedComparison.alfMoe.acc,
      highlight: true,
    },
  ]

  return (
    <section className="page-section section-wrap" id="desempenho">
      <div className="section-heading">
        <div>
          <p className="eyebrow">03 — Resultados experimentais</p>
          <h2>Desempenho do ALF-MoE nos 7 cenários</h2>
        </div>
        <p>
          Avaliação comparativa em 4 bases públicas (CIC-UNSW-NB15,
          CIC-BCCC-NRC-2024 e CSE-CIC-IDS2018 canônico e corrigido) e bancada
          física em tempo real.
        </p>
      </div>

      <div
        className="dashboard-tabs"
        role="tablist"
        aria-label="Visões de desempenho"
        onKeyDown={handleTabKeyDown}
      >
        <button
          id="alf-tab-benchmarks"
          type="button"
          role="tab"
          aria-selected={activeTab === 'benchmarks'}
          aria-controls="alf-panel-benchmarks"
          className={`mini-tab-btn ${activeTab === 'benchmarks' ? 'is-active' : ''}`}
          onClick={() => setActiveTab('benchmarks')}
        >
          Desempenho Global (Tabela 3)
        </button>
        <button
          id="alf-tab-experts"
          type="button"
          role="tab"
          aria-selected={activeTab === 'experts'}
          aria-controls="alf-panel-experts"
          className={`mini-tab-btn ${activeTab === 'experts' ? 'is-active' : ''}`}
          onClick={() => setActiveTab('experts')}
        >
          ALF-MoE vs. 5 Especialistas (Tabela 4)
        </button>
        <button
          id="alf-tab-realtime"
          type="button"
          role="tab"
          aria-selected={activeTab === 'realtime'}
          aria-controls="alf-panel-realtime"
          className={`mini-tab-btn ${activeTab === 'realtime' ? 'is-active' : ''}`}
          onClick={() => setActiveTab('realtime')}
        >
          Bancada Física GPU (Tabela 6)
        </button>
      </div>

      {activeTab === 'benchmarks' && (
        <div
          id="alf-panel-benchmarks"
          role="tabpanel"
          aria-labelledby="alf-tab-benchmarks"
          className="data-table-wrap"
        >
          <table className="metrics-table">
            <thead>
              <tr>
                <th>Conjunto de Dados</th>
                <th>Cenário</th>
                <th>Acurácia</th>
                <th>Macro F1</th>
                <th>F1 Pond.</th>
                <th>Precisão</th>
                <th>Recall</th>
                <th>Latência</th>
                <th>Vazão</th>
              </tr>
            </thead>
            <tbody>
              {benchmarkScenarios.map((row) => (
                <tr key={row.id} className={row.id === 'cse-corr-tl0' ? 'is-featured-row' : ''}>
                  <td>{row.dataset}</td>
                  <td>{row.scenario}</td>
                  <td><strong>{row.accuracy.toFixed(2)}%</strong></td>
                  <td><strong>{row.macroF1.toFixed(4)}</strong></td>
                  <td>{row.weightedF1.toFixed(4)}</td>
                  <td>{row.precision.toFixed(4)}</td>
                  <td>{row.recall.toFixed(4)}</td>
                  <td>{row.latencyMs.toFixed(4)} ms</td>
                  <td>{row.throughputFps.toLocaleString('pt-BR')} fl/s</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'experts' && (
        <div
          id="alf-panel-experts"
          role="tabpanel"
          aria-labelledby="alf-tab-experts"
          className="experts-compare-panel"
        >
          <div className="scenario-pills" role="group" aria-label="Selecionar cenário de comparação">
            {expertComparisons.map((item) => (
              <button
                key={item.scenarioId}
                type="button"
                aria-pressed={selectedScenarioId === item.scenarioId}
                className={`mini-tab-btn ${selectedScenarioId === item.scenarioId ? 'is-active' : ''}`}
                onClick={() => setSelectedScenarioId(item.scenarioId)}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="compare-bars-grid">
            {expertSeries.map((entry) => (
              <div
                key={entry.name}
                className={`compare-bar-card ${entry.highlight ? 'is-highlight' : ''}`}
              >
                <div className="compare-bar-top">
                  <span>{entry.name}</span>
                  <strong>Macro F1: {entry.f1.toFixed(4)}</strong>
                </div>
                <div className="gating-track">
                  <motion.div
                    className={`gating-fill ${entry.highlight ? 'is-cyan' : 'is-magenta'}`}
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.round(entry.f1 * 100)}%` }}
                    transition={{ duration: 0.4 }}
                  />
                </div>
                <small>Acurácia Global: {entry.acc.toFixed(2)}%</small>
              </div>
            ))}
          </div>
          <p className="panel-caption-note">
            O ALF-MoE superou o melhor especialista isolado em 6 dos 7 cenários e
            atingiu empate estatístico em Macro F1 no CSE-CIC-IDS2018 Corrigido TL1
            (0,8917 vs 0,8928 do K_CAE) com acurácia global superior (99,85% vs
            99,57%).
          </p>
        </div>
      )}

      {activeTab === 'realtime' && (
        <div
          id="alf-panel-realtime"
          role="tabpanel"
          aria-labelledby="alf-tab-realtime"
          className="realtime-panel"
        >
          <div className="realtime-specs-banner">
            <span><strong>Hardware:</strong> Acer Nitro V15 · Intel Core i7-13620H · 16 GB DDR5 · RTX 4050 6GB</span>
            <span><strong>VRAM:</strong> 1,2 GB (20%)</span>
            <span><strong>Falsos positivos pós-calibração:</strong> 0 em tráfego benigno</span>
          </div>

          <div className="realtime-grid">
            {realtimeLatencyBreakdown.map((item) => (
              <article key={item.stage} className="realtime-card">
                <span className="eyebrow">{item.component}</span>
                <h4>{item.stage}</h4>
                <div className="realtime-metric">
                  <strong>{item.latencyMs}</strong>
                  <span>{item.share}</span>
                </div>
                <p>{item.description}</p>
              </article>
            ))}
          </div>
          <p className="panel-caption-note">
            Observação empírica chave do TCC: o atraso computacional total (CPU + GPU
            + SIEM) é de apenas <strong>56,66 ms</strong>; em operação real, a
            latência ponta a ponta é dominada pela janela de expiração do extrator
            NFStream (<code>τ_idle = 120.000 ms</code>), e não pelo custo neural.
          </p>
        </div>
      )}
    </section>
  )
}
