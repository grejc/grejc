import { useEffect, useRef } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import {
  domainConnections,
  knowledgeDomains,
  projects,
} from '../data/portfolio'
import { getRoutePath } from '../hooks/useRoute'
import type { DetailRoute, DomainId, KnowledgeDomain } from '../types/portfolio'

type DomainPanelProps = {
  selectedDomain: DomainId | null
  activeDomain: KnowledgeDomain | undefined
  onSelectDomain: (id: DomainId) => void
  onReset: () => void
  onFocusProject: (projectId: string) => void
  onOpenRoute: (route: DetailRoute) => void
}

export function DomainPanel({
  selectedDomain,
  activeDomain,
  onSelectDomain,
  onReset,
  onFocusProject,
  onOpenRoute,
}: DomainPanelProps) {
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0
    }
  }, [selectedDomain])
  const connectedDomains = activeDomain
    ? domainConnections
        .filter(
          (conn) => conn.from === activeDomain.id || conn.to === activeDomain.id,
        )
        .map((conn) => {
          const otherId = conn.from === activeDomain.id ? conn.to : conn.from
          const otherDomain = knowledgeDomains.find((d) => d.id === otherId)
          return otherDomain
            ? { domain: otherDomain, relation: conn.label }
            : null
        })
        .filter(
          (item): item is { domain: KnowledgeDomain; relation: string } =>
            item !== null,
        )
    : []

  const relatedProjects = activeDomain
    ? projects.filter((project) => activeDomain.projectIds.includes(project.id))
    : []

  return (
    <aside className="domain-panel" aria-live="polite">
      <div className="domain-panel-scroll" ref={scrollRef} data-lenis-prevent>
        <AnimatePresence mode="wait">
          <motion.div
            key={activeDomain?.id ?? 'core'}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
          >
            <div className="domain-panel-header">
              <p className="eyebrow">
                {activeDomain ? `ÁREA · ${activeDomain.index}` : 'NÚCLEO · JG'}
              </p>
              {activeDomain && (
                <button
                  type="button"
                  className="panel-back-btn"
                  onClick={onReset}
                >
                  Voltar ao núcleo
                </button>
              )}
            </div>

            <h3>{activeDomain?.name ?? 'José Gregório'}</h3>
            <p className="domain-description">
              {activeDomain?.description ??
                'Ponto de partida do universo de conhecimento. Selecione uma órbita no mapa 3D ou na lista abaixo para explorar temas, ferramentas e conexões.'}
            </p>

            {activeDomain && (
              <>
                <div className="tag-list" aria-label="Conceitos relacionados">
                  {activeDomain.concepts.map((concept) => (
                    <span key={concept}>{concept}</span>
                  ))}
                </div>

                <div className="panel-divider" />

                <p className="panel-label">Tecnologias e ferramentas</p>
                <p className="tool-list">{activeDomain.tools.join(' · ')}</p>

                {connectedDomains.length > 0 && (
                  <>
                    <div className="panel-divider" />
                    <p className="panel-label">Conexões no mapa</p>
                    <div className="connected-domains">
                      {connectedDomains.map(({ domain, relation }) => (
                        <button
                          key={domain.id}
                          type="button"
                          className="connected-chip"
                          title={relation}
                          aria-label={`${domain.name}: ${relation}`}
                          onClick={() => onSelectDomain(domain.id)}
                        >
                          {domain.name}
                        </button>
                      ))}
                    </div>
                  </>
                )}

                {relatedProjects.length > 0 && (
                  <div className="panel-project-links">
                    {relatedProjects.map((project) => (
                      <div key={project.id} className="panel-project-item">
                        {project.detailRoute ? (
                          <a
                            className="text-link"
                            href={getRoutePath(project.detailRoute)}
                            onClick={(event) => {
                              event.preventDefault()
                              onOpenRoute(project.detailRoute!)
                            }}
                          >
                            Página interativa: {project.name}{' '}
                            <span aria-hidden="true">→</span>
                          </a>
                        ) : (
                          <button
                            type="button"
                            className="text-link text-link-button"
                            onClick={() => onFocusProject(project.id)}
                          >
                            Ver {project.name} <span aria-hidden="true">↗</span>
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="domain-panel-footer">
        <p className="panel-label domain-picker-label">
          {activeDomain ? 'Explorar outra área' : 'Áreas de conhecimento'}
        </p>
        <div className="domain-list" aria-label="Áreas de conhecimento">
          {knowledgeDomains.map((domain) => {
            const isSelected = selectedDomain === domain.id
            return (
              <button
                type="button"
                key={domain.id}
                aria-pressed={isSelected}
                onClick={() => onSelectDomain(domain.id)}
              >
                {isSelected && (
                  <motion.span
                    layoutId="active-domain-indicator"
                    className="domain-active-indicator"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  />
                )}
                <span className="domain-index">{domain.index}</span>
                {domain.name}
                <span className="domain-arrow" aria-hidden="true">
                  ↗
                </span>
              </button>
            )
          })}
        </div>

        <div className="panel-footnote">
          <span className="connection-key" />
          temas em exploração contínua
        </div>
      </div>
    </aside>
  )
}
