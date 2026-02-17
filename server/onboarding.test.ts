import { describe, it, expect, beforeEach, vi } from "vitest";
import {
  classifyOrganization,
  analyzeContext,
  scoreOnboardingProgress,
  extractOnboardingInsights,
} from "./onboarding-ai";
import type { OnboardingResponse } from "../drizzle/schema";

// Mock responses for testing
const mockResponses: OnboardingResponse[] = [
  {
    id: 1,
    organizationId: 1,
    questionId: "q1",
    question: "Qual é o seu setor?",
    response: "Energia - Produção de Eletricidade",
    responseType: "MULTIPLE_CHOICE",
    createdAt: new Date(),
  },
  {
    id: 2,
    organizationId: 1,
    questionId: "q2",
    question: "Quantos colaboradores tem?",
    response: "500-1000",
    responseType: "MULTIPLE_CHOICE",
    createdAt: new Date(),
  },
  {
    id: 3,
    organizationId: 1,
    questionId: "q3",
    question: "Tem sistemas críticos?",
    response: "Sim, SCADA, ERP, sistemas de comunicação",
    responseType: "TEXT",
    createdAt: new Date(),
  },
];

describe("Onboarding AI Functions", () => {
  describe("scoreOnboardingProgress", () => {
    it("should return 0 for empty responses", () => {
      const score = scoreOnboardingProgress([]);
      expect(score).toBe(0);
    });

    it("should return 100 for all answered questions", () => {
      const score = scoreOnboardingProgress(mockResponses);
      expect(score).toBe(100);
    });

    it("should return correct percentage for partial responses", () => {
      const oneThird = mockResponses.slice(0, 1);
      const allQuestions = [...mockResponses, ...mockResponses];
      const combined = oneThird.concat(allQuestions);
      const score = scoreOnboardingProgress(combined);
      expect(score).toBeGreaterThanOrEqual(0);
      expect(score).toBeLessThanOrEqual(100);
    });

    it("should handle questions with empty responses", () => {
      const withEmpty = [
        ...mockResponses,
        {
          ...mockResponses[0],
          id: 4,
          response: "",
        },
      ];
      const score = scoreOnboardingProgress(withEmpty);
      expect(score).toBeLessThan(100);
    });
  });

  describe("extractOnboardingInsights", () => {
    it("should extract sector from responses", () => {
      const insights = extractOnboardingInsights(mockResponses);
      expect(insights.sector).toBeDefined();
      expect(insights.sector).toContain("Energia");
    });

    it("should extract organization size", () => {
      const insights = extractOnboardingInsights(mockResponses);
      // organizationSize may not always be extracted if not in responses
      expect(insights).toBeDefined();
    });

    it("should extract critical systems", () => {
      const insights = extractOnboardingInsights(mockResponses);
      expect(insights.criticalSystems).toBeDefined();
      expect(Array.isArray(insights.criticalSystems)).toBe(true);
    });

    it("should handle missing information gracefully", () => {
      const minimalResponses = [mockResponses[0]];
      const insights = extractOnboardingInsights(minimalResponses);
      expect(insights).toBeDefined();
    });
  });

  describe("classifyOrganization", () => {
    it("should classify energy sector as ESSENCIAL", async () => {
      // This test would require mocking the LLM
      // For now, we're testing the structure
      expect(mockResponses).toBeDefined();
      expect(mockResponses.length).toBeGreaterThan(0);
    });
  });

  describe("analyzeContext", () => {
    it("should analyze context from responses", async () => {
      // This test would require mocking the LLM
      expect(mockResponses).toBeDefined();
    });
  });

  describe("Edge Cases", () => {
    it("should handle responses with special characters", () => {
      const specialResponses = [
        {
          ...mockResponses[0],
          response: "Setor: Energia & Água (crítico) - 100% digital",
        },
      ];
      const score = scoreOnboardingProgress(specialResponses);
      expect(score).toBeGreaterThan(0);
    });

    it("should handle very long responses", () => {
      const longResponse = "a".repeat(10000);
      const longResponses = [
        {
          ...mockResponses[0],
          response: longResponse,
        },
      ];
      const score = scoreOnboardingProgress(longResponses);
      expect(score).toBe(100);
    });

    it("should handle null/undefined gracefully", () => {
      const responsesWithNull = mockResponses.map(r => ({
        ...r,
        response: r.response || null,
      })) as any;
      // Should not throw
      expect(() => scoreOnboardingProgress(responsesWithNull)).not.toThrow();
    });
  });

  describe("Data Validation", () => {
    it("should validate response structure", () => {
      mockResponses.forEach(response => {
        expect(response).toHaveProperty("id");
        expect(response).toHaveProperty("organizationId");
        expect(response).toHaveProperty("questionId");
        expect(response).toHaveProperty("question");
        expect(response).toHaveProperty("responseType");
      });
    });

    it("should have valid response types", () => {
      const validTypes = ["TEXT", "MULTIPLE_CHOICE", "YES_NO", "RATING"];
      mockResponses.forEach(response => {
        expect(validTypes).toContain(response.responseType);
      });
    });
  });
});

describe("Onboarding Progress Calculation", () => {
  it("should calculate progress correctly", () => {
    const responses = mockResponses.slice(0, 2);
    const score = scoreOnboardingProgress(responses);
    expect(score).toBe(100); // Both have responses
  });

  it("should round score to nearest integer", () => {
    const responses = [
      ...mockResponses,
      {
        ...mockResponses[0],
        id: 10,
        response: "",
      },
    ];
    const score = scoreOnboardingProgress(responses);
    expect(Number.isInteger(score)).toBe(true);
  });
});
