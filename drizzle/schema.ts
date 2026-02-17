import {
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
  boolean,
  decimal,
  date,
  longtext,
} from "drizzle-orm/mysql-core";

/**
 * NIS2.PT - Complete Database Schema
 * All tables for compliance management platform
 */

// ============================================================================
// 1. AUTHENTICATION & USERS
// ============================================================================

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

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// ============================================================================
// 2. ORGANIZATIONS
// ============================================================================

export const organizations = mysqlTable("organizations", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 255 }).notNull(),
  sector: varchar("sector", { length: 100 }),
  classification: mysqlEnum("classification", ["ESSENCIAL", "IMPORTANTE", "PENDING"])
    .default("PENDING")
    .notNull(),
  classificationReason: text("classificationReason"),
  classificationConfidence: decimal("classificationConfidence", {
    precision: 3,
    scale: 2,
  }),
  onboardingStatus: mysqlEnum("onboardingStatus", [
    "NOT_STARTED",
    "IN_PROGRESS",
    "COMPLETED",
  ])
    .default("NOT_STARTED")
    .notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Organization = typeof organizations.$inferSelect;
export type InsertOrganization = typeof organizations.$inferInsert;

// ============================================================================
// 3. ONBOARDING
// ============================================================================

export const onboardingResponses = mysqlTable("onboarding_responses", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId")
    .notNull()
    .references(() => organizations.id, { onDelete: "cascade" }),
  questionId: varchar("questionId", { length: 100 }).notNull(),
  question: text("question").notNull(),
  response: text("response"),
  responseType: mysqlEnum("responseType", [
    "TEXT",
    "MULTIPLE_CHOICE",
    "YES_NO",
    "RATING",
  ])
    .default("TEXT")
    .notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type OnboardingResponse = typeof onboardingResponses.$inferSelect;
export type InsertOnboardingResponse = typeof onboardingResponses.$inferInsert;

// ============================================================================
// 4. POLICIES
// ============================================================================

export const policies = mysqlTable("policies", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId")
    .notNull()
    .references(() => organizations.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  content: longtext("content").notNull(),
  contentUrl: varchar("contentUrl", { length: 500 }),
  status: mysqlEnum("status", ["DRAFT", "REVIEW", "APPROVED", "ACTIVE", "ARCHIVED"])
    .default("DRAFT")
    .notNull(),
  type: mysqlEnum("type", ["IMPORTED", "AI_GENERATED", "MANUAL"])
    .default("MANUAL")
    .notNull(),
  generatedByAI: boolean("generatedByAI").default(false).notNull(),
  version: int("version").default(1).notNull(),
  approvedBy: int("approvedBy").references(() => users.id, { onDelete: "set null" }),
  approvedAt: timestamp("approvedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Policy = typeof policies.$inferSelect;
export type InsertPolicy = typeof policies.$inferInsert;

// ============================================================================
// 5. GAP ANALYSIS
// ============================================================================

export const gapAnalysisResults = mysqlTable("gap_analysis_results", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId")
    .notNull()
    .references(() => organizations.id, { onDelete: "cascade" }),
  policyName: varchar("policyName", { length: 255 }).notNull(),
  status: mysqlEnum("status", ["MISSING", "INCOMPLETE", "NEEDS_UPDATE", "COMPLIANT"])
    .default("MISSING")
    .notNull(),
  description: text("description"),
  severity: mysqlEnum("severity", ["CRITICAL", "HIGH", "MEDIUM", "LOW"])
    .default("MEDIUM")
    .notNull(),
  dlRequirement: varchar("dlRequirement", { length: 255 }),
  suggestedPolicyId: int("suggestedPolicyId").references(() => policies.id, {
    onDelete: "set null",
  }),
  analysisDate: timestamp("analysisDate").defaultNow().notNull(),
});

export type GapAnalysisResult = typeof gapAnalysisResults.$inferSelect;
export type InsertGapAnalysisResult = typeof gapAnalysisResults.$inferInsert;

// ============================================================================
// 6. RISKS
// ============================================================================

export const risks = mysqlTable("risks", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId")
    .notNull()
    .references(() => organizations.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  category: varchar("category", { length: 100 }),
  probability: mysqlEnum("probability", ["BAIXA", "MÉDIA", "ALTA"])
    .default("MÉDIA")
    .notNull(),
  impact: mysqlEnum("impact", ["BAIXO", "MÉDIO", "ALTO", "CRÍTICO"])
    .default("MÉDIO")
    .notNull(),
  status: mysqlEnum("status", [
    "IDENTIFIED",
    "ASSESSED",
    "MITIGATING",
    "MITIGATED",
    "ACCEPTED",
  ])
    .default("IDENTIFIED")
    .notNull(),
  treatmentStrategy: mysqlEnum("treatmentStrategy", [
    "MITIGATE",
    "ACCEPT",
    "TRANSFER",
    "AVOID",
  ])
    .default("MITIGATE")
    .notNull(),
  mitigationMeasures: text("mitigationMeasures"),
  owner: varchar("owner", { length: 255 }),
  targetDate: date("targetDate"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Risk = typeof risks.$inferSelect;
export type InsertRisk = typeof risks.$inferInsert;

// ============================================================================
// 7. INCIDENTS
// ============================================================================

export const incidents = mysqlTable("incidents", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId")
    .notNull()
    .references(() => organizations.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 255 }).notNull(),
  description: longtext("description"),
  type: varchar("type", { length: 100 }),
  severity: mysqlEnum("severity", ["BAIXA", "MÉDIA", "ALTA", "CRÍTICA"])
    .default("MÉDIA")
    .notNull(),
  status: mysqlEnum("status", [
    "REPORTED",
    "INVESTIGATING",
    "CONTAINED",
    "RESOLVED",
    "CLOSED",
  ])
    .default("REPORTED")
    .notNull(),
  affectedSystems: text("affectedSystems"),
  potentialImpact: text("potentialImpact"),
  requiresCNCSNotification: boolean("requiresCNCSNotification")
    .default(false)
    .notNull(),
  cncsNotificationDate: timestamp("cncsNotificationDate"),
  reportingDeadline: timestamp("reportingDeadline"),
  resolvedAt: timestamp("resolvedAt"),
  rootCause: text("rootCause"),
  lessonsLearned: text("lessonsLearned"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Incident = typeof incidents.$inferSelect;
export type InsertIncident = typeof incidents.$inferInsert;

// ============================================================================
// 8. SUPPLIERS
// ============================================================================

export const suppliers = mysqlTable("suppliers", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId")
    .notNull()
    .references(() => organizations.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 255 }).notNull(),
  serviceType: varchar("serviceType", { length: 100 }),
  contactEmail: varchar("contactEmail", { length: 320 }),
  contactPerson: varchar("contactPerson", { length: 255 }),
  riskLevel: mysqlEnum("riskLevel", ["BAIXO", "MÉDIO", "ALTO"])
    .default("MÉDIO")
    .notNull(),
  riskScore: int("riskScore"),
  status: mysqlEnum("status", ["ACTIVE", "INACTIVE", "UNDER_REVIEW", "SUSPENDED"])
    .default("ACTIVE")
    .notNull(),
  lastAssessmentDate: timestamp("lastAssessmentDate"),
  nextAssessmentDate: timestamp("nextAssessmentDate"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Supplier = typeof suppliers.$inferSelect;
export type InsertSupplier = typeof suppliers.$inferInsert;

// ============================================================================
// 9. SUPPLIER ASSESSMENTS
// ============================================================================

export const supplierAssessments = mysqlTable("supplier_assessments", {
  id: int("id").autoincrement().primaryKey(),
  supplierId: int("supplierId")
    .notNull()
    .references(() => suppliers.id, { onDelete: "cascade" }),
  organizationId: int("organizationId")
    .notNull()
    .references(() => organizations.id, { onDelete: "cascade" }),
  questionnaire: longtext("questionnaire"),
  responses: longtext("responses"),
  riskScore: int("riskScore"),
  analysis: longtext("analysis"),
  status: mysqlEnum("status", ["PENDING", "IN_PROGRESS", "COMPLETED", "EXPIRED"])
    .default("PENDING")
    .notNull(),
  sentDate: timestamp("sentDate"),
  completedDate: timestamp("completedDate"),
  expiryDate: timestamp("expiryDate"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type SupplierAssessment = typeof supplierAssessments.$inferSelect;
export type InsertSupplierAssessment = typeof supplierAssessments.$inferInsert;

// ============================================================================
// 10. REPORTS
// ============================================================================

export const reports = mysqlTable("reports", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId")
    .notNull()
    .references(() => organizations.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 255 }).notNull(),
  type: mysqlEnum("type", [
    "INCIDENT",
    "ANNUAL_COMPLIANCE",
    "RISK_ASSESSMENT",
    "CUSTOM",
  ])
    .default("CUSTOM")
    .notNull(),
  content: longtext("content"),
  contentUrl: varchar("contentUrl", { length: 500 }),
  status: mysqlEnum("status", ["DRAFT", "REVIEW", "APPROVED", "SUBMITTED"])
    .default("DRAFT")
    .notNull(),
  submittedToCNCS: boolean("submittedToCNCS").default(false).notNull(),
  submissionDate: timestamp("submissionDate"),
  submissionReference: varchar("submissionReference", { length: 255 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Report = typeof reports.$inferSelect;
export type InsertReport = typeof reports.$inferInsert;

// ============================================================================
// 11. TRAINING MODULES
// ============================================================================

export const trainingModules = mysqlTable("training_modules", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId")
    .notNull()
    .references(() => organizations.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  content: longtext("content"),
  contentUrl: varchar("contentUrl", { length: 500 }),
  targetAudience: mysqlEnum("targetAudience", ["ADMIN", "STAFF", "MANAGEMENT", "ALL"])
    .default("ALL")
    .notNull(),
  duration: int("duration"),
  status: mysqlEnum("status", ["DRAFT", "ACTIVE", "ARCHIVED"])
    .default("DRAFT")
    .notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type TrainingModule = typeof trainingModules.$inferSelect;
export type InsertTrainingModule = typeof trainingModules.$inferInsert;

// ============================================================================
// 12. TRAINING COMPLETIONS
// ============================================================================

export const trainingCompletions = mysqlTable("training_completions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  trainingModuleId: int("trainingModuleId")
    .notNull()
    .references(() => trainingModules.id, { onDelete: "cascade" }),
  completedAt: timestamp("completedAt"),
  score: int("score"),
  certificateUrl: varchar("certificateUrl", { length: 500 }),
});

export type TrainingCompletion = typeof trainingCompletions.$inferSelect;
export type InsertTrainingCompletion = typeof trainingCompletions.$inferInsert;

// ============================================================================
// 13. ONBOARDING QUESTIONS (Dynamic Questionnaire)
// ============================================================================

export const onboardingQuestions = mysqlTable("onboarding_questions", {
  id: int("id").autoincrement().primaryKey(),
  questionId: varchar("questionId", { length: 100 }).notNull().unique(),
  stepNumber: int("stepNumber").notNull(),
  category: varchar("category", { length: 100 }).notNull(),
  question: text("question").notNull(),
  description: text("description"),
  questionType: mysqlEnum("questionType", [
    "TEXT",
    "MULTIPLE_CHOICE",
    "YES_NO",
    "RATING",
    "TEXTAREA",
  ])
    .default("TEXT")
    .notNull(),
  options: longtext("options"), // JSON array of options
  required: boolean("required").default(true).notNull(),
  helpText: text("helpText"),
  order: int("order").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type OnboardingQuestion = typeof onboardingQuestions.$inferSelect;
export type InsertOnboardingQuestion = typeof onboardingQuestions.$inferInsert;

// ============================================================================
// 14. ONBOARDING LOGIC (Conditional Flow)
// ============================================================================

export const onboardingLogic = mysqlTable("onboarding_logic", {
  id: int("id").autoincrement().primaryKey(),
  fromQuestionId: varchar("fromQuestionId", { length: 100 }).notNull(),
  toQuestionId: varchar("toQuestionId", { length: 100 }).notNull(),
  condition: varchar("condition", { length: 255 }).notNull(), // e.g., "answer_equals_yes", "answer_contains_energy"
  conditionValue: text("conditionValue"), // The value to match
  order: int("order").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type OnboardingLogicRule = typeof onboardingLogic.$inferSelect;
export type InsertOnboardingLogicRule = typeof onboardingLogic.$inferInsert;

// ============================================================================
// 15. ONBOARDING CLASSIFICATION RESULTS
// ============================================================================

export const onboardingClassifications = mysqlTable(
  "onboarding_classifications",
  {
    id: int("id").autoincrement().primaryKey(),
    organizationId: int("organizationId")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    classification: mysqlEnum("classification", ["ESSENCIAL", "IMPORTANTE"])
      .notNull(),
    confidence: decimal("confidence", { precision: 3, scale: 2 }).notNull(),
    reasoning: text("reasoning"),
    sectorAnalysis: text("sectorAnalysis"),
    riskLevel: mysqlEnum("riskLevel", ["BAIXO", "MEDIO", "ALTO"])
      .default("MEDIO")
      .notNull(),
    recommendedActions: longtext("recommendedActions"), // JSON array
    aiModel: varchar("aiModel", { length: 100 }),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  }
);

export type OnboardingClassification =
  typeof onboardingClassifications.$inferSelect;
export type InsertOnboardingClassification =
  typeof onboardingClassifications.$inferInsert;
