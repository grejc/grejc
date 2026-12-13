import { Component, lazy, Suspense, useEffect, useRef, useState } from 'react'
import type { ErrorInfo, ReactNode } from 'react'
import { knowledgeDomains, projects, socialLinks, technologyGroups } from './data/portfolio'
import './App.css'

const KnowledgeScene = lazy(() => import('./scenes/KnowledgeScene'))

type SceneErrorBoundaryProps = { children: ReactNode }
type SceneErrorBoundaryState = { hasError: boolean }

class SceneErrorBoundary extends Component<SceneErrorBoundaryProps, SceneErrorBoundaryState> {
  state: SceneErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): SceneErrorBoundaryState {
    return { hasError: true }
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('The knowledge scene could not be rendered.', error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      return <div className="scene-fallback">The 3D observatory is unavailable here. Explore the domains using the list beside it.</div>
    }

    return this.props.children
  }
}

function App() {
  const [selectedDomain, setSelectedDomain] = useState<string | null>(null)
  const [sceneVersion, setSceneVersion] = useState(0)
  const [shouldLoadScene, setShouldLoadScene] = useState(false)
  const sceneShell = useRef<HTMLDivElement>(null)
  const activeDomain = knowledgeDomains.find((domain) => domain.id === selectedDomain)

  useEffect(() => {
    const element = sceneShell.current
    if (!element) return
    if (!('IntersectionObserver' in window)) {
      setShouldLoadScene(true)
      return
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setShouldLoadScene(true)
        observer.disconnect()
      }
    }, { rootMargin: '200px 0px' })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  const resetUniverse = () => {
    setSelectedDomain(null)
    setSceneVersion((version) => version + 1)
  }

  return (
    <>
      <header className="site-header">
        <a className="wordmark" href="#home" aria-label="José Gregório, início">
          JG<span>.</span>
        </a>
        <nav aria-label="Navegação principal">
          <a href="#universo">Universo</a>
          <a href="#sobre">Sobre</a>
          <a href="#projetos">Projetos</a>
          <a href="#contato">Contato</a>
        </nav>
        <a className="header-link" href="#contato">Vamos conversar <span aria-hidden="true">↗</span></a>
      </header>

      <main>
        <section className="hero section-wrap" id="home">
          <div className="hero-copy">
            <p className="eyebrow"><span className="status-dot" /> Ciência da Computação · UEMS</p>
            <h1>Explorando a interseção entre <em>inteligência</em>, tecnologia e segurança.</h1>
            <p className="hero-summary">
              Estudante de Ciência da Computação, interessado em compreender sistemas complexos,
              construir soluções inteligentes e desenvolver tecnologias mais seguras.
            </p>
            <a className="primary-link" href="#universo">Explorar universo de conhecimento <span aria-hidden="true">↓</span></a>
            <div className="hero-meta"><span>MS, Brasil</span><span className="meta-line" /><span>Aprendendo, pesquisando, construindo</span></div>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="orbit orbit-one" /><div className="orbit orbit-two" />
            <div className="hero-core"><span>JG</span></div>
            <span className="hero-star star-a">✳</span><span className="hero-star star-b">·</span>
            <span className="art-label label-a">curiosity / 01</span><span className="art-label label-b">systems thinking</span>
          </div>
          <a className="scroll-cue" href="#universo"><span /> role para explorar</a>
        </section>

        <section className="universe-section section-wrap" id="universo">
          <div className="section-heading">
            <div><p className="eyebrow">01 — Mapa de interesses</p><h2>Universo do conhecimento</h2></div>
            <p>Uma paisagem viva de ideias, conexões e perguntas que guiam minha jornada.</p>
          </div>
          <div className="universe-layout">
            <div className="scene-shell" ref={sceneShell}>
              <div className="scene-topline"><span><span className="status-dot" /> SISTEMA ONLINE</span><span>INTERACTIVE FIELD · 01</span></div>
              {shouldLoadScene ? (
                <SceneErrorBoundary>
                  <Suspense fallback={<div className="scene-loading"><span className="loader-ring" />Preparando o observatório...</div>}>
                    <KnowledgeScene key={sceneVersion} selectedDomain={selectedDomain} onSelect={setSelectedDomain} />
                  </Suspense>
                </SceneErrorBoundary>
              ) : <div className="scene-loading">O observatório será preparado quando você se aproximar.</div>}
              <div className="scene-caption"><span>Arraste para orbitar · scroll para aproximar</span><button type="button" onClick={resetUniverse}>↺ <span>Visão inicial</span></button></div>
            </div>
            <aside className="domain-panel" aria-live="polite">
              <p className="eyebrow">{activeDomain ? `ÁREA · ${activeDomain.index}` : 'NÚCLEO · JG'}</p>
              <h3>{activeDomain?.name ?? 'Um mapa em construção'}</h3>
              <p className="domain-description">{activeDomain?.description ?? 'Selecione um ponto no mapa para conhecer os temas que estudo e as conexões que investigo.'}</p>
              {activeDomain ? (
                <>
                  <div className="tag-list" aria-label="Conceitos relacionados">
                    {activeDomain.concepts.map((concept) => <span key={concept}>{concept}</span>)}
                  </div>
                  <div className="panel-divider" />
                  <p className="panel-label">Tecnologias e ferramentas</p>
                  <p className="tool-list">{activeDomain.tools.join(' · ')}</p>
                  {activeDomain.project && <a className="text-link" href="#projetos">Ver projeto relacionado <span aria-hidden="true">↗</span></a>}
                </>
              ) : null}
              <p className="panel-label domain-picker-label">{activeDomain ? 'Explorar outra área' : 'Áreas de conhecimento'}</p>
              <div className="domain-list" aria-label="Áreas de conhecimento">
                {knowledgeDomains.map((domain) => (
                  <button type="button" key={domain.id} aria-pressed={selectedDomain === domain.id} onClick={() => setSelectedDomain(domain.id)}>
                    <span className="domain-index">{domain.index}</span>{domain.name}<span className="domain-arrow">↗</span>
                  </button>
                ))}
              </div>
              <div className="panel-footnote"><span className="connection-key" /> temas em exploração contínua</div>
            </aside>
          </div>
          <p className="universe-note">O mapa representa interesses em estudo — não níveis de proficiência.</p>
        </section>

        <section className="about-section section-wrap" id="sobre">
          <div className="section-heading">
            <div><p className="eyebrow">02 — Contexto</p><h2>Curiosidade como método.</h2></div>
            <p>Entender como as peças se conectam antes de decidir o que construir.</p>
          </div>
          <div className="about-grid">
            <p className="about-lead">Sou José Gregório, estudante de Ciência da Computação na Universidade Estadual de Mato Grosso do Sul. Gosto de investigar problemas complexos e aprender como sistemas inteligentes e seguros podem ser construídos.</p>
            <div className="about-detail">
              <div className="about-symbol" aria-hidden="true">∴</div>
              <div><p className="panel-label">Formação</p><h3>Ciência da Computação</h3><p>Universidade Estadual de Mato Grosso do Sul (UEMS)</p><p className="muted">Conclusão prevista · fevereiro de 2027</p></div>
            </div>
            <div className="about-detail">
              <div className="about-symbol" aria-hidden="true">⌁</div>
              <div><p className="panel-label">Modo de pensar</p><h3>Observar · modelar · experimentar</h3><p>Com interesse por pensamento científico, resolução de problemas e pelas estruturas que tornam sistemas complexos possíveis.</p></div>
            </div>
          </div>
        </section>

        <section className="technology-section section-wrap" aria-labelledby="technology-title">
          <div className="section-heading compact-heading">
            <div><p className="eyebrow">03 — Caixa de ferramentas</p><h2 id="technology-title">Tecnologias em estudo</h2></div>
            <p>Ferramentas e conceitos encontrados nos projetos e pesquisas.</p>
          </div>
          <div className="technology-grid">
            {technologyGroups.map((group) => (
              <article className="technology-group" key={group.name}>
                <p className="panel-label">{group.name}</p>
                <div className="tag-list">{group.items.map((item) => <span key={item}>{item}</span>)}</div>
              </article>
            ))}
          </div>
        </section>

        <section className="projects-section section-wrap" id="projetos">
          <div className="section-heading">
            <div><p className="eyebrow">04 — Experimentos</p><h2>Ideias que ganham forma.</h2></div>
            <p>Pesquisa acadêmica, desenvolvimento e conceitos em planejamento — cada um no seu tempo.</p>
          </div>
          <div className="project-grid">
            {projects.map((project) => (
              <article className={`project-card project-${project.id}`} key={project.id}>
                <div className="project-visual" aria-hidden="true"><span className="project-glyph">{project.glyph}</span><span className="project-code">{project.code}</span></div>
                <div className="project-card-content">
                  <div className="project-topline"><span>{project.category}</span><span className="project-status">{project.status}</span></div>
                  <h3>{project.name}</h3><p>{project.description}</p>
                  <div className="project-tags">{project.tools.map((tool) => <span key={tool}>{tool}</span>)}</div>
                  <a className="text-link" href={project.href}>{project.linkLabel} <span aria-hidden="true">↗</span></a>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="contact-section section-wrap" id="contato">
          <div className="contact-orbit" aria-hidden="true">✳</div>
          <p className="eyebrow">05 — Próxima conexão</p>
          <h2>Uma boa conversa<br />começa com uma pergunta.</h2>
          <p className="contact-copy">Se você também gosta de explorar ideias e sistemas, vamos nos conectar.</p>
          <div className="contact-links">
            {socialLinks.map((link) => link.href ? (
              <a key={link.label} href={link.href}>
                {link.label}<span aria-hidden="true">↗</span>
              </a>
            ) : (
              <span className="contact-link-placeholder" key={link.label} aria-label={`${link.label} link não configurado`}>
                {link.label}<small>não configurado</small>
              </span>
            ))}
          </div>
        </section>
      </main>

      <footer className="site-footer section-wrap"><a className="wordmark" href="#home">JG<span>.</span></a><span>Feito com curiosidade e um pouco de código.</span><a href="#home">Voltar ao início ↑</a></footer>
    </>
  )
}

export default App
