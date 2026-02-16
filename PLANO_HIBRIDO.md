# Plano de Desenvolvimento Híbrido - NIS2.PT

## Visão Geral

Desenvolvimento em **2 fases principais**:

1. **Fase 1: Backend Core (Semanas 1-2)** - Fundação sólida sem UI
2. **Fases 2-8: Funcionalidades Completas (Semanas 3-20)** - Backend + Frontend juntos, 2-3 semanas cada

**Timeline Total: 20-22 semanas (5-5.5 meses)**

---

# FASE 1: Backend Core (Semanas 1-2)

**Objetivo:** Criar a fundação técnica sólida para todas as funcionalidades

## 1.1 Schema Completo de Base de Dados

Criar todas as tabelas necessárias de uma vez:

```typescript
// drizzle/schema.ts

// 1. Autenticação (já existe)
export const users = mysqlTable("users", { ... });

// 2. Organizações
export const organizations = mysqlTable("organizations", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 255 }).notNull(),
  sector: varchar("sector", { length: 100 }),
  classification: mysqlEnum("classification", ["ESSENCIAL", "IMPORTANTE", "PENDING"]).default("PENDING"),
  classificationReason: text("classificationReason"),
  classificationConfidence: decimal("classificationConfidence", { precision: 3, scale: 2 }),
  onboardingStatus: mysqlEnum("onboardingStatus", ["NOT_STARTED", "IN_PROGRESS", "COMPLETED"]).default("NOT_STARTED"),
  createdAt: timestamp("createdAt").defaultNow(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow(),
});

// 3. Respostas de Onboarding
export const onboardingResponses = mysqlTable("onboarding_responses", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  questionId: varchar("questionId", { length: 100 }).notNull(),
  question: text("question").notNull(),
  response: text("response"),
  responseType: mysqlEnum("responseType", ["TEXT", "MULTIPLE_CHOICE", "YES_NO", "RATING"]).default("TEXT"),
  createdAt: timestamp("createdAt").defaultNow(),
});

// 4. Políticas
export const policies = mysqlTable("policies", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  content: longtext("content").notNull(),
  contentUrl: varchar("contentUrl", { length: 500 }),
  status: mysqlEnum("status", ["DRAFT", "REVIEW", "APPROVED", "ACTIVE", "ARCHIVED"]).default("DRAFT"),
  type: mysqlEnum("type", ["IMPORTED", "AI_GENERATED", "MANUAL"]).default("MANUAL"),
  generatedByAI: boolean("generatedByAI").default(false),
  version: int("version").default(1),
  approvedBy: int("approvedBy").references(() => users.id, { onDelete: "set null" }),
  approvedAt: timestamp("approvedAt"),
  createdAt: timestamp("createdAt").defaultNow(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow(),
});

// 5. Análise de Gap
export const gapAnalysisResults = mysqlTable("gap_analysis_results", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  policyName: varchar("policyName", { length: 255 }).notNull(),
  status: mysqlEnum("status", ["MISSING", "INCOMPLETE", "NEEDS_UPDATE", "COMPLIANT"]).default("MISSING"),
  description: text("description"),
  severity: mysqlEnum("severity", ["CRITICAL", "HIGH", "MEDIUM", "LOW"]).default("MEDIUM"),
  dlRequirement: varchar("dlRequirement", { length: 255 }),
  suggestedPolicyId: int("suggestedPolicyId").references(() => policies.id, { onDelete: "set null" }),
  analysisDate: timestamp("analysisDate").defaultNow(),
});

// 6. Riscos
export const risks = mysqlTable("risks", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  category: varchar("category", { length: 100 }),
  probability: mysqlEnum("probability", ["BAIXA", "MÉDIA", "ALTA"]).default("MÉDIA"),
  impact: mysqlEnum("impact", ["BAIXO", "MÉDIO", "ALTO", "CRÍTICO"]).default("MÉDIO"),
  status: mysqlEnum("status", ["IDENTIFIED", "ASSESSED", "MITIGATING", "MITIGATED", "ACCEPTED"]).default("IDENTIFIED"),
  treatmentStrategy: mysqlEnum("treatmentStrategy", ["MITIGATE", "ACCEPT", "TRANSFER", "AVOID"]).default("MITIGATE"),
  mitigationMeasures: text("mitigationMeasures"),
  owner: varchar("owner", { length: 255 }),
  targetDate: date("targetDate"),
  createdAt: timestamp("createdAt").defaultNow(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow(),
});

// 7. Incidentes
export const incidents = mysqlTable("incidents", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 255 }).notNull(),
  description: longtext("description"),
  type: varchar("type", { length: 100 }),
  severity: mysqlEnum("severity", ["BAIXA", "MÉDIA", "ALTA", "CRÍTICA"]).default("MÉDIA"),
  status: mysqlEnum("status", ["REPORTED", "INVESTIGATING", "CONTAINED", "RESOLVED", "CLOSED"]).default("REPORTED"),
  affectedSystems: text("affectedSystems"),
  potentialImpact: text("potentialImpact"),
  requiresCNCSNotification: boolean("requiresCNCSNotification").default(false),
  cncsNotificationDate: timestamp("cncsNotificationDate"),
  reportingDeadline: timestamp("reportingDeadline"),
  resolvedAt: timestamp("resolvedAt"),
  rootCause: text("rootCause"),
  lessonsLearned: text("lessonsLearned"),
  createdAt: timestamp("createdAt").defaultNow(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow(),
});

// 8. Fornecedores
export const suppliers = mysqlTable("suppliers", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 255 }).notNull(),
  serviceType: varchar("serviceType", { length: 100 }),
  contactEmail: varchar("contactEmail", { length: 320 }),
  contactPerson: varchar("contactPerson", { length: 255 }),
  riskLevel: mysqlEnum("riskLevel", ["BAIXO", "MÉDIO", "ALTO"]).default("MÉDIO"),
  riskScore: int("riskScore"),
  status: mysqlEnum("status", ["ACTIVE", "INACTIVE", "UNDER_REVIEW", "SUSPENDED"]).default("ACTIVE"),
  lastAssessmentDate: timestamp("lastAssessmentDate"),
  nextAssessmentDate: timestamp("nextAssessmentDate"),
  createdAt: timestamp("createdAt").defaultNow(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow(),
});

// 9. Avaliações de Fornecedores
export const supplierAssessments = mysqlTable("supplier_assessments", {
  id: int("id").autoincrement().primaryKey(),
  supplierId: int("supplierId").notNull().references(() => suppliers.id, { onDelete: "cascade" }),
  organizationId: int("organizationId").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  questionnaire: longtext("questionnaire"),
  responses: longtext("responses"),
  riskScore: int("riskScore"),
  analysis: longtext("analysis"),
  status: mysqlEnum("status", ["PENDING", "IN_PROGRESS", "COMPLETED", "EXPIRED"]).default("PENDING"),
  sentDate: timestamp("sentDate"),
  completedDate: timestamp("completedDate"),
  expiryDate: timestamp("expiryDate"),
  createdAt: timestamp("createdAt").defaultNow(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow(),
});

// 10. Relatórios
export const reports = mysqlTable("reports", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 255 }).notNull(),
  type: mysqlEnum("type", ["INCIDENT", "ANNUAL_COMPLIANCE", "RISK_ASSESSMENT", "CUSTOM"]).default("CUSTOM"),
  content: longtext("content"),
  contentUrl: varchar("contentUrl", { length: 500 }),
  status: mysqlEnum("status", ["DRAFT", "REVIEW", "APPROVED", "SUBMITTED"]).default("DRAFT"),
  submittedToCNCS: boolean("submittedToCNCS").default(false),
  submissionDate: timestamp("submissionDate"),
  submissionReference: varchar("submissionReference", { length: 255 }),
  createdAt: timestamp("createdAt").defaultNow(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow(),
});

// 11. Módulos de Formação
export const trainingModules = mysqlTable("training_modules", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  content: longtext("content"),
  contentUrl: varchar("contentUrl", { length: 500 }),
  targetAudience: mysqlEnum("targetAudience", ["ADMIN", "STAFF", "MANAGEMENT", "ALL"]).default("ALL"),
  duration: int("duration"),
  status: mysqlEnum("status", ["DRAFT", "ACTIVE", "ARCHIVED"]).default("DRAFT"),
  createdAt: timestamp("createdAt").defaultNow(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow(),
});

// 12. Conclusões de Formação
export const trainingCompletions = mysqlTable("training_completions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  trainingModuleId: int("trainingModuleId").notNull().references(() => trainingModules.id, { onDelete: "cascade" }),
  completedAt: timestamp("completedAt"),
  score: int("score"),
  certificateUrl: varchar("certificateUrl", { length: 500 }),
});

// Tipos exportados
export type User = typeof users.$inferSelect;
export type Organization = typeof organizations.$inferSelect;
export type OnboardingResponse = typeof onboardingResponses.$inferSelect;
export type Policy = typeof policies.$inferSelect;
export type GapAnalysisResult = typeof gapAnalysisResults.$inferSelect;
export type Risk = typeof risks.$inferSelect;
export type Incident = typeof incidents.$inferSelect;
export type Supplier = typeof suppliers.$inferSelect;
export type SupplierAssessment = typeof supplierAssessments.$inferSelect;
export type Report = typeof reports.$inferSelect;
export type TrainingModule = typeof trainingModules.$inferSelect;
export type TrainingCompletion = typeof trainingCompletions.$inferSelect;
```

**Checklist:**
- [ ] Schema criado sem erros
- [ ] Migrações executadas (`pnpm db:push`)
- [ ] Tipos TypeScript gerados
- [ ] Tabelas visíveis na BD

## 1.2 Helpers de Query Base

Arquivo: `server/db.ts`

```typescript
import { eq, and, desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import * as schema from "../drizzle/schema";

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// Organization helpers
export async function getOrganizationByUserId(userId: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(schema.organizations).where(eq(schema.organizations.userId, userId)).limit(1);
  return result[0] || null;
}

export async function createOrganization(data: typeof schema.organizations.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(schema.organizations).values(data);
  return result[0].insertId;
}

export async function updateOrganization(id: number, data: Partial<typeof schema.organizations.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(schema.organizations).set(data).where(eq(schema.organizations.id, id));
}

// Onboarding helpers
export async function saveOnboardingResponse(data: typeof schema.onboardingResponses.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(schema.onboardingResponses).values(data);
}

export async function getOnboardingResponses(organizationId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(schema.onboardingResponses).where(eq(schema.onboardingResponses.organizationId, organizationId));
}

// Policy helpers
export async function createPolicy(data: typeof schema.policies.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(schema.policies).values(data);
  return result[0].insertId;
}

export async function getPolicies(organizationId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(schema.policies).where(eq(schema.policies.organizationId, organizationId));
}

// Risk helpers
export async function createRisk(data: typeof schema.risks.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(schema.risks).values(data);
  return result[0].insertId;
}

export async function getRisks(organizationId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(schema.risks).where(eq(schema.risks.organizationId, organizationId));
}

export async function updateRisk(id: number, data: Partial<typeof schema.risks.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(schema.risks).set(data).where(eq(schema.risks.id, id));
}

// Incident helpers
export async function createIncident(data: typeof schema.incidents.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(schema.incidents).values(data);
  return result[0].insertId;
}

export async function getIncidents(organizationId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(schema.incidents).where(eq(schema.incidents.organizationId, organizationId)).orderBy(desc(schema.incidents.createdAt));
}

export async function updateIncident(id: number, data: Partial<typeof schema.incidents.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(schema.incidents).set(data).where(eq(schema.incidents.id, id));
}

// Supplier helpers
export async function createSupplier(data: typeof schema.suppliers.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(schema.suppliers).values(data);
  return result[0].insertId;
}

export async function getSuppliers(organizationId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(schema.suppliers).where(eq(schema.suppliers.organizationId, organizationId));
}

export async function updateSupplier(id: number, data: Partial<typeof schema.suppliers.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(schema.suppliers).set(data).where(eq(schema.suppliers.id, id));
}

// Report helpers
export async function createReport(data: typeof schema.reports.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(schema.reports).values(data);
  return result[0].insertId;
}

export async function getReports(organizationId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(schema.reports).where(eq(schema.reports.organizationId, organizationId));
}

// Training helpers
export async function createTrainingModule(data: typeof schema.trainingModules.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(schema.trainingModules).values(data);
  return result[0].insertId;
}

export async function getTrainingModules(organizationId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(schema.trainingModules).where(eq(schema.trainingModules.organizationId, organizationId));
}
```

**Checklist:**
- [ ] Helpers compilam sem erros
- [ ] Tipos são corretamente inferidos
- [ ] Funções podem ser chamadas de procedures

## 1.3 Procedures tRPC Base

Arquivo: `server/routers.ts`

```typescript
import { router, publicProcedure, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";

export const appRouter = router({
  auth: router({
    me: publicProcedure.query(({ ctx }) => ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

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
  }),

  // Placeholder routers para funcionalidades (serão expandidas)
  onboarding: router({
    placeholder: publicProcedure.query(() => ({ message: "Onboarding router" })),
  }),

  gapAnalysis: router({
    placeholder: publicProcedure.query(() => ({ message: "Gap Analysis router" })),
  }),

  riskManagement: router({
    placeholder: publicProcedure.query(() => ({ message: "Risk Management router" })),
  }),

  incidentManagement: router({
    placeholder: publicProcedure.query(() => ({ message: "Incident Management router" })),
  }),

  supplierManagement: router({
    placeholder: publicProcedure.query(() => ({ message: "Supplier Management router" })),
  }),

  dashboard: router({
    placeholder: publicProcedure.query(() => ({ message: "Dashboard router" })),
  }),

  reports: router({
    placeholder: publicProcedure.query(() => ({ message: "Reports router" })),
  }),
});

export type AppRouter = typeof appRouter;
```

**Checklist:**
- [ ] Procedures compilam sem erros
- [ ] Autenticação funciona
- [ ] Organização pode ser criada

## 1.4 Integração de IA - Framework Base

Arquivo: `server/_core/llm.ts` (já existe, apenas documentar)

**Checklist:**
- [ ] LLM helper funciona
- [ ] Pode fazer chamadas simples
- [ ] Structured output funciona

## 1.5 Testes Unitários Base

Arquivo: `server/core.test.ts`

```typescript
import { describe, it, expect } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

function createMockContext(): TrpcContext {
  return {
    user: {
      id: 1,
      openId: "test-user",
      email: "test@example.com",
      name: "Test User",
      role: "user",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
      loginMethod: "manus",
    },
    req: { protocol: "https", headers: {} } as any,
    res: { clearCookie: () => {} } as any,
  };
}

describe("Core Routers", () => {
  it("should get authenticated user", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);
    const user = await caller.auth.me();
    expect(user).toBeDefined();
    expect(user?.email).toBe("test@example.com");
  });

  it("should create organization", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.organization.createOrganization({
      name: "Test Company",
      sector: "Energia",
    });
    expect(result.success).toBe(true);
    expect(result.organizationId).toBeDefined();
  });

  it("should get organization by user", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);
    await caller.organization.createOrganization({
      name: "Test Company",
      sector: "Energia",
    });
    const org = await caller.organization.getOrganization();
    expect(org).toBeDefined();
    expect(org?.name).toBe("Test Company");
  });
});
```

**Checklist:**
- [ ] Testes compilam sem erros
- [ ] Testes passam (`pnpm test`)
- [ ] Cobertura > 80%

## 1.6 Design System e Layout Base

Arquivo: `client/src/index.css`

```css
@layer base {
  :root {
    /* Cores Primárias */
    --primary: 220 90% 56%;
    --primary-foreground: 0 0% 100%;
    
    /* Cores Secundárias */
    --secondary: 210 40% 96%;
    --secondary-foreground: 220 13% 13%;
    
    /* Cores de Acento */
    --accent: 142 76% 36%;
    --accent-foreground: 0 0% 100%;
    
    /* Cores de Fundo */
    --background: 0 0% 100%;
    --foreground: 220 13% 13%;
    
    /* Cores de Borda */
    --border: 220 13% 91%;
    --input: 220 13% 91%;
    
    /* Cores de Status */
    --destructive: 0 84% 60%;
    --warning: 38 92% 50%;
    --success: 142 76% 36%;
    
    /* Sombras */
    --shadow-sm: 0 1px 2px 0 rgb(0 0 0 / 0.05);
    --shadow: 0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1);
    --shadow-md: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1);
    --shadow-lg: 0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1);
    
    /* Raio de Borda */
    --radius: 0.5rem;
    
    /* Fontes */
    --font-sans: "Inter", sans-serif;
    --font-display: "Poppins", sans-serif;
  }

  body {
    @apply bg-background text-foreground font-sans antialiased;
  }

  .container {
    @apply max-w-7xl mx-auto px-4 sm:px-6 lg:px-8;
  }

  .flex {
    @apply flex min-w-0 min-h-0;
  }

  h1, h2, h3, h4, h5, h6 {
    @apply font-display font-bold;
  }
}
```

**Checklist:**
- [ ] Cores definidas
- [ ] Tipografia configurada
- [ ] Estilos globais aplicados

## 1.7 DashboardLayout Base

Arquivo: `client/src/components/DashboardLayout.tsx`

```typescript
import React, { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Menu, X, LogOut, Home, Settings } from "lucide-react";
import { useLocation } from "wouter";

export interface DashboardLayoutProps {
  children: React.ReactNode;
  currentPage?: string;
}

export default function DashboardLayout({ children, currentPage }: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const { user, logout } = useAuth();
  const [, setLocation] = useLocation();

  const navItems = [
    { label: "Dashboard", href: "/dashboard", icon: <Home size={20} /> },
    { label: "Onboarding", href: "/onboarding", icon: <Settings size={20} /> },
    { label: "Gap Analysis", href: "/gap-analysis", icon: <Settings size={20} /> },
    { label: "Riscos", href: "/risks", icon: <Settings size={20} /> },
    { label: "Incidentes", href: "/incidents", icon: <Settings size={20} /> },
    { label: "Fornecedores", href: "/suppliers", icon: <Settings size={20} /> },
    { label: "Relatórios", href: "/reports", icon: <Settings size={20} /> },
  ];

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? "w-64" : "w-20"
        } bg-white border-r border-border transition-all duration-300 flex flex-col`}
      >
        {/* Logo */}
        <div className="p-6 border-b border-border flex items-center justify-between">
          {sidebarOpen && (
            <h1 className="text-xl font-display font-bold text-primary">
              NIS2.PT
            </h1>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </Button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.href}
              onClick={() => setLocation(item.href)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                currentPage === item.label
                  ? "bg-primary text-primary-foreground"
                  : "hover:bg-secondary"
              }`}
            >
              {item.icon}
              {sidebarOpen && <span className="text-sm font-medium">{item.label}</span>}
            </button>
          ))}
        </nav>

        {/* User Profile */}
        <div className="p-4 border-t border-border space-y-2">
          {sidebarOpen && (
            <div className="text-sm">
              <p className="font-medium text-foreground">{user?.name}</p>
              <p className="text-xs text-secondary-foreground">{user?.email}</p>
            </div>
          )}
          <Button
            variant="outline"
            size="sm"
            className="w-full"
            onClick={logout}
          >
            <LogOut size={16} />
            {sidebarOpen && <span className="ml-2">Sair</span>}
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        <div className="p-6">
          {children}
        </div>
      </main>
    </div>
  );
}
```

**Checklist:**
- [ ] Layout renderiza sem erros
- [ ] Sidebar é colapsável
- [ ] Navegação funciona
- [ ] Responsive em mobile

## 1.8 Checklist Final da Fase 1

- [ ] Schema completo criado
- [ ] Migrações executadas
- [ ] Helpers de query implementados
- [ ] Procedures tRPC base criadas
- [ ] Framework de IA documentado
- [ ] Testes unitários passam
- [ ] Design system definido
- [ ] DashboardLayout funcional
- [ ] Nenhum erro de compilação
- [ ] Documentação atualizada

---

# FASES 2-8: Funcionalidades Completas (Backend + Frontend)

Cada funcionalidade segue este padrão (2-3 semanas cada):

## Padrão de Desenvolvimento

```
Semana 1:
├── Backend: Procedures tRPC específicas
├── Backend: Integração de IA
├── Backend: Testes unitários
└── Backend: Documentação

Semana 2:
├── Frontend: Componentes
├── Frontend: Páginas
├── Frontend: Testes de integração
└── Frontend: Validação com utilizador

Semana 3 (opcional):
├── Refatoração baseada em feedback
├── Otimizações
└── Checkpoint e deploy
```

## Fases 2-8 Resumidas

| Fase | Funcionalidade | Duração | Prioridade |
|------|----------------|---------|-----------|
| 2 | Onboarding Inteligente | 2-3 sem | 🔴 Crítica |
| 3 | Análise de Gap | 2-3 sem | 🔴 Crítica |
| 4 | Gestão de Risco | 2-3 sem | 🟠 Alta |
| 5 | Gestão de Incidentes | 2-3 sem | 🟠 Alta |
| 6 | Gestão de Fornecedores | 2-3 sem | 🟠 Alta |
| 7 | Dashboard Executivo | 2-3 sem | 🟠 Alta |
| 8 | Relatórios CNCS | 2-3 sem | 🟠 Alta |

---

# FASE 9: Testes, Otimizações e Lançamento

- Testes end-to-end completos
- Otimizações de performance
- Documentação final
- Deploy para produção

---

# Timeline Completa

```
Semanas 1-2:   Backend Core ✅
Semanas 3-4:   Onboarding (Backend + Frontend)
Semanas 5-6:   Gap Analysis (Backend + Frontend)
Semanas 7-8:   Gestão de Risco (Backend + Frontend)
Semanas 9-10:  Gestão de Incidentes (Backend + Frontend)
Semanas 11-12: Gestão de Fornecedores (Backend + Frontend)
Semanas 13-14: Dashboard Executivo (Backend + Frontend)
Semanas 15-16: Relatórios CNCS (Backend + Frontend)
Semanas 17-20: Testes, Otimizações, Lançamento

Total: 20-22 semanas (5-5.5 meses)
Lançamento: Antes de 3 de abril de 2026 ✅
```

---

# Começamos?

Pronto para começar a **Fase 1: Backend Core**?

Vou:
1. Criar o schema completo
2. Implementar helpers de query
3. Criar procedures tRPC base
4. Configurar design system
5. Criar testes

Quer que comece agora?
