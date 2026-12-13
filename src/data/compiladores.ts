export type CompilerDimension = {
  id: 'lexer' | 'parser' | 'grammar' | 'symbols' | 'benchmarks'
  tabLabel: string
  title: string
  summary: string
  human: {
    heading: string
    points: string[]
    highlight: string
  }
  ai: {
    heading: string
    points: string[]
    highlight: string
  }
}

export type MatrixRow = {
  dimension: string
  human: string
  ai: string
}

export const compilerMatrix: MatrixRow[] = [
  { dimension: 'Linguagem', human: 'Python 3.11+', ai: 'C++17' },
  {
    dimension: 'Paradigma do Parser',
    human: 'Ascendente LR(1) Canônico',
    ai: 'Descendente Recursivo Preditivo (LL(1))',
  },
  {
    dimension: 'Lexer',
    human: 'Expressões Regulares (re.compile)',
    ai: 'Autômato Finito Determinístico manual (char-by-char)',
  },
  {
    dimension: 'Estados / Métodos',
    human: '89 estados LR(1) (J₀ a J₈₈) em runtime',
    ai: '16 métodos recursivos estáticos',
  },
  { dimension: 'Linhas de Código', human: '757 linhas (src/)', ai: '1.363 linhas (src/)' },
  {
    dimension: 'Tabela de Símbolos',
    human: 'Identificadores únicos com linhas',
    ai: 'Tipagem semântica, categorias, dimensões e contagem',
  },
  { dimension: 'Cláusula else', human: 'Obrigatória (C → else S)', ai: 'Opcional (C → else S | ε)' },
  { dimension: 'Ponto e vírgula (;)', human: 'Não permitido nas atribuições', ai: 'Opcional após comandos' },
  { dimension: 'Tempo Médio (10 exec.)', human: '37,70 ms (inclui tabelas LR)', ai: '1,83 ms (binário nativo)' },
  { dimension: 'Speedup & Memória', human: '1,0× · ~14 MB RAM', ai: '20,6× mais rápido · < 2 MB RAM' },
]

export const compilerDimensions: CompilerDimension[] = [
  {
    id: 'lexer',
    tabLabel: 'Análise Léxica',
    title: 'Motor Regex Unificado vs. Autômato Determinístico Manual',
    summary:
      'Como cada analisador lê o fluxo de caracteres e lida com operadores compostos, literais e recuperação de erros léxicos.',
    human: {
      heading: 'Versão Humana · Python (Regex)',
      points: [
        'Padrão mestre unificado via re.compile com precedência implícita (==, !=, >=, <=, ||, && antes de simples).',
        'Modo de pânico léxico: registra ErroLexico com linha e coluna exatas e avança até caractere válido.',
        'Trata caracter estritamente como tipo de declaração; rejeita literais entre aspas simples não previstos.',
        'Insere sentinela <$, "$"> indispensável ao autômato LR(1).',
      ],
      highlight: '441 tokens gerados na bateria dos 5 algoritmos clássicos',
    },
    ai: {
      heading: 'Versão IA · C++17 (AFD char-by-char)',
      points: [
        'Autômato Finito Determinístico manual com peek(), peekNext(), advance() e matchChar().',
        'Princípio do Maximal Munch via lookahead direto de 1 caractere no stream.',
        'Reconhece aliases "if" e "f" para o condicional conforme transcrição literal da regra S → f(B)SC.',
        'Suporta NUMERO_INTEIRO, NUMERO_REAL e LITERAL_CARACTERE entre aspas simples.',
      ],
      highlight: '440 tokens gerados na mesma bateria de entrada',
    },
  },
  {
    id: 'parser',
    tabLabel: 'Análise Sintática',
    title: 'LR(1) Canônico (89 Estados) vs. Descendente Recursivo LL(1)',
    summary:
      'Contraste clássico da teoria de compiladores entre um gerador de tabelas LR(1) completo e um parser LL(1) preditivo escrito à mão.',
    human: {
      heading: 'Versão Humana · Ascendente LR(1) Canônico',
      points: [
        'Extensão formal da gramática (A₀ → A) e cálculo completo dos conjuntos FIRST.',
        'Construção de Closure e GOTO para itens [A → α · β, a] com lookahead terminal.',
        'Descoberta dinâmica da coleção canônica com 89 estados (J₀ a J₈₈) e tabelas ACTION / GOTO (shift, reduce, accept).',
        'Máquina de pilha com recuperação em modo de pânico desempilhando até transição válida.',
      ],
      highlight: 'Implementação equivalente ao núcleo teórico de Yacc/Bison em Python puro',
    },
    ai: {
      heading: 'Versão IA · Descendente Recursivo (LL(1))',
      points: [
        '16 métodos recursivos cobrindo todas as produções normalizadas (parsePrograma, parseDeclaracoes, parseComando...).',
        'Eliminação de recursão à esquerda e estratificação da precedência em cadeia de métodos.',
        'Disjunção (||) → Conjunção (&&) → Negação (!) → Relacionais → Adição (+) → Multiplicação (*) → Fator.',
        'Recuperação por exceção ParseError sincronizada no conjunto FOLLOW (fim, else, ;).',
      ],
      highlight: '16 métodos estáticos sem geração de tabelas em tempo de execução',
    },
  },
  {
    id: 'grammar',
    tabLabel: 'Divergências Gramaticais',
    title: 'Rigor Estrito à Gramática Formal vs. Tolerância Pragmática',
    summary:
      'Como o isolamento (blind development) revelou diferenças de interpretação sobre a especificação informal da sala de aula.',
    human: {
      heading: 'Versão Humana · Formalismo Estrito',
      points: [
        'Cláusula else obrigatória: manteve C → else S fiel à especificação original.',
        'Sem delimitador ";": como a regra S → id = E S não previa ponto e vírgula, ";" gera erro sintático.',
        'Sem regra B → (B): expressões como !(contador == 0) produzem conflito léxico/sintático.',
        'Separou sobrecarga de símbolos (A vs A\' e T vs K) mantendo determinismo LR(1).',
      ],
      highlight: 'Rejeitou exemplos com ";" e else omitido por estrita aderência formal',
    },
    ai: {
      heading: 'Versão IA · Normalização Pragmática',
      points: [
        'Tornou else opcional (C → else S | ε), refletindo linguagens imperativas reais.',
        'Permitiu ";" opcional após comandos de atribuição baseado no exemplo da lousa.',
        'Introduziu PrimarioLogico → ( ExprLogica ) para permitir negação de expressões agrupadas.',
        'Separou DimensoesArray e Tipo para eliminar ambiguidades na descida recursiva.',
      ],
      highlight: 'Aceitou construções híbridas nos 8 testes automatizados',
    },
  },
  {
    id: 'symbols',
    tabLabel: 'Validação Cruzada',
    title: '5 Algoritmos Clássicos & Convergência de Tabela de Símbolos',
    summary:
      'Execução cruzada na bateria HUMAN/tests/algoritmos_validos.txt contendo Fibonacci, BubbleSort, QuickSort, Busca Binária e Palíndromo.',
    human: {
      heading: 'Versão Humana · Tabela Rastreável',
      points: [
        'Campos: indice sequencial, lexema, tipo ("id") e lista completa de linhas de ocorrência.',
        'Bateria de 5 algoritmos: 441 tokens, 41 símbolos únicos, 0 erros léxicos, 0 erros sintáticos.',
        'Validou integralmente Fibonacci, BubbleSort, QuickSort, Busca Binária e Palíndromo.',
      ],
      highlight: '41 identificadores rastreados com 100% de aceitação',
    },
    ai: {
      heading: 'Versão IA · Tabela Semanticamente Enriquecida',
      points: [
        'Campos: id, lexeme, primeira_ocorrencia (linha:coluna), ocorrencias, categoria, dataType e dimensoes.',
        'Mesma bateria de 5 algoritmos: 440 tokens, 41 símbolos únicos, 0 erros léxicos, 0 erros sintáticos.',
        'Convergência exata nos mesmos 41 identificadores sem inspeção prévia entre implementações.',
      ],
      highlight: 'Convergência de 100% nos 41 símbolos entre LR(1) e LL(1)',
    },
  },
  {
    id: 'benchmarks',
    tabLabel: 'Benchmarks',
    title: 'Desempenho Computacional (10 Repetições)',
    summary:
      'Medição sobre algoritmos_validos.txt comparando geração dinâmica de tabelas LR(1) em Python contra código nativo C++17.',
    human: {
      heading: 'Versão Humana · Python 3 LR(1)',
      points: [
        'Tempo médio de execução: 37,70 ms (inclui construção dinâmica dos 89 estados LR(1) em cada run).',
        'Consumo inicial de memória: ~14 MB (interpretador Python + tabelas ACTION/GOTO).',
        'Código compacto: 757 linhas em src/ + 530 linhas de documentação.',
      ],
      highlight: 'Baseline 1,0× · Custo dominado pela construção do autômato LR(1)',
    },
    ai: {
      heading: 'Versão IA · C++17 LL(1)',
      points: [
        'Tempo médio de execução: 1,83 ms em binário nativo compilado.',
        'Consumo de memória: < 2 MB (pilha recursiva direta sem tabelas dinâmicas).',
        'Engenharia completa: 1.363 linhas em src/ + Makefile, CMakeLists e suíte run_tests.sh.',
      ],
      highlight: 'Speedup de 20,6× sobre a implementação interpretada em Python',
    },
  },
]

export const compilerDownloads = [
  {
    title: 'Relatório Comparativo Completo (PDF)',
    kind: 'PDF · Trabalho P4 — Compiladores',
    size: '394 KB',
    description:
      'Documento técnico comparando a implementação humana LR(1) em Python com a implementação LL(1) em C++17.',
    href: '/downloads/compiladores/Relatorio-Comparativo-Compiladores-LR1-vs-LL1.pdf',
    downloadName: 'Relatorio-Comparativo-Compiladores-LR1-vs-LL1.pdf',
  },
  {
    title: 'Códigos-fonte HUMAN (Python) + IA (C++17) (ZIP)',
    kind: 'ZIP · Implementações & Suítes de Teste',
    size: '880 KB',
    description:
      'Pacote completo contendo HUMAN/ (parser LR(1) canônico em Python), IA/ (parser LL(1) em C++17) e casos de teste.',
    href: '/downloads/compiladores/compiladores-lr1-vs-ll1-codigos.zip',
    downloadName: 'compiladores-lr1-vs-ll1-codigos.zip',
  },
]
