# Arquitetura Técnica - NIS2.PT

## Visão Geral

A plataforma **NIS2.PT** é uma solução SaaS de conformidade com o Decreto-Lei n.º 125/2025, construída com uma arquitetura moderna e escalável que coloca a Inteligência Artificial no centro da experiência do utilizador. A plataforma é desenhada especificamente para PMEs sem equipas técnicas dedicadas, oferecendo automação inteligente e interfaces intuitivas.

## Stack Tecnológico

| Camada | Tecnologia | Justificativa |
| :--- | :--- | :--- |
| **Frontend** | React 19 + Vite + TypeScript | Framework moderno, performance otimizada, type-safety |
| **Styling** | Tailwind CSS 4 + shadcn/ui | Design system consistente, componentes acessíveis |
| **Backend** | Express 4 + Node.js | Escalabilidade, integração com LLMs, APIs rápidas |
| **RPC** | tRPC 11 | Type-safe end-to-end, sem REST boilerplate |
| **Base de Dados** | MySQL/TiDB + Drizzle ORM | Relacional, ACID, queries type-safe |
| **IA/LLM** | Manus Built-in LLM API | Processamento de documentos, geração de conteúdo, análise |
| **Armazenamento** | S3 (Manus Storage) | Documentos, políticas, relatórios |
| **Autenticação** | Manus OAuth | Segurança, gestão de sessões |

## Arquitetura de Camadas

```
┌─────────────────────────────────────────────────────────────┐
│                     FRONTEND (React + Vite)                  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐       │
│  │  Onboarding  │  │ Gap Analysis │  │  Dashboard   │  ...  │
│  └──────────────┘  └──────────────┘  └──────────────┘       │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                    tRPC Client (Type-Safe)                   │
│              /api/trpc/* (Gateway-routed)                    │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                  BACKEND (Express + tRPC)                    │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐       │
│  │   Auth       │  │   Routers    │  │   Services   │       │
│  │  Procedures  │  │   (tRPC)     │  │   (IA, DB)   │       │
│  └──────────────┘  └──────────────┘  └──────────────┘       │
└─────────────────────────────────────────────────────────────┘
         ↓                    ↓                    ↓
    ┌─────────┐          ┌─────────┐         ┌──────────┐
    │ Database │          │ LLM API │         │ S3 Store │
    │(MySQL)   │          │(Manus)  │         │(Manus)   │
    └─────────┘          └─────────┘         └──────────┘
```

## Modelo de Dados Core

A base de dados é estruturada em torno de entidades principais que refletem o fluxo de conformidade:

### Tabelas Principais

1. **users** - Utilizadores da plataforma (autenticação OAuth)
2. **organizations** - Organizações/empresas (Entidades Essenciais ou Importantes)
3. **onboarding_responses** - Respostas do questionário de onboarding
4. **policies** - Políticas de segurança (geradas ou importadas)
5. **risks** - Riscos identificados e seu tratamento
6. **incidents** - Incidentes de segurança registados
7. **suppliers** - Fornecedores e sua avaliação de segurança
8. **supplier_assessments** - Questionários e respostas de fornecedores
9. **reports** - Relatórios gerados para o CNCS
10. **training_modules** - Módulos de formação obrigatória

## Fluxo de Dados por Funcionalidade

### 1. Onboarding Inteligente

```
Utilizador inicia → Questionário dinâmico → Upload de documentos
                           ↓
                    IA analisa respostas
                           ↓
                  Classificação automática
                  (Essencial/Importante)
                           ↓
                  Personalização de percurso
```

### 2. Análise de Gap

```
Upload de políticas (PDF/DOCX) → Processamento via IA
                                      ↓
                        Extração de conteúdo
                                      ↓
                    Comparação com requisitos DL 125/2025
                                      ↓
                    Identificação de lacunas (gaps)
                                      ↓
                    Geração de rascunhos de políticas
```

### 3. Gestão de Risco

```
Identificação de riscos → Avaliação (Probabilidade × Impacto)
                                ↓
                        Tratamento (Mitigar/Aceitar/Transferir)
                                ↓
                        Monitorização contínua
                                ↓
                        Relatórios de status
```

### 4. Gestão de Incidentes

```
Registo de incidente → Classificação automática via IA
                              ↓
                        Priorização (Severidade)
                              ↓
                    Notificação ao CNCS (se aplicável)
                              ↓
                    Documentação de resolução
                              ↓
                    Análise pós-incidente
```

### 5. Gestão de Fornecedores

```
Adição de fornecedor → Geração de questionário via IA
                              ↓
                        Envio automatizado
                              ↓
                        Análise de respostas via IA
                              ↓
                        Cálculo de score de risco
                              ↓
                        Monitorização contínua
```

### 6. Dashboard Executivo

```
Coleta de dados de todas as funcionalidades
                        ↓
                Cálculo de KPIs
                        ↓
            Análise preditiva de riscos
                        ↓
            Geração de relatórios executivos
                        ↓
            Recomendações de ações
```

## Integração de IA

A IA está integrada em múltiplos pontos da plataforma:

### Pontos de Integração de IA

| Funcionalidade | Caso de Uso | Modelo |
| :--- | :--- | :--- |
| **Onboarding** | Classificação de entidade baseada em análise de documentos | Análise semântica |
| **Gap Analysis** | Extração de políticas, comparação com requisitos | PLN + Comparação |
| **Geração de Políticas** | Criação de rascunhos de políticas personalizadas | Geração de texto |
| **Gestão de Risco** | Sugestão de riscos contextualizados por setor | Classificação + Recomendação |
| **Incidentes** | Priorização automática, sugestão de conteúdo de reporte | Classificação + Geração |
| **Fornecedores** | Geração de questionários, análise de respostas | Geração + Análise |
| **Dashboard** | Análise preditiva, recomendações | Previsão + Análise |

## Segurança e Conformidade

A plataforma implementa múltiplas camadas de segurança:

1. **Autenticação:** Manus OAuth com sessões seguras
2. **Autorização:** Role-based access control (RBAC) - admin/user
3. **Criptografia:** TLS em trânsito, dados sensíveis encriptados em repouso
4. **Armazenamento:** S3 com controlo de acesso por utilizador
5. **Auditoria:** Logs de todas as ações críticas
6. **Conformidade:** Cumprimento de RGPD e NIS2

## Fluxo de Desenvolvimento

O desenvolvimento segue um ciclo iterativo:

1. **Definição de Schema** → `drizzle/schema.ts`
2. **Migração de BD** → `pnpm db:push`
3. **Helpers de Query** → `server/db.ts`
4. **Procedures tRPC** → `server/routers.ts`
5. **UI com tRPC Hooks** → `client/src/pages/`
6. **Testes Unitários** → `server/*.test.ts` (Vitest)

## Estrutura de Diretórios

```
nis2-pt-app/
├── client/                    # Frontend React
│   ├── src/
│   │   ├── pages/            # Componentes de página (Onboarding, Dashboard, etc.)
│   │   ├── components/       # Componentes reutilizáveis (UI, Layout)
│   │   ├── contexts/         # React Contexts (Auth, Theme)
│   │   ├── hooks/            # Custom hooks
│   │   ├── lib/              # Utilitários (tRPC client, etc.)
│   │   ├── App.tsx           # Routing principal
│   │   └── index.css         # Estilos globais (Tailwind)
│   └── public/               # Assets estáticos
├── server/                    # Backend Express + tRPC
│   ├── routers.ts            # Procedures tRPC (Auth, Features)
│   ├── db.ts                 # Query helpers
│   ├── _core/                # Framework (OAuth, Context, LLM, etc.)
│   └── *.test.ts             # Testes Vitest
├── drizzle/                   # Schema e migrações
│   └── schema.ts             # Definição de tabelas
├── storage/                   # Helpers S3
├── shared/                    # Constantes e tipos compartilhados
├── docs/                      # Documentação técnica
│   ├── API.md
│   ├── DATABASE.md
│   └── AI_INTEGRATION.md
├── ARCHITECTURE.md           # Este ficheiro
├── README.md                 # Guia rápido
└── package.json              # Dependências
```

## Próximas Fases

A implementação seguirá a seguinte ordem de prioridade:

1. **Fase 1:** Estrutura base + Onboarding Inteligente
2. **Fase 2:** Análise de Gap com processamento de documentos
3. **Fase 3:** Gestão de Risco e Incidentes
4. **Fase 4:** Gestão de Fornecedores
5. **Fase 5:** Dashboard Executivo e Relatórios CNCS
6. **Fase 6:** Otimizações, testes e lançamento

Esta arquitetura garante escalabilidade, manutenibilidade e uma experiência de utilizador elegante e intuitiva.
