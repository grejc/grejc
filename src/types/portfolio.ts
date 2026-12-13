export type DetailRoute = 'alf-moe' | 'mst' | 'distorrent' | 'compiladores'

export type DomainId =
  | 'security'
  | 'machine-learning'
  | 'data-science'
  | 'distributed'
  | 'software'
  | 'hpc'

export type DomainVisualKind =
  | 'shield-octahedron'
  | 'neural-icosahedron'
  | 'data-dodecahedron'
  | 'distributed-cluster'
  | 'software-lattice'
  | 'hpc-torus'

export type KnowledgeDomain = {
  id: DomainId
  index: string
  name: string
  color: string
  glowColor: string
  visualKind: DomainVisualKind
  orbitRadius: number
  orbitSpeed: number
  orbitTilt: [number, number]
  initialAngle: number
  description: string
  concepts: string[]
  tools: string[]
  projectIds: string[]
}

export type DomainConnection = {
  from: DomainId
  to: DomainId
  label: string
}

export type ProjectLink = {
  label: string
  href?: string | null
  kind: 'page' | 'repository' | 'paper' | 'demo' | 'contact'
}

export type ProjectItem = {
  id: string
  name: string
  shortLabel: string
  code: string
  glyph: string
  category: string
  status: string
  headlineMetric: string
  shortSummary: string
  accentClass:
    | 'alfmoe'
    | 'mst'
    | 'distorrent'
    | 'acadevent'
    | 'compiladores'
    | 'digitalbarber'
    | 'rosy'
  detailRoute?: DetailRoute
  description: string
  concepts: string[]
  tools: string[]
  links: ProjectLink[]
}

export type TechnologyGroup = {
  name: string
  items: string[]
}

export type SocialLink = {
  label: string
  href: string | null
}
