# Fase 2: Onboarding Inteligente - Plano de Execução Detalhado

**Gerente Master:** Manus AI  
**Data Início:** 16 de Fevereiro de 2026  
**Duração Estimada:** 2-3 semanas  
**Status:** Em Progresso

---

## 📋 Visão Geral da Fase 2

O Onboarding Inteligente é a **primeira funcionalidade crítica** da plataforma NIS2.PT. Ele guia as PMEs através de um processo estruturado de:

1. **Classificação Automática** - Determinar se a entidade é Essencial ou Importante segundo DL 125/2025
2. **Análise de Contexto** - Compreender o setor, infraestrutura e riscos específicos
3. **Geração de Plano Personalizado** - Criar um roadmap de conformidade customizado

---

## 🎯 Objetivos da Fase 2

- ✅ Implementar questionário dinâmico com lógica condicional
- ✅ Integrar IA para classificação automática de entidades
- ✅ Criar interface elegante e intuitiva (step-by-step)
- ✅ Implementar upload e análise de documentos
- ✅ Gerar recomendações personalizadas baseadas em IA
- ✅ Testes unitários e de integração completos

---

## 📊 Sequência de Execução (Ordem Crítica)

### **Semana 1: Backend Core + Estrutura IA**

#### 1.1 - Expandir Schema de BD (2h)
**Responsabilidade:** Backend  
**Arquivos:** `drizzle/schema.ts`

**O que fazer:**
- Adicionar campos de classificação à tabela `organizations`
- Criar tabela `onboarding_questions` com perguntas dinâmicas
- Criar tabela `onboarding_logic` para lógica condicional
- Adicionar índices para performance

**Critério de Aceitação:**
- [ ] Schema compilado sem erros
- [ ] Migrações executadas com sucesso
- [ ] Tipos TypeScript gerados

---

#### 1.2 - Implementar Prompts de IA Reutilizáveis (3h)
**Responsabilidade:** Backend  
**Arquivos:** `server/_core/llm-prompts.ts` (novo)

**O que fazer:**
- Criar arquivo com prompts reutilizáveis para IA
- Prompt 1: Classificação de entidade (Essencial/Importante)
- Prompt 2: Análise de contexto organizacional
- Prompt 3: Geração de recomendações personalizadas
- Documentar cada prompt com exemplos

**Código Base:**
```typescript
// server/_core/llm-prompts.ts
export const CLASSIFICATION_PROMPT = `
Você é um especialista em conformidade com a Diretiva NIS2 (DL 125/2025 português).

Analise a seguinte informação sobre uma entidade e classifique-a como:
- ESSENCIAL: Fornecedor crítico de serviços essenciais (energia, água, transportes, saúde, etc.)
- IMPORTANTE: Operador de serviços digitais ou outras entidades críticas

Responda em JSON estruturado com:
{
  "classification": "ESSENCIAL" | "IMPORTANTE",
  "confidence": 0-100,
  "reasoning": "explicação detalhada",
  "sector_analysis": "análise do setor",
  "risk_level": "ALTO" | "MÉDIO" | "BAIXO"
}
`;

export const CONTEXT_ANALYSIS_PROMPT = `
Baseado nas respostas ao questionário, analise o contexto organizacional e gere um perfil de risco.
...
`;
```

**Critério de Aceitação:**
- [ ] Arquivo criado com 3+ prompts
- [ ] Cada prompt testado com LLM
- [ ] Respostas estruturadas em JSON Schema

---

#### 1.3 - Criar Helpers de IA para Onboarding (4h)
**Responsabilidade:** Backend  
**Arquivos:** `server/onboarding-ai.ts` (novo)

**O que fazer:**
- Função: `classifyOrganization(responses)` - Classifica entidade via IA
- Função: `analyzeContext(responses)` - Analisa contexto organizacional
- Função: `generateRecommendations(classification, context)` - Gera recomendações
- Função: `scoreOnboardingProgress(responses)` - Calcula progresso

**Exemplo:**
```typescript
export async function classifyOrganization(responses: OnboardingResponse[]) {
  const context = formatResponsesForLLM(responses);
  
  const result = await invokeLLM({
    messages: [
      { role: "system", content: CLASSIFICATION_PROMPT },
      { role: "user", content: context }
    ],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "classification_result",
        strict: true,
        schema: {
          type: "object",
          properties: {
            classification: { enum: ["ESSENCIAL", "IMPORTANTE"] },
            confidence: { type: "number" },
            reasoning: { type: "string" },
            sector_analysis: { type: "string" },
            risk_level: { enum: ["ALTO", "MÉDIO", "BAIXO"] }
          },
          required: ["classification", "confidence", "reasoning"]
        }
      }
    }
  });
  
  return JSON.parse(result.choices[0].message.content);
}
```

**Critério de Aceitação:**
- [ ] 4 funções implementadas
- [ ] Testes unitários para cada função
- [ ] Tratamento de erros robusto
- [ ] Logging estruturado

---

#### 1.4 - Expandir Procedures tRPC para Onboarding (3h)
**Responsabilidade:** Backend  
**Arquivos:** `server/routers.ts`

**O que fazer:**
- Procedure: `onboarding.getQuestions()` - Retorna perguntas dinâmicas
- Procedure: `onboarding.submitResponses()` - Salva respostas e classifica
- Procedure: `onboarding.getClassification()` - Retorna classificação
- Procedure: `onboarding.getRecommendations()` - Retorna recomendações

**Exemplo:**
```typescript
onboarding: router({
  getQuestions: protectedProcedure
    .input(z.object({ organizationId: z.number() }))
    .query(async ({ ctx, input }) => {
      // Retorna perguntas baseadas no progresso
      return await db.getOnboardingQuestions(input.organizationId);
    }),

  submitResponses: protectedProcedure
    .input(z.object({
      organizationId: z.number(),
      responses: z.array(z.object({
        questionId: z.string(),
        answer: z.string()
      }))
    }))
    .mutation(async ({ ctx, input }) => {
      // Salva respostas
      await db.saveOnboardingResponses(input.organizationId, input.responses);
      
      // Classifica entidade
      const classification = await classifyOrganization(input.responses);
      
      // Atualiza organização
      await db.updateOrganization(input.organizationId, {
        classification: classification.classification,
        classificationReason: classification.reasoning,
        classificationConfidence: classification.confidence
      });
      
      return { success: true, classification };
    }),

  getRecommendations: protectedProcedure
    .input(z.object({ organizationId: z.number() }))
    .query(async ({ ctx, input }) => {
      const org = await db.getOrganizationById(input.organizationId);
      const responses = await db.getOnboardingResponses(input.organizationId);
      
      return await generateRecommendations(org, responses);
    })
})
```

**Critério de Aceitação:**
- [ ] 4 procedures implementadas
- [ ] Validação de entrada com Zod
- [ ] Testes unitários
- [ ] Tratamento de erros

---

#### 1.5 - Testes Unitários Backend (3h)
**Responsabilidade:** Backend  
**Arquivos:** `server/onboarding.test.ts` (novo)

**O que fazer:**
- Testes para `classifyOrganization()`
- Testes para `analyzeContext()`
- Testes para procedures tRPC
- Testes de integração com BD

**Critério de Aceitação:**
- [ ] 15+ testes implementados
- [ ] Cobertura >80%
- [ ] Todos os testes passando

---

### **Semana 2: Frontend + Integração**

#### 2.1 - Criar Componentes Base (3h)
**Responsabilidade:** Frontend  
**Arquivos:** `client/src/components/`

**Componentes a criar:**
- `OnboardingStep.tsx` - Componente de passo individual
- `QuestionCard.tsx` - Card para exibir pergunta
- `ProgressBar.tsx` - Barra de progresso visual
- `ClassificationBadge.tsx` - Badge com classificação

**Exemplo:**
```typescript
// client/src/components/OnboardingStep.tsx
export interface OnboardingStepProps {
  stepNumber: number;
  totalSteps: number;
  title: string;
  description?: string;
  children: React.ReactNode;
  onNext: () => void;
  onPrevious?: () => void;
  isLoading?: boolean;
}

export default function OnboardingStep({
  stepNumber,
  totalSteps,
  title,
  description,
  children,
  onNext,
  onPrevious,
  isLoading
}: OnboardingStepProps) {
  return (
    <div className="space-y-6">
      {/* Progress Bar */}
      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span className="font-medium">Passo {stepNumber} de {totalSteps}</span>
          <span className="text-muted-foreground">{Math.round((stepNumber / totalSteps) * 100)}%</span>
        </div>
        <div className="w-full bg-secondary rounded-full h-2">
          <div
            className="bg-primary h-2 rounded-full transition-all duration-300"
            style={{ width: `${(stepNumber / totalSteps) * 100}%` }}
          />
        </div>
      </div>

      {/* Content */}
      <div className="space-y-4">
        <div>
          <h2 className="text-2xl font-display font-bold">{title}</h2>
          {description && <p className="text-muted-foreground mt-2">{description}</p>}
        </div>
        <div className="bg-card rounded-lg border border-border p-6">
          {children}
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-between gap-4">
        {onPrevious && (
          <Button variant="outline" onClick={onPrevious} disabled={isLoading}>
            Anterior
          </Button>
        )}
        <Button
          onClick={onNext}
          disabled={isLoading}
          className="ml-auto"
        >
          {isLoading ? "Processando..." : stepNumber === totalSteps ? "Concluir" : "Próximo"}
        </Button>
      </div>
    </div>
  );
}
```

**Critério de Aceitação:**
- [ ] 4 componentes criados
- [ ] Componentes reutilizáveis e bem documentados
- [ ] Testes de renderização

---

#### 2.2 - Criar Página de Onboarding (4h)
**Responsabilidade:** Frontend  
**Arquivos:** `client/src/pages/Onboarding.tsx`

**O que fazer:**
- Estrutura de múltiplos passos (5-7 passos)
- Passo 1: Informações básicas da organização
- Passo 2: Setor e infraestrutura
- Passo 3: Sistemas críticos
- Passo 4: Equipa de segurança
- Passo 5: Revisão e confirmação
- Passo 6: Resultado de classificação

**Fluxo:**
1. Utilizador vê passo 1 com formulário
2. Preenche e clica "Próximo"
3. Respostas são salvas via tRPC
4. Próximo passo é exibido
5. Após último passo, IA classifica
6. Resultado é exibido com recomendações

**Critério de Aceitação:**
- [ ] Página criada com 6+ passos
- [ ] Formulários funcionais
- [ ] Integração com tRPC
- [ ] Validação de entrada
- [ ] Testes de fluxo

---

#### 2.3 - Criar Página de Resultado (2h)
**Responsabilidade:** Frontend  
**Arquivos:** `client/src/pages/OnboardingResult.tsx`

**O que fazer:**
- Exibir classificação (Essencial/Importante)
- Mostrar nível de risco
- Exibir recomendações personalizadas
- Botão para ir ao Dashboard

**Critério de Aceitação:**
- [ ] Página criada
- [ ] Dados exibidos corretamente
- [ ] Design elegante

---

#### 2.4 - Integração Frontend-Backend (3h)
**Responsabilidade:** Frontend  
**Arquivos:** `client/src/pages/Onboarding.tsx`

**O que fazer:**
- Integrar `trpc.onboarding.getQuestions()`
- Integrar `trpc.onboarding.submitResponses()`
- Integrar `trpc.onboarding.getRecommendations()`
- Tratamento de erros e loading states

**Critério de Aceitação:**
- [ ] Todas as chamadas tRPC funcionando
- [ ] Loading states visíveis
- [ ] Erros tratados com mensagens claras

---

#### 2.5 - Testes Frontend (2h)
**Responsabilidade:** Frontend  
**Arquivos:** `client/src/pages/Onboarding.test.tsx`

**O que fazer:**
- Testes de renderização
- Testes de interação
- Testes de validação
- Testes de integração com tRPC

**Critério de Aceitação:**
- [ ] 10+ testes implementados
- [ ] Cobertura >70%
- [ ] Todos os testes passando

---

### **Semana 3: Refinamento + Deployment**

#### 3.1 - Testes End-to-End (2h)
**Responsabilidade:** QA  
**Arquivos:** Testes manuais

**O que fazer:**
- Testar fluxo completo de onboarding
- Testar com diferentes tipos de organizações
- Testar validação de entrada
- Testar responsividade

**Critério de Aceitação:**
- [ ] Fluxo completo testado
- [ ] Sem bugs críticos
- [ ] Acessibilidade validada

---

#### 3.2 - Otimizações de Performance (2h)
**Responsabilidade:** Backend + Frontend  

**O que fazer:**
- Otimizar queries de BD
- Lazy loading de componentes
- Cache de respostas
- Compressão de assets

**Critério de Aceitação:**
- [ ] Tempo de carregamento <2s
- [ ] Sem N+1 queries
- [ ] Lighthouse score >90

---

#### 3.3 - Documentação (2h)
**Responsabilidade:** Backend + Frontend  
**Arquivos:** `docs/ONBOARDING.md`

**O que fazer:**
- Documentar fluxo de onboarding
- Documentar prompts de IA
- Documentar procedures tRPC
- Criar guia de utilizador

**Critério de Aceitação:**
- [ ] Documentação completa
- [ ] Exemplos de uso
- [ ] Screenshots do fluxo

---

#### 3.4 - Checkpoint e Merge (1h)
**Responsabilidade:** Gerente Master  

**O que fazer:**
- Executar `webdev_save_checkpoint`
- Fazer merge de `dev` para `main`
- Tag de versão `v0.2.0`
- Push para GitHub

**Critério de Aceitação:**
- [ ] Checkpoint criado
- [ ] Merge concluído
- [ ] Tag criada

---

## 📈 Métricas de Sucesso

| Métrica | Alvo | Status |
|---------|------|--------|
| Testes Unitários | 20+ | ⏳ |
| Cobertura de Código | >80% | ⏳ |
| Tempo de Carregamento | <2s | ⏳ |
| Acessibilidade (WCAG) | AA | ⏳ |
| Bugs Críticos | 0 | ⏳ |

---

## 🔄 Dependências e Bloqueadores

- ✅ Fase 1 (Backend Core) - Concluída
- ⏳ Integração de IA - Em progresso
- ⏳ Upload de documentos - Fase 3

---

## 📝 Notas Importantes

1. **IA é Central:** Cada decisão deve considerar como a IA melhora a experiência
2. **Simplicidade:** Interface deve ser intuitiva para PMEs sem conhecimentos técnicos
3. **Conformidade:** Todas as classificações devem estar alinhadas com DL 125/2025
4. **Testes:** Cada funcionalidade deve ter testes antes de ser considerada completa

---

## 🎬 Próximos Passos

1. ✅ Ler este plano
2. ⏳ Executar tarefas na sequência definida
3. ⏳ Reportar progresso após cada subtarefa
4. ⏳ Fazer checkpoint ao final da semana

**Começamos agora? (Sim/Não)**
