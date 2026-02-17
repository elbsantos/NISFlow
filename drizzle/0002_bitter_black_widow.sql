CREATE TABLE `onboarding_classifications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` int NOT NULL,
	`classification` enum('ESSENCIAL','IMPORTANTE') NOT NULL,
	`confidence` decimal(3,2) NOT NULL,
	`reasoning` text,
	`sectorAnalysis` text,
	`riskLevel` enum('BAIXO','MEDIO','ALTO') NOT NULL DEFAULT 'MEDIO',
	`recommendedActions` longtext,
	`aiModel` varchar(100),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `onboarding_classifications_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `onboarding_logic` (
	`id` int AUTO_INCREMENT NOT NULL,
	`fromQuestionId` varchar(100) NOT NULL,
	`toQuestionId` varchar(100) NOT NULL,
	`condition` varchar(255) NOT NULL,
	`conditionValue` text,
	`order` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `onboarding_logic_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `onboarding_questions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`questionId` varchar(100) NOT NULL,
	`stepNumber` int NOT NULL,
	`category` varchar(100) NOT NULL,
	`question` text NOT NULL,
	`description` text,
	`questionType` enum('TEXT','MULTIPLE_CHOICE','YES_NO','RATING','TEXTAREA') NOT NULL DEFAULT 'TEXT',
	`options` longtext,
	`required` boolean NOT NULL DEFAULT true,
	`helpText` text,
	`order` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `onboarding_questions_id` PRIMARY KEY(`id`),
	CONSTRAINT `onboarding_questions_questionId_unique` UNIQUE(`questionId`)
);
--> statement-breakpoint
ALTER TABLE `onboarding_classifications` ADD CONSTRAINT `onboarding_classifications_organizationId_organizations_id_fk` FOREIGN KEY (`organizationId`) REFERENCES `organizations`(`id`) ON DELETE cascade ON UPDATE no action;