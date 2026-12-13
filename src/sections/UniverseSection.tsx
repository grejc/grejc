import { lazy, Suspense, useEffect, useRef } from 'react'
import { DomainPanel } from '../components/DomainPanel'
import { SceneErrorBoundary } from '../components/SceneErrorBoundary'
import { knowledgeDomains } from '../data/portfolio'
import { useInViewOnce } from '../hooks/useInViewOnce'
import { gsap, useGSAP } from '../lib/gsap'
import type { ZoomCommand } from '../scenes/CameraRig'
import type { DetailRoute, DomainId } from '../types/portfolio'
import { useState } from 'react'

const KnowledgeScene = lazy(() => import('../scenes/KnowledgeScene'))

type UniverseSectionProps = {
  selectedDomain: DomainId | null
  resetSignal: number
  onSelectDomain: (id: DomainId | null) => void
  onReset: () => void
  onFocusProject: (projectId: string) => void
  onOpenRoute: (route: DetailRoute) => void
}

export function UniverseSection({
  selectedDomain,
  resetSignal,
  onSelectDomain,
  onReset,
  onFocusProject,
  onOpenRoute,
}: UniverseSectionProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const sceneShellRef = useRef<HTMLDivElement>(null)
  const scrollProgressRef = useRef(0.5)
  const progressFillRef = useRef<HTMLDivElement>(null)

  const [zoomCommand, setZoomCommand] = useState<ZoomCommand>({ delta: 0, seq: 0 })
  const shouldLoadScene = useInViewOnce(sceneShellRef, '260px 0px')
  const activeDomain = knowledgeDomains.find(
    (domain) => domain.id === selectedDomain,
  )

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add('(min-width: 901px) and (prefers-reduced-motion: no-preference)', () => {
        if (!stageRef.current) return

        gsap.timeline({
          scrollTrigger: {
            id: 'universe-pin',
            trigger: stageRef.current,
            start: 'top 74px',
            end: '+=130%',
            pin: true,
            pinSpacing: true,
            scrub: 0.9,
            anticipatePin: 1,
            onUpdate: (self) => {
              scrollProgressRef.current = self.progress
              if (progressFillRef.current) {
                progressFillRef.current.style.transform = `scaleX(${self.progress})`
              }
            },
          },
        })
      })
    },
    { scope: sectionRef },
  )

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && selectedDomain !== null) {
        onReset()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onReset, selectedDomain])

  const adjustZoom = (delta: number) => {
    setZoomCommand((prev) => ({ delta, seq: prev.seq + 1 }))
  }

  return (
    <section
      className="universe-section section-wrap"
      id="universo"
      ref={sectionRef}
    >
      <div className="cinematic-stage universe-stage" ref={stageRef}>
        <div className="section-heading">
          <div>
            <p className="eyebrow">01 — Mapa de interesses</p>
            <h2>Universo do conhecimento</h2>
          </div>
          <p>
            Uma paisagem viva de ideias, conexões e perguntas que guiam minha
            jornada.
          </p>
        </div>

        <div className="universe-layout">
          <div
            className="scene-shell"
            ref={sceneShellRef}
            role="region"
            aria-label="Observatório 3D interativo de áreas do conhecimento"
          >
            <div className="scene-topline">
              <span>
                <span className="status-dot" />
                OBSERVATÓRIO ATIVO
              </span>
              <span>CAMPO INTERATIVO · 01</span>
            </div>

            {shouldLoadScene ? (
              <SceneErrorBoundary>
                <Suspense
                  fallback={
                    <div className="scene-loading">
                      <span className="loader-ring" />
                      Preparando o observatório...
                    </div>
                  }
                >
                  <KnowledgeScene
                    selectedDomain={selectedDomain}
                    resetSignal={resetSignal}
                    zoomCommand={zoomCommand}
                    scrollProgressRef={scrollProgressRef}
                    onSelect={onSelectDomain}
                    onReset={onReset}
                  />
                </Suspense>
              </SceneErrorBoundary>
            ) : (
              <div className="scene-loading">
                O observatório será preparado quando você se aproximar.
              </div>
            )}

            <div className="scene-caption">
              <span>
                Clique em uma órbita · arraste para girar · use + / − para
                aproximar
              </span>
              <div className="scene-caption-actions">
                <button
                  type="button"
                  className="scene-zoom-btn"
                  aria-label="Afastar câmera"
                  onClick={() => adjustZoom(1.4)}
                >
                  −
                </button>
                <button
                  type="button"
                  className="scene-zoom-btn"
                  aria-label="Aproximar câmera"
                  onClick={() => adjustZoom(-1.4)}
                >
                  +
                </button>
                <button
                  type="button"
                  className="scene-reset-btn"
                  onClick={onReset}
                >
                  ↺ <span>Visão inicial</span>
                </button>
              </div>
            </div>

            <div className="universe-progress-track" aria-hidden="true">
              <div className="universe-progress-fill" ref={progressFillRef} />
            </div>
          </div>

          <DomainPanel
            selectedDomain={selectedDomain}
            activeDomain={activeDomain}
            onSelectDomain={(id) => onSelectDomain(id)}
            onReset={onReset}
            onFocusProject={onFocusProject}
            onOpenRoute={onOpenRoute}
          />
        </div>

        <p className="universe-note">
          O mapa representa interesses e áreas em estudo — não níveis de
          proficiência. Pressione Esc ou clique no núcleo central para voltar à
          visão inicial.
        </p>
      </div>
    </section>
  )
}
