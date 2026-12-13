import { useRef } from 'react'
import { ChordRingSimulator } from '../components/distorrent/ChordRingSimulator'
import {
  disTorrentDownloads,
  disTorrentLayers,
  disTorrentMultiLabHighlights,
  disTorrentOverview,
} from '../data/disTorrent'
import type { AppRoute } from '../hooks/useRoute'
import { gsap, useGSAP } from '../lib/gsap'

type DisTorrentPageProps = {
  onNavigate: (route: AppRoute, sectionId?: string) => void
}

export default function DisTorrentPage({ onNavigate }: DisTorrentPageProps) {
  const layersSectionRef = useRef<HTMLElement>(null)
  const layersStageRef = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(min-width: 901px) and (prefers-reduced-motion: no-preference)', () => {
        if (!layersStageRef.current) return
        const cards = gsap.utils.toArray<HTMLElement>(
          '.distorrent-layer-card',
          layersStageRef.current,
        )
        gsap.set(cards, { opacity: 0.25, y: 18 })
        gsap.set('.distorrent-rail-fill', { scaleY: 0 })

        const tl = gsap.timeline({
          scrollTrigger: {
            id: 'distorrent-layers-pin',
            trigger: layersStageRef.current,
            start: 'top 74px',
            end: '+=155%',
            pin: true,
            pinSpacing: true,
            scrub: 0.85,
            anticipatePin: 1,
          },
        })

        tl.to('.distorrent-rail-fill', { scaleY: 1, duration: 1, ease: 'none' }, 0)
        cards.forEach((card, idx) => {
          tl.to(card, { opacity: 1, y: 0, duration: 0.28, ease: 'none' }, idx * 0.14)
        })
      })
    },
    { scope: layersSectionRef },
  )

  return (
    <div className="detail-page">
      <section className="detail-hero section-wrap" id="distorrent-topo">
        <button
          type="button"
          className="back-to-portfolio"
          onClick={() => onNavigate('home', 'projetos')}
        >
          ← Voltar ao portfólio
        </button>

        <p className="eyebrow">
          <span className="status-dot" />
          Sistemas Distribuídos · P2P Híbrido em C99 / POSIX · Checkpoints C1–C6
        </p>

        <h1>
          <em>DisTorrent</em>: rede P2P híbrida com DHT-Chord, Gossip SWIM,
          Bully, 2PC e LZ4 paralelo.
        </h1>

        <p className="detail-lead">
          Sistema distribuído implementado do zero em C99 e POSIX Sockets para
          indexação, consenso e transferência paralela de arquivos entre
          múltiplas máquinas e sub-redes distintas — combinando Peers clientes
          com um anel de Super Peers tolerante a falhas.
        </p>

        <div className="kpi-strip">
          <div className="kpi-card">
            <span>Overlay &amp; Roteamento</span>
            <strong>DHT-Chord</strong>
            <small>SHA-256 256-bit · Finger Table O(log N)</small>
          </div>
          <div className="kpi-card">
            <span>Consenso &amp; Eleição</span>
            <strong>2PC + Bully</strong>
            <small>SMR Log + recuperação delta IST</small>
          </div>
          <div className="kpi-card">
            <span>Throughput LZ4</span>
            <strong>{disTorrentOverview.lz4Throughput}</strong>
            <small>{disTorrentOverview.chunkSize} (pthread)</small>
          </div>
          <div className="kpi-card">
            <span>Compilação Limpa</span>
            <strong>0 warnings</strong>
            <small>-Wall -Wextra -O2 · RF=3</small>
          </div>
        </div>
      </section>

      <ChordRingSimulator />

      <section
        className="page-section section-wrap"
        id="camadas-distorrent"
        ref={layersSectionRef}
      >
        <div className="cinematic-stage distorrent-layers-stage" ref={layersStageRef}>
          <div className="section-heading">
            <div>
              <p className="eyebrow">02 — Capítulo fixo · Arquitetura C1–C6</p>
              <h2>As seis camadas do protocolo e do armazenamento</h2>
            </div>
            <p>
              Evolução incremental dos Checkpoints 1 a 6 integrando protocolo
              binário, armazenamento paralelo, DHT, consenso e failover real.
            </p>
          </div>

          <div className="memory-pillars-wrap">
            <div className="memory-rail" aria-hidden="true">
              <div className="memory-rail-fill distorrent-rail-fill" />
            </div>

            <div className="distorrent-layers-grid">
              {disTorrentLayers.map((layer) => (
                <article key={layer.checkpoint} className="distorrent-layer-card">
                  <span className="eyebrow">{layer.checkpoint}</span>
                  <h3>{layer.title}</h3>
                  <p className="memory-subtitle">{layer.subtitle}</p>
                  <p className="memory-desc">{layer.description}</p>
                  <div className="project-tags">
                    {layer.primitives.map((prim) => (
                      <span key={prim}>{prim}</span>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="page-section section-wrap" id="engenharia-multilab">
        <div className="section-heading">
          <div>
            <p className="eyebrow">03 — Execução Real em Multi-Subrede</p>
            <h2>Decisões de concorrência e rede entre laboratórios</h2>
          </div>
          <p>
            Correções e garantias de engenharia implementadas para rodar múltiplos
            nós na mesma porta TCP em máquinas físicas e sub-redes diferentes.
          </p>
        </div>

        <div className="eda-findings-grid">
          {disTorrentMultiLabHighlights.map((item) => (
            <article key={item.title} className="eda-finding-card">
              <h3>{item.title}</h3>
              <p>{item.detail}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="page-section section-wrap" id="distorrent-artefatos">
        <div className="section-heading">
          <div>
            <p className="eyebrow">04 — Documentação &amp; Código</p>
            <h2>Especificação do Checkpoint 6 e código-fonte em C99</h2>
          </div>
          <p>
            Baixe o relatório técnico final de integração ou o pacote completo
            com todos os módulos e scripts de teste multi-nó.
          </p>
        </div>

        <div className="downloads-grid downloads-grid--two">
          {disTorrentDownloads.map((item) => (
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
