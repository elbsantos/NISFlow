CREATE TABLE `gap_analysis_results` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` int NOT NULL,
	`policyName` varchar(255) NOT NULL,
	`status` enum('MISSING','INCOMPLETE','NEEDS_UPDATE','COMPLIANT') NOT NULL DEFAULT 'MISSING',
	`description` text,
	`severity` enum('CRITICAL','HIGH','MEDIUM','LOW') NOT NULL DEFAULT 'MEDIUM',
	`dlRequirement` varchar(255),
	`suggestedPolicyId` int,
	`analysisDate` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `gap_analysis_results_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `incidents` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` int NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` longtext,
	`type` varchar(100),
	`severity` enum('BAIXA','MÉDIA','ALTA','CRÍTICA') NOT NULL DEFAULT 'MÉDIA',
	`status` enum('REPORTED','INVESTIGATING','CONTAINED','RESOLVED','CLOSED') NOT NULL DEFAULT 'REPORTED',
	`affectedSystems` text,
	`potentialImpact` text,
	`requiresCNCSNotification` boolean NOT NULL DEFAULT false,
	`cncsNotificationDate` timestamp,
	`reportingDeadline` timestamp,
	`resolvedAt` timestamp,
	`rootCause` text,
	`lessonsLearned` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `incidents_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `onboarding_responses` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` int NOT NULL,
	`questionId` varchar(100) NOT NULL,
	`question` text NOT NULL,
	`response` text,
	`responseType` enum('TEXT','MULTIPLE_CHOICE','YES_NO','RATING') NOT NULL DEFAULT 'TEXT',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `onboarding_responses_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `organizations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`sector` varchar(100),
	`classification` enum('ESSENCIAL','IMPORTANTE','PENDING') NOT NULL DEFAULT 'PENDING',
	`classificationReason` text,
	`classificationConfidence` decimal(3,2),
	`onboardingStatus` enum('NOT_STARTED','IN_PROGRESS','COMPLETED') NOT NULL DEFAULT 'NOT_STARTED',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `organizations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `policies` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`content` longtext NOT NULL,
	`contentUrl` varchar(500),
	`status` enum('DRAFT','REVIEW','APPROVED','ACTIVE','ARCHIVED') NOT NULL DEFAULT 'DRAFT',
	`type` enum('IMPORTED','AI_GENERATED','MANUAL') NOT NULL DEFAULT 'MANUAL',
	`generatedByAI` boolean NOT NULL DEFAULT false,
	`version` int NOT NULL DEFAULT 1,
	`approvedBy` int,
	`approvedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `policies_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `reports` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` int NOT NULL,
	`title` varchar(255) NOT NULL,
	`type` enum('INCIDENT','ANNUAL_COMPLIANCE','RISK_ASSESSMENT','CUSTOM') NOT NULL DEFAULT 'CUSTOM',
	`content` longtext,
	`contentUrl` varchar(500),
	`status` enum('DRAFT','REVIEW','APPROVED','SUBMITTED') NOT NULL DEFAULT 'DRAFT',
	`submittedToCNCS` boolean NOT NULL DEFAULT false,
	`submissionDate` timestamp,
	`submissionReference` varchar(255),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `reports_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `risks` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`category` varchar(100),
	`probability` enum('BAIXA','MÉDIA','ALTA') NOT NULL DEFAULT 'MÉDIA',
	`impact` enum('BAIXO','MÉDIO','ALTO','CRÍTICO') NOT NULL DEFAULT 'MÉDIO',
	`status` enum('IDENTIFIED','ASSESSED','MITIGATING','MITIGATED','ACCEPTED') NOT NULL DEFAULT 'IDENTIFIED',
	`treatmentStrategy` enum('MITIGATE','ACCEPT','TRANSFER','AVOID') NOT NULL DEFAULT 'MITIGATE',
	`mitigationMeasures` text,
	`owner` varchar(255),
	`targetDate` date,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `risks_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `supplier_assessments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`supplierId` int NOT NULL,
	`organizationId` int NOT NULL,
	`questionnaire` longtext,
	`responses` longtext,
	`riskScore` int,
	`analysis` longtext,
	`status` enum('PENDING','IN_PROGRESS','COMPLETED','EXPIRED') NOT NULL DEFAULT 'PENDING',
	`sentDate` timestamp,
	`completedDate` timestamp,
	`expiryDate` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `supplier_assessments_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `suppliers` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`serviceType` varchar(100),
	`contactEmail` varchar(320),
	`contactPerson` varchar(255),
	`riskLevel` enum('BAIXO','MÉDIO','ALTO') NOT NULL DEFAULT 'MÉDIO',
	`riskScore` int,
	`status` enum('ACTIVE','INACTIVE','UNDER_REVIEW','SUSPENDED') NOT NULL DEFAULT 'ACTIVE',
	`lastAssessmentDate` timestamp,
	`nextAssessmentDate` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `suppliers_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `training_completions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`trainingModuleId` int NOT NULL,
	`completedAt` timestamp,
	`score` int,
	`certificateUrl` varchar(500),
	CONSTRAINT `training_completions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `training_modules` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` int NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text,
	`content` longtext,
	`contentUrl` varchar(500),
	`targetAudience` enum('ADMIN','STAFF','MANAGEMENT','ALL') NOT NULL DEFAULT 'ALL',
	`duration` int,
	`status` enum('DRAFT','ACTIVE','ARCHIVED') NOT NULL DEFAULT 'DRAFT',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `training_modules_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `gap_analysis_results` ADD CONSTRAINT `gap_analysis_results_organizationId_organizations_id_fk` FOREIGN KEY (`organizationId`) REFERENCES `organizations`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `gap_analysis_results` ADD CONSTRAINT `gap_analysis_results_suggestedPolicyId_policies_id_fk` FOREIGN KEY (`suggestedPolicyId`) REFERENCES `policies`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `incidents` ADD CONSTRAINT `incidents_organizationId_organizations_id_fk` FOREIGN KEY (`organizationId`) REFERENCES `organizations`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `onboarding_responses` ADD CONSTRAINT `onboarding_responses_organizationId_organizations_id_fk` FOREIGN KEY (`organizationId`) REFERENCES `organizations`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `organizations` ADD CONSTRAINT `organizations_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `policies` ADD CONSTRAINT `policies_organizationId_organizations_id_fk` FOREIGN KEY (`organizationId`) REFERENCES `organizations`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `policies` ADD CONSTRAINT `policies_approvedBy_users_id_fk` FOREIGN KEY (`approvedBy`) REFERENCES `users`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `reports` ADD CONSTRAINT `reports_organizationId_organizations_id_fk` FOREIGN KEY (`organizationId`) REFERENCES `organizations`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `risks` ADD CONSTRAINT `risks_organizationId_organizations_id_fk` FOREIGN KEY (`organizationId`) REFERENCES `organizations`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `supplier_assessments` ADD CONSTRAINT `supplier_assessments_supplierId_suppliers_id_fk` FOREIGN KEY (`supplierId`) REFERENCES `suppliers`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `supplier_assessments` ADD CONSTRAINT `supplier_assessments_organizationId_organizations_id_fk` FOREIGN KEY (`organizationId`) REFERENCES `organizations`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `suppliers` ADD CONSTRAINT `suppliers_organizationId_organizations_id_fk` FOREIGN KEY (`organizationId`) REFERENCES `organizations`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `training_completions` ADD CONSTRAINT `training_completions_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `training_completions` ADD CONSTRAINT `training_completions_trainingModuleId_training_modules_id_fk` FOREIGN KEY (`trainingModuleId`) REFERENCES `training_modules`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `training_modules` ADD CONSTRAINT `training_modules_organizationId_organizations_id_fk` FOREIGN KEY (`organizationId`) REFERENCES `organizations`(`id`) ON DELETE cascade ON UPDATE no action;