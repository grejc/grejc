import { useRef } from 'react'
import { BoruvkaVisualizer } from '../components/mst/BoruvkaVisualizer'
import { MstBenchmarks } from '../components/mst/MstBenchmarks'
import {
  clusterSpecs,
  distributedMemoryPillars,
  mstBibliography,
  mstDownloads,
  mstOverview,
  mstTechnologies,
} from '../data/mstHpc'
import type { AppRoute } from '../hooks/useRoute'
import { gsap, useGSAP } from '../lib/gsap'

type MstHpcPageProps = {
  onNavigate: (route: AppRoute, sectionId?: string) => void
}

export default function MstHpcPage({ onNavigate }: MstHpcPageProps) {
  const memorySectionRef = useRef<HTMLElement>(null)
  const memoryStageRef = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(min-width: 901px) and (prefers-reduced-motion: no-preference)', () => {
        if (!memoryStageRef.current) return
        const cards = gsap.utils.toArray<HTMLElement>(
          '.memory-pillar-card',
          memoryStageRef.current,
        )
        gsap.set(cards, { opacity: 0.25, y: 20 })
        gsap.set('.memory-rail-fill', { scaleY: 0 })

        const tl = gsap.timeline({
          scrollTrigger: {
            id: 'mst-memory-pin',
            trigger: memoryStageRef.current,
            start: 'top 74px',
            end: '+=150%',
            pin: true,
            pinSpacing: true,
            scrub: 0.85,
            anticipatePin: 1,
          },
        })

        tl.to('.memory-rail-fill', { scaleY: 1, duration: 1, ease: 'none' }, 0)
        cards.forEach((card, idx) => {
          tl.to(card, { opacity: 1, y: 0, duration: 0.3, ease: 'none' }, idx * 0.18)
        })
      })
    },
    { scope: memorySectionRef },
  )

  return (
    <div className="detail-page">
      <section className="detail-hero section-wrap" id="mst-topo">
        <button
          type="button"
          className="back-to-portfolio"
          onClick={() => onNavigate('home', 'projetos')}
        >
          ← Voltar ao portfólio
        </button>

        <p className="eyebrow">
          <span className="status-dot" />
          Computação de Alto Desempenho · Algoritmos Paralelos e Distribuídos · UEMS
        </p>

        <h1>
          <em>Árvore Geradora Mínima</em> paralela em memória distribuída para
          800 milhões de arestas.
        </h1>

        <p className="detail-lead">
          Projeto de Computação de Alto Desempenho comparando uma implementação
          sequencial adaptativa e uma versão distribuída em C + MPI do
          Algoritmo de Borůvka Híbrido sobre um grafo massivo de 10 milhões de
          vértices e 12,8 GB binários em máquinas com apenas 8 GB de RAM por nó.
        </p>

        <div className="kpi-strip">
          <div className="kpi-card">
            <span>Escala do Grafo</span>
            <strong>10M × 800M</strong>
            <small>{mstOverview.binarySize}</small>
          </div>
          <div className="kpi-card">
            <span>Speedup Máximo</span>
            <strong>{mstOverview.maxSpeedup}</strong>
            <small>218,69 s (16 nós) vs 849,85 s (-O3)</small>
          </div>
          <div className="kpi-card">
            <span>Eficiência Pico</span>
            <strong>70,85%</strong>
            <small>4 processos (299,88 s)</small>
          </div>
          <div className="kpi-card">
            <span>Peso Determinístico</span>
            <strong>75117.85</strong>
            <small>9.999.999 arestas (idêntico em todos os nós)</small>
          </div>
        </div>
      </section>

      <section className="page-section section-wrap" id="algoritmo-tecnologias">
        <div className="section-heading">
          <div>
            <p className="eyebrow">01 — Fundamentos &amp; Stack</p>
            <h2>Por que Borůvka Híbrido em C + MPI</h2>
          </div>
          <p>
            Diferente de Kruskal (ordenação global sequencial) e Prim
            (crescimento a partir de um único vértice), Borůvka contrai todos os
            componentes simultaneamente em cada passagem.
          </p>
        </div>

        <div className="tech-cards-grid">
          {mstTechnologies.map((item) => (
            <article key={item.name} className="tech-detail-card">
              <span className="eyebrow">{item.name}</span>
              <h3>{item.value}</h3>
              <p>{item.detail}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="page-section section-wrap" id="memoria-distribuida" ref={memorySectionRef}>
        <div className="cinematic-stage mst-memory-stage" ref={memoryStageRef}>
          <div className="section-heading">
            <div>
              <p className="eyebrow">02 — Capítulo fixo · Memória Distribuída</p>
              <h2>Como lidar com 12,8 GB em nós de 8 GB de RAM</h2>
            </div>
            <p>
              Decisões de engenharia para evitar estouro de memória, eliminar
              tráfego redundante de rede e garantir determinismo bit-a-bit entre
              ranks MPI.
            </p>
          </div>

          <div className="memory-pillars-wrap">
            <div className="memory-rail" aria-hidden="true">
              <div className="memory-rail-fill" />
            </div>

            <div className="memory-pillars-grid">
              {distributedMemoryPillars.map((pillar) => (
                <article key={pillar.id} className="memory-pillar-card">
                  <div className="memory-pillar-head">
                    <span className="domain-index">{pillar.index}</span>
                    <div>
                      <h3>{pillar.title}</h3>
                      <p className="memory-subtitle">{pillar.subtitle}</p>
                    </div>
                  </div>
                  <p className="memory-desc">{pillar.description}</p>
                  <ul>
                    {pillar.highlights.map((hl) => (
                      <li key={hl}>{hl}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <BoruvkaVisualizer />

      <section className="page-section section-wrap" id="cluster-maquinas">
        <div className="section-heading">
          <div>
            <p className="eyebrow">04 — Infraestrutura de Testes</p>
            <h2>Cluster de máquinas físicas e execução no laboratório</h2>
          </div>
          <p>{clusterSpecs.location}</p>
        </div>

        <div className="cluster-grid">
          <div className="cluster-specs-card">
            <h3>Especificação por nó físico</h3>
            <dl className="cluster-dl">
              {clusterSpecs.hardwarePerNode.map((item) => (
                <div key={item.label}>
                  <dt>{item.label}</dt>
                  <dd>{item.value}</dd>
                </div>
              ))}
            </dl>
            <div className="cluster-counts">
              <span>Topologias avaliadas (--map-by node):</span>
              <div className="cluster-badges">
                {clusterSpecs.nodeCountsTested.map((count) => (
                  <strong key={count}>{count} máquinas ({count} ranks)</strong>
                ))}
              </div>
            </div>
          </div>

          <div className="cluster-cmd-card">
            <span className="eyebrow">Compilação &amp; Execução real</span>
            <p>
              Os nós foram interligados via SSH com daemon MPI (<code>lamboot</code>)
              restringindo explicitamente tráfego BTL e OOB à interface{' '}
              <code>eth0</code> para evitar rotas virtuais e garantindo 1 processo
              MPI por máquina física.
            </p>
            <pre className="siem-code">{clusterSpecs.executionCommand}</pre>
          </div>
        </div>
      </section>

      <MstBenchmarks />

      <section className="page-section section-wrap" id="mst-artefatos">
        <div className="section-heading">
          <div>
            <p className="eyebrow">06 — Artefatos &amp; Referências</p>
            <h2>Relatório técnico, códigos C e bibliografia</h2>
          </div>
          <p>
            Baixe o artigo técnico completo, os códigos-fonte sequencial e
            paralelo ou consulte as referências utilizadas.
          </p>
        </div>

        <div className="downloads-grid">
          {mstDownloads.map((item) => (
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

        <ol className="bib-list mst-bib-list">
          {mstBibliography.map((entry) => (
            <li key={entry.id} className="bib-item">
              <div className="bib-meta">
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
