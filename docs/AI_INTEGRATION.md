# Integração de IA - NIS2.PT

## Visão Geral

A plataforma NIS2.PT utiliza a API de LLM integrada do Manus para potenciar múltiplas funcionalidades. Esta documentação detalha como a IA é integrada em cada funcionalidade e como adicionar novos pontos de integração.

## Funcionalidades Impulsionadas por IA

### 1. Onboarding Inteligente - Classificação de Entidade

**Objetivo:** Analisar automaticamente documentos e respostas de questionário para classificar a organização como Entidade Essencial ou Importante.

**Fluxo:**
1. Utilizador responde questionário dinâmico
2. Utilizador faz upload de documentos (CAE, estatutos, etc.)
3. IA analisa respostas + documentos
4. IA classifica automaticamente a entidade
5. Sistema personaliza o percurso de conformidade

**Implementação:**

```typescript
// server/routers.ts
import { invokeLLM } from "./server/_core/llm";

export const onboarding = router({
  classifyEntity: protectedProcedure
    .input(z.object({
      responses: z.record(z.string()),
      documentUrls: z.array(z.string()).optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const prompt = `
        Analise as seguintes respostas de questionário e documentos para classificar a entidade de acordo com o DL 125/2025:
        
        Respostas: ${JSON.stringify(input.responses)}
        
        Documentos: ${input.documentUrls?.join(", ")}
        
        Classifique como:
        - ESSENCIAL: Se a organização fornece serviços essenciais em setores críticos
        - IMPORTANTE: Se é uma PME ou organização de importância média
        
        Justifique a classificação.
      `;

      const response = await invokeLLM({
        messages: [
          { role: "system", content: "You are an expert in Portuguese cybersecurity law (DL 125/2025). Classify organizations accurately." },
          { role: "user", content: prompt },
        ],
        response_format: {
          type: "json_schema",
          json_schema: {
            name: "entity_classification",
            strict: true,
            schema: {
              type: "object",
              properties: {
                classification: { type: "string", enum: ["ESSENCIAL", "IMPORTANTE"] },
                justification: { type: "string" },
                confidence: { type: "number", minimum: 0, maximum: 1 },
              },
              required: ["classification", "justification", "confidence"],
            },
          },
        },
      });

      const result = JSON.parse(response.choices[0].message.content);
      
      // Salvar na base de dados
      await db.insert(organizations).values({
        userId: ctx.user.id,
        classification: result.classification,
        classificationReason: result.justification,
        classificationConfidence: result.confidence,
      });

      return result;
    }),
});
```

### 2. Análise de Gap - Processamento de Documentos

**Objetivo:** Processar políticas existentes (PDF/DOCX) e identificar lacunas em relação aos requisitos do DL 125/2025.

**Fluxo:**
1. Utilizador faz upload de políticas existentes
2. IA extrai conteúdo dos documentos
3. IA compara com requisitos do DL 125/2025
4. IA identifica gaps específicos
5. IA gera rascunhos de políticas para preencher gaps

**Implementação:**

```typescript
// server/routers.ts
export const gapAnalysis = router({
  analyzePolicies: protectedProcedure
    .input(z.object({
      policyUrls: z.array(z.string()), // URLs de S3 dos documentos
      organizationId: z.number(),
    }))
    .mutation(async ({ ctx, input }) => {
      // Extrair conteúdo dos documentos
      const policyContents = await Promise.all(
        input.policyUrls.map(async (url) => {
          const response = await invokeLLM({
            messages: [
              { role: "system", content: "Extract and summarize the key security policies from the document." },
              {
                role: "user",
                content: [
                  { type: "text", text: "Extract all security policies from this document:" },
                  { type: "file_url", file_url: { url, mime_type: "application/pdf" } },
                ],
              },
            ],
          });
          return response.choices[0].message.content;
        })
      );

      // Comparar com requisitos do DL 125/2025
      const gapAnalysisPrompt = `
        Analise as seguintes políticas de segurança existentes e compare com os requisitos do DL 125/2025:
        
        Políticas Existentes:
        ${policyContents.join("\n---\n")}
        
        Requisitos do DL 125/2025:
        1. Política de Segurança da Informação em Rede
        2. Política de Gestão de Risco
        3. Política de Resposta a Incidentes
        4. Política de Gestão de Fornecedores
        5. Política de Formação em Cibersegurança
        ... (e mais 7 políticas)
        
        Identifique:
        1. Políticas que existem mas precisam de melhorias
        2. Políticas que estão completamente ausentes
        3. Áreas de risco críticas não cobertas
      `;

      const gapAnalysisResponse = await invokeLLM({
        messages: [
          { role: "system", content: "You are an expert in DL 125/2025 compliance. Identify gaps in security policies." },
          { role: "user", content: gapAnalysisPrompt },
        ],
        response_format: {
          type: "json_schema",
          json_schema: {
            name: "gap_analysis",
            strict: true,
            schema: {
              type: "object",
              properties: {
                gaps: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      policyName: { type: "string" },
                      status: { type: "string", enum: ["MISSING", "INCOMPLETE", "NEEDS_UPDATE"] },
                      description: { type: "string" },
                      severity: { type: "string", enum: ["CRITICAL", "HIGH", "MEDIUM"] },
                    },
                  },
                },
              },
              required: ["gaps"],
            },
          },
        },
      });

      const gaps = JSON.parse(gapAnalysisResponse.choices[0].message.content);
      
      // Salvar gaps na base de dados
      for (const gap of gaps.gaps) {
        await db.insert(gapAnalysisResults).values({
          organizationId: input.organizationId,
          policyName: gap.policyName,
          status: gap.status,
          description: gap.description,
          severity: gap.severity,
        });
      }

      return gaps;
    }),

  generatePolicy: protectedProcedure
    .input(z.object({
      gapId: z.number(),
      organizationContext: z.string(),
    }))
    .mutation(async ({ ctx, input }) => {
      const gap = await db.query.gapAnalysisResults.findFirst({
        where: eq(gapAnalysisResults.id, input.gapId),
      });

      const generationPrompt = `
        Gere uma política de segurança completa e personalizada para a seguinte lacuna:
        
        Política: ${gap?.policyName}
        Descrição da Lacuna: ${gap?.description}
        Contexto da Organização: ${input.organizationContext}
        
        A política deve:
        1. Estar em conformidade com o DL 125/2025
        2. Ser prática e aplicável para uma PME
        3. Incluir procedimentos específicos
        4. Ter linguagem clara e acessível
        5. Incluir responsabilidades e prazos
      `;

      const response = await invokeLLM({
        messages: [
          { role: "system", content: "You are an expert in writing security policies for Portuguese organizations. Write clear, practical policies." },
          { role: "user", content: generationPrompt },
        ],
      });

      const policyContent = response.choices[0].message.content;

      // Salvar política gerada
      const policy = await db.insert(policies).values({
        organizationId: gap?.organizationId,
        name: gap?.policyName,
        content: policyContent,
        status: "DRAFT",
        generatedByAI: true,
      });

      return { policyId: policy[0].insertId, content: policyContent };
    }),
});
```

### 3. Gestão de Risco - Sugestões Contextualizadas

**Objetivo:** Sugerir riscos relevantes baseado no setor de atividade e infraestrutura da organização.

**Implementação:**

```typescript
export const riskManagement = router({
  suggestRisks: protectedProcedure
    .input(z.object({
      organizationId: z.number(),
      sector: z.string(),
      infrastructure: z.string(),
    }))
    .mutation(async ({ ctx, input }) => {
      const prompt = `
        Sugira os riscos de cibersegurança mais relevantes para uma organização no setor ${input.sector} com a seguinte infraestrutura:
        
        ${input.infrastructure}
        
        Para cada risco, forneça:
        1. Nome do risco
        2. Descrição
        3. Probabilidade estimada (BAIXA, MÉDIA, ALTA)
        4. Impacto estimado (BAIXO, MÉDIO, ALTO, CRÍTICO)
        5. Medidas de mitigação recomendadas
      `;

      const response = await invokeLLM({
        messages: [
          { role: "system", content: "You are a cybersecurity risk expert. Suggest relevant risks based on sector and infrastructure." },
          { role: "user", content: prompt },
        ],
        response_format: {
          type: "json_schema",
          json_schema: {
            name: "risk_suggestions",
            strict: true,
            schema: {
              type: "object",
              properties: {
                risks: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      name: { type: "string" },
                      description: { type: "string" },
                      probability: { type: "string", enum: ["BAIXA", "MÉDIA", "ALTA"] },
                      impact: { type: "string", enum: ["BAIXO", "MÉDIO", "ALTO", "CRÍTICO"] },
                      mitigationMeasures: { type: "array", items: { type: "string" } },
                    },
                  },
                },
              },
              required: ["risks"],
            },
          },
        },
      });

      const risks = JSON.parse(response.choices[0].message.content);

      // Salvar riscos sugeridos
      for (const risk of risks.risks) {
        await db.insert(risks).values({
          organizationId: input.organizationId,
          name: risk.name,
          description: risk.description,
          probability: risk.probability,
          impact: risk.impact,
          suggestedMeasures: JSON.stringify(risk.mitigationMeasures),
          status: "IDENTIFIED",
        });
      }

      return risks;
    }),
});
```

### 4. Gestão de Incidentes - Classificação e Priorização

**Objetivo:** Classificar e priorizar automaticamente incidentes de segurança.

**Implementação:**

```typescript
export const incidentManagement = router({
  classifyIncident: protectedProcedure
    .input(z.object({
      description: z.string(),
      affectedSystems: z.array(z.string()),
      potentialImpact: z.string(),
    }))
    .mutation(async ({ ctx, input }) => {
      const prompt = `
        Classifique e priorize o seguinte incidente de segurança de acordo com o DL 125/2025:
        
        Descrição: ${input.description}
        Sistemas Afetados: ${input.affectedSystems.join(", ")}
        Impacto Potencial: ${input.potentialImpact}
        
        Determine:
        1. Tipo de incidente (MALWARE, ACESSO_NÃO_AUTORIZADO, PERDA_DADOS, etc.)
        2. Severidade (BAIXA, MÉDIA, ALTA, CRÍTICA)
        3. Se requer notificação ao CNCS (SIM/NÃO)
        4. Prazo de reporte (24h ou 72h)
        5. Ações imediatas recomendadas
      `;

      const response = await invokeLLM({
        messages: [
          { role: "system", content: "You are a cybersecurity incident response expert. Classify incidents according to DL 125/2025." },
          { role: "user", content: prompt },
        ],
        response_format: {
          type: "json_schema",
          json_schema: {
            name: "incident_classification",
            strict: true,
            schema: {
              type: "object",
              properties: {
                type: { type: "string" },
                severity: { type: "string", enum: ["BAIXA", "MÉDIA", "ALTA", "CRÍTICA"] },
                requiresCNCSNotification: { type: "boolean" },
                reportingDeadline: { type: "number" }, // em horas
                immediateActions: { type: "array", items: { type: "string" } },
              },
              required: ["type", "severity", "requiresCNCSNotification", "reportingDeadline", "immediateActions"],
            },
          },
        },
      });

      const classification = JSON.parse(response.choices[0].message.content);

      // Salvar incidente
      const incident = await db.insert(incidents).values({
        organizationId: ctx.user.organizationId,
        description: input.description,
        type: classification.type,
        severity: classification.severity,
        requiresCNCSNotification: classification.requiresCNCSNotification,
        reportingDeadline: new Date(Date.now() + classification.reportingDeadline * 60 * 60 * 1000),
      });

      return { incidentId: incident[0].insertId, classification };
    }),
});
```

### 5. Gestão de Fornecedores - Geração de Questionários

**Objetivo:** Gerar questionários de avaliação de segurança personalizados para fornecedores.

**Implementação:**

```typescript
export const supplierManagement = router({
  generateSupplierQuestionnaire: protectedProcedure
    .input(z.object({
      supplierName: z.string(),
      serviceType: z.string(),
      riskLevel: z.enum(["BAIXO", "MÉDIO", "ALTO"]),
    }))
    .mutation(async ({ ctx, input }) => {
      const prompt = `
        Gere um questionário de avaliação de segurança para o seguinte fornecedor:
        
        Nome: ${input.supplierName}
        Tipo de Serviço: ${input.serviceType}
        Nível de Risco: ${input.riskLevel}
        
        O questionário deve:
        1. Ter 15-25 perguntas
        2. Cobrir áreas críticas de segurança relevantes para o tipo de serviço
        3. Ser compreensível para fornecedores não-técnicos
        4. Incluir perguntas sobre conformidade, controles e incidentes
        5. Estar em conformidade com o DL 125/2025
      `;

      const response = await invokeLLM({
        messages: [
          { role: "system", content: "You are an expert in supplier security assessments. Generate practical questionnaires." },
          { role: "user", content: prompt },
        ],
        response_format: {
          type: "json_schema",
          json_schema: {
            name: "supplier_questionnaire",
            strict: true,
            schema: {
              type: "object",
              properties: {
                questions: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      id: { type: "string" },
                      question: { type: "string" },
                      type: { type: "string", enum: ["YES_NO", "MULTIPLE_CHOICE", "TEXT", "RATING"] },
                      options: { type: "array", items: { type: "string" } },
                      category: { type: "string" },
                    },
                  },
                },
              },
              required: ["questions"],
            },
          },
        },
      });

      const questionnaire = JSON.parse(response.choices[0].message.content);

      // Salvar questionário
      const supplierAssessment = await db.insert(supplierAssessments).values({
        organizationId: ctx.user.organizationId,
        supplierName: input.supplierName,
        questionnaire: JSON.stringify(questionnaire),
        status: "PENDING",
      });

      return { assessmentId: supplierAssessment[0].insertId, questionnaire };
    }),

  analyzeSupplierResponses: protectedProcedure
    .input(z.object({
      assessmentId: z.number(),
      responses: z.record(z.string()),
    }))
    .mutation(async ({ ctx, input }) => {
      const assessment = await db.query.supplierAssessments.findFirst({
        where: eq(supplierAssessments.id, input.assessmentId),
      });

      const analysisPrompt = `
        Analise as respostas do fornecedor ao questionário de segurança:
        
        Respostas: ${JSON.stringify(input.responses)}
        
        Forneça:
        1. Score de risco geral (0-100)
        2. Áreas de força
        3. Áreas de preocupação
        4. Recomendações de ação
      `;

      const response = await invokeLLM({
        messages: [
          { role: "system", content: "You are an expert in analyzing supplier security responses. Provide actionable insights." },
          { role: "user", content: analysisPrompt },
        ],
        response_format: {
          type: "json_schema",
          json_schema: {
            name: "supplier_analysis",
            strict: true,
            schema: {
              type: "object",
              properties: {
                riskScore: { type: "number", minimum: 0, maximum: 100 },
                strengths: { type: "array", items: { type: "string" } },
                concerns: { type: "array", items: { type: "string" } },
                recommendations: { type: "array", items: { type: "string" } },
              },
              required: ["riskScore", "strengths", "concerns", "recommendations"],
            },
          },
        },
      });

      const analysis = JSON.parse(response.choices[0].message.content);

      // Salvar análise
      await db.update(supplierAssessments)
        .set({
          riskScore: analysis.riskScore,
          analysis: JSON.stringify(analysis),
          status: "COMPLETED",
        })
        .where(eq(supplierAssessments.id, input.assessmentId));

      return analysis;
    }),
});
```

## Boas Práticas de Integração de IA

### 1. Sempre Usar Structured Output

Sempre utilize `response_format` com JSON Schema para garantir respostas estruturadas e previsíveis:

```typescript
response_format: {
  type: "json_schema",
  json_schema: {
    name: "my_schema",
    strict: true,
    schema: { /* ... */ },
  },
}
```

### 2. Prompts Claros e Contextualizados

Forneça contexto suficiente nos prompts para que a IA compreenda o domínio específico:

```typescript
const systemPrompt = "You are an expert in Portuguese cybersecurity law (DL 125/2025). Respond with accuracy and clarity.";
```

### 3. Tratamento de Erros

Sempre implemente tratamento de erros robusto:

```typescript
try {
  const response = await invokeLLM({ /* ... */ });
  // Processar resposta
} catch (error) {
  console.error("LLM error:", error);
  // Fallback ou notificação ao utilizador
}
```

### 4. Validação de Saída

Valide sempre a saída da IA antes de salvar na base de dados:

```typescript
const result = JSON.parse(response.choices[0].message.content);
const validated = mySchema.parse(result); // Zod validation
await db.insert(table).values(validated);
```

## Modelos de Prompt Reutilizáveis

### Análise de Documentos

```typescript
const analysisPrompt = `
Analyze the following document for compliance with DL 125/2025:

Document Content:
${documentContent}

Provide:
1. Key findings
2. Compliance gaps
3. Risk areas
4. Recommendations
`;
```

### Geração de Conteúdo

```typescript
const generationPrompt = `
Generate a security policy for the following context:

Organization: ${organizationName}
Sector: ${sector}
Requirements: ${requirements}

The policy should:
1. Be compliant with DL 125/2025
2. Be practical and implementable
3. Include specific procedures
4. Be written in clear Portuguese
`;
```

## Monitorização e Logging

Implemente logging para rastrear todas as chamadas de IA:

```typescript
async function logLLMCall(input: any, output: any, duration: number) {
  await db.insert(llmLogs).values({
    input: JSON.stringify(input),
    output: JSON.stringify(output),
    duration,
    timestamp: new Date(),
  });
}
```

Esta documentação será atualizada conforme novas funcionalidades de IA forem adicionadas.
