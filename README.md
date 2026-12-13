<div align="center">

# José Gregório

### *Explorando a interseção entre inteligência, tecnologia e segurança.*

**Bacharel em Ciência da Computação** · Universidade Estadual de Mato Grosso do Sul (UEMS) · MS, Brasil

[![LinkedIn](https://img.shields.io/badge/LinkedIn-gregoriojosec-141020?style=flat-square&logo=linkedin&logoColor=78c7e3)](https://www.linkedin.com/in/gregoriojosec)
[![Email](https://img.shields.io/badge/Email-me%40gregorios.dev-141020?style=flat-square&logo=gmail&logoColor=82d4c2)](mailto:me@gregorios.dev)
[![GitHub](https://img.shields.io/badge/GitHub-grejc-141020?style=flat-square&logo=github&logoColor=d7beff)](https://github.com/grejc)

</div>

---

## Sobre

Sou **José Gregório**, bacharel em Ciência da Computação pela **Universidade Estadual de Mato Grosso do Sul (UEMS)**. Gosto de investigar problemas complexos, compreender como as peças de um sistema se conectam e aplicar pensamento científico para projetar soluções inteligentes e seguras.

- **Modo de pensar:** observar, modelar e experimentar antes de decidir o que construir.
- **Foco de investigação:** segurança em redes e aplicações, aprendizado de máquina sob dados desbalanceados, computação distribuída e desempenho em escala.

---

## Áreas de estudo e investigação

> *O mapa abaixo representa interesses e temas em exploração contínua — não níveis ou porcentagens arbitrárias de proficiência.*

| # | Área | Conceitos explorados | Ferramentas em uso / estudo |
| :-: | --- | --- | --- |
| `01` | **Cibersegurança** | Detecção de intrusão (NIDS), revisão segura de código, análise de tráfego | `Python` · `NFStream` · `NestJS` · `Deep Learning` |
| `02` | **Machine Learning** | Mixture of Experts (MoE), refinamento atencional, Focal Loss | `Python` · `TensorFlow` · `Redes Neurais` · `Dask` |
| `03` | **Ciência de Dados** | Auditoria EDA (16,23M fluxos), `RobustScaler`, avaliação Macro F1 | `Python` · `Dask` · `PostgreSQL` |
| `04` | **Sistemas Distribuídos** | DHT-Chord & Gossip SWIM, consenso 2PC & eleição Bully, troca de mensagens MPI | `C` · `POSIX / Sockets` · `MPI (OpenMPI)` · `SHA-256 / LZ4` |
| `05` | **Engenharia de Software** | Gestão de escopo e requisitos, compiladores `LR(1)` & `LL(1)`, code review seguro | `TypeScript` · `NestJS` · `React` · `PostgreSQL` |
| `06` | **Computação de Alto Desempenho** | Borůvka paralelo, memória distribuída, Lei de Amdahl | `C` · `MPI (OpenMPI)` · `C++` · `CUDA / GPU` |

---

## Pesquisas e projetos

### Pesquisas e projetos concluídos

- **[ALF-MoE](https://github.com/grejc/A.L.E.P.H.)** — *Segurança de Redes & Machine Learning (TCC — UEMS)*  
  Arquitetura de Mistura de 5 especialistas neurais (`DNN`, `CNN`, `GRU`, `CAE`, `LSTM`) com *Gating Network* atencional e `WeightedSumFusion` para detecção de intrusões em tempo real. Precedida por auditoria EDA em **16,23M de fluxos** (5,91 GB), atingindo **99,87% de acurácia**, **Macro F1 de 0,9623** e inferência em **54,23 ms** na GPU (`Python`, `TensorFlow`, `NFStream`, `Dask`, `CUDA`).

- **[Árvore Geradora Mínima (MPI)](https://github.com/grejc/MinimumSpanningTree)** — *Computação de Alto Desempenho*  
  Implementação sequencial e paralela distribuída do **Algoritmo de Borůvka Híbrido** em C + OpenMPI sobre grafos de **10M de vértices e 800M de arestas (12,8 GB)** em nós de 8 GB de RAM — cauda local no Rank 0, `MPI_Iscatterv` com *double buffering*, Mapeamento Denso Dinâmico e compactação *in-place*. Speedup de **3,89×** em 16 nós e **70,85%** de eficiência em 4 processos (`C`, `OpenMPI`, `CMake`, `GCC -O3 -flto`).

- **DisTorrent** — *Sistemas Distribuídos (Checkpoints C1–C6)*  
  Rede P2P híbrida em C99 e POSIX Sockets combinando anel **DHT-Chord 256-bit**, detecção **Gossip SWIM**, eleição **Bully**, consenso **2PC + WAL**, replicação delta **SMR/IST**, cache **LFU** particionado e compressão **LZ4** paralela a **4–6 GB/s** (`C99`, `POSIX Sockets`, `LZ4`, `SHA-256`).

- **[AcadEvent](https://github.com/AcadEvent)** — *Engenharia de Software (Gestão & Back-end)*  
  **Plataforma de eventos acadêmicos** em monorepo (MVC em 3 camadas). Atuação como gerente de projeto coordenando **~20 programadores** — análise de escopo, requisitos, plano de execução e apresentação — além de desenvolvimento back-end em **NestJS + PostgreSQL** e **code reviews sistemáticas** focadas em prevenção de vulnerabilidades (`NestJS`, `TypeScript`, `PostgreSQL`, `Docker`).

- **Compiladores: LR(1) vs. LL(1)** — *Compiladores & Linguagens Formais*  
  Experimento *blind development* comparando um parser ascendente **LR(1) canônico** feito do zero em Python (**89 estados** J₀–J₈₈ e tabelas `ACTION/GOTO`) contra um parser descendente recursivo **LL(1) em C++17** gerado por IA — validação cruzada em 41 símbolos e **20,6×** de ganho em velocidade (`37,70 ms` vs. `1,83 ms`).

### Em desenvolvimento e planejamento

- **[DigitalBarber](https://github.com/grejc/digitalbarber)** *(Em desenvolvimento)* — Conceito de plataforma para gestão de barbearias reunindo agendamentos, reservas online, pagamentos e organização administrativa (`React`, `TypeScript`, `PostgreSQL`).
- **[ROSY](https://github.com/grejc/Rosy)** *(Em planejamento)* — Automação modular de jardim inteligente com sensores sem fio de umidade e temperatura, irrigação automatizada, controle de bomba d'água e módulos alimentados por energia solar (`IoT`, `Sensores sem fio`, `Energia solar`).

---

## Ferramentas e tecnologias

**Linguagens e Web**  
![Python](https://img.shields.io/badge/Python-141020?style=flat-square&logo=python&logoColor=b68eff)
![C](https://img.shields.io/badge/C-141020?style=flat-square&logo=c&logoColor=78c7e3)
![C++](https://img.shields.io/badge/C%2B%2B-141020?style=flat-square&logo=cplusplus&logoColor=78c7e3)
![TypeScript](https://img.shields.io/badge/TypeScript-141020?style=flat-square&logo=typescript&logoColor=b68eff)
![React](https://img.shields.io/badge/React-141020?style=flat-square&logo=react&logoColor=78c7e3)
![NestJS](https://img.shields.io/badge/NestJS-141020?style=flat-square&logo=nestjs&logoColor=d7beff)

**Inteligência e Dados**  
![Machine Learning](https://img.shields.io/badge/Machine_Learning-141020?style=flat-square&labelColor=141020&color=1f1833)
![Redes Neurais](https://img.shields.io/badge/Redes_Neurais-141020?style=flat-square&labelColor=141020&color=1f1833)
![TensorFlow](https://img.shields.io/badge/TensorFlow-141020?style=flat-square&logo=tensorflow&logoColor=b68eff)
![Dask](https://img.shields.io/badge/Dask-141020?style=flat-square&logo=dask&logoColor=78c7e3)
![NFStream](https://img.shields.io/badge/NFStream-141020?style=flat-square&labelColor=141020&color=1f1833)

**Sistemas, HPC e Escrita**  
![MPI](https://img.shields.io/badge/MPI_(OpenMPI)-141020?style=flat-square&labelColor=141020&color=1f1833)
![POSIX / LZ4](https://img.shields.io/badge/POSIX_%2F_LZ4-141020?style=flat-square&labelColor=141020&color=1f1833)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-141020?style=flat-square&logo=postgresql&logoColor=82d4c2)
![Docker](https://img.shields.io/badge/Docker-141020?style=flat-square&logo=docker&logoColor=78c7e3)
![LaTeX](https://img.shields.io/badge/LaTeX-141020?style=flat-square&logo=latex&logoColor=82d4c2)

---

<div align="center">

*Uma boa conversa começa com uma pergunta.*  
[LinkedIn](https://www.linkedin.com/in/gregoriojosec) · [me@gregorios.dev](mailto:me@gregorios.dev)

</div>
