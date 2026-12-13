import { motion, useScroll, useSpring } from 'motion/react'
import { getRoutePath } from '../hooks/useRoute'
import type { AppRoute } from '../hooks/useRoute'
import { smoothScrollTo } from '../lib/smoothScroll'

type HeaderProps = {
  route: AppRoute
  onNavigate: (route: AppRoute, sectionId?: string) => void
}

function scrollToLocalId(targetId: string) {
  const target = document.getElementById(targetId)
  if (!target) return
  smoothScrollTo(target, { offset: -74 })
}

export function Header({ route, onNavigate }: HeaderProps) {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  })

  const homeHref = getRoutePath('home')

  return (
    <>
      <a
        className="skip-link"
        href="#conteudo"
        onClick={(e) => {
          e.preventDefault()
          const content = document.getElementById('conteudo')
          if (content) {
            content.focus({ preventScroll: true })
            smoothScrollTo(content, { offset: -74 })
          }
        }}
      >
        Pular para o conteúdo
      </a>
      <header className="site-header">
        <a
          className="wordmark"
          href={homeHref}
          aria-label="José Gregório, início"
          onClick={(e) => {
            e.preventDefault()
            onNavigate('home', 'home')
          }}
        >
          JG<span>.</span>
        </a>

        {route === 'home' && (
          <nav aria-label="Navegação principal">
            <button
              type="button"
              className="nav-btn"
              onClick={() => scrollToLocalId('universo')}
            >
              Universo
            </button>
            <button
              type="button"
              className="nav-btn"
              onClick={() => scrollToLocalId('sobre')}
            >
              Sobre
            </button>
            <button
              type="button"
              className="nav-btn"
              onClick={() => scrollToLocalId('tecnologias')}
            >
              Tecnologias
            </button>
            <button
              type="button"
              className="nav-btn"
              onClick={() => scrollToLocalId('projetos')}
            >
              Projetos
            </button>
            <button
              type="button"
              className="nav-btn"
              onClick={() => scrollToLocalId('contato')}
            >
              Contato
            </button>
          </nav>
        )}

        {route === 'alf-moe' && (
          <nav aria-label="Navegação da pesquisa ALF-MoE">
            <a
              href={homeHref}
              onClick={(e) => {
                e.preventDefault()
                onNavigate('home', 'projetos')
              }}
            >
              ← Portfólio
            </a>
            <button
              type="button"
              className="nav-btn"
              onClick={() => scrollToLocalId('arquitetura-interativa')}
            >
              Pipeline
            </button>
            <button
              type="button"
              className="nav-btn"
              onClick={() => scrollToLocalId('eda-dados')}
            >
              EDA
            </button>
            <button
              type="button"
              className="nav-btn"
              onClick={() => scrollToLocalId('desempenho')}
            >
              Desempenho
            </button>
            <button
              type="button"
              className="nav-btn"
              onClick={() => scrollToLocalId('artefatos')}
            >
              Downloads
            </button>
            <button
              type="button"
              className="nav-btn"
              onClick={() => scrollToLocalId('bibliografia')}
            >
              Bibliografia
            </button>
          </nav>
        )}

        {route === 'mst' && (
          <nav aria-label="Navegação do projeto Árvore Geradora Mínima">
            <a
              href={homeHref}
              onClick={(e) => {
                e.preventDefault()
                onNavigate('home', 'projetos')
              }}
            >
              ← Portfólio
            </a>
            <button
              type="button"
              className="nav-btn"
              onClick={() => scrollToLocalId('algoritmo-tecnologias')}
            >
              Algoritmo
            </button>
            <button
              type="button"
              className="nav-btn"
              onClick={() => scrollToLocalId('memoria-distribuida')}
            >
              Memória
            </button>
            <button
              type="button"
              className="nav-btn"
              onClick={() => scrollToLocalId('simulador-boruvka')}
            >
              Borůvka
            </button>
            <button
              type="button"
              className="nav-btn"
              onClick={() => scrollToLocalId('cluster-maquinas')}
            >
              Cluster
            </button>
            <button
              type="button"
              className="nav-btn"
              onClick={() => scrollToLocalId('benchmarks-mst')}
            >
              Benchmarks
            </button>
            <button
              type="button"
              className="nav-btn"
              onClick={() => scrollToLocalId('mst-artefatos')}
            >
              Downloads
            </button>
          </nav>
        )}

        {route === 'distorrent' && (
          <nav aria-label="Navegação do projeto DisTorrent">
            <a
              href={homeHref}
              onClick={(e) => {
                e.preventDefault()
                onNavigate('home', 'projetos')
              }}
            >
              ← Portfólio
            </a>
            <button
              type="button"
              className="nav-btn"
              onClick={() => scrollToLocalId('simulador-chord')}
            >
              Anel Chord
            </button>
            <button
              type="button"
              className="nav-btn"
              onClick={() => scrollToLocalId('camadas-distorrent')}
            >
              Camadas
            </button>
            <button
              type="button"
              className="nav-btn"
              onClick={() => scrollToLocalId('engenharia-multilab')}
            >
              Multi-Lab
            </button>
            <button
              type="button"
              className="nav-btn"
              onClick={() => scrollToLocalId('distorrent-artefatos')}
            >
              Downloads
            </button>
          </nav>
        )}

        {route === 'compiladores' && (
          <nav aria-label="Navegação do projeto Compiladores">
            <a
              href={homeHref}
              onClick={(e) => {
                e.preventDefault()
                onNavigate('home', 'projetos')
              }}
            >
              ← Portfólio
            </a>
            <button
              type="button"
              className="nav-btn"
              onClick={() => scrollToLocalId('comparador-compiladores')}
            >
              Comparador
            </button>
            <button
              type="button"
              className="nav-btn"
              onClick={() => scrollToLocalId('matriz-compiladores')}
            >
              Matriz
            </button>
            <button
              type="button"
              className="nav-btn"
              onClick={() => scrollToLocalId('comp-artefatos')}
            >
              Downloads
            </button>
          </nav>
        )}

        <button
          type="button"
          className="header-link"
          onClick={() => onNavigate('home', 'contato')}
        >
          Vamos conversar <span aria-hidden="true">↗</span>
        </button>

        <motion.div
          className="scroll-progress-bar"
          style={{ scaleX }}
          aria-hidden="true"
        />
      </header>
    </>
  )
}
