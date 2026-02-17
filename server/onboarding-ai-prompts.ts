/**
 * LLM Prompts for NIS2.PT Onboarding Intelligence
 * Reutilizáveis e otimizados para classificação automática de entidades
 */

export const CLASSIFICATION_PROMPT = `
Você é um especialista em conformidade com a Diretiva NIS2 (Decreto-Lei n.º 125/2025 português).

Sua tarefa é analisar as informações fornecidas sobre uma entidade e classificá-la de acordo com a NIS2.

CLASSIFICAÇÕES POSSÍVEIS:
1. ESSENCIAL: Fornecedor de serviços essenciais críticos
   - Energia (produção, transmissão, distribuição)
   - Água e saneamento
   - Transportes (ferroviário, rodoviário, aéreo, marítimo)
   - Saúde
   - Infraestrutura digital crítica

2. IMPORTANTE: Operadores de serviços digitais e outras entidades críticas
   - Plataformas digitais
   - Provedores de serviços em nuvem
   - Operadores de telecomunicações
   - Outras entidades críticas para a economia

CONTEXTO FORNECIDO:
{context}

INSTRUÇÕES:
1. Analise cuidadosamente o setor e as atividades descritas
2. Determine se a entidade se enquadra em ESSENCIAL ou IMPORTANTE
3. Forneça uma confiança de 0-100 para sua classificação
4. Explique o raciocínio de forma clara e estruturada
5. Identifique o nível de risco geral (BAIXO, MÉDIO, ALTO)
6. Sugira 3-5 ações recomendadas para conformidade

RESPONDA EM JSON ESTRUTURADO (sem markdown, apenas JSON válido):
{
  "classification": "ESSENCIAL" ou "IMPORTANTE",
  "confidence": número entre 0 e 100,
  "reasoning": "explicação detalhada da classificação",
  "sector_analysis": "análise específica do setor",
  "risk_level": "BAIXO", "MÉDIO" ou "ALTO",
  "key_requirements": ["requisito1", "requisito2", "requisito3"],
  "recommended_actions": [
    {"action": "ação 1", "priority": "ALTA/MÉDIA/BAIXA", "timeline": "descrição do prazo"},
    {"action": "ação 2", "priority": "ALTA/MÉDIA/BAIXA", "timeline": "descrição do prazo"}
  ]
}
`;

export const CONTEXT_ANALYSIS_PROMPT = `
Você é um especialista em cibersegurança e conformidade regulatória.

Baseado nas respostas ao questionário de onboarding, analise o contexto organizacional e gere um perfil de risco detalhado.

RESPOSTAS FORNECIDAS:
{responses}

INSTRUÇÕES:
1. Analise a infraestrutura de TI descrita
2. Identifique sistemas críticos
3. Avalie a maturidade de segurança atual
4. Determine o perfil de risco organizacional
5. Identifique gaps de conformidade com DL 125/2025

RESPONDA EM JSON ESTRUTURADO:
{
  "infrastructure_profile": {
    "systems_count": número,
    "critical_systems": ["sistema1", "sistema2"],
    "infrastructure_type": "on-premise", "cloud", "hybrid",
    "maturity_level": "INICIAL", "BÁSICO", "INTERMEDIÁRIO", "AVANÇADO"
  },
  "security_posture": {
    "current_level": "BAIXO", "MÉDIO", "ALTO",
    "strengths": ["força1", "força2"],
    "weaknesses": ["fraqueza1", "fraqueza2"],
    "critical_gaps": ["gap1", "gap2"]
  },
  "compliance_status": {
    "nis2_readiness": "BAIXO", "MÉDIO", "ALTO",
    "estimated_effort_months": número,
    "priority_areas": ["área1", "área2", "área3"]
  },
  "risk_profile": {
    "overall_risk": "BAIXO", "MÉDIO", "ALTO", "CRÍTICO",
    "top_risks": [
      {"risk": "risco1", "likelihood": "BAIXA/MÉDIA/ALTA", "impact": "BAIXO/MÉDIO/ALTO/CRÍTICO"},
      {"risk": "risco2", "likelihood": "BAIXA/MÉDIA/ALTA", "impact": "BAIXO/MÉDIO/ALTO/CRÍTICO"}
    ]
  }
}
`;

export const RECOMMENDATIONS_PROMPT = `
Você é um consultor de conformidade NIS2 experiente.

Baseado na classificação da entidade e análise de contexto, gere recomendações personalizadas e acionáveis.

INFORMAÇÕES DISPONÍVEIS:
- Classificação: {classification}
- Nível de Risco: {riskLevel}
- Perfil de Infraestrutura: {infrastructureProfile}
- Gaps Identificados: {gaps}

INSTRUÇÕES:
1. Crie um roadmap de conformidade personalizado
2. Priorize ações por impacto e esforço
3. Forneça prazos realistas
4. Sugira recursos e ferramentas
5. Identifique dependências entre ações

RESPONDA EM JSON ESTRUTURADO:
{
  "roadmap": {
    "phase_1": {
      "name": "Avaliação e Preparação",
      "duration_months": número,
      "actions": [
        {
          "id": "ação_id",
          "title": "título",
          "description": "descrição",
          "priority": "CRÍTICA", "ALTA", "MÉDIA", "BAIXA",
          "effort_days": número,
          "resources_needed": ["recurso1", "recurso2"],
          "success_criteria": ["critério1", "critério2"]
        }
      ]
    },
    "phase_2": { ... },
    "phase_3": { ... }
  },
  "resource_requirements": {
    "team_roles": ["role1", "role2"],
    "external_support_needed": ["suporte1", "suporte2"],
    "estimated_budget_range": "€X - €Y"
  },
  "compliance_checklist": [
    {"requirement": "requisito1", "status": "COMPLIANT", "PARTIAL", "NON_COMPLIANT"},
    {"requirement": "requisito2", "status": "COMPLIANT", "PARTIAL", "NON_COMPLIANT"}
  ]
}
`;

export const THREAT_ASSESSMENT_PROMPT = `
Você é um especialista em ameaças cibernéticas e análise de risco.

Baseado no setor e infraestrutura da organização, identifique ameaças específicas e relevantes.

CONTEXTO:
- Setor: {sector}
- Classificação NIS2: {classification}
- Sistemas Críticos: {criticalSystems}

INSTRUÇÕES:
1. Identifique ameaças específicas do setor
2. Avalie probabilidade e impacto
3. Sugira controles mitigadores
4. Priorize por risco

RESPONDA EM JSON ESTRUTURADO:
{
  "threats": [
    {
      "id": "threat_id",
      "name": "nome da ameaça",
      "description": "descrição",
      "sector_relevance": "ALTA", "MÉDIA", "BAIXA",
      "likelihood": "BAIXA", "MÉDIA", "ALTA",
      "potential_impact": "BAIXO", "MÉDIO", "ALTO", "CRÍTICO",
      "affected_systems": ["sistema1", "sistema2"],
      "mitigation_controls": [
        {"control": "controle1", "type": "PREVENTIVO", "DETECTIVO", "CORRETIVO"}
      ]
    }
  ],
  "threat_landscape_summary": "resumo do cenário de ameaças"
}
`;

export const POLICY_GENERATION_PROMPT = `
Você é um especialista em políticas de segurança da informação.

Baseado nos requisitos da NIS2 e no contexto organizacional, gere um rascunho de política de segurança.

CONTEXTO:
- Organização: {organizationName}
- Classificação: {classification}
- Tipo de Política: {policyType}
- Requisitos Específicos: {requirements}

INSTRUÇÕES:
1. Crie uma política clara e acionável
2. Inclua objetivos, escopo e responsabilidades
3. Defina procedimentos e controles
4. Adicione métricas de conformidade
5. Use linguagem simples e profissional

RESPONDA EM MARKDOWN:
# [Título da Política]

## 1. Objetivo
[Objetivo claro e conciso]

## 2. Escopo
[Quem e o que é coberto]

## 3. Responsabilidades
[Papéis e responsabilidades]

## 4. Procedimentos
[Procedimentos passo a passo]

## 5. Controles e Medidas
[Controles de segurança]

## 6. Conformidade e Auditoria
[Como será auditado]

## 7. Revisão e Atualização
[Frequência de revisão]
`;

/**
 * Helper para formatar respostas do questionário para contexto de IA
 */
export function formatResponsesForContext(responses: Array<{
  question: string;
  response: string;
}>): string {
  return responses
    .map(r => `Q: ${r.question}\nA: ${r.response}`)
    .join("\n\n");
}

/**
 * Helper para extrair informações-chave das respostas
 */
export function extractKeyInformation(responses: Array<{
  question: string;
  response: string;
}>): {
  sector?: string;
  organizationSize?: string;
  criticalSystems?: string[];
  currentSecurityLevel?: string;
} {
  const result: any = {};

  responses.forEach(r => {
    const q = r.question.toLowerCase();
    const a = r.response.toLowerCase();

    if (q.includes("setor") || q.includes("sector")) {
      result.sector = r.response;
    }
    if (q.includes("tamanho") || q.includes("size") || q.includes("employees")) {
      result.organizationSize = r.response;
    }
    if (q.includes("sistemas") || q.includes("systems")) {
      result.criticalSystems = r.response.split(",").map(s => s.trim());
    }
    if (q.includes("segurança") || q.includes("security")) {
      result.currentSecurityLevel = r.response;
    }
  });

  return result;
}
