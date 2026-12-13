import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { projects } from '../data/portfolio'
import { getRoutePath } from '../hooks/useRoute'
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap'
import { smoothScrollTo } from '../lib/smoothScroll'
import type { DetailRoute } from '../types/portfolio'

type ProjectsSectionProps = {
  highlightedProjectId: string | null
  requestedProject: { id: string; seq: number } | null
  onOpenRoute: (route: DetailRoute) => void
}

export function ProjectsSection({
  highlightedProjectId,
  requestedProject,
  onOpenRoute,
}: ProjectsSectionProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const progressFillRef = useRef<HTMLDivElement>(null)
  const [activeSceneIndex, setActiveSceneIndex] = useState<number>(0)

  useEffect(() => {
    if (!requestedProject) return
    const idx = projects.findIndex((p) => p.id === requestedProject.id)
    if (idx !== -1) {
      setActiveSceneIndex(idx)
    }
  }, [requestedProject])

  useEffect(() => {
    if (ScrollTrigger.getById('projects-pin') || !progressFillRef.current) return
    progressFillRef.current.style.transform = `scaleX(${(activeSceneIndex + 1) / projects.length})`
  }, [activeSceneIndex])

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add('(min-width: 901px) and (prefers-reduced-motion: no-preference)', () => {
        if (!stageRef.current) return

        gsap.timeline({
          scrollTrigger: {
            id: 'projects-pin',
            trigger: stageRef.current,
            start: 'top 74px',
            end: '+=340%',
            pin: true,
            pinSpacing: true,
            scrub: 0.8,
            anticipatePin: 1,
            onUpdate: (self) => {
              if (progressFillRef.current) {
                progressFillRef.current.style.transform = `scaleX(${self.progress})`
              }
              const nextIdx = Math.min(
                projects.length - 1,
                Math.floor(self.progress * projects.length),
              )
              setActiveSceneIndex((prev) => (prev === nextIdx ? prev : nextIdx))
            },
          },
        })
      })
    },
    { scope: sectionRef },
  )

  const jumpToProject = (index: number) => {
    const clamped = Math.max(0, Math.min(projects.length - 1, index))
    const trigger = ScrollTrigger.getById('projects-pin')
    if (trigger) {
      const targetProgress =
        clamped === 0
          ? 0.03
          : clamped === projects.length - 1
            ? 0.97
            : (clamped + 0.5) / projects.length
      const targetY =
        trigger.start + (trigger.end - trigger.start) * targetProgress
      smoothScrollTo(targetY)
      return
    }

    setActiveSceneIndex(clamped)
    if (progressFillRef.current) {
      progressFillRef.current.style.transform = `scaleX(${(clamped + 1) / projects.length})`
    }
  }

  const activeProject = projects[activeSceneIndex] ?? projects[0]
  const isHighlighted = highlightedProjectId === activeProject.id

  return (
    <section
      className="projects-section section-wrap"
      id="projetos"
      ref={sectionRef}
    >
      <div className="cinematic-stage projects-stage" ref={stageRef}>
        <div className="projects-topbar">
          <div>
            <p className="eyebrow">04 — Experimentos &amp; Pesquisas</p>
            <h2>Ideias que ganham forma.</h2>
          </div>

          <div className="projects-hud" aria-label="Controle de projetos">
            <div className="projects-hud-row">
              <span className="projects-counter">
                0{activeSceneIndex + 1} / 0{projects.length}
              </span>
              <div className="projects-arrows">
                <button
                  type="button"
                  className="mini-tab-btn"
                  aria-label="Projeto anterior"
                  disabled={activeSceneIndex === 0}
                  onClick={() => jumpToProject(activeSceneIndex - 1)}
                >
                  ←
                </button>
                <button
                  type="button"
                  className="mini-tab-btn"
                  aria-label="Próximo projeto"
                  disabled={activeSceneIndex === projects.length - 1}
                  onClick={() => jumpToProject(activeSceneIndex + 1)}
                >
                  →
                </button>
              </div>
            </div>
            <div className="projects-progress-track" aria-hidden="true">
              <div className="projects-progress-fill" ref={progressFillRef} />
            </div>
          </div>
        </div>

        <div className="project-showcase">
          <AnimatePresence mode="wait">
            <motion.article
              key={activeProject.id}
              id={`projeto-${activeProject.id}`}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className={`project-showcase-card project-${activeProject.accentClass} ${
                isHighlighted ? 'project-card-highlighted' : ''
              }`}
            >
              <div className="project-showcase-visual">
                <span className="project-code">{activeProject.code}</span>
                <span className="project-glyph" aria-hidden="true">
                  {activeProject.glyph}
                </span>
                <div className="project-showcase-metric">
                  <strong>{activeProject.headlineMetric}</strong>
                  <span className="project-status">{activeProject.status}</span>
                </div>
              </div>

              <div className="project-showcase-body">
                <span className="project-showcase-cat">
                  {activeProject.category}
                </span>
                <h3>{activeProject.name}</h3>
                <p className="project-showcase-summary">
                  {activeProject.shortSummary}
                </p>

                <div className="project-tags">
                  {activeProject.tools.slice(0, 4).map((tool) => (
                    <span key={tool}>{tool}</span>
                  ))}
                </div>

                <div className="project-showcase-actions">
                  {activeProject.links.map((link) => {
                    if (link.kind === 'page' && activeProject.detailRoute) {
                      return (
                        <a
                          key={link.label}
                          href={getRoutePath(activeProject.detailRoute)}
                          className="primary-link project-detail-cta"
                          onClick={(e) => {
                            e.preventDefault()
                            onOpenRoute(activeProject.detailRoute!)
                          }}
                        >
                          {link.label} <span aria-hidden="true">→</span>
                        </a>
                      )
                    }

                    if (link.kind === 'contact') {
                      return (
                        <button
                          key={link.label}
                          type="button"
                          className="text-link text-link-button"
                          onClick={() => {
                            const el = document.getElementById('contato')
                            if (el) {
                              smoothScrollTo(el, { offset: -74 })
                            }
                          }}
                        >
                          {link.label} <span aria-hidden="true">↗</span>
                        </button>
                      )
                    }

                    if (link.href) {
                      const isExternal = link.href.startsWith('http')
                      return (
                        <a
                          key={link.label}
                          className="text-link"
                          href={link.href}
                          target={isExternal ? '_blank' : undefined}
                          rel={isExternal ? 'noopener noreferrer' : undefined}
                        >
                          {link.label} <span aria-hidden="true">↗</span>
                        </a>
                      )
                    }

                    return (
                      <span
                        key={link.label}
                        className="project-link-placeholder"
                      >
                        {link.label} <small>(em breve)</small>
                      </span>
                    )
                  })}
                </div>
              </div>
            </motion.article>
          </AnimatePresence>
        </div>

        <nav className="project-index-bar" aria-label="Índice de projetos">
          {projects.map((project, idx) => {
            const isCurrent = activeSceneIndex === idx
            return (
              <button
                key={project.id}
                type="button"
                aria-current={isCurrent ? 'true' : undefined}
                className={`project-index-btn ${isCurrent ? 'is-active' : ''}`}
                onClick={() => jumpToProject(idx)}
              >
                {isCurrent && (
                  <motion.span
                    layoutId="active-project-tab"
                    className="project-index-indicator"
                    transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                  />
                )}
                <span className="project-index-num">0{idx + 1}</span>
                <span>{project.shortLabel}</span>
              </button>
            )
          })}
        </nav>
      </div>
    </section>
  )
}
