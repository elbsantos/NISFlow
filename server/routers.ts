import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";

export const appRouter = router({
  system: systemRouter,

  // ============================================================================
  // AUTHENTICATION
  // ============================================================================
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // ============================================================================
  // ORGANIZATION
  // ============================================================================
  organization: router({
    getOrganization: protectedProcedure.query(async ({ ctx }) => {
      return await db.getOrganizationByUserId(ctx.user.id);
    }),

    createOrganization: protectedProcedure
      .input(
        z.object({
          name: z.string().min(1, "Nome é obrigatório"),
          sector: z.string().min(1, "Setor é obrigatório"),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const organizationId = await db.createOrganization({
          userId: ctx.user.id,
          name: input.name,
          sector: input.sector,
          classification: "PENDING",
          onboardingStatus: "NOT_STARTED",
        });
        return { organizationId, success: true };
      }),

    updateOrganization: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          classification: z.enum(["ESSENCIAL", "IMPORTANTE", "PENDING"]).optional(),
          classificationReason: z.string().optional(),
          classificationConfidence: z.number().optional(),
          onboardingStatus: z.enum(["NOT_STARTED", "IN_PROGRESS", "COMPLETED"]).optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const org = await db.getOrganizationById(input.id);
        if (!org || org.userId !== ctx.user.id) {
          throw new Error("Unauthorized");
        }

        await db.updateOrganization(input.id, {
          classification: input.classification,
          classificationReason: input.classificationReason,
          classificationConfidence: input.classificationConfidence
            ? String(input.classificationConfidence)
            : undefined,
          onboardingStatus: input.onboardingStatus,
        });

        return { success: true };
      }),
  }),

  // ============================================================================
  // ONBOARDING (Fase 2 - Inteligente com IA)
  // ============================================================================
  onboarding: router({
    getQuestions: protectedProcedure
      .input(z.object({ stepNumber: z.number().optional() }))
      .query(async ({ ctx, input }) => {
        return await db.getOnboardingQuestions(input.stepNumber);
      }),

    getResponses: protectedProcedure
      .input(z.object({ organizationId: z.number() }))
      .query(async ({ ctx, input }) => {
        const org = await db.getOrganizationById(input.organizationId);
        if (!org || org.userId !== ctx.user.id) {
          throw new Error("Unauthorized");
        }
        return await db.getOnboardingResponses(input.organizationId);
      }),

    saveResponse: protectedProcedure
      .input(
        z.object({
          organizationId: z.number(),
          questionId: z.string(),
          question: z.string(),
          response: z.string(),
          responseType: z.enum(["TEXT", "MULTIPLE_CHOICE", "YES_NO", "RATING"]),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const org = await db.getOrganizationById(input.organizationId);
        if (!org || org.userId !== ctx.user.id) {
          throw new Error("Unauthorized");
        }

        await db.saveOnboardingResponse({
          organizationId: input.organizationId,
          questionId: input.questionId,
          question: input.question,
          response: input.response,
          responseType: input.responseType,
        });

        return { success: true };
      }),

    classifyOrganization: protectedProcedure
      .input(z.object({ organizationId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const org = await db.getOrganizationById(input.organizationId);
        if (!org || org.userId !== ctx.user.id) {
          throw new Error("Unauthorized");
        }

        const responses = await db.getOnboardingResponses(input.organizationId);
        if (responses.length === 0) {
          throw new Error("No responses found");
        }

        const aiModule = await import("./onboarding-ai");
        const classification = await aiModule.classifyOrganization(responses);
        const contextAnalysis = await aiModule.analyzeContext(responses);
        const recommendations = await aiModule.generateRecommendations(
          classification,
          contextAnalysis,
          org.name
        );

        await db.saveOnboardingClassification({
          organizationId: input.organizationId,
          classification: classification.classification,
          confidence: String(classification.confidence),
          reasoning: classification.reasoning,
          sectorAnalysis: classification.sector_analysis,
          riskLevel: classification.risk_level,
          recommendedActions: JSON.stringify(classification.recommended_actions),
          aiModel: "gpt-4",
        });

        await db.updateOrganizationOnboardingStatus(
          input.organizationId,
          "COMPLETED",
          classification.classification,
          classification.reasoning,
          classification.confidence
        );

        return {
          success: true,
          classification: classification.classification,
          confidence: classification.confidence,
          riskLevel: classification.risk_level,
          recommendations: recommendations,
        };
      }),

    getClassification: protectedProcedure
      .input(z.object({ organizationId: z.number() }))
      .query(async ({ ctx, input }) => {
        const org = await db.getOrganizationById(input.organizationId);
        if (!org || org.userId !== ctx.user.id) {
          throw new Error("Unauthorized");
        }
        return await db.getOnboardingClassification(input.organizationId);
      }),
  }),

  // ============================================================================
  // GAP ANALYSIS (Placeholder - será expandido na Fase 3)
  // ============================================================================
  gapAnalysis: router({
    getResults: protectedProcedure
      .input(z.object({ organizationId: z.number() }))
      .query(async ({ ctx, input }) => {
        const org = await db.getOrganizationById(input.organizationId);
        if (!org || org.userId !== ctx.user.id) {
          throw new Error("Unauthorized");
        }
        return await db.getGapAnalysisResults(input.organizationId);
      }),
  }),

  // ============================================================================
  // RISK MANAGEMENT (Placeholder - será expandido na Fase 4)
  // ============================================================================
  riskManagement: router({
    getRisks: protectedProcedure
      .input(z.object({ organizationId: z.number() }))
      .query(async ({ ctx, input }) => {
        const org = await db.getOrganizationById(input.organizationId);
        if (!org || org.userId !== ctx.user.id) {
          throw new Error("Unauthorized");
        }
        return await db.getRisks(input.organizationId);
      }),

    createRisk: protectedProcedure
      .input(
        z.object({
          organizationId: z.number(),
          name: z.string(),
          description: z.string().optional(),
          category: z.string().optional(),
          probability: z.enum(["BAIXA", "MÉDIA", "ALTA"]).optional(),
          impact: z.enum(["BAIXO", "MÉDIO", "ALTO", "CRÍTICO"]).optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const org = await db.getOrganizationById(input.organizationId);
        if (!org || org.userId !== ctx.user.id) {
          throw new Error("Unauthorized");
        }

        const riskId = await db.createRisk({
          organizationId: input.organizationId,
          name: input.name,
          description: input.description,
          category: input.category,
          probability: input.probability || "MÉDIA",
          impact: input.impact || "MÉDIO",
          status: "IDENTIFIED",
          treatmentStrategy: "MITIGATE",
        });

        return { riskId, success: true };
      }),
  }),

  // ============================================================================
  // INCIDENT MANAGEMENT (Placeholder - será expandido na Fase 5)
  // ============================================================================
  incidentManagement: router({
    getIncidents: protectedProcedure
      .input(z.object({ organizationId: z.number() }))
      .query(async ({ ctx, input }) => {
        const org = await db.getOrganizationById(input.organizationId);
        if (!org || org.userId !== ctx.user.id) {
          throw new Error("Unauthorized");
        }
        return await db.getIncidents(input.organizationId);
      }),

    createIncident: protectedProcedure
      .input(
        z.object({
          organizationId: z.number(),
          title: z.string(),
          description: z.string().optional(),
          type: z.string().optional(),
          severity: z.enum(["BAIXA", "MÉDIA", "ALTA", "CRÍTICA"]).optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const org = await db.getOrganizationById(input.organizationId);
        if (!org || org.userId !== ctx.user.id) {
          throw new Error("Unauthorized");
        }

        const incidentId = await db.createIncident({
          organizationId: input.organizationId,
          title: input.title,
          description: input.description,
          type: input.type,
          severity: input.severity || "MÉDIA",
          status: "REPORTED",
          requiresCNCSNotification: false,
        });

        return { incidentId, success: true };
      }),
  }),

  // ============================================================================
  // SUPPLIER MANAGEMENT (Placeholder - será expandido na Fase 6)
  // ============================================================================
  supplierManagement: router({
    getSuppliers: protectedProcedure
      .input(z.object({ organizationId: z.number() }))
      .query(async ({ ctx, input }) => {
        const org = await db.getOrganizationById(input.organizationId);
        if (!org || org.userId !== ctx.user.id) {
          throw new Error("Unauthorized");
        }
        return await db.getSuppliers(input.organizationId);
      }),

    createSupplier: protectedProcedure
      .input(
        z.object({
          organizationId: z.number(),
          name: z.string(),
          serviceType: z.string().optional(),
          contactEmail: z.string().email().optional(),
          contactPerson: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const org = await db.getOrganizationById(input.organizationId);
        if (!org || org.userId !== ctx.user.id) {
          throw new Error("Unauthorized");
        }

        const supplierId = await db.createSupplier({
          organizationId: input.organizationId,
          name: input.name,
          serviceType: input.serviceType,
          contactEmail: input.contactEmail,
          contactPerson: input.contactPerson,
          riskLevel: "MÉDIO",
          status: "ACTIVE",
        });

        return { supplierId, success: true };
      }),
  }),

  // ============================================================================
  // DASHBOARD (Placeholder - será expandido na Fase 7)
  // ============================================================================
  dashboard: router({
    getMetrics: protectedProcedure
      .input(z.object({ organizationId: z.number() }))
      .query(async ({ ctx, input }) => {
        const org = await db.getOrganizationById(input.organizationId);
        if (!org || org.userId !== ctx.user.id) {
          throw new Error("Unauthorized");
        }

        const risks = await db.getRisks(input.organizationId);
        const incidents = await db.getIncidents(input.organizationId);
        const suppliers = await db.getSuppliers(input.organizationId);

        return {
          totalRisks: risks.length,
          totalIncidents: incidents.length,
          totalSuppliers: suppliers.length,
          complianceScore: 0, // Será calculado na Fase 7
        };
      }),
  }),

  // ============================================================================
  // REPORTS (Placeholder - será expandido na Fase 8)
  // ============================================================================
  reports: router({
    getReports: protectedProcedure
      .input(z.object({ organizationId: z.number() }))
      .query(async ({ ctx, input }) => {
        const org = await db.getOrganizationById(input.organizationId);
        if (!org || org.userId !== ctx.user.id) {
          throw new Error("Unauthorized");
        }
        return await db.getReports(input.organizationId);
      }),

    createReport: protectedProcedure
      .input(
        z.object({
          organizationId: z.number(),
          title: z.string(),
          type: z.enum(["INCIDENT", "ANNUAL_COMPLIANCE", "RISK_ASSESSMENT", "CUSTOM"]),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const org = await db.getOrganizationById(input.organizationId);
        if (!org || org.userId !== ctx.user.id) {
          throw new Error("Unauthorized");
        }

        const reportId = await db.createReport({
          organizationId: input.organizationId,
          title: input.title,
          type: input.type,
          status: "DRAFT",
          submittedToCNCS: false,
        });

        return { reportId, success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
