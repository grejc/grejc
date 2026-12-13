import { useRef } from 'react'
import { gsap, useGSAP } from '../lib/gsap'

export function AboutSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add('(min-width: 901px) and (prefers-reduced-motion: no-preference)', () => {
        if (!stageRef.current) return

        const details = gsap.utils.toArray<HTMLElement>(
          '.about-detail',
          stageRef.current,
        )

        gsap.set('.about-lead', { opacity: 0.45, y: 18 })
        gsap.set('.about-rail-fill', { scaleY: 0 })
        gsap.set(details, { opacity: 0.25, y: 28 })

        const tl = gsap.timeline({
          scrollTrigger: {
            id: 'about-pin',
            trigger: stageRef.current,
            start: 'top 74px',
            end: '+=115%',
            pin: true,
            pinSpacing: true,
            scrub: 0.85,
            anticipatePin: 1,
          },
        })

        tl.to('.about-lead', { opacity: 1, y: 0, duration: 0.4, ease: 'none' }, 0)
          .to('.about-rail-fill', { scaleY: 1, duration: 1, ease: 'none' }, 0)

        details.forEach((detail, index) => {
          tl.to(
            detail,
            { opacity: 1, y: 0, duration: 0.35, ease: 'none' },
            0.12 + index * 0.28,
          )
        })
      })
    },
    { scope: sectionRef },
  )

  return (
    <section className="about-section section-wrap" id="sobre" ref={sectionRef}>
      <div className="cinematic-stage about-stage" ref={stageRef}>
        <div className="section-heading">
          <div>
            <p className="eyebrow">02 — Contexto</p>
            <h2>Curiosidade como método.</h2>
          </div>
          <p>
            Entender como as peças se conectam antes de decidir o que construir.
          </p>
        </div>

        <div className="about-grid">
          <p className="about-lead">
            Sou José Gregório, bacharel em Ciência da Computação pela
            Universidade Estadual de Mato Grosso do Sul (UEMS). Gosto de
            investigar problemas complexos e aprender como sistemas inteligentes e
            seguros podem ser projetados.
          </p>

          <div className="about-details-col">
            <div className="about-rail" aria-hidden="true">
              <div className="about-rail-fill" />
            </div>

            <div className="about-detail">
              <div className="about-symbol" aria-hidden="true">
                ∴
              </div>
              <div>
                <p className="panel-label">Formação</p>
                <h3>Bacharel em Ciência da Computação</h3>
                <p>Universidade Estadual de Mato Grosso do Sul (UEMS)</p>
                <p className="muted">Graduação concluída</p>
              </div>
            </div>

            <div className="about-detail">
              <div className="about-symbol" aria-hidden="true">
                ⌁
              </div>
              <div>
                <p className="panel-label">Modo de pensar</p>
                <h3>Observar · modelar · experimentar</h3>
                <p>
                  Com interesse por pensamento científico, resolução de problemas e
                  pelas estruturas que tornam sistemas complexos compreensíveis.
                </p>
              </div>
            </div>

            <div className="about-detail">
              <div className="about-symbol" aria-hidden="true">
                ◈
              </div>
              <div>
                <p className="panel-label">Foco de investigação</p>
                <h3>Sistemas complexos, inteligência e segurança</h3>
                <p>
                  Explorando como aprendizado de máquina, dados em escala e
                  engenharia de software se apoiam na construção de tecnologias mais
                  confiáveis.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
