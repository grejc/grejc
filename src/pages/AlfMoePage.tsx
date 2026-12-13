import { useMemo, useState } from 'react'
import { FlowPipelineJourney } from '../components/alfmoe/FlowPipelineJourney'
import { PerformanceDashboard } from '../components/alfmoe/PerformanceDashboard'
import { alfBibliography, alfDownloads, edaAuditSummary } from '../data/alfMoe'
import type { BibliographyEntry } from '../data/alfMoe'
import type { AppRoute } from '../hooks/useRoute'

type AlfMoePageProps = {
  onNavigate: (route: AppRoute, sectionId?: string) => void
}

const TOPICS: Array<'Todas' | BibliographyEntry['topic']> = [
  'Todas',
  'MoE & Atenção',
  'NIDS & Deep Learning',
  'Datasets & Telemetria',
  'Otimização & Perdas',
  'Sistemas & Segurança',
]

export default function AlfMoePage({ onNavigate }: AlfMoePageProps) {
  const [bibQuery, setBibQuery] = useState('')
  const [bibTopic, setBibTopic] = useState<'Todas' | BibliographyEntry['topic']>('Todas')

  const filteredBib = useMemo(() => {
    const q = bibQuery.trim().toLowerCase()
    return alfBibliography.filter((entry) => {
      const matchesTopic = bibTopic === 'Todas' || entry.topic === bibTopic
      if (!matchesTopic) return false
      if (!q) return true
      return (
        entry.authors.toLowerCase().includes(q) ||
        entry.title.toLowerCase().includes(q) ||
        entry.venue.toLowerCase().includes(q) ||
        entry.year.includes(q)
      )
    })
  }, [bibQuery, bibTopic])

  return (
    <div className="detail-page">
      <section className="detail-hero section-wrap" id="alf-topo">
        <button
          type="button"
          className="back-to-portfolio"
          onClick={() => onNavigate('home', 'projetos')}
        >
          ← Voltar ao portfólio
        </button>

        <p className="eyebrow">
          <span className="status-dot" />
          Trabalho de Conclusão de Curso · UEMS · Concluído e Apresentado (2026)
        </p>

        <h1>
          <em>ALF-MoE</em>: Mistura de Especialistas com Fusão Aprendível por
          Atenção para NIDS em Tempo Real.
        </h1>

        <p className="detail-lead">
          Pesquisa desenvolvida por José Carlos da Silva Filho (RGM 42426) no
          curso de Ciência da Computação da UEMS. Distribui até 73 atributos de
          telemetria de rede entre cinco especialistas neurais heterogêneos
          (DNN, CNN 2D, GRU, Autoencoder Convolucional 1D e LSTM), arbitrados
          dinamicamente por uma Gating Network com refinamento atencional.
        </p>

        <div className="kpi-strip">
          <div className="kpi-card">
            <span>Acurácia Máxima (TL0)</span>
            <strong>99,87%</strong>
            <small>CSE-CIC-IDS2018 Corrigido (15 classes)</small>
          </div>
          <div className="kpi-card">
            <span>Macro F1-Score</span>
            <strong>0,9623</strong>
            <small>+5,85 p.p. acima do melhor especialista</small>
          </div>
          <div className="kpi-card">
            <span>Inferência GPU (Streaming)</span>
            <strong>54,23 ms</strong>
            <small>RTX 4050 · 1,2 GB VRAM · 0 FP benignos</small>
          </div>
          <div className="kpi-card">
            <span>Vazão Offline (Batch)</span>
            <strong>52.749 fl/s</strong>
            <small>0,019 ms/amostra em TL1 (9 classes)</small>
          </div>
        </div>
      </section>

      <FlowPipelineJourney />

      <section className="page-section section-wrap" id="eda-dados">
        <div className="section-heading">
          <div>
            <p className="eyebrow">02 — Ciência de Dados &amp; Auditoria Pré-Treino</p>
            <h2>Diagnóstico EDA em 16,23 milhões de fluxos (5,91 GB)</h2>
          </div>
          <p>
            Antes do treinamento das redes neurais, uma auditoria exploratória
            integral no CSE-CIC-IDS2018 revelou anomalias estruturais que
            moldaram diretamente o pré-processamento e a função de perda.
          </p>
        </div>

        <div className="eda-metrics-strip">
          <div className="eda-stat">
            <span>Volume analisado</span>
            <strong>{edaAuditSummary.totalFlows} fluxos</strong>
            <small>{edaAuditSummary.rawSize} · {edaAuditSummary.totalColumns} colunas</small>
          </div>
          <div className="eda-stat">
            <span>Proporção de classes</span>
            <strong>{edaAuditSummary.benignShare}</strong>
            <small>vs. {edaAuditSummary.maliciousShare}</small>
          </div>
          <div className="eda-stat">
            <span>Completude global</span>
            <strong>{edaAuditSummary.completeness}</strong>
            <small>95.760 micro-fluxos com NaN/Inf em taxas</small>
          </div>
        </div>

        <div className="eda-findings-grid">
          {edaAuditSummary.findings.map((finding) => (
            <article key={finding.title} className="eda-finding-card">
              <span className="eyebrow">{finding.metric}</span>
              <h3>{finding.title}</h3>
              <p>{finding.detail}</p>
            </article>
          ))}
        </div>

        <div className="eda-zero-var-box">
          <div>
            <span className="panel-label">8 colunas com variância zero absoluta (descartadas)</span>
            <div className="eda-zero-tags">
              {edaAuditSummary.zeroVarianceColumns.map((col) => (
                <code key={col}>{col}</code>
              ))}
            </div>
          </div>
          <a
            className="primary-link"
            href="/downloads/alf-moe/CSE-CIC-IDS2018-EDA-Report.pdf"
            download="CSE-CIC-IDS2018-EDA-Report.pdf"
          >
            Baixar Relatório EDA (4,6 MB) <span aria-hidden="true">↓</span>
          </a>
        </div>
      </section>

      <PerformanceDashboard />

      <section className="page-section section-wrap" id="artefatos">
        <div className="section-heading">
          <div>
            <p className="eyebrow">04 — Reprodutibilidade</p>
            <h2>TCC, códigos-fonte e modelo treinado</h2>
          </div>
          <p>
            Downloads diretos do texto final aprovado, do código-fonte completo
            e dos pesos treinados do ALF-MoE para reprodução experimental.
          </p>
        </div>

        <div className="downloads-grid">
          {alfDownloads.map((item) => (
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
                target={item.external ? '_blank' : undefined}
                rel={item.external ? 'noopener noreferrer' : undefined}
              >
                {item.external ? 'Abrir no GitHub' : 'Baixar arquivo'}{' '}
                <span aria-hidden="true">{item.external ? '↗' : '↓'}</span>
              </a>
            </article>
          ))}
        </div>
      </section>

      <section className="page-section section-wrap" id="bibliografia">
        <div className="section-heading">
          <div>
            <p className="eyebrow">05 — Fundamentação científica</p>
            <h2>Bibliografia utilizada ({alfBibliography.length} referências)</h2>
          </div>
          <p>
            Referências completas do TCC cobrindo Mistura de Especialistas,
            sistemas de detecção de intrusão, benchmarks e segurança de redes.
          </p>
        </div>

        <div className="bib-controls">
          <input
            type="search"
            className="bib-search-input"
            placeholder="Filtrar por autor, título, ano ou veículo..."
            aria-label="Filtrar bibliografia"
            value={bibQuery}
            onChange={(e) => setBibQuery(e.target.value)}
          />
          <div className="bib-topics" role="group" aria-label="Filtrar por tema">
            {TOPICS.map((topic) => (
              <button
                key={topic}
                type="button"
                aria-pressed={bibTopic === topic}
                className={`mini-tab-btn ${bibTopic === topic ? 'is-active' : ''}`}
                onClick={() => setBibTopic(topic)}
              >
                {topic}
              </button>
            ))}
          </div>
        </div>

        <ol className="bib-list">
          {filteredBib.map((entry) => (
            <li key={entry.id} className="bib-item">
              <div className="bib-meta">
                <span className="bib-topic-tag">{entry.topic}</span>
                <span className="bib-year">{entry.year}</span>
              </div>
              <p className="bib-citation">
                <strong>{entry.authors}</strong> {entry.title}.{' '}
                <em>{entry.venue}</em>, {entry.year}.
              </p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}
