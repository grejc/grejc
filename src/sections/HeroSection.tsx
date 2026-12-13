import { useRef } from 'react'
import { gsap, useGSAP } from '../lib/gsap'
import { smoothScrollTo } from '../lib/smoothScroll'

function scrollToUniverse() {
  const target = document.getElementById('universo')
  if (!target) return
  smoothScrollTo(target, { offset: -74 })
}

export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add('(min-width: 901px) and (prefers-reduced-motion: no-preference)', () => {
        if (!stageRef.current) return

        const tl = gsap.timeline({
          scrollTrigger: {
            id: 'hero-pin',
            trigger: stageRef.current,
            start: 'top 74px',
            end: '+=85%',
            pin: true,
            pinSpacing: true,
            scrub: 0.9,
            anticipatePin: 1,
          },
        })

        tl.to(
          '.hero-art',
          { scale: 1.32, y: -24, ease: 'none' },
          0,
        )
          .to('.orbit-one', { rotation: 38, ease: 'none' }, 0)
          .to('.orbit-two', { rotation: -42, ease: 'none' }, 0)
          .to('.hero-copy', { y: -52, opacity: 0.18, ease: 'none' }, 0)
          .to('.scroll-cue', { opacity: 0, y: 12, ease: 'none' }, 0)
      })
    },
    { scope: sectionRef },
  )

  return (
    <section className="section-wrap" id="home" ref={sectionRef}>
      <div className="cinematic-stage hero hero-stage" ref={stageRef}>
        <div className="hero-copy">
          <p className="eyebrow">
            <span className="status-dot" />
            Ciência da Computação · UEMS
          </p>
          <h1>
            Explorando a interseção entre <em>inteligência</em>, tecnologia e
            segurança.
          </h1>
          <p className="hero-summary">
            Bacharel em Ciência da Computação, interessado em compreender
            sistemas complexos, construir soluções inteligentes e desenvolver
            tecnologias mais seguras.
          </p>
          <button
            type="button"
            className="primary-link"
            onClick={scrollToUniverse}
          >
            Explorar universo de conhecimento <span aria-hidden="true">↓</span>
          </button>
          <div className="hero-meta">
            <span>MS, Brasil</span>
            <span className="meta-line" />
            <span>Aprendendo, pesquisando, construindo</span>
          </div>
        </div>

        <div className="hero-art" aria-hidden="true">
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <div className="hero-core">
            <span>JG</span>
          </div>
          <span className="hero-star star-a">✳</span>
          <span className="hero-star star-b">·</span>
          <span className="art-label label-a">curiosidade / 01</span>
          <span className="art-label label-b">pensamento sistêmico</span>
        </div>

        <button type="button" className="scroll-cue" onClick={scrollToUniverse}>
          <span />
          role para explorar
        </button>
      </div>
    </section>
  )
}
