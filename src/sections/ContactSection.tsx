import { useRef } from 'react'
import { Reveal } from '../components/Reveal'
import { socialLinks } from '../data/portfolio'
import { gsap, useGSAP } from '../lib/gsap'

export function ContactSection() {
  const sectionRef = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        if (!sectionRef.current) return

        gsap.fromTo(
          '.contact-orbit',
          { rotation: -18, scale: 0.92 },
          {
            rotation: 24,
            scale: 1.08,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1,
            },
          },
        )
      })
    },
    { scope: sectionRef },
  )

  return (
    <section
      className="contact-section section-wrap"
      id="contato"
      ref={sectionRef}
    >
      <div className="contact-orbit" aria-hidden="true">
        ✳
      </div>
      <Reveal>
        <p className="eyebrow">05 — Próxima conexão</p>
        <h2>
          Uma boa conversa
          <br />
          começa com uma pergunta.
        </h2>
        <p className="contact-copy">
          Se você também gosta de explorar ideias e sistemas, vamos nos
          conectar.
        </p>

        <div className="contact-links">
          {socialLinks.map((link) => {
            if (link.href) {
              const isExternal = link.href.startsWith('http')
              return (
                <a
                  key={link.label}
                  href={link.href}
                  target={isExternal ? '_blank' : undefined}
                  rel={isExternal ? 'noopener noreferrer' : undefined}
                >
                  {link.label}
                  <span aria-hidden="true">↗</span>
                </a>
              )
            }

            return (
              <span
                className="contact-link-placeholder"
                key={link.label}
                aria-label={`${link.label}: link não configurado`}
              >
                {link.label}
                <small>não configurado</small>
              </span>
            )
          })}
        </div>
      </Reveal>
    </section>
  )
}
