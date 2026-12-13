export type KnowledgeDomain = {
  id: string
  index: string
  name: string
  color: string
  description: string
  concepts: string[]
  tools: string[]
  project?: string
}

export const knowledgeDomains: KnowledgeDomain[] = [
  {
    id: 'security',
    index: '01',
    name: 'Cibersegurança',
    color: '#b58aff',
    description: 'Investigo formas de identificar atividades maliciosas e pensar em respostas mais inteligentes para proteger redes e sistemas.',
    concepts: ['Detecção de intrusão', 'Defesa ativa', 'Análise de tráfego'],
    tools: ['Python', 'Redes', 'Deep learning'],
    project: 'nemesis',
  },
  {
    id: 'machine-learning',
    index: '02',
    name: 'Machine Learning',
    color: '#8f84ff',
    description: 'Estudo como modelos aprendem padrões a partir de dados e como diferentes arquiteturas podem apoiar problemas do mundo real.',
    concepts: ['Redes neurais', 'LSTM', 'Autoencoders'],
    tools: ['Python', 'Dask', 'Deep learning'],
    project: 'nemesis',
  },
  {
    id: 'data-science',
    index: '03',
    name: 'Ciência de Dados',
    color: '#76c7e9',
    description: 'Da preparação à interpretação, tenho interesse em transformar conjuntos de dados em evidências úteis para investigar perguntas.',
    concepts: ['Processamento de dados', 'Classificação', 'Exploração'],
    tools: ['Python', 'Dask'],
    project: 'nemesis',
  },
  {
    id: 'distributed',
    index: '04',
    name: 'Sistemas Distribuídos',
    color: '#ec9fc8',
    description: 'Curioso sobre sistemas que coordenam componentes independentes para oferecer serviços confiáveis e escaláveis.',
    concepts: ['Concorrência', 'Coordenação', 'Escalabilidade'],
    tools: ['Redes', 'Sistemas'],
  },
  {
    id: 'software',
    index: '05',
    name: 'Engenharia de Software',
    color: '#f0bc78',
    description: 'Exploro como projetar, implementar e evoluir software de maneira organizada, com atenção às pessoas que o utilizam.',
    concepts: ['Desenvolvimento web', 'Arquitetura', 'Modelagem'],
    tools: ['TypeScript', 'React', 'PostgreSQL'],
    project: 'digitalbarber',
  },
  {
    id: 'hpc',
    index: '06',
    name: 'Computação de Alto Desempenho',
    color: '#7fd4bd',
    description: 'Interesse em paralelismo e eficiência computacional para lidar com problemas e volumes de dados maiores.',
    concepts: ['Paralelismo', 'Otimização', 'Computação científica'],
    tools: ['C++', 'Python', 'Dask'],
  },
]

export const projects = [
  {
    id: 'nemesis',
    name: 'NEMESIS AI DEFENSE',
    code: 'N° 01 / RESEARCH',
    glyph: '⌘',
    category: 'Pesquisa acadêmica',
    status: 'Em pesquisa',
    description: 'Pesquisa acadêmica sobre defesa ativa inteligente em redes: investiga detecção de intrusão, classificação multiclasse de tráfego e respostas a atividades maliciosas com redes neurais, LSTM e autoencoders convolucionais.',
    tools: ['Python', 'Dask', 'Redes neurais', 'LSTM', 'Autoencoders convolucionais'],
    href: '#contato',
    linkLabel: 'Conhecer a pesquisa',
  },
  {
    id: 'digitalbarber',
    name: 'DigitalBarber',
    code: 'N° 02 / PRODUCT CONCEPT',
    glyph: '✳',
    category: 'Projeto em desenvolvimento',
    status: 'Em desenvolvimento',
    description: 'Conceito de plataforma para gestão de barbearias, agendamentos, reservas online e fluxos de pagamentos e administração do negócio.',
    tools: ['React', 'TypeScript', 'PostgreSQL'],
    href: '#contato',
    linkLabel: 'Conversar sobre o projeto',
  },
  {
    id: 'rosy',
    name: 'ROSY',
    code: 'N° 03 / IOT CONCEPT',
    glyph: '⌁',
    category: 'Ideia em planejamento',
    status: 'Em planejamento',
    description: 'Conceito modular de jardim inteligente com sensores sem fio para umidade e temperatura, irrigação automatizada, controle de bomba d’água e módulos de sensores alimentados por energia solar.',
    tools: ['IoT', 'Sensores', 'Energia solar'],
    href: '#contato',
    linkLabel: 'Conversar sobre a ideia',
  },
]

export const technologyGroups = [
  { name: 'Desenvolvimento', items: ['Python', 'C++', 'TypeScript', 'React'] },
  { name: 'Dados e inteligência', items: ['Machine Learning', 'Redes Neurais', 'Dask'] },
  { name: 'Sistemas e ferramentas', items: ['PostgreSQL', 'LaTeX'] },
]

export const socialLinks = [
  { label: 'GitHub', href: null },
  { label: 'LinkedIn', href: null },
  { label: 'Email', href: null },
]
