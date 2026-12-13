import { useState } from 'react'
import type { KeyboardEvent } from 'react'
import { motion } from 'motion/react'
import {
  compilerDimensions,
  compilerDownloads,
  compilerMatrix,
} from '../data/compiladores'
import type { CompilerDimension } from '../data/compiladores'
import type { AppRoute } from '../hooks/useRoute'

type CompiladoresPageProps = {
  onNavigate: (route: AppRoute, sectionId?: string) => void
}

export default function CompiladoresPage({ onNavigate }: CompiladoresPageProps) {
  const [activeTab, setActiveTab] = useState<CompilerDimension['id']>('parser')

  const currentDim =
    compilerDimensions.find((item) => item.id === activeTab) ??
    compilerDimensions[1]

  const handleTabKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
    event.preventDefault()
    const idx = compilerDimensions.findIndex((item) => item.id === activeTab)
    const nextIdx =
      event.key === 'ArrowRight'
        ? (idx + 1) % compilerDimensions.length
        : (idx - 1 + compilerDimensions.length) % compilerDimensions.length
    setActiveTab(compilerDimensions[nextIdx].id)
  }

  return (
    <div className="detail-page">
      <section className="detail-hero section-wrap" id="comp-topo">
        <button
          type="button"
          className="back-to-portfolio"
          onClick={() => onNavigate('home', 'projetos')}
        >
          ← Voltar ao portfólio
        </button>

        <p className="eyebrow">
          <span className="status-dot" />
          Compiladores · Experimento Blind Development · UEMS (2026)
        </p>

        <h1>
          <em>LR(1) Canônico</em> em Python vs. <em>LL(1)</em> em C++17 gerado
          por IA.
        </h1>

        <p className="detail-lead">
          Experimento comparativo desenvolvido para a disciplina de Compiladores
          em condição de isolamento (blind development): a versão humana implementa
          do zero um gerador canônico LR(1) em Python puro (89 estados J₀–J₈₈ e
          tabelas ACTION/GOTO), confrontada com um parser descendente recursivo
          LL(1) em C++17 gerado por IA a partir da mesma especificação informal.
        </p>

        <div className="kpi-strip">
          <div className="kpi-card">
            <span>Autômato LR(1) Humano</span>
            <strong>89 estados</strong>
            <small>J₀–J₈₈ + FIRST/CLOSURE/GOTO em 757 LOC</small>
          </div>
          <div className="kpi-card">
            <span>Validação Cruzada</span>
            <strong>41 símbolos</strong>
            <small>5 algoritmos clássicos · 0 erros em ambos</small>
          </div>
          <div className="kpi-card">
            <span>Tempo Médio (10×)</span>
            <strong>37,7 vs 1,83 ms</strong>
            <small>Python LR(1) vs C++17 LL(1) (20,6×)</small>
          </div>
          <div className="kpi-card">
            <span>Metodologia</span>
            <strong>Blind Study</strong>
            <small>Implementações isoladas sem viés prévio</small>
          </div>
        </div>
      </section>

      <section className="page-section section-wrap" id="comparador-compiladores">
        <div className="section-heading">
          <div>
            <p className="eyebrow">01 — Comparador Interativo</p>
            <h2>Análise técnica dimensão por dimensão</h2>
          </div>
          <p>
            Selecione uma etapa do compilador para comparar a engenharia humana
            LR(1) contra a implementação gerada por IA LL(1).
          </p>
        </div>

        <div
          className="dashboard-tabs"
          role="tablist"
          aria-label="Dimensões do comparativo"
          onKeyDown={handleTabKeyDown}
        >
          {compilerDimensions.map((dim) => (
            <button
              id={`comp-tab-${dim.id}`}
              key={dim.id}
              type="button"
              role="tab"
              aria-selected={activeTab === dim.id}
              aria-controls="comp-compare-panel"
              className={`mini-tab-btn ${activeTab === dim.id ? 'is-active' : ''}`}
              onClick={() => setActiveTab(dim.id)}
            >
              {dim.tabLabel}
            </button>
          ))}
        </div>

        <motion.div
          id="comp-compare-panel"
          role="tabpanel"
          aria-labelledby={`comp-tab-${currentDim.id}`}
          key={currentDim.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22 }}
          className="compiler-compare-wrap"
        >
          <div className="compiler-compare-header">
            <h3>{currentDim.title}</h3>
            <p>{currentDim.summary}</p>
          </div>

          <div className="dual-flow-grid">
            <article className="flow-sample-box is-cyan">
              <span className="flow-box-tag">{currentDim.human.heading}</span>
              <ul className="compiler-points">
                {currentDim.human.points.map((pt) => (
                  <li key={pt}>{pt}</li>
                ))}
              </ul>
              <p className="compiler-highlight is-cyan-text">
                {currentDim.human.highlight}
              </p>
            </article>

            <article className="flow-sample-box is-magenta">
              <span className="flow-box-tag">{currentDim.ai.heading}</span>
              <ul className="compiler-points">
                {currentDim.ai.points.map((pt) => (
                  <li key={pt}>{pt}</li>
                ))}
              </ul>
              <p className="compiler-highlight is-magenta-text">
                {currentDim.ai.highlight}
              </p>
            </article>
          </div>

          {currentDim.id === 'benchmarks' && (
            <div className="mst-bars-panel compiler-bench-bars">
              <div className="mst-bar-row">
                <div className="mst-bar-head">
                  <div>
                    <strong>Versão Humana · Python 3.11+ LR(1)</strong>
                    <small>Inclui cálculo de FIRST/CLOSURE e 89 estados em runtime · ~14 MB RAM</small>
                  </div>
                  <span className="mst-time-val">37,70 ms</span>
                </div>
                <div className="gating-track">
                  <motion.div
                    className="gating-fill is-cyan"
                    initial={{ width: 0 }}
                    animate={{ width: '100%' }}
                    transition={{ duration: 0.45 }}
                  />
                </div>
              </div>

              <div className="mst-bar-row">
                <div className="mst-bar-head">
                  <div>
                    <strong>Versão IA · C++17 LL(1)</strong>
                    <small>Binário nativo com 16 métodos estáticos · &lt; 2 MB RAM · 20,6× mais rápido</small>
                  </div>
                  <span className="mst-time-val is-cyan-text">1,83 ms</span>
                </div>
                <div className="gating-track">
                  <motion.div
                    className="gating-fill is-magenta"
                    initial={{ width: 0 }}
                    animate={{ width: `${(1.83 / 37.7) * 100}%` }}
                    transition={{ duration: 0.45 }}
                  />
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </section>

      <section className="page-section section-wrap" id="matriz-compiladores">
        <div className="section-heading">
          <div>
            <p className="eyebrow">02 — Matriz Geral</p>
            <h2>Resumo estrutural das duas implementações</h2>
          </div>
          <p>
            Síntese das escolhas arquiteturais, gramaticais e métricas medidas
            sobre a bateria de algoritmos clássicos.
          </p>
        </div>

        <div className="data-table-wrap">
          <table className="metrics-table compiler-matrix-table">
            <thead>
              <tr>
                <th>Dimensão de Análise</th>
                <th>Versão Humana (Python · LR(1))</th>
                <th>Versão IA (C++17 · LL(1))</th>
              </tr>
            </thead>
            <tbody>
              {compilerMatrix.map((row) => (
                <tr key={row.dimension}>
                  <td><strong>{row.dimension}</strong></td>
                  <td>{row.human}</td>
                  <td>{row.ai}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="page-section section-wrap" id="comp-artefatos">
        <div className="section-heading">
          <div>
            <p className="eyebrow">03 — Artefatos &amp; Código-fonte</p>
            <h2>Relatório comparativo e implementações completas</h2>
          </div>
          <p>
            Nota de transparência: o relatório comparativo foi gerado com apoio
            de IA a partir das duas bases de código reais; os dois analisadores
            e testes estão disponíveis no pacote ZIP.
          </p>
        </div>

        <div className="downloads-grid downloads-grid--two">
          {compilerDownloads.map((item) => (
            <article className="download-card" key={item.title}>
              <div className="download-top">
                <span className="eyebrow">{item.kind}</span>
                <span className="download-size">{item.size}</span>
              </div>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
              <a
                className="primary-link download-btn"
                href={item.href}
                download={item.downloadName}
              >
                Baixar arquivo <span aria-hidden="true">↓</span>
              </a>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}
