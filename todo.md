# NIS2.PT - Plano de Desenvolvimento

## Fase 1: Estrutura Base e Onboarding Inteligente

### Arquitetura e Configuração
- [ ] Definir schema de base de dados (users, organizations, onboarding_responses)
- [ ] Configurar LLM integration para análise de documentos
- [ ] Criar helpers de armazenamento S3 para documentos
- [ ] Implementar autenticação e autorização (RBAC)

### Frontend - Estrutura Base
- [ ] Definir design system e paleta de cores (elegante, acessível)
- [ ] Criar layout principal com navegação
- [ ] Implementar DashboardLayout para utilizadores autenticados
- [ ] Criar componentes base (cards, forms, buttons)
- [ ] Implementar tema claro/escuro

### Onboarding Inteligente - Backend (Semana 1)
- [x] Schema expandido (onboarding_questions, onboarding_logic, onboarding_classifications)
- [x] Prompts de IA para classificação, análise e recomendações
- [x] Helpers de IA (classifyOrganization, analyzeContext, generateRecommendations, scoreOnboardingProgress)
- [x] Helpers de BD para onboarding
- [x] Procedures tRPC (getQuestions, saveResponse, classifyOrganization, getClassification)
- [x] Testes unitários (35 testes, 100% passando)

### Onboarding Inteligente - Frontend (Semana 2)
- [x] Componentes base (OnboardingCard, OnboardingProgress, ClassificationBadge, RecommendationCard)
- [x] Hooks customizados (useOnboarding)
- [x] Página de onboarding com wizard de 7 passos
- [x] Página de resultados com classificação e recomendações
- [x] Integração frontend-backend (tRPC)
- [x] Rotas registradas no App.tsx

## Fase 2: Análise de Gap com IA

### Backend - Processamento de Documentos
- [ ] Criar procedures para upload de políticas
- [ ] Integrar PLN para extração de conteúdo de PDF/DOCX
- [ ] Implementar comparação com requisitos do DL 125/2025
- [ ] Criar lógica de identificação de gaps
- [ ] Integrar IA para geração de rascunhos de políticas

### Frontend - Interface de Gap Analysis
- [ ] Criar página de upload de políticas
- [ ] Implementar visualização de gaps identificados
- [ ] Criar interface de revisão e edição de políticas geradas
- [ ] Implementar exportação de políticas finalizadas
- [ ] Adicionar suporte para múltiplos formatos de saída

## Fase 3: Gestão de Risco

### Backend - Gestão de Risco
- [ ] Criar schema para riscos (risk_register)
- [ ] Implementar base de dados de ameaças por setor
- [ ] Criar procedures para CRUD de riscos
- [ ] Integrar IA para sugestão de riscos contextualizados
- [ ] Implementar matriz de risco (Probabilidade × Impacto)
- [ ] Criar lógica de tratamento de riscos

### Frontend - Interface de Risco
- [ ] Criar página de gestão de riscos
- [ ] Implementar visualização de matriz de risco
- [ ] Criar formulário de identificação de riscos
- [ ] Implementar dashboard de status de riscos
- [ ] Adicionar relatórios de risco

## Fase 4: Gestão de Incidentes

### Backend - Gestão de Incidentes
- [ ] Criar schema para incidentes (incidents table)
- [ ] Implementar procedures para registo de incidentes
- [ ] Integrar IA para classificação e priorização automática
- [ ] Criar lógica de notificação ao CNCS (se aplicável)
- [ ] Implementar fluxos de reporte com prazos (24h/72h)
- [ ] Criar análise pós-incidente

### Frontend - Interface de Incidentes
- [ ] Criar página de registo de incidentes
- [ ] Implementar formulário guiado de incidente
- [ ] Criar dashboard de incidentes com status
- [ ] Implementar notificações de prazos
- [ ] Adicionar histórico de incidentes

## Fase 5: Gestão de Fornecedores

### Backend - Gestão de Fornecedores
- [ ] Criar schema para fornecedores (suppliers, supplier_assessments)
- [ ] Implementar procedures para CRUD de fornecedores
- [ ] Integrar IA para geração de questionários personalizados
- [ ] Criar lógica de envio automatizado de questionários
- [ ] Implementar análise de respostas via IA
- [ ] Criar cálculo de score de risco por fornecedor
- [ ] Implementar monitorização contínua

### Frontend - Interface de Fornecedores
- [ ] Criar página de gestão de fornecedores
- [ ] Implementar formulário de adição de fornecedor
- [ ] Criar interface de visualização de questionários
- [ ] Implementar dashboard de score de risco
- [ ] Adicionar relatórios de fornecedores

## Fase 6: Dashboard Executivo

### Backend - Dashboard e Relatórios
- [ ] Criar procedures para agregação de dados
- [ ] Implementar cálculo de KPIs
- [ ] Integrar IA para análise preditiva de riscos
- [ ] Criar procedures para geração de relatórios executivos
- [ ] Implementar recomendações automáticas

### Frontend - Dashboard Executivo
- [ ] Criar página de dashboard principal
- [ ] Implementar visualização de KPIs
- [ ] Criar gráficos de tendências de risco
- [ ] Implementar módulo de formação obrigatória
- [ ] Adicionar recomendações personalizadas
- [ ] Criar relatórios executivos exportáveis

## Fase 7: Sistema de Relatórios CNCS

### Backend - Relatórios CNCS
- [ ] Criar schema para relatórios (reports table)
- [ ] Implementar procedures para geração de relatórios
- [ ] Integrar validação automática de dados
- [ ] Criar templates de relatório específicos para CNCS
- [ ] Implementar sugestão de conteúdo via IA
- [ ] Criar lógica de submissão (preparação para API futura)

### Frontend - Interface de Relatórios
- [ ] Criar página de geração de relatórios
- [ ] Implementar wizard de relatório guiado
- [ ] Criar visualização de pré-visualização de relatório
- [ ] Implementar validação de dados antes de submissão
- [ ] Adicionar exportação em múltiplos formatos

## Fase 8: Refinamento e Otimização

### Testes e Qualidade
- [ ] Escrever testes unitários para todas as procedures
- [ ] Implementar testes de integração
- [ ] Realizar testes de usabilidade com PMEs
- [ ] Validar conformidade com DL 125/2025
- [ ] Testes de performance e escalabilidade

### UX/UI e Acessibilidade
- [ ] Validar acessibilidade (WCAG 2.1 AA)
- [ ] Otimizar performance do frontend
- [ ] Implementar suporte contextual (tooltips, help)
- [ ] Refinar fluxos de trabalho baseado em feedback
- [ ] Melhorar mensagens de erro e validação

### Documentação
- [ ] Documentar API (tRPC procedures)
- [ ] Criar guias de utilizador
- [ ] Documentar fluxos de conformidade
- [ ] Criar guias de integração com IA
- [ ] Documentar modelo de dados

## Fase 9: Lançamento e Monitorização

### Preparação para Produção
- [ ] Configurar CI/CD pipeline
- [ ] Implementar logging e monitorização
- [ ] Configurar backup e disaster recovery
- [ ] Realizar auditoria de segurança
- [ ] Preparar documentação de deployment

### Lançamento
- [ ] Deploy em produção
- [ ] Configurar domínio customizado
- [ ] Implementar analytics
- [ ] Criar programa de onboarding para clientes
- [ ] Estabelecer suporte ao cliente

---

## Legenda

- [ ] = Tarefa não iniciada
- [x] = Tarefa concluída
- [~] = Tarefa em progresso

---

## Notas Importantes

1. **Prioridade IA:** A integração de IA é crítica em todas as fases. Cada funcionalidade deve ter um ponto de integração de IA bem definido.

2. **Conformidade DL 125/2025:** Todas as funcionalidades devem ser validadas contra os requisitos específicos do Decreto-Lei n.º 125/2025.

3. **Acessibilidade:** A plataforma deve ser acessível para utilizadores sem conhecimentos técnicos avançados. Cada interface deve ser testada com utilizadores reais.

4. **Documentação:** Manter documentação atualizada em paralelo com o desenvolvimento.

5. **Testes:** Cada funcionalidade deve ter testes unitários e de integração antes de ser considerada completa.
