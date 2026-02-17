/**
 * AI Integration Helpers for NIS2.PT Onboarding
 * Handles classification, context analysis, and recommendations
 */

import { invokeLLM } from "./_core/llm";
import {
  CLASSIFICATION_PROMPT,
  CONTEXT_ANALYSIS_PROMPT,
  RECOMMENDATIONS_PROMPT,
  THREAT_ASSESSMENT_PROMPT,
  formatResponsesForContext,
  extractKeyInformation,
} from "./onboarding-ai-prompts";
import type { OnboardingResponse } from "../drizzle/schema";

export interface ClassificationResult {
  classification: "ESSENCIAL" | "IMPORTANTE";
  confidence: number;
  reasoning: string;
  sector_analysis: string;
  risk_level: "BAIXO" | "MEDIO" | "ALTO";
  key_requirements: string[];
  recommended_actions: Array<{
    action: string;
    priority: "ALTA" | "MEDIA" | "BAIXA";
    timeline: string;
  }>;
}

export interface ContextAnalysisResult {
  infrastructure_profile: {
    systems_count: number;
    critical_systems: string[];
    infrastructure_type: "on-premise" | "cloud" | "hybrid";
    maturity_level: "INICIAL" | "BASICO" | "INTERMEDIARIO" | "AVANCADO";
  };
  security_posture: {
    current_level: "BAIXO" | "MEDIO" | "ALTO";
    strengths: string[];
    weaknesses: string[];
    critical_gaps: string[];
  };
  compliance_status: {
    nis2_readiness: "BAIXO" | "MEDIO" | "ALTO";
    estimated_effort_months: number;
    priority_areas: string[];
  };
  risk_profile: {
    overall_risk: "BAIXO" | "MEDIO" | "ALTO" | "CRITICO";
    top_risks: Array<{
      risk: string;
      likelihood: "BAIXA" | "MEDIA" | "ALTA";
      impact: "BAIXO" | "MEDIO" | "ALTO" | "CRITICO";
    }>;
  };
}

export interface RecommendationsResult {
  roadmap: {
    phase_1: PhaseDetails;
    phase_2: PhaseDetails;
    phase_3: PhaseDetails;
  };
  resource_requirements: {
    team_roles: string[];
    external_support_needed: string[];
    estimated_budget_range: string;
  };
  compliance_checklist: Array<{
    requirement: string;
    status: "COMPLIANT" | "PARTIAL" | "NON_COMPLIANT";
  }>;
}

interface PhaseDetails {
  name: string;
  duration_months: number;
  actions: Array<{
    id: string;
    title: string;
    description: string;
    priority: "CRITICA" | "ALTA" | "MEDIA" | "BAIXA";
    effort_days: number;
    resources_needed: string[];
    success_criteria: string[];
  }>;
}

/**
 * Classifica uma organização como ESSENCIAL ou IMPORTANTE baseado em respostas ao questionário
 */
export async function classifyOrganization(
  responses: OnboardingResponse[]
): Promise<ClassificationResult> {
  try {
    const context = formatResponsesForContext(
      responses.map(r => ({
        question: r.question,
        response: r.response || "",
      }))
    );

    const prompt = CLASSIFICATION_PROMPT.replace("{context}", context);

    const result = await invokeLLM({
      messages: [
        {
          role: "system",
          content:
            "You are an expert in NIS2 compliance. Respond with valid JSON only, no markdown formatting.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "classification_result",
          strict: true,
          schema: {
            type: "object",
            properties: {
              classification: {
                type: "string",
                enum: ["ESSENCIAL", "IMPORTANTE"],
              },
              confidence: {
                type: "number",
                minimum: 0,
                maximum: 100,
              },
              reasoning: {
                type: "string",
              },
              sector_analysis: {
                type: "string",
              },
              risk_level: {
                type: "string",
                enum: ["BAIXO", "MEDIO", "ALTO"],
              },
              key_requirements: {
                type: "array",
                items: {
                  type: "string",
                },
              },
              recommended_actions: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    action: {
                      type: "string",
                    },
                    priority: {
                      type: "string",
                      enum: ["ALTA", "MEDIA", "BAIXA"],
                    },
                    timeline: {
                      type: "string",
                    },
                  },
                  required: ["action", "priority", "timeline"],
                },
              },
            },
            required: [
              "classification",
              "confidence",
              "reasoning",
              "sector_analysis",
              "risk_level",
              "key_requirements",
              "recommended_actions",
            ],
            additionalProperties: false,
          },
        },
      },
    });

    const messageContent = result.choices[0]?.message.content;
    if (!messageContent || typeof messageContent !== 'string') {
      throw new Error("No response from LLM");
    }

    return JSON.parse(messageContent) as ClassificationResult;
  } catch (error) {
    console.error("[Onboarding AI] Classification error:", error);
    throw new Error(
      `Failed to classify organization: ${error instanceof Error ? error.message : "Unknown error"}`
    );
  }
}

/**
 * Analisa o contexto organizacional baseado nas respostas
 */
export async function analyzeContext(
  responses: OnboardingResponse[]
): Promise<ContextAnalysisResult> {
  try {
    const formattedResponses = formatResponsesForContext(
      responses.map(r => ({
        question: r.question,
        response: r.response || "",
      }))
    );

    const prompt = CONTEXT_ANALYSIS_PROMPT.replace(
      "{responses}",
      formattedResponses
    );

    const result = await invokeLLM({
      messages: [
        {
          role: "system",
          content:
            "You are a cybersecurity expert. Respond with valid JSON only, no markdown formatting.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "context_analysis",
          strict: true,
          schema: {
            type: "object",
            properties: {
              infrastructure_profile: {
                type: "object",
                properties: {
                  systems_count: { type: "number" },
                  critical_systems: { type: "array", items: { type: "string" } },
                  infrastructure_type: {
                    type: "string",
                    enum: ["on-premise", "cloud", "hybrid"],
                  },
                  maturity_level: {
                    type: "string",
                    enum: ["INICIAL", "BASICO", "INTERMEDIARIO", "AVANCADO"],
                  },
                },
                required: [
                  "systems_count",
                  "critical_systems",
                  "infrastructure_type",
                  "maturity_level",
                ],
              },
              security_posture: {
                type: "object",
                properties: {
                  current_level: {
                    type: "string",
                    enum: ["BAIXO", "MEDIO", "ALTO"],
                  },
                  strengths: { type: "array", items: { type: "string" } },
                  weaknesses: { type: "array", items: { type: "string" } },
                  critical_gaps: { type: "array", items: { type: "string" } },
                },
                required: [
                  "current_level",
                  "strengths",
                  "weaknesses",
                  "critical_gaps",
                ],
              },
              compliance_status: {
                type: "object",
                properties: {
                  nis2_readiness: {
                    type: "string",
                    enum: ["BAIXO", "MEDIO", "ALTO"],
                  },
                  estimated_effort_months: { type: "number" },
                  priority_areas: { type: "array", items: { type: "string" } },
                },
                required: [
                  "nis2_readiness",
                  "estimated_effort_months",
                  "priority_areas",
                ],
              },
              risk_profile: {
                type: "object",
                properties: {
                  overall_risk: {
                    type: "string",
                    enum: ["BAIXO", "MEDIO", "ALTO", "CRITICO"],
                  },
                  top_risks: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        risk: { type: "string" },
                        likelihood: {
                          type: "string",
                          enum: ["BAIXA", "MEDIA", "ALTA"],
                        },
                        impact: {
                          type: "string",
                          enum: ["BAIXO", "MEDIO", "ALTO", "CRITICO"],
                        },
                      },
                      required: ["risk", "likelihood", "impact"],
                    },
                  },
                },
                required: ["overall_risk", "top_risks"],
              },
            },
            required: [
              "infrastructure_profile",
              "security_posture",
              "compliance_status",
              "risk_profile",
            ],
            additionalProperties: false,
          },
        },
      },
    });

    const messageContent = result.choices[0]?.message.content;
    if (!messageContent || typeof messageContent !== 'string') {
      throw new Error("No response from LLM");
    }

    return JSON.parse(messageContent) as ContextAnalysisResult;
  } catch (error) {
    console.error("[Onboarding AI] Context analysis error:", error);
    throw new Error(
      `Failed to analyze context: ${error instanceof Error ? error.message : "Unknown error"}`
    );
  }
}

/**
 * Gera recomendações personalizadas baseadas na classificação e análise
 */
export async function generateRecommendations(
  classification: ClassificationResult,
  contextAnalysis: ContextAnalysisResult,
  organizationName: string
): Promise<RecommendationsResult> {
  try {
    const prompt = RECOMMENDATIONS_PROMPT.replace("{classification}", classification.classification)
      .replace("{riskLevel}", classification.risk_level)
      .replace(
        "{infrastructureProfile}",
        JSON.stringify(contextAnalysis.infrastructure_profile)
      )
      .replace(
        "{gaps}",
        contextAnalysis.security_posture.critical_gaps.join(", ")
      );

    const result = await invokeLLM({
      messages: [
        {
          role: "system",
          content:
            "You are a NIS2 compliance consultant. Respond with valid JSON only, no markdown formatting.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "recommendations",
          strict: false,
          schema: {
            type: "object",
            properties: {
              roadmap: {
                type: "object",
              },
              resource_requirements: {
                type: "object",
              },
              compliance_checklist: {
                type: "array",
              },
            },
          },
        },
      },
    });

    const messageContent = result.choices[0]?.message.content;
    if (!messageContent || typeof messageContent !== 'string') {
      throw new Error("No response from LLM");
    }

    return JSON.parse(messageContent) as RecommendationsResult;
  } catch (error) {
    console.error("[Onboarding AI] Recommendations error:", error);
    throw new Error(
      `Failed to generate recommendations: ${error instanceof Error ? error.message : "Unknown error"}`
    );
  }
}

/**
 * Calcula o progresso do onboarding baseado nas respostas
 */
export function scoreOnboardingProgress(responses: OnboardingResponse[]): number {
  if (responses.length === 0) return 0;

  const answeredQuestions = responses.filter(r => r.response && r.response.trim().length > 0).length;
  const totalQuestions = responses.length;

  return Math.round((answeredQuestions / totalQuestions) * 100);
}

/**
 * Extrai informações-chave para uso em análises posteriores
 */
export function extractOnboardingInsights(responses: OnboardingResponse[]): {
  sector?: string;
  organizationSize?: string;
  criticalSystems?: string[];
  currentSecurityLevel?: string;
} {
  return extractKeyInformation(
    responses.map(r => ({
      question: r.question,
      response: r.response || "",
    }))
  );
}
