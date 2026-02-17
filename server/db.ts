import { eq, and, desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import * as schema from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

/**
 * Lazily create the drizzle instance so local tooling can run without a DB.
 */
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

// ============================================================================
// USER HELPERS
// ============================================================================

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(schema.users)
    .where(eq(schema.users.openId, openId))
    .limit(1);

  return result[0];
}

export async function upsertUser(user: schema.InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: schema.InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "admin";
      updateSet.role = "admin";
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db
      .insert(schema.users)
      .values(values)
      .onDuplicateKeyUpdate({
        set: updateSet,
      });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

// ============================================================================
// ORGANIZATION HELPERS
// ============================================================================

export async function getOrganizationByUserId(userId: number) {
  const db = await getDb();
  if (!db) return null;

  const result = await db
    .select()
    .from(schema.organizations)
    .where(eq(schema.organizations.userId, userId))
    .limit(1);

  return result[0] || null;
}

export async function getOrganizationById(id: number) {
  const db = await getDb();
  if (!db) return null;

  const result = await db
    .select()
    .from(schema.organizations)
    .where(eq(schema.organizations.id, id))
    .limit(1);

  return result[0] || null;
}

export async function createOrganization(
  data: schema.InsertOrganization
): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(schema.organizations).values(data);
  return result[0].insertId;
}

export async function updateOrganization(
  id: number,
  data: Partial<schema.InsertOrganization>
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .update(schema.organizations)
    .set(data)
    .where(eq(schema.organizations.id, id));
}

// ============================================================================
// ONBOARDING HELPERS
// ============================================================================

export async function saveOnboardingResponse(
  data: schema.InsertOnboardingResponse
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(schema.onboardingResponses).values(data);
}

export async function getOnboardingResponses(organizationId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(schema.onboardingResponses)
    .where(eq(schema.onboardingResponses.organizationId, organizationId));
}

// ============================================================================
// POLICY HELPERS
// ============================================================================

export async function createPolicy(data: schema.InsertPolicy): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(schema.policies).values(data);
  return result[0].insertId;
}

export async function getPolicies(organizationId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(schema.policies)
    .where(eq(schema.policies.organizationId, organizationId))
    .orderBy(desc(schema.policies.createdAt));
}

export async function getPolicyById(id: number) {
  const db = await getDb();
  if (!db) return null;

  const result = await db
    .select()
    .from(schema.policies)
    .where(eq(schema.policies.id, id))
    .limit(1);

  return result[0] || null;
}

export async function updatePolicy(
  id: number,
  data: Partial<schema.InsertPolicy>
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(schema.policies).set(data).where(eq(schema.policies.id, id));
}

// ============================================================================
// GAP ANALYSIS HELPERS
// ============================================================================

export async function createGapAnalysisResult(
  data: schema.InsertGapAnalysisResult
): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(schema.gapAnalysisResults).values(data);
  return result[0].insertId;
}

export async function getGapAnalysisResults(organizationId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(schema.gapAnalysisResults)
    .where(eq(schema.gapAnalysisResults.organizationId, organizationId))
    .orderBy(desc(schema.gapAnalysisResults.analysisDate));
}

export async function getGapAnalysisResultById(id: number) {
  const db = await getDb();
  if (!db) return null;

  const result = await db
    .select()
    .from(schema.gapAnalysisResults)
    .where(eq(schema.gapAnalysisResults.id, id))
    .limit(1);

  return result[0] || null;
}

// ============================================================================
// RISK HELPERS
// ============================================================================

export async function createRisk(data: schema.InsertRisk): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(schema.risks).values(data);
  return result[0].insertId;
}

export async function getRisks(organizationId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(schema.risks)
    .where(eq(schema.risks.organizationId, organizationId))
    .orderBy(desc(schema.risks.createdAt));
}

export async function getRiskById(id: number) {
  const db = await getDb();
  if (!db) return null;

  const result = await db
    .select()
    .from(schema.risks)
    .where(eq(schema.risks.id, id))
    .limit(1);

  return result[0] || null;
}

export async function updateRisk(id: number, data: Partial<schema.InsertRisk>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(schema.risks).set(data).where(eq(schema.risks.id, id));
}

// ============================================================================
// INCIDENT HELPERS
// ============================================================================

export async function createIncident(
  data: schema.InsertIncident
): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(schema.incidents).values(data);
  return result[0].insertId;
}

export async function getIncidents(organizationId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(schema.incidents)
    .where(eq(schema.incidents.organizationId, organizationId))
    .orderBy(desc(schema.incidents.createdAt));
}

export async function getIncidentById(id: number) {
  const db = await getDb();
  if (!db) return null;

  const result = await db
    .select()
    .from(schema.incidents)
    .where(eq(schema.incidents.id, id))
    .limit(1);

  return result[0] || null;
}

export async function updateIncident(
  id: number,
  data: Partial<schema.InsertIncident>
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .update(schema.incidents)
    .set(data)
    .where(eq(schema.incidents.id, id));
}

// ============================================================================
// SUPPLIER HELPERS
// ============================================================================

export async function createSupplier(
  data: schema.InsertSupplier
): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(schema.suppliers).values(data);
  return result[0].insertId;
}

export async function getSuppliers(organizationId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(schema.suppliers)
    .where(eq(schema.suppliers.organizationId, organizationId))
    .orderBy(desc(schema.suppliers.createdAt));
}

export async function getSupplierById(id: number) {
  const db = await getDb();
  if (!db) return null;

  const result = await db
    .select()
    .from(schema.suppliers)
    .where(eq(schema.suppliers.id, id))
    .limit(1);

  return result[0] || null;
}

export async function updateSupplier(
  id: number,
  data: Partial<schema.InsertSupplier>
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .update(schema.suppliers)
    .set(data)
    .where(eq(schema.suppliers.id, id));
}

// ============================================================================
// SUPPLIER ASSESSMENT HELPERS
// ============================================================================

export async function createSupplierAssessment(
  data: schema.InsertSupplierAssessment
): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(schema.supplierAssessments).values(data);
  return result[0].insertId;
}

export async function getSupplierAssessments(supplierId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(schema.supplierAssessments)
    .where(eq(schema.supplierAssessments.supplierId, supplierId))
    .orderBy(desc(schema.supplierAssessments.createdAt));
}

export async function getSupplierAssessmentById(id: number) {
  const db = await getDb();
  if (!db) return null;

  const result = await db
    .select()
    .from(schema.supplierAssessments)
    .where(eq(schema.supplierAssessments.id, id))
    .limit(1);

  return result[0] || null;
}

export async function updateSupplierAssessment(
  id: number,
  data: Partial<schema.InsertSupplierAssessment>
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .update(schema.supplierAssessments)
    .set(data)
    .where(eq(schema.supplierAssessments.id, id));
}

// ============================================================================
// REPORT HELPERS
// ============================================================================

export async function createReport(data: schema.InsertReport): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(schema.reports).values(data);
  return result[0].insertId;
}

export async function getReports(organizationId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(schema.reports)
    .where(eq(schema.reports.organizationId, organizationId))
    .orderBy(desc(schema.reports.createdAt));
}

export async function getReportById(id: number) {
  const db = await getDb();
  if (!db) return null;

  const result = await db
    .select()
    .from(schema.reports)
    .where(eq(schema.reports.id, id))
    .limit(1);

  return result[0] || null;
}

export async function updateReport(
  id: number,
  data: Partial<schema.InsertReport>
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(schema.reports).set(data).where(eq(schema.reports.id, id));
}

// ============================================================================
// TRAINING MODULE HELPERS
// ============================================================================

export async function createTrainingModule(
  data: schema.InsertTrainingModule
): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(schema.trainingModules).values(data);
  return result[0].insertId;
}

export async function getTrainingModules(organizationId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(schema.trainingModules)
    .where(eq(schema.trainingModules.organizationId, organizationId))
    .orderBy(desc(schema.trainingModules.createdAt));
}

export async function getTrainingModuleById(id: number) {
  const db = await getDb();
  if (!db) return null;

  const result = await db
    .select()
    .from(schema.trainingModules)
    .where(eq(schema.trainingModules.id, id))
    .limit(1);

  return result[0] || null;
}

export async function updateTrainingModule(
  id: number,
  data: Partial<schema.InsertTrainingModule>
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .update(schema.trainingModules)
    .set(data)
    .where(eq(schema.trainingModules.id, id));
}

// ============================================================================
// TRAINING COMPLETION HELPERS
// ============================================================================

export async function createTrainingCompletion(
  data: schema.InsertTrainingCompletion
): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(schema.trainingCompletions).values(data);
  return result[0].insertId;
}

export async function getTrainingCompletions(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(schema.trainingCompletions)
    .where(eq(schema.trainingCompletions.userId, userId));
}

export async function getTrainingCompletionById(id: number) {
  const db = await getDb();
  if (!db) return null;

  const result = await db
    .select()
    .from(schema.trainingCompletions)
    .where(eq(schema.trainingCompletions.id, id))
    .limit(1);

  return result[0] || null;
}


// ============================================================================
// ONBOARDING QUESTION HELPERS
// ============================================================================

export async function getOnboardingQuestions(stepNumber?: number) {
  const db = await getDb();
  if (!db) return [];

  if (stepNumber !== undefined) {
    return await db
      .select()
      .from(schema.onboardingQuestions)
      .where(eq(schema.onboardingQuestions.stepNumber, stepNumber))
      .orderBy(schema.onboardingQuestions.order);
  }

  return await db
    .select()
    .from(schema.onboardingQuestions)
    .orderBy(schema.onboardingQuestions.order);
}

export async function getOnboardingQuestionById(questionId: string) {
  const db = await getDb();
  if (!db) return null;

  const result = await db
    .select()
    .from(schema.onboardingQuestions)
    .where(eq(schema.onboardingQuestions.questionId, questionId))
    .limit(1);

  return result[0] || null;
}

export async function createOnboardingQuestion(
  data: schema.InsertOnboardingQuestion
): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(schema.onboardingQuestions).values(data);
  return result[0].insertId;
}

// ============================================================================
// ONBOARDING RESPONSE EXTENDED HELPERS
// ============================================================================

export async function getOnboardingResponseByQuestion(
  organizationId: number,
  questionId: string
) {
  const db = await getDb();
  if (!db) return null;

  const result = await db
    .select()
    .from(schema.onboardingResponses)
    .where(
      and(
        eq(schema.onboardingResponses.organizationId, organizationId),
        eq(schema.onboardingResponses.questionId, questionId)
      )
    )
    .limit(1);

  return result[0] || null;
}

export async function updateOnboardingResponse(
  organizationId: number,
  questionId: string,
  response: string
): Promise<void> {
  const db = await getDb();
  if (!db) return;

  await db
    .update(schema.onboardingResponses)
    .set({ response })
    .where(
      and(
        eq(schema.onboardingResponses.organizationId, organizationId),
        eq(schema.onboardingResponses.questionId, questionId)
      )
    );
}

// ============================================================================
// ONBOARDING CLASSIFICATION HELPERS
// ============================================================================

export async function saveOnboardingClassification(
  data: schema.InsertOnboardingClassification
): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db
    .insert(schema.onboardingClassifications)
    .values(data);
  return result[0].insertId;
}

export async function getOnboardingClassification(organizationId: number) {
  const db = await getDb();
  if (!db) return null;

  const result = await db
    .select()
    .from(schema.onboardingClassifications)
    .where(
      eq(schema.onboardingClassifications.organizationId, organizationId)
    )
    .orderBy(desc(schema.onboardingClassifications.createdAt))
    .limit(1);

  return result[0] || null;
}

export async function updateOnboardingClassification(
  organizationId: number,
  data: Partial<schema.OnboardingClassification>
): Promise<void> {
  const db = await getDb();
  if (!db) return;

  await db
    .update(schema.onboardingClassifications)
    .set(data)
    .where(
      eq(schema.onboardingClassifications.organizationId, organizationId)
    );
}

// ============================================================================
// ORGANIZATION ONBOARDING STATUS HELPERS
// ============================================================================

export async function updateOrganizationOnboardingStatus(
  organizationId: number,
  status: "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED",
  classification?: "ESSENCIAL" | "IMPORTANTE",
  classificationReason?: string,
  classificationConfidence?: number
): Promise<void> {
  const db = await getDb();
  if (!db) return;

  const updateData: any = { onboardingStatus: status };

  if (classification) {
    updateData.classification = classification;
  }
  if (classificationReason) {
    updateData.classificationReason = classificationReason;
  }
  if (classificationConfidence !== undefined) {
    updateData.classificationConfidence = classificationConfidence;
  }

  await db
    .update(schema.organizations)
    .set(updateData)
    .where(eq(schema.organizations.id, organizationId));
}
