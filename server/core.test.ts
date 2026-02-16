import { describe, it, expect, beforeEach, vi } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";
import * as db from "./db";

// Mock database functions
vi.mock("./db", () => ({
  getDb: vi.fn(),
  getOrganizationByUserId: vi.fn(),
  getOrganizationById: vi.fn(),
  createOrganization: vi.fn(),
  updateOrganization: vi.fn(),
  getOnboardingResponses: vi.fn(),
  saveOnboardingResponse: vi.fn(),
  getGapAnalysisResults: vi.fn(),
  getRisks: vi.fn(),
  createRisk: vi.fn(),
  getIncidents: vi.fn(),
  createIncident: vi.fn(),
  getSuppliers: vi.fn(),
  createSupplier: vi.fn(),
  getReports: vi.fn(),
  createReport: vi.fn(),
}));

function createMockContext(): TrpcContext {
  return {
    user: {
      id: 1,
      openId: "test-user-123",
      email: "test@example.com",
      name: "Test User",
      role: "user",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
      loginMethod: "manus",
    },
    req: { protocol: "https", headers: {} } as any,
    res: { clearCookie: vi.fn() } as any,
  };
}

describe("Core Routers", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("auth", () => {
    it("should return authenticated user", async () => {
      const ctx = createMockContext();
      const caller = appRouter.createCaller(ctx);
      const user = await caller.auth.me();

      expect(user).toBeDefined();
      expect(user?.email).toBe("test@example.com");
      expect(user?.role).toBe("user");
    });

    it("should logout user and clear cookie", async () => {
      const ctx = createMockContext();
      const caller = appRouter.createCaller(ctx);
      const result = await caller.auth.logout();

      expect(result.success).toBe(true);
      expect(ctx.res.clearCookie).toHaveBeenCalled();
    });
  });

  describe("organization", () => {
    it("should get organization by user", async () => {
      const mockOrg = {
        id: 1,
        userId: 1,
        name: "Test Company",
        sector: "Energia",
        classification: "PENDING" as const,
        classificationReason: null,
        classificationConfidence: null,
        onboardingStatus: "NOT_STARTED" as const,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      vi.mocked(db.getOrganizationByUserId).mockResolvedValue(mockOrg);

      const ctx = createMockContext();
      const caller = appRouter.createCaller(ctx);
      const org = await caller.organization.getOrganization();

      expect(org).toBeDefined();
      expect(org?.name).toBe("Test Company");
      expect(db.getOrganizationByUserId).toHaveBeenCalledWith(1);
    });

    it("should create organization", async () => {
      vi.mocked(db.createOrganization).mockResolvedValue(1);

      const ctx = createMockContext();
      const caller = appRouter.createCaller(ctx);
      const result = await caller.organization.createOrganization({
        name: "New Company",
        sector: "Saúde",
      });

      expect(result.success).toBe(true);
      expect(result.organizationId).toBe(1);
      expect(db.createOrganization).toHaveBeenCalled();
    });

    it("should update organization", async () => {
      const mockOrg = {
        id: 1,
        userId: 1,
        name: "Test Company",
        sector: "Energia",
        classification: "PENDING" as const,
        classificationReason: null,
        classificationConfidence: null,
        onboardingStatus: "NOT_STARTED" as const,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      vi.mocked(db.getOrganizationById).mockResolvedValue(mockOrg);
      vi.mocked(db.updateOrganization).mockResolvedValue(undefined);

      const ctx = createMockContext();
      const caller = appRouter.createCaller(ctx);
      const result = await caller.organization.updateOrganization({
        id: 1,
        classification: "ESSENCIAL",
        classificationReason: "Critical infrastructure",
      });

      expect(result.success).toBe(true);
      expect(db.updateOrganization).toHaveBeenCalled();
    });

    it("should reject update if user is not owner", async () => {
      const mockOrg = {
        id: 1,
        userId: 999, // Different user
        name: "Test Company",
        sector: "Energia",
        classification: "PENDING" as const,
        classificationReason: null,
        classificationConfidence: null,
        onboardingStatus: "NOT_STARTED" as const,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      vi.mocked(db.getOrganizationById).mockResolvedValue(mockOrg);

      const ctx = createMockContext();
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.organization.updateOrganization({
          id: 1,
          classification: "ESSENCIAL",
        })
      ).rejects.toThrow("Unauthorized");
    });
  });

  describe("onboarding", () => {
    it("should get onboarding responses", async () => {
      const mockOrg = {
        id: 1,
        userId: 1,
        name: "Test Company",
        sector: "Energia",
        classification: "PENDING" as const,
        classificationReason: null,
        classificationConfidence: null,
        onboardingStatus: "NOT_STARTED" as const,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      vi.mocked(db.getOrganizationById).mockResolvedValue(mockOrg);
      vi.mocked(db.getOnboardingResponses).mockResolvedValue([]);

      const ctx = createMockContext();
      const caller = appRouter.createCaller(ctx);
      const responses = await caller.onboarding.getResponses({
        organizationId: 1,
      });

      expect(Array.isArray(responses)).toBe(true);
    });

    it("should save onboarding response", async () => {
      const mockOrg = {
        id: 1,
        userId: 1,
        name: "Test Company",
        sector: "Energia",
        classification: "PENDING" as const,
        classificationReason: null,
        classificationConfidence: null,
        onboardingStatus: "NOT_STARTED" as const,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      vi.mocked(db.getOrganizationById).mockResolvedValue(mockOrg);
      vi.mocked(db.saveOnboardingResponse).mockResolvedValue(undefined);

      const ctx = createMockContext();
      const caller = appRouter.createCaller(ctx);
      const result = await caller.onboarding.saveResponse({
        organizationId: 1,
        questionId: "q1",
        question: "What is your sector?",
        response: "Energia",
        responseType: "TEXT",
      });

      expect(result.success).toBe(true);
    });
  });

  describe("riskManagement", () => {
    it("should get risks", async () => {
      const mockOrg = {
        id: 1,
        userId: 1,
        name: "Test Company",
        sector: "Energia",
        classification: "PENDING" as const,
        classificationReason: null,
        classificationConfidence: null,
        onboardingStatus: "NOT_STARTED" as const,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      vi.mocked(db.getOrganizationById).mockResolvedValue(mockOrg);
      vi.mocked(db.getRisks).mockResolvedValue([]);

      const ctx = createMockContext();
      const caller = appRouter.createCaller(ctx);
      const risks = await caller.riskManagement.getRisks({
        organizationId: 1,
      });

      expect(Array.isArray(risks)).toBe(true);
    });

    it("should create risk", async () => {
      const mockOrg = {
        id: 1,
        userId: 1,
        name: "Test Company",
        sector: "Energia",
        classification: "PENDING" as const,
        classificationReason: null,
        classificationConfidence: null,
        onboardingStatus: "NOT_STARTED" as const,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      vi.mocked(db.getOrganizationById).mockResolvedValue(mockOrg);
      vi.mocked(db.createRisk).mockResolvedValue(1);

      const ctx = createMockContext();
      const caller = appRouter.createCaller(ctx);
      const result = await caller.riskManagement.createRisk({
        organizationId: 1,
        name: "Data Breach",
        description: "Unauthorized access to sensitive data",
        category: "Security",
        probability: "ALTA",
        impact: "CRÍTICO",
      });

      expect(result.success).toBe(true);
      expect(result.riskId).toBe(1);
    });
  });

  describe("incidentManagement", () => {
    it("should get incidents", async () => {
      const mockOrg = {
        id: 1,
        userId: 1,
        name: "Test Company",
        sector: "Energia",
        classification: "PENDING" as const,
        classificationReason: null,
        classificationConfidence: null,
        onboardingStatus: "NOT_STARTED" as const,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      vi.mocked(db.getOrganizationById).mockResolvedValue(mockOrg);
      vi.mocked(db.getIncidents).mockResolvedValue([]);

      const ctx = createMockContext();
      const caller = appRouter.createCaller(ctx);
      const incidents = await caller.incidentManagement.getIncidents({
        organizationId: 1,
      });

      expect(Array.isArray(incidents)).toBe(true);
    });

    it("should create incident", async () => {
      const mockOrg = {
        id: 1,
        userId: 1,
        name: "Test Company",
        sector: "Energia",
        classification: "PENDING" as const,
        classificationReason: null,
        classificationConfidence: null,
        onboardingStatus: "NOT_STARTED" as const,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      vi.mocked(db.getOrganizationById).mockResolvedValue(mockOrg);
      vi.mocked(db.createIncident).mockResolvedValue(1);

      const ctx = createMockContext();
      const caller = appRouter.createCaller(ctx);
      const result = await caller.incidentManagement.createIncident({
        organizationId: 1,
        title: "Security Incident",
        description: "Suspicious activity detected",
        type: "Security",
        severity: "ALTA",
      });

      expect(result.success).toBe(true);
      expect(result.incidentId).toBe(1);
    });
  });

  describe("supplierManagement", () => {
    it("should get suppliers", async () => {
      const mockOrg = {
        id: 1,
        userId: 1,
        name: "Test Company",
        sector: "Energia",
        classification: "PENDING" as const,
        classificationReason: null,
        classificationConfidence: null,
        onboardingStatus: "NOT_STARTED" as const,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      vi.mocked(db.getOrganizationById).mockResolvedValue(mockOrg);
      vi.mocked(db.getSuppliers).mockResolvedValue([]);

      const ctx = createMockContext();
      const caller = appRouter.createCaller(ctx);
      const suppliers = await caller.supplierManagement.getSuppliers({
        organizationId: 1,
      });

      expect(Array.isArray(suppliers)).toBe(true);
    });

    it("should create supplier", async () => {
      const mockOrg = {
        id: 1,
        userId: 1,
        name: "Test Company",
        sector: "Energia",
        classification: "PENDING" as const,
        classificationReason: null,
        classificationConfidence: null,
        onboardingStatus: "NOT_STARTED" as const,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      vi.mocked(db.getOrganizationById).mockResolvedValue(mockOrg);
      vi.mocked(db.createSupplier).mockResolvedValue(1);

      const ctx = createMockContext();
      const caller = appRouter.createCaller(ctx);
      const result = await caller.supplierManagement.createSupplier({
        organizationId: 1,
        name: "Cloud Provider",
        serviceType: "Cloud Services",
        contactEmail: "contact@provider.com",
      });

      expect(result.success).toBe(true);
      expect(result.supplierId).toBe(1);
    });
  });

  describe("dashboard", () => {
    it("should get metrics", async () => {
      const mockOrg = {
        id: 1,
        userId: 1,
        name: "Test Company",
        sector: "Energia",
        classification: "PENDING" as const,
        classificationReason: null,
        classificationConfidence: null,
        onboardingStatus: "NOT_STARTED" as const,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      vi.mocked(db.getOrganizationById).mockResolvedValue(mockOrg);
      vi.mocked(db.getRisks).mockResolvedValue([]);
      vi.mocked(db.getIncidents).mockResolvedValue([]);
      vi.mocked(db.getSuppliers).mockResolvedValue([]);

      const ctx = createMockContext();
      const caller = appRouter.createCaller(ctx);
      const metrics = await caller.dashboard.getMetrics({
        organizationId: 1,
      });

      expect(metrics).toBeDefined();
      expect(metrics.totalRisks).toBe(0);
      expect(metrics.totalIncidents).toBe(0);
      expect(metrics.totalSuppliers).toBe(0);
    });
  });

  describe("reports", () => {
    it("should get reports", async () => {
      const mockOrg = {
        id: 1,
        userId: 1,
        name: "Test Company",
        sector: "Energia",
        classification: "PENDING" as const,
        classificationReason: null,
        classificationConfidence: null,
        onboardingStatus: "NOT_STARTED" as const,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      vi.mocked(db.getOrganizationById).mockResolvedValue(mockOrg);
      vi.mocked(db.getReports).mockResolvedValue([]);

      const ctx = createMockContext();
      const caller = appRouter.createCaller(ctx);
      const reports = await caller.reports.getReports({
        organizationId: 1,
      });

      expect(Array.isArray(reports)).toBe(true);
    });

    it("should create report", async () => {
      const mockOrg = {
        id: 1,
        userId: 1,
        name: "Test Company",
        sector: "Energia",
        classification: "PENDING" as const,
        classificationReason: null,
        classificationConfidence: null,
        onboardingStatus: "NOT_STARTED" as const,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      vi.mocked(db.getOrganizationById).mockResolvedValue(mockOrg);
      vi.mocked(db.createReport).mockResolvedValue(1);

      const ctx = createMockContext();
      const caller = appRouter.createCaller(ctx);
      const result = await caller.reports.createReport({
        organizationId: 1,
        title: "Annual Compliance Report",
        type: "ANNUAL_COMPLIANCE",
      });

      expect(result.success).toBe(true);
      expect(result.reportId).toBe(1);
    });
  });
});
