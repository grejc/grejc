import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { motion } from 'motion/react'
import {
  alfExperts,
  attackFlowProfiles,
  benignFlowProfile,
} from '../../data/alfMoe'
import type { ExpertKey, FlowProfile } from '../../data/alfMoe'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { gsap, ScrollTrigger, useGSAP } from '../../lib/gsap'

const STAGE_LABELS = [
  '01 · Coleta NFStream',
  '02 · RobustScaler & SliceLayer',
  '03 · 5 Especialistas Neurais',
  '04 · Gating Network & Atenção',
  '05 · WeightedSumFusion',
  '06 · Predição Final & SIEM',
] as const

export function FlowPipelineJourney() {
  const containerRef = useRef<HTMLDivElement>(null)
  const journeyRef = useRef<HTMLDivElement>(null)
  const pathARef = useRef<SVGPathElement>(null)
  const pathBRef = useRef<SVGPathElement>(null)
  const trailARef = useRef<SVGPathElement>(null)
  const trailBRef = useRef<SVGPathElement>(null)
  const dotARef = useRef<SVGCircleElement>(null)
  const haloARef = useRef<SVGCircleElement>(null)
  const dotBRef = useRef<SVGCircleElement>(null)
  const haloBRef = useRef<SVGCircleElement>(null)

  const reducedMotion = useReducedMotion()
  const [selectedAttackId, setSelectedAttackId] = useState<FlowProfile['id']>('web-attack')
  const [selectedExpertId, setSelectedExpertId] = useState<ExpertKey>('gru')
  const [activeStage, setActiveStage] = useState(() => (reducedMotion ? 5 : 0))

  useEffect(() => {
    if (reducedMotion) {
      setActiveStage(5)
    }
  }, [reducedMotion])

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh()
    })
    return () => window.cancelAnimationFrame(id)
  }, [selectedAttackId, selectedExpertId])

  const handleExpertTabKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
    event.preventDefault()
    const idx = alfExperts.findIndex((expert) => expert.id === selectedExpertId)
    const nextIdx =
      event.key === 'ArrowRight'
        ? (idx + 1) % alfExperts.length
        : (idx - 1 + alfExperts.length) % alfExperts.length
    setSelectedExpertId(alfExperts[nextIdx].id)
  }

  const attackFlow =
    attackFlowProfiles.find((flow) => flow.id === selectedAttackId) ??
    attackFlowProfiles[0]
  const activeExpert =
    alfExperts.find((expert) => expert.id === selectedExpertId) ?? alfExperts[0]

  useEffect(() => {
    const applyProgress = (progress: number) => {
      const updateStream = (
        basePath: SVGPathElement | null,
        trailPath: SVGPathElement | null,
        dot: SVGCircleElement | null,
        halo: SVGCircleElement | null,
      ) => {
        if (!basePath || !dot || !halo) return
        const total = basePath.getTotalLength()
        if (!total || Number.isNaN(total)) return
        const pt = basePath.getPointAtLength(Math.max(0, Math.min(1, progress)) * total)
        dot.setAttribute('cx', String(pt.x))
        dot.setAttribute('cy', String(pt.y))
        halo.setAttribute('cx', String(pt.x))
        halo.setAttribute('cy', String(pt.y))

        if (trailPath) {
          trailPath.style.strokeDasharray = `${total}`
          trailPath.style.strokeDashoffset = `${total * (1 - progress)}`
        }
      }

      updateStream(pathARef.current, trailARef.current, dotARef.current, haloARef.current)
      updateStream(pathBRef.current, trailBRef.current, dotBRef.current, haloBRef.current)
    }

    applyProgress(reducedMotion ? 1 : 0.02)
  }, [reducedMotion])

  useGSAP(
    () => {
      if (reducedMotion || !journeyRef.current) return

      const updateStream = (
        basePath: SVGPathElement | null,
        trailPath: SVGPathElement | null,
        dot: SVGCircleElement | null,
        halo: SVGCircleElement | null,
        progress: number,
      ) => {
        if (!basePath || !dot || !halo) return
        const total = basePath.getTotalLength()
        if (!total || Number.isNaN(total)) return
        const pt = basePath.getPointAtLength(progress * total)
        dot.setAttribute('cx', String(pt.x))
        dot.setAttribute('cy', String(pt.y))
        halo.setAttribute('cx', String(pt.x))
        halo.setAttribute('cy', String(pt.y))

        if (trailPath) {
          trailPath.style.strokeDasharray = `${total}`
          trailPath.style.strokeDashoffset = `${total * (1 - progress)}`
        }
      }

      gsap.timeline({
        scrollTrigger: {
          id: 'alf-flow-journey',
          trigger: journeyRef.current,
          start: 'top 38%',
          end: 'bottom 68%',
          scrub: 0.75,
          onUpdate: (self) => {
            const p = Math.max(0.01, Math.min(1, self.progress))
            updateStream(pathARef.current, trailARef.current, dotARef.current, haloARef.current, p)
            updateStream(pathBRef.current, trailBRef.current, dotBRef.current, haloBRef.current, p)
            const nextStage = Math.min(5, Math.floor(self.progress * 6))
            setActiveStage((prev) => (prev === nextStage ? prev : nextStage))
          },
        },
      })
    },
    { scope: containerRef, dependencies: [reducedMotion] },
  )

  return (
    <section className="page-section section-wrap" id="arquitetura-interativa" ref={containerRef}>
      <div className="section-heading">
        <div>
          <p className="eyebrow">01 — Pipeline em tempo real · Role para acompanhar</p>
          <h2>Dois fluxos de rede atravessando o ALF-MoE</h2>
        </div>
        <p>
          Conforme você rola a página, dois pontos luminosos — um fluxo legítimo
          (ciano) e um ataque configurável (violeta) — descem da captura
          NFStream até a classificação final com pesos reais da Gating Network.
        </p>
      </div>

      <div className="flow-sticky-hud">
        <div className="flow-hud-legend">
          <span className="flow-pill flow-pill-a">
            <i className="flow-legend-dot is-cyan" /> Fluxo A: {benignFlowProfile.badge}
          </span>
          <span className="flow-pill flow-pill-b">
            <i className="flow-legend-dot is-magenta" /> Fluxo B: {attackFlow.badge}
          </span>
        </div>

        <div className="flow-hud-controls">
          <span className="flow-stage-badge" aria-live="polite">
            {STAGE_LABELS[activeStage]}
          </span>
          <div className="flow-attack-switcher" role="group" aria-label="Selecionar ataque do Fluxo B">
            {attackFlowProfiles.map((profile) => (
              <button
                key={profile.id}
                type="button"
                aria-pressed={selectedAttackId === profile.id}
                className={`mini-tab-btn ${selectedAttackId === profile.id ? 'is-active' : ''}`}
                onClick={() => setSelectedAttackId(profile.id)}
              >
                {profile.badge}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flow-journey" ref={journeyRef}>
        <div className="flow-rail-column" aria-hidden="true">
          <svg
            className="flow-track-svg"
            viewBox="0 0 120 1200"
            preserveAspectRatio="none"
          >
            <defs>
              <filter id="glow-cyan" x="-60%" y="-60%" width="220%" height="220%">
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <filter id="glow-magenta" x="-60%" y="-60%" width="220%" height="220%">
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            <path
              ref={pathARef}
              d="M 40 16 C 20 150, 58 280, 40 410 C 22 540, 58 670, 40 800 C 22 930, 58 1060, 40 1184"
              fill="none"
              stroke="rgba(120, 199, 227, 0.2)"
              strokeWidth="2"
            />
            <path
              ref={trailARef}
              d="M 40 16 C 20 150, 58 280, 40 410 C 22 540, 58 670, 40 800 C 22 930, 58 1060, 40 1184"
              fill="none"
              stroke="#78c7e3"
              strokeWidth="2.5"
            />

            <path
              ref={pathBRef}
              d="M 80 16 C 100 150, 62 280, 80 410 C 98 540, 62 670, 80 800 C 98 930, 62 1060, 80 1184"
              fill="none"
              stroke="rgba(224, 123, 255, 0.2)"
              strokeWidth="2"
            />
            <path
              ref={trailBRef}
              d="M 80 16 C 100 150, 62 280, 80 410 C 98 540, 62 670, 80 800 C 98 930, 62 1060, 80 1184"
              fill="none"
              stroke="#e07bff"
              strokeWidth="2.5"
            />

            <circle ref={haloARef} cx="40" cy="16" r="15" fill="#78c7e3" opacity="0.26" />
            <circle ref={dotARef} cx="40" cy="16" r="6.5" fill="#bdf1ff" filter="url(#glow-cyan)" />

            <circle ref={haloBRef} cx="80" cy="16" r="15" fill="#e07bff" opacity="0.28" />
            <circle ref={dotBRef} cx="80" cy="16" r="6.5" fill="#f7cbff" filter="url(#glow-magenta)" />
          </svg>
        </div>

        <div className="flow-stages-column">
          {/* Estágio 1: Coleta */}
          <article className={`flow-stage-card ${activeStage === 0 ? 'is-current' : ''}`}>
            <p className="eyebrow">Etapa 01 · Coleta de Telemetria (NFStream + FeatureExtractor)</p>
            <h3>Captura passiva e expiração de fluxos</h3>
            <p className="stage-lead">
              Workers do <code>NFStream</code> em modo promíscuo agregam pacotes via{' '}
              <code>libpcap</code>, extraem flags TCP e janela inicial em nível de byte e
              despacham vetores de 76 atributos (73 ativos após higienização) para o processo
              consumidor CUDA sob temporizadores <code>τ_idle = 120 s</code> e{' '}
              <code>τ_active = 240 s</code>.
            </p>
            <div className="dual-flow-grid">
              <div className="flow-sample-box is-cyan">
                <span className="flow-box-tag">Fluxo A · {benignFlowProfile.badge}</span>
                <p className="flow-proto">{benignFlowProfile.protocolSummary}</p>
                <dl className="flow-telemetry-dl">
                  <div><dt>Duração</dt><dd>{benignFlowProfile.telemetrySample.durationMs}</dd></div>
                  <div><dt>Pacotes</dt><dd>{benignFlowProfile.telemetrySample.packets}</dd></div>
                  <div><dt>Volume</dt><dd>{benignFlowProfile.telemetrySample.bytes}</dd></div>
                  <div><dt>Flags TCP</dt><dd>{benignFlowProfile.telemetrySample.flags}</dd></div>
                  <div><dt>IAT médio</dt><dd>{benignFlowProfile.telemetrySample.iatMean}</dd></div>
                </dl>
              </div>
              <div className="flow-sample-box is-magenta">
                <span className="flow-box-tag">Fluxo B · {attackFlow.badge}</span>
                <p className="flow-proto">{attackFlow.protocolSummary}</p>
                <dl className="flow-telemetry-dl">
                  <div><dt>Duração</dt><dd>{attackFlow.telemetrySample.durationMs}</dd></div>
                  <div><dt>Pacotes</dt><dd>{attackFlow.telemetrySample.packets}</dd></div>
                  <div><dt>Volume</dt><dd>{attackFlow.telemetrySample.bytes}</dd></div>
                  <div><dt>Flags TCP</dt><dd>{attackFlow.telemetrySample.flags}</dd></div>
                  <div><dt>IAT médio</dt><dd>{attackFlow.telemetrySample.iatMean}</dd></div>
                </dl>
              </div>
            </div>
          </article>

          {/* Estágio 2: Pré-processamento & SliceLayer */}
          <article className={`flow-stage-card ${activeStage === 1 ? 'is-current' : ''}`}>
            <p className="eyebrow">Etapa 02 · Pré-processamento Robusto &amp; SliceLayer</p>
            <h3>Normalização por percentis e particionamento em 5 domínios</h3>
            <p className="stage-lead">
              Cada fluxo passa por compressão logarítmica <code>ln(1 + x)</code> e{' '}
              <code>RobustScaler</code> (mediana e IQR), confinando o núcleo em{' '}
              <code>[−1, 1]</code> sem distorção por rajadas volumétricas. Em seguida, a camada
              customizada <code>SliceLayer</code> distribui as 73 features entre 5 subvetores
              especializados (<code>27 + 20 + 32 + 73 + 18 = 170</code> extraídos →{' '}
              <code>166</code> dimensões efetivas nos 5 ramos após subamostragem{' '}
              <code>4×4</code> na CNN, com compartilhamento espectral).
            </p>
            <div className="slice-diagram">
              <div className="slice-pill">x ∈ ℝ⁷³</div>
              <span aria-hidden="true">→</span>
              <div className="slice-targets">
                <span>x_g ∈ ℝ²⁷ → K_DNN</span>
                <span>x_s ∈ ℝ⁴ˣ⁴ˣ¹ → K_CNN</span>
                <span>x_v ∈ ℝ⁸ˣ⁴ → K_GRU</span>
                <span>x_f ∈ ℝ⁷³ → K_CAE (Hann + RFFT)</span>
                <span>x_t ∈ ℝ⁶ˣ³ → K_LSTM</span>
              </div>
            </div>
          </article>

          {/* Estágio 3: 5 Especialistas */}
          <article className={`flow-stage-card ${activeStage === 2 ? 'is-current' : ''}`}>
            <p className="eyebrow">Etapa 03 · 5 Redes Especialistas Heterogêneas</p>
            <h3>Cada ramo neural analisa um aspecto distinto dos dois fluxos</h3>
            <p className="stage-lead">
              Clique em um especialista abaixo para inspecionar sua topologia exata e comparar a
              predição auxiliar <code>ŷ^(k)</code> emitida para o Fluxo A e para o Fluxo B.
            </p>

            <div
              className="expert-tabs"
              role="tablist"
              aria-label="Selecionar especialista"
              onKeyDown={handleExpertTabKeyDown}
            >
              {alfExperts.map((expert) => (
                <button
                  id={`expert-tab-${expert.id}`}
                  key={expert.id}
                  type="button"
                  role="tab"
                  aria-selected={selectedExpertId === expert.id}
                  aria-controls="expert-detail-panel"
                  className={`expert-tab-btn ${selectedExpertId === expert.id ? 'is-active' : ''}`}
                  onClick={() => setSelectedExpertId(expert.id)}
                >
                  <span className="expert-symbol" style={{ color: expert.color }}>
                    {expert.symbol}
                  </span>
                  <small>{expert.slice}</small>
                </button>
              ))}
            </div>

            <motion.div
              id="expert-detail-panel"
              role="tabpanel"
              aria-labelledby={`expert-tab-${activeExpert.id}`}
              key={`${activeExpert.id}-${attackFlow.id}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22 }}
              className="expert-detail-card"
            >
              <div className="expert-detail-head">
                <div>
                  <h4 style={{ color: activeExpert.color }}>
                    {activeExpert.symbol} — {activeExpert.name}
                  </h4>
                  <p className="expert-domain">{activeExpert.domain}</p>
                </div>
                <span className="expert-dim-badge">{activeExpert.dims}</span>
              </div>

              <p className="expert-topology">
                <strong>Topologia:</strong> <code>{activeExpert.topology}</code>
              </p>
              <p className="expert-role">{activeExpert.role}</p>

              <div className="expert-pred-row">
                <div className="expert-pred-box is-cyan">
                  <span>Predição auxiliar Fluxo A:</span>
                  <strong>
                    {benignFlowProfile.expertTopPreds[activeExpert.id].pred} (
                    {Math.round(benignFlowProfile.expertTopPreds[activeExpert.id].confidence * 100)}
                    %)
                  </strong>
                </div>
                <div className="expert-pred-box is-magenta">
                  <span>Predição auxiliar Fluxo B:</span>
                  <strong>
                    {attackFlow.expertTopPreds[activeExpert.id].pred} (
                    {Math.round(attackFlow.expertTopPreds[activeExpert.id].confidence * 100)}%)
                  </strong>
                </div>
              </div>
            </motion.div>
          </article>

          {/* Estágio 4: Gating Network */}
          <article className={`flow-stage-card ${activeStage === 3 ? 'is-current' : ''}`}>
            <p className="eyebrow">Etapa 04 · Gating Network com Refinamento Atencional</p>
            <h3>Arbitragem dinâmica dos pesos por fluxo (CSE-CIC-IDS2018 Corrigido)</h3>
            <p className="stage-lead">
              A rede de roteamento lê o vetor completo <code>x ∈ ℝ⁷³</code>, gera relevâncias
              iniciais <code>α = σ(z_raw)</code>, calibra correlações cruzadas no espaço
              logarítmico <code>z_refined = W_g ln(α) + b_g</code> e comprime com{' '}
              <code>z̃ = tanh(z_refined)</code> antes do Softmax final{' '}
              <code>a = σ(z̃)</code> — impedindo colapso winner-takes-all.
            </p>

            <div className="gating-bars-grid">
              {alfExperts.map((expert) => {
                const weightA = benignFlowProfile.gatingWeights[expert.id] * 100
                const weightB = attackFlow.gatingWeights[expert.id] * 100
                return (
                  <div className="gating-row" key={expert.id}>
                    <div className="gating-row-label">
                      <span style={{ color: expert.color }}>{expert.symbol}</span>
                      <small>{expert.name}</small>
                    </div>
                    <div className="gating-dual-bars">
                      <div className="gating-bar-line">
                        <div className="gating-track">
                          <motion.div
                            className="gating-fill is-cyan"
                            initial={{ width: 0 }}
                            animate={{ width: `${Math.min(100, weightA * 1.8)}%` }}
                            transition={{ duration: 0.45 }}
                          />
                        </div>
                        <span>{weightA.toFixed(1)}%</span>
                      </div>
                      <div className="gating-bar-line">
                        <div className="gating-track">
                          <motion.div
                            className="gating-fill is-magenta"
                            initial={{ width: 0 }}
                            animate={{ width: `${Math.min(100, weightB * 1.8)}%` }}
                            transition={{ duration: 0.45 }}
                          />
                        </div>
                        <span>{weightB.toFixed(1)}%</span>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </article>

          {/* Estágio 5: Cálculo dos Pesos & WeightedSumFusion */}
          <article className={`flow-stage-card ${activeStage === 4 ? 'is-current' : ''}`}>
            <p className="eyebrow">Etapa 05 · Cálculo dos Pesos &amp; Fusão Aprendível (ALF)</p>
            <h3>Combinação linear ponderada e cabeça classificadora profunda</h3>
            <p className="stage-lead">
              A camada <code>WeightedSumFusion</code> calcula{' '}
              <code>z = Σₖ aₖ · ŷ^(k)</code> (k = 1..5) e envia o vetor fundido para duas
              camadas densas (128 → 64 unidades com BatchNorm, LeakyReLU e Dropout) seguidas pela
              camada Softmax final <code>ŷ_ALF ∈ ℝ^C</code>.
            </p>
            <div className="fusion-equations">
              <div className="fusion-eq-card is-cyan">
                <span>Combinação Fluxo A ({benignFlowProfile.badge})</span>
                <code>
                  z_A = {benignFlowProfile.gatingWeights.dnn.toFixed(2)}·ŷ_DNN +{' '}
                  {benignFlowProfile.gatingWeights.cnn.toFixed(2)}·ŷ_CNN +{' '}
                  {benignFlowProfile.gatingWeights.gru.toFixed(2)}·ŷ_GRU +{' '}
                  {benignFlowProfile.gatingWeights.cae.toFixed(2)}·ŷ_CAE +{' '}
                  {benignFlowProfile.gatingWeights.lstm.toFixed(2)}·ŷ_LSTM
                </code>
              </div>
              <div className="fusion-eq-card is-magenta">
                <span>Combinação Fluxo B ({attackFlow.badge})</span>
                <code>
                  z_B = {attackFlow.gatingWeights.dnn.toFixed(2)}·ŷ_DNN +{' '}
                  {attackFlow.gatingWeights.cnn.toFixed(2)}·ŷ_CNN +{' '}
                  {attackFlow.gatingWeights.gru.toFixed(2)}·ŷ_GRU +{' '}
                  {attackFlow.gatingWeights.cae.toFixed(2)}·ŷ_CAE +{' '}
                  {attackFlow.gatingWeights.lstm.toFixed(2)}·ŷ_LSTM
                </code>
              </div>
            </div>
          </article>

          {/* Estágio 6: Predição Final */}
          <article className={`flow-stage-card ${activeStage === 5 ? 'is-current' : ''}`}>
            <p className="eyebrow">Etapa 06 · Classificação Final &amp; Auditoria SIEM</p>
            <h3>Veredito dos dois fluxos na saída do pipeline</h3>
            <div className="dual-flow-grid">
              <div className="verdict-card is-cyan">
                <span className="flow-box-tag">Resultado · Fluxo A</span>
                <h4>{benignFlowProfile.finalVerdict.label}</h4>
                <p className="verdict-conf">
                  Confiança ALF-MoE:{' '}
                  <strong>{(benignFlowProfile.finalVerdict.confidence * 100).toFixed(1)}%</strong>
                </p>
                <p className="verdict-action">{benignFlowProfile.finalVerdict.action}</p>
                <pre className="siem-code">{benignFlowProfile.finalVerdict.siemNote}</pre>
              </div>
              <div className="verdict-card is-magenta">
                <span className="flow-box-tag">Resultado · Fluxo B</span>
                <h4>{attackFlow.finalVerdict.label}</h4>
                <p className="verdict-conf">
                  Confiança ALF-MoE:{' '}
                  <strong>{(attackFlow.finalVerdict.confidence * 100).toFixed(1)}%</strong>
                </p>
                <p className="verdict-action">{attackFlow.finalVerdict.action}</p>
                <pre className="siem-code">{attackFlow.finalVerdict.siemNote}</pre>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  )
}
