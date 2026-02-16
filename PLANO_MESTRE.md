# Plano Mestre Detalhado - NIS2.PT

## Documento de Referência para Desenvolvimento Completo

Este documento detalha todas as 9 fases do desenvolvimento da plataforma NIS2.PT, com especificações técnicas, componentes, fluxos de dados, testes e critérios de aceitação.

---

# FASE 1: Estrutura Base e Configuração Inicial

**Duração Estimada:** 2-3 semanas  
**Objetivo:** Estabelecer a fundação técnica, design system e configurações de segurança

## 1.1 Configuração de Base de Dados

### Tarefas Técnicas

**1.1.1 Criar Schema Inicial em Drizzle**

Arquivo: `drizzle/schema.ts`

```typescript
// Tabelas de autenticação e organização
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export const organizations = mysqlTable("organizations", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 255 }).notNull(),
  sector: varchar("sector", { length: 100 }),
  classification: mysqlEnum("classification", ["ESSENCIAL", "IMPORTANTE", "PENDING"]).default("PENDING"),
  classificationReason: text("classificationReason"),
  classificationConfidence: decimal("classificationConfidence", { precision: 3, scale: 2 }),
  onboardingStatus: mysqlEnum("onboardingStatus", ["NOT_STARTED", "IN_PROGRESS", "COMPLETED"]).default("NOT_STARTED"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const onboardingResponses = mysqlTable("onboarding_responses", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  questionId: varchar("questionId", { length: 100 }).notNull(),
  question: text("question").notNull(),
  response: text("response"),
  responseType: mysqlEnum("responseType", ["TEXT", "MULTIPLE_CHOICE", "YES_NO", "RATING"]).default("TEXT"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type Organization = typeof organizations.$inferSelect;
export type OnboardingResponse = typeof onboardingResponses.$inferSelect;
```

**Critério de Aceitação:**
- [ ] Schema criado sem erros
- [ ] Tipos TypeScript gerados automaticamente
- [ ] Migrações executadas com sucesso (`pnpm db:push`)
- [ ] Tabelas visíveis na base de dados

**1.1.2 Criar Helpers de Query em `server/db.ts`**

```typescript
import { eq, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { organizations, users, onboardingResponses } from "../drizzle/schema";

export async function getOrganizationByUserId(userId: number) {
  const db = await getDb();
  if (!db) return null;
  
  const result = await db
    .select()
    .from(organizations)
    .where(eq(organizations.userId, userId))
    .limit(1);
  
  return result[0] || null;
}

export async function createOrganization(data: typeof organizations.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(organizations).values(data);
  return result[0].insertId;
}

export async function saveOnboardingResponse(data: typeof onboardingResponses.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.insert(onboardingResponses).values(data);
}

export async function getOnboardingResponses(organizationId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db
    .select()
    .from(onboardingResponses)
    .where(eq(onboardingResponses.organizationId, organizationId));
}
```

**Critério de Aceitação:**
- [ ] Helpers compilam sem erros
- [ ] Tipos são corretamente inferidos
- [ ] Funções podem ser chamadas de procedures tRPC

## 1.2 Design System e Estilos Globais

### 1.2.1 Definir Paleta de Cores Elegante

Arquivo: `client/src/index.css`

A plataforma utilizará um design elegante e profissional, com foco em acessibilidade.

```css
@layer base {
  :root {
    /* Cores Primárias - Azul Profundo e Elegante */
    --primary: 220 90% 56%;           /* #3B82F6 - Azul vibrante */
    --primary-foreground: 0 0% 100%;  /* Branco */
    
    /* Cores Secundárias - Tons Neutros */
    --secondary: 210 40% 96%;         /* #F0F9FF - Azul muito claro */
    --secondary-foreground: 220 13% 13%; /* #1F2937 - Cinzento escuro */
    
    /* Cores de Acento - Verde para Sucesso */
    --accent: 142 76% 36%;            /* #10B981 - Verde elegante */
    --accent-foreground: 0 0% 100%;   /* Branco */
    
    /* Cores de Fundo */
    --background: 0 0% 100%;          /* Branco */
    --foreground: 220 13% 13%;        /* Cinzento muito escuro */
    
    /* Cores de Borda */
    --border: 220 13% 91%;            /* #E5E7EB - Cinzento claro */
    --input: 220 13% 91%;
    
    /* Cores de Status */
    --destructive: 0 84% 60%;         /* Vermelho para erros */
    --warning: 38 92% 50%;            /* Laranja para avisos */
    --success: 142 76% 36%;           /* Verde para sucesso */
    
    /* Sombras */
    --shadow-sm: 0 1px 2px 0 rgb(0 0 0 / 0.05);
    --shadow: 0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1);
    --shadow-md: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1);
    --shadow-lg: 0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1);
    
    /* Raio de Borda */
    --radius: 0.5rem;
  }

  body {
    @apply bg-background text-foreground font-sans antialiased;
  }

  /* Container customizado */
  .container {
    @apply max-w-7xl mx-auto px-4 sm:px-6 lg:px-8;
  }

  /* Flex customizado com min-width:0 */
  .flex {
    @apply flex min-w-0 min-h-0;
  }
}
```

**Critério de Aceitação:**
- [ ] Cores definidas e visíveis em componentes
- [ ] Contraste de cores cumpre WCAG AA (4.5:1 para texto)
- [ ] Estilos globais aplicados corretamente
- [ ] Tema claro funciona em todos os componentes

**1.2.2 Importar Google Fonts**

Arquivo: `client/index.html`

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Poppins:wght@600;700&display=swap" rel="stylesheet">
```

Atualizar CSS:

```css
@layer base {
  :root {
    --font-sans: "Inter", sans-serif;
    --font-display: "Poppins", sans-serif;
  }

  body {
    font-family: var(--font-sans);
  }

  h1, h2, h3, h4, h5, h6 {
    font-family: var(--font-display);
    font-weight: 600;
  }
}
```

**Critério de Aceitação:**
- [ ] Fonts carregam sem erros
- [ ] Tipografia é clara e legível
- [ ] Hierarquia visual é evidente

## 1.3 Estrutura de Layout Principal

### 1.3.1 Criar DashboardLayout

Arquivo: `client/src/components/DashboardLayout.tsx`

```typescript
import React, { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Menu, X, LogOut, Settings } from "lucide-react";

export interface DashboardLayoutProps {
  children: React.ReactNode;
  sidebarItems: Array<{
    label: string;
    href: string;
    icon: React.ReactNode;
  }>;
}

export default function DashboardLayout({ children, sidebarItems }: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const { user, logout } = useAuth();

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

        {/* Navigation Items */}
        <nav className="flex-1 p-4 space-y-2">
          {sidebarItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-secondary transition-colors"
            >
              {item.icon}
              {sidebarOpen && <span className="text-sm font-medium">{item.label}</span>}
            </a>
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
        {/* Top Bar */}
        <header className="bg-white border-b border-border px-6 py-4 flex items-center justify-between">
          <h2 className="text-2xl font-display font-bold text-foreground">
            Dashboard
          </h2>
          <Button variant="ghost" size="icon">
            <Settings size={20} />
          </Button>
        </header>

        {/* Content */}
        <div className="p-6">
          {children}
        </div>
      </main>
    </div>
  );
}
```

**Critério de Aceitação:**
- [ ] Layout renderiza sem erros
- [ ] Sidebar é colapsável
- [ ] Navegação funciona
- [ ] Informações do utilizador são exibidas
- [ ] Responsive em mobile

### 1.3.2 Criar Componentes Base

Arquivo: `client/src/components/ui/card.tsx`

```typescript
import React from "react";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export function Card({ className, children, ...props }: CardProps) {
  return (
    <div
      className={`bg-white rounded-lg border border-border shadow-sm p-6 ${className || ""}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ children, className }: CardProps) {
  return (
    <div className={`mb-4 pb-4 border-b border-border ${className || ""}`}>
      {children}
    </div>
  );
}

export function CardTitle({ children, className }: CardProps) {
  return (
    <h3 className={`text-lg font-display font-bold text-foreground ${className || ""}`}>
      {children}
    </h3>
  );
}

export function CardContent({ children, className }: CardProps) {
  return <div className={className || ""}>{children}</div>;
}
```

**Critério de Aceitação:**
- [ ] Componentes Card renderizam corretamente
- [ ] Estilos são aplicados consistentemente
- [ ] Componentes são reutilizáveis

## 1.4 Configuração de Autenticação e Autorização

### 1.4.1 Criar Procedures tRPC de Autenticação

Arquivo: `server/routers.ts`

```typescript
import { router, publicProcedure, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import { getOrganizationByUserId, createOrganization } from "./db";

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
      return await getOrganizationByUserId(ctx.user.id);
    }),

    createOrganization: protectedProcedure
      .input(
        z.object({
          name: z.string().min(1, "Nome é obrigatório"),
          sector: z.string().min(1, "Setor é obrigatório"),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const organizationId = await createOrganization({
          userId: ctx.user.id,
          name: input.name,
          sector: input.sector,
          classification: "PENDING",
          onboardingStatus: "NOT_STARTED",
        });

        return { organizationId, success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
```

**Critério de Aceitação:**
- [ ] Procedures compilam sem erros
- [ ] Autenticação funciona com Manus OAuth
- [ ] Utilizadores autenticados podem acessar `protectedProcedure`
- [ ] Utilizadores não autenticados são bloqueados

### 1.4.2 Criar Hook de Autenticação

Arquivo: `client/src/_core/hooks/useAuth.ts`

```typescript
import { useEffect, useState } from "react";
import { trpc } from "@/lib/trpc";
import { getLoginUrl } from "@/const";

export function useAuth() {
  const { data: user, isLoading, error } = trpc.auth.me.useQuery();
  const logoutMutation = trpc.auth.logout.useMutation();

  const logout = async () => {
    await logoutMutation.mutateAsync();
    window.location.href = "/";
  };

  return {
    user,
    loading: isLoading,
    error,
    isAuthenticated: !!user,
    logout,
    loginUrl: getLoginUrl(),
  };
}
```

**Critério de Aceitação:**
- [ ] Hook retorna estado de autenticação
- [ ] Logout funciona corretamente
- [ ] Login URL é gerada corretamente

## 1.5 Testes Iniciais

### 1.5.1 Criar Testes Unitários

Arquivo: `server/organization.test.ts`

```typescript
import { describe, it, expect, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

describe("Organization Router", () => {
  let ctx: TrpcContext;

  beforeEach(() => {
    ctx = {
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
  });

  it("should create an organization", async () => {
    const caller = appRouter.createCaller(ctx);

    const result = await caller.organization.createOrganization({
      name: "Test Company",
      sector: "Energia",
    });

    expect(result.success).toBe(true);
    expect(result.organizationId).toBeDefined();
  });

  it("should retrieve organization by user", async () => {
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

**Critério de Aceitação:**
- [ ] Testes compilam sem erros
- [ ] Testes passam (`pnpm test`)
- [ ] Cobertura de testes > 80%

## 1.6 Checklist de Conclusão da Fase 1

- [ ] Base de dados configurada e migrações executadas
- [ ] Design system definido com paleta de cores elegante
- [ ] DashboardLayout criado e responsivo
- [ ] Componentes base (Card, Button, etc.) funcionais
- [ ] Autenticação integrada com Manus OAuth
- [ ] Testes unitários passam
- [ ] Documentação atualizada
- [ ] Código revisado e sem erros de compilação

---

# FASE 2: Onboarding Inteligente com IA

**Duração Estimada:** 3-4 semanas  
**Objetivo:** Implementar fluxo de onboarding guiado com classificação automática de entidades via IA

## 2.1 Backend - Integração de IA para Classificação

### 2.1.1 Criar Procedures para Onboarding

Arquivo: `server/routers/onboarding.ts`

```typescript
import { protectedProcedure, router } from "../_core/trpc";
import { z } from "zod";
import { invokeLLM } from "../_core/llm";
import { saveOnboardingResponse, updateOrganizationClassification } from "../db";

export const onboardingRouter = router({
  // Obter questionário dinâmico
  getQuestionnaire: protectedProcedure
    .input(z.object({ organizationId: z.number() }))
    .query(async ({ input }) => {
      // Retornar questionário estruturado
      return {
        sections: [
          {
            id: "basic_info",
            title: "Informações Básicas",
            questions: [
              {
                id: "company_name",
                type: "TEXT",
                label: "Nome da Empresa",
                required: true,
              },
              {
                id: "sector",
                type: "MULTIPLE_CHOICE",
                label: "Setor de Atividade",
                options: [
                  "Energia",
                  "Saúde",
                  "Transportes",
                  "Água",
                  "Infraestruturas Digitais",
                  "Outro",
                ],
                required: true,
              },
              {
                id: "employees",
                type: "RATING",
                label: "Número de Colaboradores",
                options: ["< 50", "50-250", "250-1000", "> 1000"],
                required: true,
              },
            ],
          },
          {
            id: "infrastructure",
            title: "Infraestrutura de TI",
            questions: [
              {
                id: "has_cloud",
                type: "YES_NO",
                label: "Utiliza serviços em cloud?",
                required: true,
              },
              {
                id: "critical_systems",
                type: "TEXT",
                label: "Descreva os seus sistemas críticos",
                required: true,
              },
            ],
          },
        ],
      };
    }),

  // Guardar respostas de questionário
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
    .mutation(async ({ input }) => {
      await saveOnboardingResponse({
        organizationId: input.organizationId,
        questionId: input.questionId,
        question: input.question,
        response: input.response,
        responseType: input.responseType,
      });

      return { success: true };
    }),

  // Classificar entidade com IA
  classifyEntity: protectedProcedure
    .input(
      z.object({
        organizationId: z.number(),
        documentUrls: z.array(z.string()).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Obter respostas do questionário
      const responses = await getOnboardingResponses(input.organizationId);

      // Construir contexto para IA
      const responseText = responses
        .map((r) => `${r.question}: ${r.response}`)
        .join("\n");

      const prompt = `
        Você é um especialista em conformidade com a Lei Portuguesa de Cibersegurança (DL 125/2025).
        
        Analise as seguintes informações sobre uma organização e classifique-a como:
        - ESSENCIAL: Se fornece serviços essenciais em setores críticos (Energia, Saúde, Transportes, Água, Infraestruturas Digitais)
        - IMPORTANTE: Se é uma PME ou organização de importância média
        
        Informações da Organização:
        ${responseText}
        
        ${
          input.documentUrls
            ? `Documentos fornecidos: ${input.documentUrls.join(", ")}`
            : ""
        }
        
        Forneça:
        1. Classificação (ESSENCIAL ou IMPORTANTE)
        2. Justificação clara
        3. Confiança da classificação (0-1)
        4. Requisitos específicos aplicáveis
      `;

      const response = await invokeLLM({
        messages: [
          {
            role: "system",
            content:
              "You are an expert in Portuguese cybersecurity law (DL 125/2025). Classify organizations accurately and provide clear justifications.",
          },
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
                classification: {
                  type: "string",
                  enum: ["ESSENCIAL", "IMPORTANTE"],
                },
                justification: { type: "string" },
                confidence: { type: "number", minimum: 0, maximum: 1 },
                applicableRequirements: {
                  type: "array",
                  items: { type: "string" },
                },
              },
              required: [
                "classification",
                "justification",
                "confidence",
                "applicableRequirements",
              ],
            },
          },
        },
      });

      const result = JSON.parse(response.choices[0].message.content);

      // Guardar classificação
      await updateOrganizationClassification(input.organizationId, {
        classification: result.classification,
        classificationReason: result.justification,
        classificationConfidence: result.confidence,
        onboardingStatus: "COMPLETED",
      });

      return result;
    }),
});
```

**Critério de Aceitação:**
- [ ] Procedures compilam sem erros
- [ ] IA classifica entidades corretamente
- [ ] Confiança da classificação é calculada
- [ ] Respostas são guardadas na BD

### 2.1.2 Criar Helpers para Processamento de Documentos

Arquivo: `server/services/documentProcessor.ts`

```typescript
import { invokeLLM } from "../_core/llm";

export async function extractDocumentContent(documentUrl: string): Promise<string> {
  const response = await invokeLLM({
    messages: [
      {
        role: "system",
        content: "Extract and summarize the key information from the document.",
      },
      {
        role: "user",
        content: [
          { type: "text", text: "Extract all relevant information from this document:" },
          {
            type: "file_url",
            file_url: { url: documentUrl, mime_type: "application/pdf" },
          },
        ],
      },
    ],
  });

  return response.choices[0].message.content;
}

export async function analyzeComplianceContext(
  documentContent: string,
  organizationInfo: string
): Promise<{
  sector: string;
  size: string;
  criticalServices: string[];
  riskProfile: string;
}> {
  const response = await invokeLLM({
    messages: [
      {
        role: "system",
        content: "Analyze organizational documents to extract compliance context.",
      },
      {
        role: "user",
        content: `
          Analyze the following information and extract compliance context:
          
          Organization Info: ${organizationInfo}
          Documents: ${documentContent}
          
          Provide:
          1. Sector (one of: Energia, Saúde, Transportes, Água, Infraestruturas Digitais)
          2. Size (PME or Large)
          3. Critical services provided
          4. Risk profile
        `,
      },
    ],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "compliance_context",
        strict: true,
        schema: {
          type: "object",
          properties: {
            sector: { type: "string" },
            size: { type: "string" },
            criticalServices: { type: "array", items: { type: "string" } },
            riskProfile: { type: "string" },
          },
          required: ["sector", "size", "criticalServices", "riskProfile"],
        },
      },
    },
  });

  return JSON.parse(response.choices[0].message.content);
}
```

**Critério de Aceitação:**
- [ ] Documentos são processados corretamente
- [ ] Conteúdo é extraído com precisão
- [ ] Contexto de conformidade é identificado

## 2.2 Frontend - Interface de Onboarding

### 2.2.1 Criar Componente de Questionário Dinâmico

Arquivo: `client/src/components/DynamicQuestionnaire.tsx`

```typescript
import React, { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface Question {
  id: string;
  type: "TEXT" | "MULTIPLE_CHOICE" | "YES_NO" | "RATING";
  label: string;
  required: boolean;
  options?: string[];
}

interface Section {
  id: string;
  title: string;
  questions: Question[];
}

interface DynamicQuestionnaireProps {
  sections: Section[];
  onSubmit: (responses: Record<string, string>) => void;
  isLoading?: boolean;
}

export default function DynamicQuestionnaire({
  sections,
  onSubmit,
  isLoading,
}: DynamicQuestionnaireProps) {
  const [currentSectionIndex, setCurrentSectionIndex] = useState(0);
  const [responses, setResponses] = useState<Record<string, string>>({});

  const currentSection = sections[currentSectionIndex];
  const isLastSection = currentSectionIndex === sections.length - 1;

  const handleResponseChange = (questionId: string, value: string) => {
    setResponses((prev) => ({
      ...prev,
      [questionId]: value,
    }));
  };

  const handleNext = () => {
    if (!isLastSection) {
      setCurrentSectionIndex((prev) => prev + 1);
    } else {
      onSubmit(responses);
    }
  };

  const handlePrevious = () => {
    if (currentSectionIndex > 0) {
      setCurrentSectionIndex((prev) => prev - 1);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      {/* Progress Bar */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-foreground">
            Seção {currentSectionIndex + 1} de {sections.length}
          </span>
          <span className="text-sm text-secondary-foreground">
            {Math.round(((currentSectionIndex + 1) / sections.length) * 100)}%
          </span>
        </div>
        <div className="w-full bg-border rounded-full h-2">
          <div
            className="bg-primary h-2 rounded-full transition-all duration-300"
            style={{
              width: `${((currentSectionIndex + 1) / sections.length) * 100}%`,
            }}
          />
        </div>
      </div>

      {/* Section Content */}
      <Card>
        <CardHeader>
          <CardTitle>{currentSection.title}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {currentSection.questions.map((question) => (
            <div key={question.id} className="space-y-2">
              <Label className="text-base font-medium">
                {question.label}
                {question.required && <span className="text-destructive ml-1">*</span>}
              </Label>

              {/* Text Input */}
              {question.type === "TEXT" && (
                <Input
                  placeholder="Digite sua resposta..."
                  value={responses[question.id] || ""}
                  onChange={(e) => handleResponseChange(question.id, e.target.value)}
                />
              )}

              {/* Textarea */}
              {question.type === "TEXT" && question.label.includes("Descreva") && (
                <Textarea
                  placeholder="Digite sua resposta..."
                  value={responses[question.id] || ""}
                  onChange={(e) => handleResponseChange(question.id, e.target.value)}
                  rows={4}
                />
              )}

              {/* Multiple Choice */}
              {question.type === "MULTIPLE_CHOICE" && (
                <Select
                  value={responses[question.id] || ""}
                  onValueChange={(value) => handleResponseChange(question.id, value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione uma opção..." />
                  </SelectTrigger>
                  <SelectContent>
                    {question.options?.map((option) => (
                      <SelectItem key={option} value={option}>
                        {option}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}

              {/* Yes/No */}
              {question.type === "YES_NO" && (
                <RadioGroup
                  value={responses[question.id] || ""}
                  onValueChange={(value) => handleResponseChange(question.id, value)}
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="Sim" id={`${question.id}-yes`} />
                    <Label htmlFor={`${question.id}-yes`}>Sim</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="Não" id={`${question.id}-no`} />
                    <Label htmlFor={`${question.id}-no`}>Não</Label>
                  </div>
                </RadioGroup>
              )}

              {/* Rating */}
              {question.type === "RATING" && (
                <div className="flex gap-2">
                  {question.options?.map((option) => (
                    <Button
                      key={option}
                      variant={
                        responses[question.id] === option ? "default" : "outline"
                      }
                      onClick={() => handleResponseChange(question.id, option)}
                    >
                      {option}
                    </Button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Navigation Buttons */}
      <div className="flex gap-4 mt-8">
        <Button
          variant="outline"
          onClick={handlePrevious}
          disabled={currentSectionIndex === 0}
        >
          Anterior
        </Button>
        <Button
          onClick={handleNext}
          disabled={isLoading}
          className="ml-auto"
        >
          {isLastSection ? "Concluir" : "Próximo"}
        </Button>
      </div>
    </div>
  );
}
```

**Critério de Aceitação:**
- [ ] Componente renderiza todas as seções
- [ ] Navegação entre seções funciona
- [ ] Respostas são guardadas
- [ ] Progress bar atualiza corretamente
- [ ] Validação de campos obrigatórios

### 2.2.2 Criar Página de Onboarding

Arquivo: `client/src/pages/Onboarding.tsx`

```typescript
import React, { useState } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import DynamicQuestionnaire from "@/components/DynamicQuestionnaire";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

export default function Onboarding() {
  const [, setLocation] = useLocation();
  const [organizationId, setOrganizationId] = useState<number | null>(null);
  const [step, setStep] = useState<"create" | "questionnaire" | "classification">("create");
  const [classificationResult, setClassificationResult] = useState<any>(null);

  const createOrgMutation = trpc.organization.createOrganization.useMutation();
  const getQuestionnaireMutation = trpc.onboarding.getQuestionnaire.useMutation();
  const classifyEntityMutation = trpc.onboarding.classifyEntity.useMutation();

  const handleCreateOrganization = async (data: { name: string; sector: string }) => {
    const result = await createOrgMutation.mutateAsync(data);
    setOrganizationId(result.organizationId);
    setStep("questionnaire");
  };

  const handleQuestionnaireSubmit = async (responses: Record<string, string>) => {
    if (!organizationId) return;

    // Guardar respostas
    for (const [questionId, response] of Object.entries(responses)) {
      await trpc.onboarding.saveResponse.useMutation().mutateAsync({
        organizationId,
        questionId,
        question: "", // Será preenchido pelo backend
        response,
        responseType: "TEXT",
      });
    }

    // Classificar entidade
    const result = await classifyEntityMutation.mutateAsync({
      organizationId,
    });

    setClassificationResult(result);
    setStep("classification");
  };

  if (step === "create") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary/5 to-accent/5 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Bem-vindo ao NIS2.PT</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-secondary-foreground">
              Vamos começar configurando sua organização para conformidade com o DL 125/2025.
            </p>
            <Button
              onClick={() => handleCreateOrganization({
                name: "Minha Organização",
                sector: "Energia",
              })}
              className="w-full"
              disabled={createOrgMutation.isPending}
            >
              {createOrgMutation.isPending && <Loader2 className="mr-2 animate-spin" />}
              Iniciar Onboarding
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (step === "questionnaire") {
    return (
      <div className="min-h-screen bg-background p-4">
        <div className="container py-8">
          <h1 className="text-3xl font-display font-bold mb-8">
            Configuração da Organização
          </h1>
          {/* Questionnaire Component */}
        </div>
      </div>
    );
  }

  if (step === "classification") {
    return (
      <div className="min-h-screen bg-background p-4">
        <div className="container py-8">
          <Card className="max-w-2xl mx-auto">
            <CardHeader>
              <CardTitle>Classificação Concluída</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 bg-accent/10 rounded-lg border border-accent">
                <p className="font-bold text-lg">
                  Sua organização foi classificada como: <span className="text-accent">{classificationResult?.classification}</span>
                </p>
                <p className="text-sm text-secondary-foreground mt-2">
                  {classificationResult?.justification}
                </p>
              </div>
              <Button
                onClick={() => setLocation("/dashboard")}
                className="w-full"
              >
                Ir para Dashboard
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }
}
```

**Critério de Aceitação:**
- [ ] Página de onboarding renderiza
- [ ] Fluxo de criação de organização funciona
- [ ] Questionário é exibido corretamente
- [ ] Classificação é realizada com sucesso
- [ ] Utilizador é redirecionado para dashboard

## 2.3 Testes da Fase 2

### 2.3.1 Testes Unitários

Arquivo: `server/onboarding.test.ts`

```typescript
import { describe, it, expect } from "vitest";
import { appRouter } from "./routers";

describe("Onboarding Router", () => {
  it("should classify entity as ESSENCIAL", async () => {
    // Mock responses
    const responses = {
      sector: "Energia",
      employees: "> 1000",
      has_cloud: "Sim",
    };

    // Test classification logic
    // ...
  });

  it("should classify entity as IMPORTANTE", async () => {
    // Mock responses
    const responses = {
      sector: "Outro",
      employees: "< 50",
      has_cloud: "Não",
    };

    // Test classification logic
    // ...
  });
});
```

**Critério de Aceitação:**
- [ ] Testes de classificação passam
- [ ] Testes de processamento de documentos passam
- [ ] Cobertura > 80%

## 2.4 Checklist de Conclusão da Fase 2

- [ ] Procedures tRPC para onboarding implementadas
- [ ] Integração de IA para classificação funcional
- [ ] Componente de questionário dinâmico criado
- [ ] Página de onboarding completa
- [ ] Fluxo end-to-end testado
- [ ] Documentação atualizada
- [ ] Testes passam

---

# FASE 3: Análise de Gap com Processamento de Documentos

**Duração Estimada:** 4-5 semanas  
**Objetivo:** Implementar análise automática de políticas existentes e geração de políticas via IA

## 3.1 Backend - Processamento de Documentos

### 3.1.1 Criar Procedures para Upload e Análise

Arquivo: `server/routers/gapAnalysis.ts`

```typescript
import { protectedProcedure, router } from "../_core/trpc";
import { z } from "zod";
import { invokeLLM } from "../_core/llm";
import { storagePut, storageGet } from "../storage";
import { savePolicyDocument, createGapAnalysisResult } from "../db";

export const gapAnalysisRouter = router({
  // Upload de política
  uploadPolicy: protectedProcedure
    .input(
      z.object({
        organizationId: z.number(),
        fileName: z.string(),
        fileContent: z.instanceof(Uint8Array),
        fileType: z.enum(["application/pdf", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"]),
      })
    )
    .mutation(async ({ input }) => {
      // Guardar ficheiro em S3
      const fileKey = `policies/${input.organizationId}/${Date.now()}-${input.fileName}`;
      const { url } = await storagePut(fileKey, input.fileContent, input.fileType);

      // Guardar metadados
      await savePolicyDocument({
        organizationId: input.organizationId,
        fileName: input.fileName,
        fileUrl: url,
        fileKey,
        status: "UPLOADED",
      });

      return { success: true, fileUrl: url };
    }),

  // Analisar políticas para gaps
  analyzeGaps: protectedProcedure
    .input(
      z.object({
        organizationId: z.number(),
        policyUrls: z.array(z.string()),
      })
    )
    .mutation(async ({ input }) => {
      // Extrair conteúdo dos documentos
      const policyContents: string[] = [];

      for (const url of input.policyUrls) {
        const response = await invokeLLM({
          messages: [
            {
              role: "system",
              content: "Extract and summarize all security policies from the document.",
            },
            {
              role: "user",
              content: [
                {
                  type: "text",
                  text: "Extract all security policies and procedures from this document:",
                },
                {
                  type: "file_url",
                  file_url: { url, mime_type: "application/pdf" },
                },
              ],
            },
          ],
        });

        policyContents.push(response.choices[0].message.content);
      }

      // Comparar com requisitos do DL 125/2025
      const dlRequirements = [
        "Política de Segurança da Informação em Rede",
        "Política de Gestão de Risco de Cibersegurança",
        "Política de Resposta a Incidentes",
        "Política de Gestão de Fornecedores",
        "Política de Formação em Cibersegurança",
        "Política de Controlo de Acesso",
        "Política de Criptografia",
        "Política de Backup e Recuperação",
        "Política de Auditoria e Monitorização",
        "Política de Comunicação de Incidentes",
      ];

      const gapAnalysisPrompt = `
        Você é um especialista em conformidade com o DL 125/2025.
        
        Analise as seguintes políticas de segurança existentes e compare com os requisitos do DL 125/2025:
        
        Políticas Existentes:
        ${policyContents.join("\n---\n")}
        
        Requisitos do DL 125/2025:
        ${dlRequirements.join("\n")}
        
        Para cada requisito, identifique:
        1. Se a política existe (SIM/NÃO)
        2. Se existe, está completa? (COMPLETA/INCOMPLETA/PRECISA_ATUALIZAR)
        3. Descrição do gap (se aplicável)
        4. Severidade do gap (CRÍTICA/ALTA/MÉDIA/BAIXA)
        
        Forneça também:
        - Áreas de risco críticas não cobertas
        - Recomendações de melhoria
      `;

      const response = await invokeLLM({
        messages: [
          {
            role: "system",
            content: "You are an expert in DL 125/2025 compliance. Identify gaps in security policies with precision.",
          },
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
                      exists: { type: "boolean" },
                      status: {
                        type: "string",
                        enum: ["MISSING", "INCOMPLETE", "NEEDS_UPDATE", "COMPLIANT"],
                      },
                      description: { type: "string" },
                      severity: {
                        type: "string",
                        enum: ["CRITICAL", "HIGH", "MEDIUM", "LOW"],
                      },
                      dlRequirement: { type: "string" },
                    },
                  },
                },
                criticalAreas: { type: "array", items: { type: "string" } },
                recommendations: { type: "array", items: { type: "string" } },
              },
              required: ["gaps", "criticalAreas", "recommendations"],
            },
          },
        },
      });

      const gapAnalysis = JSON.parse(response.choices[0].message.content);

      // Guardar resultados
      for (const gap of gapAnalysis.gaps) {
        await createGapAnalysisResult({
          organizationId: input.organizationId,
          policyName: gap.policyName,
          status: gap.status,
          description: gap.description,
          severity: gap.severity,
          dlRequirement: gap.dlRequirement,
        });
      }

      return gapAnalysis;
    }),

  // Gerar política com IA
  generatePolicy: protectedProcedure
    .input(
      z.object({
        organizationId: z.number(),
        gapId: z.number(),
        organizationContext: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      // Obter gap específico
      const gap = await getGapAnalysisResult(input.gapId);

      const generationPrompt = `
        Gere uma política de segurança completa e personalizada para a seguinte lacuna:
        
        Política: ${gap.policyName}
        Requisito DL 125/2025: ${gap.dlRequirement}
        Descrição da Lacuna: ${gap.description}
        Contexto da Organização: ${input.organizationContext}
        
        A política deve:
        1. Estar em conformidade total com o DL 125/2025
        2. Ser prática e aplicável para uma PME
        3. Incluir procedimentos específicos e mensuráveis
        4. Ter linguagem clara e acessível (em Português)
        5. Incluir responsabilidades, prazos e métricas
        6. Ser formatada em Markdown
        
        Estrutura esperada:
        # [Nome da Política]
        
        ## 1. Objetivo
        ## 2. Âmbito
        ## 3. Responsabilidades
        ## 4. Procedimentos
        ## 5. Métricas de Sucesso
        ## 6. Revisão e Atualização
      `;

      const response = await invokeLLM({
        messages: [
          {
            role: "system",
            content: "You are an expert in writing security policies for Portuguese organizations. Write clear, practical, and compliant policies.",
          },
          { role: "user", content: generationPrompt },
        ],
      });

      const policyContent = response.choices[0].message.content;

      // Guardar política gerada
      const policy = await createPolicy({
        organizationId: input.organizationId,
        name: gap.policyName,
        content: policyContent,
        status: "DRAFT",
        generatedByAI: true,
      });

      return {
        policyId: policy.id,
        content: policyContent,
      };
    }),
});
```

**Critério de Aceitação:**
- [ ] Upload de documentos funciona
- [ ] Análise de gaps é realizada com sucesso
- [ ] Geração de políticas via IA funciona
- [ ] Políticas geradas estão em conformidade
- [ ] Resultados são guardados na BD

## 3.2 Frontend - Interface de Gap Analysis

### 3.2.1 Criar Página de Upload e Análise

Arquivo: `client/src/pages/GapAnalysis.tsx`

```typescript
import React, { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { AlertCircle, CheckCircle, AlertTriangle, Upload } from "lucide-react";
import { trpc } from "@/lib/trpc";

interface Gap {
  policyName: string;
  status: "MISSING" | "INCOMPLETE" | "NEEDS_UPDATE" | "COMPLIANT";
  severity: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  description: string;
}

export default function GapAnalysis() {
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [gapResults, setGapResults] = useState<Gap[] | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const uploadMutation = trpc.gapAnalysis.uploadPolicy.useMutation();
  const analyzeMutation = trpc.gapAnalysis.analyzeGaps.useMutation();

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setUploadedFiles((prev) => [...prev, ...files]);

    // Upload files
    for (const file of files) {
      const buffer = await file.arrayBuffer();
      await uploadMutation.mutateAsync({
        organizationId: 1, // TODO: Get from context
        fileName: file.name,
        fileContent: new Uint8Array(buffer),
        fileType: file.type as any,
      });
    }
  };

  const handleAnalyzeGaps = async () => {
    setIsAnalyzing(true);
    const result = await analyzeMutation.mutateAsync({
      organizationId: 1,
      policyUrls: [], // TODO: Get from uploaded files
    });
    setGapResults(result.gaps);
    setIsAnalyzing(false);
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "CRITICAL":
        return "text-destructive";
      case "HIGH":
        return "text-orange-500";
      case "MEDIUM":
        return "text-yellow-500";
      case "LOW":
        return "text-green-500";
      default:
        return "text-gray-500";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "COMPLIANT":
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case "MISSING":
        return <AlertCircle className="w-5 h-5 text-destructive" />;
      case "INCOMPLETE":
        return <AlertTriangle className="w-5 h-5 text-orange-500" />;
      default:
        return <AlertTriangle className="w-5 h-5 text-yellow-500" />;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-display font-bold">Análise de Gap</h1>
        <p className="text-secondary-foreground mt-2">
          Faça upload de suas políticas de segurança existentes para análise automática
        </p>
      </div>

      {/* Upload Section */}
      <Card>
        <CardHeader>
          <CardTitle>1. Faça Upload de Políticas</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="border-2 border-dashed border-border rounded-lg p-8 text-center">
            <Upload className="w-12 h-12 mx-auto text-secondary-foreground mb-4" />
            <p className="text-sm text-secondary-foreground mb-4">
              Arraste ficheiros PDF ou DOCX aqui ou clique para selecionar
            </p>
            <Input
              type="file"
              multiple
              accept=".pdf,.docx"
              onChange={handleFileUpload}
              className="hidden"
              id="policy-upload"
            />
            <Button asChild>
              <label htmlFor="policy-upload" className="cursor-pointer">
                Selecionar Ficheiros
              </label>
            </Button>
          </div>

          {uploadedFiles.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm font-medium">Ficheiros Carregados:</p>
              {uploadedFiles.map((file, idx) => (
                <div key={idx} className="flex items-center gap-2 text-sm">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  {file.name}
                </div>
              ))}
            </div>
          )}

          <Button
            onClick={handleAnalyzeGaps}
            disabled={uploadedFiles.length === 0 || isAnalyzing}
            className="w-full"
          >
            {isAnalyzing ? "Analisando..." : "Analisar Políticas"}
          </Button>
        </CardContent>
      </Card>

      {/* Results Section */}
      {gapResults && (
        <Card>
          <CardHeader>
            <CardTitle>2. Resultados da Análise</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Summary */}
            <div className="grid grid-cols-4 gap-4">
              <div className="p-4 bg-destructive/10 rounded-lg">
                <p className="text-sm text-secondary-foreground">Críticas</p>
                <p className="text-2xl font-bold text-destructive">
                  {gapResults.filter((g) => g.severity === "CRITICAL").length}
                </p>
              </div>
              <div className="p-4 bg-orange-100 rounded-lg">
                <p className="text-sm text-secondary-foreground">Altas</p>
                <p className="text-2xl font-bold text-orange-500">
                  {gapResults.filter((g) => g.severity === "HIGH").length}
                </p>
              </div>
              <div className="p-4 bg-yellow-100 rounded-lg">
                <p className="text-sm text-secondary-foreground">Médias</p>
                <p className="text-2xl font-bold text-yellow-500">
                  {gapResults.filter((g) => g.severity === "MEDIUM").length}
                </p>
              </div>
              <div className="p-4 bg-green-100 rounded-lg">
                <p className="text-sm text-secondary-foreground">Conformes</p>
                <p className="text-2xl font-bold text-green-500">
                  {gapResults.filter((g) => g.status === "COMPLIANT").length}
                </p>
              </div>
            </div>

            {/* Gaps List */}
            <div className="space-y-2">
              {gapResults.map((gap, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-4 p-4 border border-border rounded-lg"
                >
                  {getStatusIcon(gap.status)}
                  <div className="flex-1">
                    <p className="font-medium">{gap.policyName}</p>
                    <p className="text-sm text-secondary-foreground">
                      {gap.description}
                    </p>
                    <div className="flex gap-2 mt-2">
                      <span className={`text-xs font-medium ${getSeverityColor(gap.severity)}`}>
                        {gap.severity}
                      </span>
                      <span className="text-xs bg-secondary text-secondary-foreground px-2 py-1 rounded">
                        {gap.status}
                      </span>
                    </div>
                  </div>
                  <Button variant="outline" size="sm">
                    Gerar Política
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
```

**Critério de Aceitação:**
- [ ] Upload de ficheiros funciona
- [ ] Análise é realizada e resultados são exibidos
- [ ] Gaps são categorizados por severidade
- [ ] Interface é intuitiva e responsiva

## 3.3 Checklist de Conclusão da Fase 3

- [ ] Procedures para upload e análise implementadas
- [ ] Integração de IA para análise de gaps funcional
- [ ] Geração de políticas via IA funciona
- [ ] Página de Gap Analysis completa
- [ ] Fluxo end-to-end testado
- [ ] Testes passam
- [ ] Documentação atualizada

---

# FASE 4: Gestão de Risco

**Duração Estimada:** 3-4 semanas  
**Objetivo:** Implementar gestão de risco com sugestões contextualizadas via IA

## 4.1 Backend - Gestão de Risco

### 4.1.1 Criar Schema e Procedures

Arquivo: `drizzle/schema.ts` (adicionar tabela de riscos)

```typescript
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
```

### 4.1.2 Criar Procedures tRPC

Arquivo: `server/routers/riskManagement.ts`

```typescript
import { protectedProcedure, router } from "../_core/trpc";
import { z } from "zod";
import { invokeLLM } from "../_core/llm";

export const riskManagementRouter = router({
  // Sugerir riscos contextualizados
  suggestRisks: protectedProcedure
    .input(
      z.object({
        organizationId: z.number(),
        sector: z.string(),
        infrastructure: z.string(),
        classification: z.enum(["ESSENCIAL", "IMPORTANTE"]),
      })
    )
    .mutation(async ({ input }) => {
      const prompt = `
        Você é um especialista em gestão de riscos de cibersegurança.
        
        Sugira os riscos mais relevantes para uma organização com as seguintes características:
        
        Setor: ${input.sector}
        Classificação NIS2: ${input.classification}
        Infraestrutura: ${input.infrastructure}
        
        Para cada risco, forneça:
        1. Nome do risco
        2. Descrição detalhada
        3. Probabilidade estimada (BAIXA, MÉDIA, ALTA)
        4. Impacto estimado (BAIXO, MÉDIO, ALTO, CRÍTICO)
        5. Categoria (e.g., Malware, Acesso não autorizado, Perda de dados)
        6. Medidas de mitigação recomendadas
        7. Estratégia de tratamento (Mitigar, Aceitar, Transferir, Evitar)
        
        Priorize riscos que sejam mais prováveis e impactantes para este setor.
      `;

      const response = await invokeLLM({
        messages: [
          {
            role: "system",
            content: "You are a cybersecurity risk management expert. Suggest relevant risks based on sector and infrastructure.",
          },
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
                      category: { type: "string" },
                      probability: { type: "string", enum: ["BAIXA", "MÉDIA", "ALTA"] },
                      impact: { type: "string", enum: ["BAIXO", "MÉDIO", "ALTO", "CRÍTICO"] },
                      mitigationMeasures: { type: "array", items: { type: "string" } },
                      treatmentStrategy: { type: "string", enum: ["MITIGATE", "ACCEPT", "TRANSFER", "AVOID"] },
                    },
                  },
                },
              },
              required: ["risks"],
            },
          },
        },
      });

      const suggestedRisks = JSON.parse(response.choices[0].message.content);

      // Guardar riscos sugeridos
      for (const risk of suggestedRisks.risks) {
        await createRisk({
          organizationId: input.organizationId,
          name: risk.name,
          description: risk.description,
          category: risk.category,
          probability: risk.probability,
          impact: risk.impact,
          treatmentStrategy: risk.treatmentStrategy,
          mitigationMeasures: JSON.stringify(risk.mitigationMeasures),
        });
      }

      return suggestedRisks;
    }),

  // Calcular risco score
  calculateRiskScore: protectedProcedure
    .input(
      z.object({
        probability: z.enum(["BAIXA", "MÉDIA", "ALTA"]),
        impact: z.enum(["BAIXO", "MÉDIO", "ALTO", "CRÍTICO"]),
      })
    )
    .query(({ input }) => {
      const probabilityScore = {
        BAIXA: 1,
        MÉDIA: 2,
        ALTA: 3,
      };

      const impactScore = {
        BAIXO: 1,
        MÉDIO: 2,
        ALTO: 3,
        CRÍTICO: 4,
      };

      const score = probabilityScore[input.probability] * impactScore[input.impact];
      return { score, level: score >= 9 ? "CRÍTICO" : score >= 6 ? "ALTO" : score >= 3 ? "MÉDIO" : "BAIXO" };
    }),

  // Listar riscos
  listRisks: protectedProcedure
    .input(z.object({ organizationId: z.number() }))
    .query(async ({ input }) => {
      return await getRisks(input.organizationId);
    }),

  // Atualizar risco
  updateRisk: protectedProcedure
    .input(
      z.object({
        riskId: z.number(),
        status: z.enum(["IDENTIFIED", "ASSESSED", "MITIGATING", "MITIGATED", "ACCEPTED"]),
        treatmentStrategy: z.enum(["MITIGATE", "ACCEPT", "TRANSFER", "AVOID"]),
        mitigationMeasures: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      await updateRiskInDb(input.riskId, {
        status: input.status,
        treatmentStrategy: input.treatmentStrategy,
        mitigationMeasures: input.mitigationMeasures,
      });

      return { success: true };
    }),
});
```

**Critério de Aceitação:**
- [ ] Procedures compilam sem erros
- [ ] Sugestão de riscos funciona
- [ ] Cálculo de risk score é preciso
- [ ] Riscos podem ser listados e atualizados

## 4.2 Frontend - Interface de Gestão de Risco

### 4.2.1 Criar Página de Gestão de Risco

Arquivo: `client/src/pages/RiskManagement.tsx`

```typescript
import React, { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertTriangle, TrendingUp } from "lucide-react";
import { trpc } from "@/lib/trpc";

interface Risk {
  id: number;
  name: string;
  description: string;
  probability: "BAIXA" | "MÉDIA" | "ALTA";
  impact: "BAIXO" | "MÉDIO" | "ALTO" | "CRÍTICO";
  status: "IDENTIFIED" | "ASSESSED" | "MITIGATING" | "MITIGATED" | "ACCEPTED";
  treatmentStrategy: "MITIGATE" | "ACCEPT" | "TRANSFER" | "AVOID";
}

export default function RiskManagement() {
  const [risks, setRisks] = useState<Risk[]>([]);
  const [selectedRisk, setSelectedRisk] = useState<Risk | null>(null);

  const listRisksMutation = trpc.riskManagement.listRisks.useMutation();
  const suggestRisksMutation = trpc.riskManagement.suggestRisks.useMutation();
  const updateRiskMutation = trpc.riskManagement.updateRisk.useMutation();

  const handleSuggestRisks = async () => {
    const result = await suggestRisksMutation.mutateAsync({
      organizationId: 1,
      sector: "Energia",
      infrastructure: "Cloud-based",
      classification: "ESSENCIAL",
    });

    // Refresh risks list
    const updatedRisks = await listRisksMutation.mutateAsync({
      organizationId: 1,
    });

    setRisks(updatedRisks);
  };

  const getRiskColor = (impact: string) => {
    switch (impact) {
      case "CRÍTICO":
        return "destructive";
      case "ALTO":
        return "warning";
      case "MÉDIO":
        return "secondary";
      default:
        return "default";
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display font-bold">Gestão de Risco</h1>
          <p className="text-secondary-foreground mt-2">
            Identifique, avalie e trate riscos de cibersegurança
          </p>
        </div>
        <Button onClick={handleSuggestRisks}>
          <TrendingUp className="w-4 h-4 mr-2" />
          Sugerir Riscos
        </Button>
      </div>

      {/* Risk Matrix */}
      <Card>
        <CardHeader>
          <CardTitle>Matriz de Risco</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-5 gap-4 text-center">
            {/* Matrix visualization */}
            <div className="col-span-5 text-sm text-secondary-foreground">
              Visualização da matriz de risco (Probabilidade × Impacto)
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Risks List */}
      <Card>
        <CardHeader>
          <CardTitle>Riscos Identificados</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {risks.map((risk) => (
            <div
              key={risk.id}
              className="flex items-start gap-4 p-4 border border-border rounded-lg hover:bg-secondary/50 transition-colors"
            >
              <AlertTriangle className={`w-5 h-5 text-${getRiskColor(risk.impact)}`} />
              <div className="flex-1">
                <p className="font-medium">{risk.name}</p>
                <p className="text-sm text-secondary-foreground mt-1">
                  {risk.description}
                </p>
                <div className="flex gap-2 mt-2">
                  <Badge variant="outline">{risk.probability}</Badge>
                  <Badge variant={getRiskColor(risk.impact)}>{risk.impact}</Badge>
                  <Badge variant="secondary">{risk.status}</Badge>
                </div>
              </div>
              <Dialog>
                <DialogTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedRisk(risk)}
                  >
                    Editar
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Atualizar Risco: {risk.name}</DialogTitle>
                  </DialogHeader>
                  {selectedRisk && (
                    <div className="space-y-4">
                      <div>
                        <label className="text-sm font-medium">Status</label>
                        <Select defaultValue={selectedRisk.status}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="IDENTIFIED">Identificado</SelectItem>
                            <SelectItem value="ASSESSED">Avaliado</SelectItem>
                            <SelectItem value="MITIGATING">Em Mitigação</SelectItem>
                            <SelectItem value="MITIGATED">Mitigado</SelectItem>
                            <SelectItem value="ACCEPTED">Aceite</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <Button
                        onClick={() => {
                          updateRiskMutation.mutate({
                            riskId: selectedRisk.id,
                            status: selectedRisk.status,
                            treatmentStrategy: selectedRisk.treatmentStrategy,
                          });
                        }}
                      >
                        Guardar
                      </Button>
                    </div>
                  )}
                </DialogContent>
              </Dialog>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
```

**Critério de Aceitação:**
- [ ] Página de gestão de risco renderiza
- [ ] Riscos podem ser sugeridos via IA
- [ ] Matriz de risco é exibida
- [ ] Riscos podem ser atualizados
- [ ] Interface é responsiva

## 4.3 Checklist de Conclusão da Fase 4

- [ ] Schema de riscos criado
- [ ] Procedures tRPC para gestão de risco implementadas
- [ ] Integração de IA para sugestão de riscos funcional
- [ ] Página de gestão de risco completa
- [ ] Matriz de risco funcional
- [ ] Testes passam
- [ ] Documentação atualizada

---

# FASE 5: Gestão de Incidentes

**Duração Estimada:** 4-5 semanas  
**Objetivo:** Implementar gestão de incidentes com fluxos de reporte ao CNCS

## 5.1 Backend - Gestão de Incidentes

### 5.1.1 Criar Schema e Procedures

Arquivo: `drizzle/schema.ts` (adicionar tabela de incidentes)

```typescript
export const incidents = mysqlTable("incidents", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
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
```

### 5.1.2 Criar Procedures tRPC

Arquivo: `server/routers/incidentManagement.ts`

```typescript
import { protectedProcedure, router } from "../_core/trpc";
import { z } from "zod";
import { invokeLLM } from "../_core/llm";
import { notifyOwner } from "../_core/notification";

export const incidentManagementRouter = router({
  // Registar incidente
  reportIncident: protectedProcedure
    .input(
      z.object({
        organizationId: z.number(),
        title: z.string(),
        description: z.string(),
        affectedSystems: z.array(z.string()),
        potentialImpact: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Classificar incidente com IA
      const classificationPrompt = `
        Classifique o seguinte incidente de segurança de acordo com o DL 125/2025:
        
        Título: ${input.title}
        Descrição: ${input.description}
        Sistemas Afetados: ${input.affectedSystems.join(", ")}
        Impacto Potencial: ${input.potentialImpact}
        
        Determine:
        1. Tipo de incidente (MALWARE, ACESSO_NÃO_AUTORIZADO, PERDA_DADOS, INDISPONIBILIDADE, OUTRO)
        2. Severidade (BAIXA, MÉDIA, ALTA, CRÍTICA)
        3. Se requer notificação ao CNCS (SIM/NÃO)
        4. Prazo de reporte (24h ou 72h)
        5. Ações imediatas recomendadas
      `;

      const response = await invokeLLM({
        messages: [
          {
            role: "system",
            content: "You are a cybersecurity incident response expert. Classify incidents according to DL 125/2025.",
          },
          { role: "user", content: classificationPrompt },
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
                reportingDeadlineHours: { type: "number" },
                immediateActions: { type: "array", items: { type: "string" } },
              },
              required: [
                "type",
                "severity",
                "requiresCNCSNotification",
                "reportingDeadlineHours",
                "immediateActions",
              ],
            },
          },
        },
      });

      const classification = JSON.parse(response.choices[0].message.content);

      // Calcular prazo de reporte
      const reportingDeadline = new Date(
        Date.now() + classification.reportingDeadlineHours * 60 * 60 * 1000
      );

      // Guardar incidente
      const incident = await createIncident({
        organizationId: input.organizationId,
        title: input.title,
        description: input.description,
        type: classification.type,
        severity: classification.severity,
        affectedSystems: JSON.stringify(input.affectedSystems),
        potentialImpact: input.potentialImpact,
        requiresCNCSNotification: classification.requiresCNCSNotification,
        reportingDeadline,
      });

      // Notificar proprietário se crítico
      if (classification.severity === "CRÍTICA") {
        await notifyOwner({
          title: "Incidente Crítico Reportado",
          content: `Um incidente crítico foi reportado: ${input.title}. Ações imediatas: ${classification.immediateActions.join(", ")}`,
        });
      }

      return {
        incidentId: incident.id,
        classification,
        immediateActions: classification.immediateActions,
      };
    }),

  // Listar incidentes
  listIncidents: protectedProcedure
    .input(z.object({ organizationId: z.number() }))
    .query(async ({ input }) => {
      return await getIncidents(input.organizationId);
    }),

  // Atualizar status de incidente
  updateIncidentStatus: protectedProcedure
    .input(
      z.object({
        incidentId: z.number(),
        status: z.enum(["REPORTED", "INVESTIGATING", "CONTAINED", "RESOLVED", "CLOSED"]),
        rootCause: z.string().optional(),
        lessonsLearned: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      await updateIncidentInDb(input.incidentId, {
        status: input.status,
        rootCause: input.rootCause,
        lessonsLearned: input.lessonsLearned,
        resolvedAt: input.status === "RESOLVED" ? new Date() : undefined,
      });

      return { success: true };
    }),

  // Gerar relatório de incidente para CNCS
  generateCNCSReport: protectedProcedure
    .input(z.object({ incidentId: z.number() }))
    .mutation(async ({ input }) => {
      const incident = await getIncidentById(input.incidentId);

      const reportPrompt = `
        Gere um relatório formal de incidente para submissão ao CNCS de acordo com o DL 125/2025:
        
        Título: ${incident.title}
        Tipo: ${incident.type}
        Severidade: ${incident.severity}
        Descrição: ${incident.description}
        Sistemas Afetados: ${incident.affectedSystems}
        Impacto: ${incident.potentialImpact}
        Causa Raiz: ${incident.rootCause}
        
        O relatório deve incluir:
        1. Resumo executivo
        2. Cronologia dos eventos
        3. Sistemas e dados afetados
        4. Impacto estimado
        5. Medidas de contenção tomadas
        6. Medidas de remediação
        7. Recomendações para prevenção futura
        
        Formato: Markdown estruturado
      `;

      const response = await invokeLLM({
        messages: [
          {
            role: "system",
            content: "You are an expert in writing incident reports for CNCS. Generate formal, accurate reports.",
          },
          { role: "user", content: reportPrompt },
        ],
      });

      const reportContent = response.choices[0].message.content;

      // Guardar relatório
      const report = await createReport({
        organizationId: incident.organizationId,
        title: `Relatório de Incidente: ${incident.title}`,
        type: "INCIDENT",
        content: reportContent,
        status: "DRAFT",
      });

      return {
        reportId: report.id,
        content: reportContent,
      };
    }),
});
```

**Critério de Aceitação:**
- [ ] Procedures compilam sem erros
- [ ] Incidentes são classificados automaticamente
- [ ] Prazos de reporte são calculados
- [ ] Relatórios para CNCS são gerados
- [ ] Notificações funcionam

## 5.2 Frontend - Interface de Gestão de Incidentes

### 5.2.1 Criar Página de Gestão de Incidentes

Arquivo: `client/src/pages/IncidentManagement.tsx`

```typescript
import React, { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertCircle, Clock, CheckCircle } from "lucide-react";
import { trpc } from "@/lib/trpc";

interface Incident {
  id: number;
  title: string;
  description: string;
  type: string;
  severity: "BAIXA" | "MÉDIA" | "ALTA" | "CRÍTICA";
  status: "REPORTED" | "INVESTIGATING" | "CONTAINED" | "RESOLVED" | "CLOSED";
  reportingDeadline: Date;
  requiresCNCSNotification: boolean;
}

export default function IncidentManagement() {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [isReportingNew, setIsReportingNew] = useState(false);
  const [newIncident, setNewIncident] = useState({
    title: "",
    description: "",
    affectedSystems: [] as string[],
    potentialImpact: "",
  });

  const reportIncidentMutation = trpc.incidentManagement.reportIncident.useMutation();
  const listIncidentsMutation = trpc.incidentManagement.listIncidents.useMutation();

  const handleReportIncident = async () => {
    const result = await reportIncidentMutation.mutateAsync({
      organizationId: 1,
      ...newIncident,
    });

    // Refresh incidents
    const updated = await listIncidentsMutation.mutateAsync({
      organizationId: 1,
    });

    setIncidents(updated);
    setIsReportingNew(false);
    setNewIncident({
      title: "",
      description: "",
      affectedSystems: [],
      potentialImpact: "",
    });
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "CRÍTICA":
        return "destructive";
      case "ALTA":
        return "warning";
      case "MÉDIA":
        return "secondary";
      default:
        return "default";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "RESOLVED":
      case "CLOSED":
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case "INVESTIGATING":
      case "CONTAINED":
        return <Clock className="w-5 h-5 text-orange-500" />;
      default:
        return <AlertCircle className="w-5 h-5 text-destructive" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display font-bold">Gestão de Incidentes</h1>
          <p className="text-secondary-foreground mt-2">
            Registe, classifique e trate incidentes de segurança
          </p>
        </div>
        <Dialog open={isReportingNew} onOpenChange={setIsReportingNew}>
          <DialogTrigger asChild>
            <Button>
              <AlertCircle className="w-4 h-4 mr-2" />
              Reportar Incidente
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Reportar Novo Incidente</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">Título</label>
                <Input
                  placeholder="Título do incidente"
                  value={newIncident.title}
                  onChange={(e) =>
                    setNewIncident({ ...newIncident, title: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="text-sm font-medium">Descrição</label>
                <Textarea
                  placeholder="Descreva o incidente em detalhe"
                  value={newIncident.description}
                  onChange={(e) =>
                    setNewIncident({ ...newIncident, description: e.target.value })
                  }
                  rows={4}
                />
              </div>
              <div>
                <label className="text-sm font-medium">Impacto Potencial</label>
                <Textarea
                  placeholder="Descreva o impacto potencial"
                  value={newIncident.potentialImpact}
                  onChange={(e) =>
                    setNewIncident({
                      ...newIncident,
                      potentialImpact: e.target.value,
                    })
                  }
                  rows={3}
                />
              </div>
              <Button
                onClick={handleReportIncident}
                disabled={reportIncidentMutation.isPending}
                className="w-full"
              >
                Reportar Incidente
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Incidents List */}
      <Card>
        <CardHeader>
          <CardTitle>Incidentes Recentes</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {incidents.map((incident) => (
            <div
              key={incident.id}
              className="flex items-start gap-4 p-4 border border-border rounded-lg"
            >
              {getStatusIcon(incident.status)}
              <div className="flex-1">
                <p className="font-medium">{incident.title}</p>
                <p className="text-sm text-secondary-foreground mt-1">
                  {incident.description}
                </p>
                <div className="flex gap-2 mt-2">
                  <Badge variant={getSeverityColor(incident.severity)}>
                    {incident.severity}
                  </Badge>
                  <Badge variant="outline">{incident.type}</Badge>
                  <Badge variant="secondary">{incident.status}</Badge>
                  {incident.requiresCNCSNotification && (
                    <Badge variant="destructive">CNCS</Badge>
                  )}
                </div>
                <p className="text-xs text-secondary-foreground mt-2">
                  Prazo: {new Date(incident.reportingDeadline).toLocaleString("pt-PT")}
                </p>
              </div>
              <Button variant="outline" size="sm">
                Ver Detalhes
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
```

**Critério de Aceitação:**
- [ ] Página de gestão de incidentes renderiza
- [ ] Novos incidentes podem ser reportados
- [ ] Incidentes são classificados automaticamente
- [ ] Prazos são exibidos
- [ ] Status pode ser atualizado
- [ ] Interface é responsiva

## 5.3 Checklist de Conclusão da Fase 5

- [ ] Schema de incidentes criado
- [ ] Procedures tRPC para gestão de incidentes implementadas
- [ ] Classificação automática de incidentes funciona
- [ ] Geração de relatórios para CNCS funciona
- [ ] Página de gestão de incidentes completa
- [ ] Notificações funcionam
- [ ] Testes passam
- [ ] Documentação atualizada

---

# FASE 6: Gestão de Fornecedores

**Duração Estimada:** 4-5 semanas  
**Objetivo:** Implementar gestão automatizada de fornecedores com questionários e análise de risco

## 6.1 Backend - Gestão de Fornecedores

### 6.1.1 Criar Schema e Procedures

Arquivo: `drizzle/schema.ts` (adicionar tabelas de fornecedores)

```typescript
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

export const supplierAssessments = mysqlTable("supplier_assessments", {
  id: int("id").autoincrement().primaryKey(),
  supplierId: int("supplierId").notNull().references(() => suppliers.id, { onDelete: "cascade" }),
  organizationId: int("organizationId").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  questionnaire: text("questionnaire"),
  responses: text("responses"),
  riskScore: int("riskScore"),
  analysis: text("analysis"),
  status: mysqlEnum("status", ["PENDING", "IN_PROGRESS", "COMPLETED", "EXPIRED"]).default("PENDING"),
  sentDate: timestamp("sentDate"),
  completedDate: timestamp("completedDate"),
  expiryDate: timestamp("expiryDate"),
  createdAt: timestamp("createdAt").defaultNow(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow(),
});
```

### 6.1.2 Criar Procedures tRPC

Arquivo: `server/routers/supplierManagement.ts`

```typescript
import { protectedProcedure, router } from "../_core/trpc";
import { z } from "zod";
import { invokeLLM } from "../_core/llm";

export const supplierManagementRouter = router({
  // Adicionar fornecedor
  addSupplier: protectedProcedure
    .input(
      z.object({
        organizationId: z.number(),
        name: z.string(),
        serviceType: z.string(),
        contactEmail: z.string().email(),
        contactPerson: z.string(),
        riskLevel: z.enum(["BAIXO", "MÉDIO", "ALTO"]),
      })
    )
    .mutation(async ({ input }) => {
      const supplier = await createSupplier({
        organizationId: input.organizationId,
        name: input.name,
        serviceType: input.serviceType,
        contactEmail: input.contactEmail,
        contactPerson: input.contactPerson,
        riskLevel: input.riskLevel,
      });

      return { supplierId: supplier.id, success: true };
    }),

  // Gerar questionário personalizado
  generateQuestionnaire: protectedProcedure
    .input(
      z.object({
        supplierId: z.number(),
        serviceType: z.string(),
        riskLevel: z.enum(["BAIXO", "MÉDIO", "ALTO"]),
      })
    )
    .mutation(async ({ input }) => {
      const prompt = `
        Gere um questionário de avaliação de segurança para o seguinte fornecedor:
        
        Tipo de Serviço: ${input.serviceType}
        Nível de Risco: ${input.riskLevel}
        
        O questionário deve:
        1. Ter 15-25 perguntas
        2. Cobrir áreas críticas de segurança relevantes para o tipo de serviço
        3. Ser compreensível para fornecedores não-técnicos
        4. Incluir perguntas sobre conformidade, controles e incidentes
        5. Estar em conformidade com o DL 125/2025
        6. Ser estruturado em categorias (Governança, Técnico, Operacional, Incidentes)
      `;

      const response = await invokeLLM({
        messages: [
          {
            role: "system",
            content: "You are an expert in supplier security assessments. Generate practical questionnaires.",
          },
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
                      category: { type: "string" },
                      type: {
                        type: "string",
                        enum: ["YES_NO", "MULTIPLE_CHOICE", "TEXT", "RATING"],
                      },
                      options: { type: "array", items: { type: "string" } },
                      required: { type: "boolean" },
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

      // Guardar questionário
      const assessment = await createSupplierAssessment({
        supplierId: input.supplierId,
        questionnaire: JSON.stringify(questionnaire),
        status: "PENDING",
      });

      return { assessmentId: assessment.id, questionnaire };
    }),

  // Analisar respostas do fornecedor
  analyzeSupplierResponses: protectedProcedure
    .input(
      z.object({
        assessmentId: z.number(),
        responses: z.record(z.string()),
      })
    )
    .mutation(async ({ input }) => {
      const assessment = await getSupplierAssessment(input.assessmentId);
      const questionnaire = JSON.parse(assessment.questionnaire);

      const analysisPrompt = `
        Analise as respostas do fornecedor ao questionário de segurança:
        
        Questionnaire: ${JSON.stringify(questionnaire)}
        Respostas: ${JSON.stringify(input.responses)}
        
        Forneça:
        1. Score de risco geral (0-100)
        2. Áreas de força
        3. Áreas de preocupação
        4. Recomendações de ação
        5. Nível de risco final (BAIXO, MÉDIO, ALTO)
      `;

      const response = await invokeLLM({
        messages: [
          {
            role: "system",
            content: "You are an expert in analyzing supplier security responses. Provide actionable insights.",
          },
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
                riskLevel: { type: "string", enum: ["BAIXO", "MÉDIO", "ALTO"] },
                strengths: { type: "array", items: { type: "string" } },
                concerns: { type: "array", items: { type: "string" } },
                recommendations: { type: "array", items: { type: "string" } },
              },
              required: [
                "riskScore",
                "riskLevel",
                "strengths",
                "concerns",
                "recommendations",
              ],
            },
          },
        },
      });

      const analysis = JSON.parse(response.choices[0].message.content);

      // Guardar análise
      await updateSupplierAssessment(input.assessmentId, {
        responses: JSON.stringify(input.responses),
        riskScore: analysis.riskScore,
        analysis: JSON.stringify(analysis),
        status: "COMPLETED",
        completedDate: new Date(),
      });

      // Atualizar risco do fornecedor
      await updateSupplier(assessment.supplierId, {
        riskScore: analysis.riskScore,
        riskLevel: analysis.riskLevel,
        lastAssessmentDate: new Date(),
        nextAssessmentDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 ano
      });

      return analysis;
    }),

  // Listar fornecedores
  listSuppliers: protectedProcedure
    .input(z.object({ organizationId: z.number() }))
    .query(async ({ input }) => {
      return await getSuppliers(input.organizationId);
    }),
});
```

**Critério de Aceitação:**
- [ ] Procedures compilam sem erros
- [ ] Fornecedores podem ser adicionados
- [ ] Questionários são gerados personalizados
- [ ] Respostas são analisadas
- [ ] Scores de risco são calculados

## 6.2 Frontend - Interface de Gestão de Fornecedores

### 6.2.1 Criar Página de Gestão de Fornecedores

Arquivo: `client/src/pages/SupplierManagement.tsx`

```typescript
import React, { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, TrendingDown } from "lucide-react";
import { trpc } from "@/lib/trpc";

interface Supplier {
  id: number;
  name: string;
  serviceType: string;
  riskLevel: "BAIXO" | "MÉDIO" | "ALTO";
  riskScore: number;
  status: "ACTIVE" | "INACTIVE" | "UNDER_REVIEW" | "SUSPENDED";
  lastAssessmentDate: Date;
}

export default function SupplierManagement() {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [isAddingSupplier, setIsAddingSupplier] = useState(false);
  const [newSupplier, setNewSupplier] = useState({
    name: "",
    serviceType: "",
    contactEmail: "",
    contactPerson: "",
    riskLevel: "MÉDIO" as const,
  });

  const addSupplierMutation = trpc.supplierManagement.addSupplier.useMutation();
  const generateQuestionnaireMutation = trpc.supplierManagement.generateQuestionnaire.useMutation();
  const listSuppliersMutation = trpc.supplierManagement.listSuppliers.useMutation();

  const handleAddSupplier = async () => {
    const result = await addSupplierMutation.mutateAsync({
      organizationId: 1,
      ...newSupplier,
    });

    // Gerar questionário
    await generateQuestionnaireMutation.mutateAsync({
      supplierId: result.supplierId,
      serviceType: newSupplier.serviceType,
      riskLevel: newSupplier.riskLevel,
    });

    // Refresh suppliers
    const updated = await listSuppliersMutation.mutateAsync({
      organizationId: 1,
    });

    setSuppliers(updated);
    setIsAddingSupplier(false);
    setNewSupplier({
      name: "",
      serviceType: "",
      contactEmail: "",
      contactPerson: "",
      riskLevel: "MÉDIO",
    });
  };

  const getRiskColor = (riskLevel: string) => {
    switch (riskLevel) {
      case "ALTO":
        return "destructive";
      case "MÉDIO":
        return "warning";
      default:
        return "default";
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display font-bold">Gestão de Fornecedores</h1>
          <p className="text-secondary-foreground mt-2">
            Avalie e monitore a segurança dos seus fornecedores
          </p>
        </div>
        <Dialog open={isAddingSupplier} onOpenChange={setIsAddingSupplier}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Adicionar Fornecedor
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Adicionar Novo Fornecedor</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">Nome</label>
                <Input
                  placeholder="Nome do fornecedor"
                  value={newSupplier.name}
                  onChange={(e) =>
                    setNewSupplier({ ...newSupplier, name: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="text-sm font-medium">Tipo de Serviço</label>
                <Input
                  placeholder="Ex: Cloud Storage, Email, etc."
                  value={newSupplier.serviceType}
                  onChange={(e) =>
                    setNewSupplier({ ...newSupplier, serviceType: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="text-sm font-medium">Email de Contacto</label>
                <Input
                  type="email"
                  placeholder="email@supplier.com"
                  value={newSupplier.contactEmail}
                  onChange={(e) =>
                    setNewSupplier({ ...newSupplier, contactEmail: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="text-sm font-medium">Pessoa de Contacto</label>
                <Input
                  placeholder="Nome da pessoa"
                  value={newSupplier.contactPerson}
                  onChange={(e) =>
                    setNewSupplier({
                      ...newSupplier,
                      contactPerson: e.target.value,
                    })
                  }
                />
              </div>
              <div>
                <label className="text-sm font-medium">Nível de Risco Inicial</label>
                <Select
                  value={newSupplier.riskLevel}
                  onValueChange={(value) =>
                    setNewSupplier({
                      ...newSupplier,
                      riskLevel: value as any,
                    })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="BAIXO">Baixo</SelectItem>
                    <SelectItem value="MÉDIO">Médio</SelectItem>
                    <SelectItem value="ALTO">Alto</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button
                onClick={handleAddSupplier}
                disabled={addSupplierMutation.isPending}
                className="w-full"
              >
                Adicionar Fornecedor
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Suppliers List */}
      <Card>
        <CardHeader>
          <CardTitle>Fornecedores</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {suppliers.map((supplier) => (
            <div
              key={supplier.id}
              className="flex items-start gap-4 p-4 border border-border rounded-lg"
            >
              <div className="flex-1">
                <p className="font-medium">{supplier.name}</p>
                <p className="text-sm text-secondary-foreground">
                  {supplier.serviceType}
                </p>
                <div className="flex gap-2 mt-2">
                  <Badge variant={getRiskColor(supplier.riskLevel)}>
                    {supplier.riskLevel}
                  </Badge>
                  <Badge variant="outline">Score: {supplier.riskScore}</Badge>
                  <Badge variant="secondary">{supplier.status}</Badge>
                </div>
                <p className="text-xs text-secondary-foreground mt-2">
                  Última avaliação:{" "}
                  {supplier.lastAssessmentDate
                    ? new Date(supplier.lastAssessmentDate).toLocaleDateString("pt-PT")
                    : "Nunca"}
                </p>
              </div>
              <Button variant="outline" size="sm">
                <TrendingDown className="w-4 h-4 mr-2" />
                Reavaliar
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
```

**Critério de Aceitação:**
- [ ] Página de gestão de fornecedores renderiza
- [ ] Fornecedores podem ser adicionados
- [ ] Questionários são gerados e enviados
- [ ] Respostas podem ser registadas
- [ ] Scores de risco são calculados e exibidos
- [ ] Interface é responsiva

## 6.3 Checklist de Conclusão da Fase 6

- [ ] Schema de fornecedores criado
- [ ] Procedures tRPC para gestão de fornecedores implementadas
- [ ] Geração de questionários personalizado funciona
- [ ] Análise de respostas funciona
- [ ] Página de gestão de fornecedores completa
- [ ] Scores de risco são calculados
- [ ] Testes passam
- [ ] Documentação atualizada

---

# FASE 7: Dashboard Executivo

**Duração Estimada:** 4-5 semanas  
**Objetivo:** Implementar dashboard com KPIs, análise preditiva e formação obrigatória

## 7.1 Backend - Agregação de Dados e KPIs

### 7.1.1 Criar Procedures para Dashboard

Arquivo: `server/routers/dashboard.ts`

```typescript
import { protectedProcedure, router } from "../_core/trpc";
import { z } from "zod";

export const dashboardRouter = router({
  // Obter KPIs gerais
  getKPIs: protectedProcedure
    .input(z.object({ organizationId: z.number() }))
    .query(async ({ input }) => {
      const risks = await getRisks(input.organizationId);
      const incidents = await getIncidents(input.organizationId);
      const suppliers = await getSuppliers(input.organizationId);
      const policies = await getPolicies(input.organizationId);

      const criticalRisks = risks.filter((r) => r.severity === "CRÍTICA").length;
      const openIncidents = incidents.filter((i) => i.status !== "CLOSED").length;
      const highRiskSuppliers = suppliers.filter((s) => s.riskLevel === "ALTO").length;
      const activePolicies = policies.filter((p) => p.status === "ACTIVE").length;

      return {
        totalRisks: risks.length,
        criticalRisks,
        totalIncidents: incidents.length,
        openIncidents,
        totalSuppliers: suppliers.length,
        highRiskSuppliers,
        totalPolicies: policies.length,
        activePolicies,
        complianceScore: calculateComplianceScore(risks, incidents, policies),
      };
    }),

  // Obter tendências de risco
  getRiskTrends: protectedProcedure
    .input(z.object({ organizationId: z.number(), days: z.number().default(30) }))
    .query(async ({ input }) => {
      // Obter dados históricos de riscos
      const risks = await getRisksHistory(input.organizationId, input.days);

      // Agrupar por data
      const trends = groupByDate(risks);

      return trends;
    }),

  // Obter recomendações
  getRecommendations: protectedProcedure
    .input(z.object({ organizationId: z.number() }))
    .query(async ({ input }) => {
      const risks = await getRisks(input.organizationId);
      const incidents = await getIncidents(input.organizationId);
      const suppliers = await getSuppliers(input.organizationId);

      const recommendations: string[] = [];

      // Recomendações baseadas em riscos críticos
      const criticalRisks = risks.filter((r) => r.severity === "CRÍTICA");
      if (criticalRisks.length > 0) {
        recommendations.push(
          `Existem ${criticalRisks.length} riscos críticos que requerem atenção imediata`
        );
      }

      // Recomendações baseadas em incidentes
      const unresolvedIncidents = incidents.filter(
        (i) => i.status !== "RESOLVED" && i.status !== "CLOSED"
      );
      if (unresolvedIncidents.length > 0) {
        recommendations.push(
          `${unresolvedIncidents.length} incidentes ainda não foram resolvidos`
        );
      }

      // Recomendações baseadas em fornecedores
      const highRiskSuppliers = suppliers.filter((s) => s.riskLevel === "ALTO");
      if (highRiskSuppliers.length > 0) {
        recommendations.push(
          `Existem ${highRiskSuppliers.length} fornecedores com risco elevado`
        );
      }

      return recommendations;
    }),
});

function calculateComplianceScore(risks: any[], incidents: any[], policies: any[]): number {
  // Score baseado em:
  // - Número de riscos críticos (impacto negativo)
  // - Número de incidentes abertos (impacto negativo)
  // - Número de políticas ativas (impacto positivo)

  let score = 100;

  // Penalidade por riscos críticos
  const criticalRisks = risks.filter((r) => r.severity === "CRÍTICA").length;
  score -= criticalRisks * 10;

  // Penalidade por incidentes abertos
  const openIncidents = incidents.filter((i) => i.status !== "CLOSED").length;
  score -= openIncidents * 5;

  // Bónus por políticas ativas
  const activePolicies = policies.filter((p) => p.status === "ACTIVE").length;
  score += activePolicies * 2;

  return Math.max(0, Math.min(100, score));
}
```

**Critério de Aceitação:**
- [ ] KPIs são calculados corretamente
- [ ] Tendências de risco são agregadas
- [ ] Recomendações são geradas
- [ ] Compliance score é calculado

## 7.2 Frontend - Dashboard Executivo

### 7.2.1 Criar Página de Dashboard

Arquivo: `client/src/pages/Dashboard.tsx`

```typescript
import React, { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from "recharts";
import { AlertTriangle, TrendingUp, Users, FileText } from "lucide-react";
import { trpc } from "@/lib/trpc";

export default function Dashboard() {
  const [kpis, setKpis] = useState<any>(null);
  const [trends, setTrends] = useState<any[]>([]);
  const [recommendations, setRecommendations] = useState<string[]>([]);

  const kpisMutation = trpc.dashboard.getKPIs.useMutation();
  const trendsMutation = trpc.dashboard.getRiskTrends.useMutation();
  const recommendationsMutation = trpc.dashboard.getRecommendations.useMutation();

  useEffect(() => {
    const loadData = async () => {
      const kpisResult = await kpisMutation.mutateAsync({
        organizationId: 1,
      });
      setKpis(kpisResult);

      const trendsResult = await trendsMutation.mutateAsync({
        organizationId: 1,
        days: 30,
      });
      setTrends(trendsResult);

      const recsResult = await recommendationsMutation.mutateAsync({
        organizationId: 1,
      });
      setRecommendations(recsResult);
    };

    loadData();
  }, []);

  if (!kpis) {
    return <div>Carregando...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-display font-bold">Dashboard Executivo</h1>
        <p className="text-secondary-foreground mt-2">
          Visão geral da conformidade e segurança da sua organização
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-secondary-foreground">Score de Conformidade</p>
                <p className="text-3xl font-bold text-primary">{kpis.complianceScore}%</p>
              </div>
              <TrendingUp className="w-8 h-8 text-primary opacity-50" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-secondary-foreground">Riscos Críticos</p>
                <p className="text-3xl font-bold text-destructive">
                  {kpis.criticalRisks}
                </p>
              </div>
              <AlertTriangle className="w-8 h-8 text-destructive opacity-50" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-secondary-foreground">Incidentes Abertos</p>
                <p className="text-3xl font-bold text-orange-500">
                  {kpis.openIncidents}
                </p>
              </div>
              <AlertTriangle className="w-8 h-8 text-orange-500 opacity-50" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-secondary-foreground">Fornecedores Alto Risco</p>
                <p className="text-3xl font-bold text-yellow-500">
                  {kpis.highRiskSuppliers}
                </p>
              </div>
              <Users className="w-8 h-8 text-yellow-500 opacity-50" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Risk Trends */}
        <Card>
          <CardHeader>
            <CardTitle>Tendências de Risco (30 dias)</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={trends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="totalRisks" stroke="#3B82F6" />
                <Line type="monotone" dataKey="criticalRisks" stroke="#EF4444" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Compliance Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle>Composição da Conformidade</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={[kpis]}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="activePolicies" fill="#10B981" name="Políticas Ativas" />
                <Bar dataKey="criticalRisks" fill="#EF4444" name="Riscos Críticos" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle>Recomendações</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {recommendations.map((rec, idx) => (
            <div key={idx} className="flex items-start gap-3 p-3 bg-secondary rounded-lg">
              <AlertTriangle className="w-5 h-5 text-orange-500 flex-shrink-0 mt-0.5" />
              <p className="text-sm">{rec}</p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
```

**Critério de Aceitação:**
- [ ] Dashboard renderiza sem erros
- [ ] KPIs são exibidos corretamente
- [ ] Gráficos mostram dados
- [ ] Recomendações são listadas
- [ ] Interface é responsiva

## 7.3 Módulo de Formação Obrigatória

### 7.3.1 Criar Página de Formação

Arquivo: `client/src/pages/Training.tsx`

```typescript
import React, { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import
