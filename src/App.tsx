import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { projects } from './data/portfolio'
import { useReducedMotion } from './hooks/useReducedMotion'
import { useRoute } from './hooks/useRoute'
import { ScrollTrigger } from './lib/gsap'
import {
  initSmoothScroll,
  refreshSmoothScroll,
  smoothScrollTo,
} from './lib/smoothScroll'
import { AboutSection } from './sections/AboutSection'
import { ContactSection } from './sections/ContactSection'
import { HeroSection } from './sections/HeroSection'
import { ProjectsSection } from './sections/ProjectsSection'
import { TechnologiesSection } from './sections/TechnologiesSection'
import { UniverseSection } from './sections/UniverseSection'
import type { DomainId } from './types/portfolio'

const AlfMoePage = lazy(() => import('./pages/AlfMoePage'))
const MstHpcPage = lazy(() => import('./pages/MstHpcPage'))
const DisTorrentPage = lazy(() => import('./pages/DisTorrentPage'))
const CompiladoresPage = lazy(() => import('./pages/CompiladoresPage'))

function App() {
  const { route, navigateTo } = useRoute()
  const reducedMotion = useReducedMotion()
  const [selectedDomain, setSelectedDomain] = useState<DomainId | null>(null)
  const [resetSignal, setResetSignal] = useState(0)
  const [highlightedProjectId, setHighlightedProjectId] = useState<string | null>(
    null,
  )
  const [requestedProject, setRequestedProject] = useState<{
    id: string
    seq: number
  } | null>(null)
  const highlightTimerRef = useRef<number | null>(null)

  useEffect(() => {
    if (reducedMotion) return
    return initSmoothScroll()
  }, [reducedMotion])

  useEffect(() => {
    let cancelled = false
    if ('fonts' in document) {
      document.fonts.ready.then(() => {
        if (!cancelled) {
          refreshSmoothScroll()
        }
      })
    }

    return () => {
      cancelled = true
      if (highlightTimerRef.current !== null) {
        window.clearTimeout(highlightTimerRef.current)
      }
    }
  }, [])

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      refreshSmoothScroll()
    })
    return () => window.cancelAnimationFrame(id)
  }, [route])

  const handleResetUniverse = useCallback(() => {
    setSelectedDomain(null)
    setResetSignal((signal) => signal + 1)
  }, [])

  const handleFocusProject = useCallback((projectId: string) => {
    setRequestedProject((prev) => ({
      id: projectId,
      seq: prev ? prev.seq + 1 : 1,
    }))
    setHighlightedProjectId(projectId)
    if (highlightTimerRef.current !== null) {
      window.clearTimeout(highlightTimerRef.current)
    }
    highlightTimerRef.current = window.setTimeout(() => {
      setHighlightedProjectId(null)
      highlightTimerRef.current = null
    }, 3000)

    const trigger = ScrollTrigger.getById('projects-pin')
    if (trigger && projects.length > 1) {
      const index = Math.max(
        0,
        projects.findIndex((project) => project.id === projectId),
      )
      const targetProgress =
        index === 0
          ? 0.03
          : index === projects.length - 1
            ? 0.97
            : (index + 0.5) / projects.length
      const top = trigger.start + (trigger.end - trigger.start) * targetProgress
      smoothScrollTo(top)
      return
    }

    const projectsEl = document.getElementById('projetos')
    if (projectsEl) {
      smoothScrollTo(projectsEl, { offset: -74 })
    }
  }, [])

  return (
    <>
      <Header route={route} onNavigate={navigateTo} />

      <main id="conteudo" tabIndex={-1}>
        {route === 'home' && (
          <>
            <HeroSection />
            <UniverseSection
              selectedDomain={selectedDomain}
              resetSignal={resetSignal}
              onSelectDomain={setSelectedDomain}
              onReset={handleResetUniverse}
              onFocusProject={handleFocusProject}
              onOpenRoute={(targetRoute) => navigateTo(targetRoute)}
            />
            <AboutSection />
            <TechnologiesSection />
            <ProjectsSection
              highlightedProjectId={highlightedProjectId}
              requestedProject={requestedProject}
              onOpenRoute={(targetRoute) => navigateTo(targetRoute)}
            />
            <ContactSection />
          </>
        )}

        {route === 'alf-moe' && (
          <Suspense
            fallback={
              <div className="page-loading section-wrap">
                <span className="loader-ring" />
                Carregando pesquisa ALF-MoE...
              </div>
            }
          >
            <AlfMoePage onNavigate={navigateTo} />
          </Suspense>
        )}

        {route === 'mst' && (
          <Suspense
            fallback={
              <div className="page-loading section-wrap">
                <span className="loader-ring" />
                Carregando experimento Árvore Geradora Mínima...
              </div>
            }
          >
            <MstHpcPage onNavigate={navigateTo} />
          </Suspense>
        )}

        {route === 'distorrent' && (
          <Suspense
            fallback={
              <div className="page-loading section-wrap">
                <span className="loader-ring" />
                Carregando sistema distribuído DisTorrent...
              </div>
            }
          >
            <DisTorrentPage onNavigate={navigateTo} />
          </Suspense>
        )}

        {route === 'compiladores' && (
          <Suspense
            fallback={
              <div className="page-loading section-wrap">
                <span className="loader-ring" />
                Carregando comparativo LR(1) vs. LL(1)...
              </div>
            }
          >
            <CompiladoresPage onNavigate={navigateTo} />
          </Suspense>
        )}
      </main>

      <Footer onNavigate={navigateTo} />
    </>
  )
}

export default App
