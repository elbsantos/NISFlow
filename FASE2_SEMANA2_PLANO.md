# Fase 2 - Semana 2: Frontend + Integração (Onboarding Inteligente)

## 📋 Visão Geral

**Objetivo:** Criar a interface elegante e intuitiva do Onboarding com integração completa ao backend.

**Duração:** 14 horas de desenvolvimento
**Status:** Iniciando

---

## 🎯 Sequência de Tarefas (Ordem Crítica)

### Tarefa 2.1: Componentes Base (3h)
**Objetivo:** Criar componentes reutilizáveis para o onboarding

**Subtarefas:**
1. Criar `OnboardingCard.tsx` - Card elegante para apresentar questões
2. Criar `OnboardingProgress.tsx` - Indicador de progresso visual
3. Criar `OnboardingButton.tsx` - Botões estilizados para navegação
4. Criar `ClassificationBadge.tsx` - Badge para mostrar classificação (Essencial/Importante)
5. Criar `RecommendationCard.tsx` - Card para mostrar recomendações

**Arquivos:**
```
client/src/components/
  ├── OnboardingCard.tsx
  ├── OnboardingProgress.tsx
  ├── OnboardingButton.tsx
  ├── ClassificationBadge.tsx
  └── RecommendationCard.tsx
```

**Critério de Aceitação:**
- ✅ Componentes compilam sem erros
- ✅ Estilos elegantes com Tailwind + design system
- ✅ Props bem tipadas com TypeScript
- ✅ Responsivos em mobile/tablet/desktop

---

### Tarefa 2.2: Página de Onboarding (4h)
**Objetivo:** Criar página principal do wizard de onboarding

**Subtarefas:**
1. Criar `OnboardingPage.tsx` com estrutura de wizard
2. Implementar lógica de navegação entre passos
3. Integrar `trpc.onboarding.getQuestions` para carregar questões
4. Integrar `trpc.onboarding.saveResponse` para salvar respostas
5. Implementar validação de respostas
6. Adicionar animações de transição entre passos

**Fluxo:**
```
Passo 1: Bem-vindo + Informações Básicas
  ↓
Passo 2-5: Questões Dinâmicas (baseadas em respostas anteriores)
  ↓
Passo 6: Upload de Documentos (opcional)
  ↓
Passo 7: Revisão e Confirmação
  ↓
Submissão para Classificação
```

**Arquivos:**
```
client/src/pages/
  └── OnboardingPage.tsx
```

**Critério de Aceitação:**
- ✅ Wizard funciona sem erros
- ✅ Questões carregam dinamicamente
- ✅ Respostas salvam no backend
- ✅ Navegação entre passos é suave
- ✅ Validação funciona corretamente

---

### Tarefa 2.3: Página de Resultados (2h)
**Objetivo:** Criar página de apresentação de classificação e recomendações

**Subtarefas:**
1. Criar `OnboardingResultsPage.tsx`
2. Integrar `trpc.onboarding.getClassification` para carregar resultado
3. Implementar visualização de classificação (Essencial/Importante)
4. Mostrar recomendações personalizadas
5. Adicionar botão para próximos passos (Gap Analysis)

**Conteúdo:**
```
┌─────────────────────────────────────┐
│ Classificação: ESSENCIAL            │
│ Confiança: 92%                      │
│ Nível de Risco: ALTO                │
├─────────────────────────────────────┤
│ Recomendações Personalizadas:       │
│ 1. Implementar Política de Segurança│
│ 2. Avaliar Infraestrutura Crítica   │
│ 3. Treinar Colaboradores            │
└─────────────────────────────────────┘
```

**Arquivos:**
```
client/src/pages/
  └── OnboardingResultsPage.tsx
```

**Critério de Aceitação:**
- ✅ Classificação exibe corretamente
- ✅ Recomendações são relevantes
- ✅ Design elegante e profissional
- ✅ Navegação para próximas fases funciona

---

### Tarefa 2.4: Integração Frontend-Backend (3h)
**Objetivo:** Conectar todos os componentes com tRPC

**Subtarefas:**
1. Criar hooks customizados:
   - `useOnboarding()` - Gerencia estado do onboarding
   - `useOnboardingQuestions()` - Carrega questões
   - `useOnboardingResponses()` - Gerencia respostas
   - `useOnboardingClassification()` - Carrega classificação

2. Implementar fluxo de dados:
   - Carregar questões ao iniciar
   - Salvar respostas em tempo real
   - Submeter para classificação
   - Carregar resultados

3. Adicionar tratamento de erros:
   - Mensagens de erro amigáveis
   - Retry automático
   - Fallback gracioso

**Arquivos:**
```
client/src/hooks/
  ├── useOnboarding.ts
  ├── useOnboardingQuestions.ts
  ├── useOnboardingResponses.ts
  └── useOnboardingClassification.ts
```

**Critério de Aceitação:**
- ✅ Dados fluem corretamente
- ✅ Erros são tratados
- ✅ Loading states funcionam
- ✅ Cache funciona corretamente

---

### Tarefa 2.5: Testes Frontend (2h)
**Objetivo:** Implementar testes de componentes e páginas

**Subtarefas:**
1. Criar testes para componentes:
   - `OnboardingCard.test.tsx`
   - `OnboardingProgress.test.tsx`
   - `ClassificationBadge.test.tsx`

2. Criar testes para páginas:
   - `OnboardingPage.test.tsx`
   - `OnboardingResultsPage.test.tsx`

3. Criar testes de integração:
   - Fluxo completo de onboarding
   - Salvamento de respostas
   - Classificação automática

**Cobertura Mínima:** 80%

**Arquivos:**
```
client/src/components/
  ├── OnboardingCard.test.tsx
  ├── OnboardingProgress.test.tsx
  └── ClassificationBadge.test.tsx

client/src/pages/
  ├── OnboardingPage.test.tsx
  └── OnboardingResultsPage.test.tsx
```

**Critério de Aceitação:**
- ✅ Todos os testes passam
- ✅ Cobertura ≥ 80%
- ✅ Testes cobrem casos normais e edge cases

---

## 📊 Sequência Recomendada

```
Dia 1-2: Tarefa 2.1 (Componentes Base) + Tarefa 2.2 (Página Onboarding)
Dia 3: Tarefa 2.3 (Página Resultados)
Dia 4: Tarefa 2.4 (Integração Frontend-Backend)
Dia 5: Tarefa 2.5 (Testes Frontend)
```

---

## 🔍 Checklist de Qualidade

- [ ] Componentes compilam sem erros TypeScript
- [ ] Sem erros de console no browser
- [ ] Responsivo em todos os tamanhos de tela
- [ ] Acessibilidade WCAG 2.1 AA
- [ ] Performance: LCP < 2.5s
- [ ] Testes passam 100%
- [ ] Documentação atualizada
- [ ] Código revisado e limpo

---

## 🚀 Critério de Conclusão

Semana 2 é considerada **COMPLETA** quando:

1. ✅ Todos os componentes estão implementados
2. ✅ Página de onboarding funciona end-to-end
3. ✅ Página de resultados exibe classificação corretamente
4. ✅ Integração tRPC funciona sem erros
5. ✅ Testes frontend passam (≥80% cobertura)
6. ✅ Design é elegante e profissional
7. ✅ Fluxo é intuitivo para utilizadores sem conhecimentos técnicos
8. ✅ Checkpoint criado e testado

---

## 📝 Notas Importantes

- **Design System:** Usar cores, tipografia e componentes definidos na Fase 1
- **IA Integration:** Não é necessário modificar IA nesta semana (backend pronto)
- **Dados Iniciais:** Usar dados mock se questões não estiverem na BD
- **Performance:** Otimizar carregamento de questões e respostas
- **UX:** Foco em simplicidade e clareza para PMEs sem conhecimentos técnicos

---

## 🎯 Próximos Passos Após Semana 2

1. Semana 3: Fase 3 - Análise de Gap com IA
2. Semana 4: Fase 4 - Gestão de Risco
3. Semana 5: Fase 5 - Gestão de Incidentes
4. Semana 6: Fase 6 - Gestão de Fornecedores
5. Semana 7: Fase 7 - Dashboard Executivo
6. Semana 8: Fase 8 - Relatórios CNCS
