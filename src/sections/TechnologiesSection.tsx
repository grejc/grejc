import { Reveal } from '../components/Reveal'
import { technologyGroups } from '../data/portfolio'

export function TechnologiesSection() {
  return (
    <section
      className="technology-section section-wrap"
      id="tecnologias"
      aria-labelledby="technology-title"
    >
      <Reveal className="section-heading compact-heading">
        <div>
          <p className="eyebrow">03 — Caixa de ferramentas</p>
          <h2 id="technology-title">Tecnologias em estudo</h2>
        </div>
        <p>
          Linguagens, bibliotecas e ferramentas presentes nos projetos e
          pesquisas — organizadas por contexto de uso, sem escalas arbitrárias.
        </p>
      </Reveal>

      <div className="technology-grid">
        {technologyGroups.map((group, idx) => (
          <Reveal key={group.name} delay={idx * 0.06}>
            <article className="technology-group">
              <p className="panel-label">{group.name}</p>
              <div className="tag-list">
                {group.items.map((item) => (
                  <span key={item}>{item}</span>
                ))}
              </div>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  )
}
