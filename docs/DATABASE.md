# Modelo de Dados - NIS2.PT

## Visão Geral

Este documento descreve o modelo de dados relacional da plataforma NIS2.PT, incluindo todas as tabelas, relacionamentos e tipos de dados.

## Diagrama de Entidades (ERD)

```
users (1) ──────────────────── (N) organizations
  │                                    │
  │                                    ├─── (N) onboarding_responses
  │                                    ├─── (N) policies
  │                                    ├─── (N) risks
  │                                    ├─── (N) incidents
  │                                    ├─── (N) suppliers
  │                                    ├─── (N) reports
  │                                    └─── (N) training_modules
  │
  └────────────────────────────────────── (N) user_roles
```

## Tabelas Core

### 1. users (Autenticação)

Tabela base para autenticação via Manus OAuth.

```sql
CREATE TABLE users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  openId VARCHAR(64) UNIQUE NOT NULL,
  name TEXT,
  email VARCHAR(320),
  loginMethod VARCHAR(64),
  role ENUM('user', 'admin') DEFAULT 'user' NOT NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  lastSignedIn TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Campos:**
- `id`: Identificador único do utilizador
- `openId`: Identificador OAuth do Manus (único)
- `name`: Nome completo do utilizador
- `email`: Endereço de email
- `loginMethod`: Método de autenticação (e.g., "manus", "google")
- `role`: Papel do utilizador (user/admin)
- `createdAt`: Data de criação da conta
- `updatedAt`: Data da última atualização
- `lastSignedIn`: Data do último acesso

### 2. organizations (Entidades)

Representa as organizações/empresas que utilizam a plataforma.

```sql
CREATE TABLE organizations (
  id INT PRIMARY KEY AUTO_INCREMENT,
  userId INT NOT NULL,
  name VARCHAR(255) NOT NULL,
  sector VARCHAR(100),
  classification ENUM('ESSENCIAL', 'IMPORTANTE', 'PENDING') DEFAULT 'PENDING',
  classificationReason TEXT,
  classificationConfidence DECIMAL(3,2),
  documentationUrl VARCHAR(500),
  onboardingStatus ENUM('NOT_STARTED', 'IN_PROGRESS', 'COMPLETED') DEFAULT 'NOT_STARTED',
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
);
```

**Campos:**
- `id`: Identificador único da organização
- `userId`: Referência ao utilizador proprietário
- `name`: Nome da organização
- `sector`: Setor de atividade (Energia, Saúde, Transportes, etc.)
- `classification`: Classificação NIS2 (Essencial/Importante)
- `classificationReason`: Justificação da classificação
- `classificationConfidence`: Confiança da classificação (0-1)
- `documentationUrl`: URL dos documentos de onboarding (S3)
- `onboardingStatus`: Estado do onboarding
- `createdAt`: Data de criação
- `updatedAt`: Data da última atualização

### 3. onboarding_responses (Respostas de Onboarding)

Armazena as respostas do questionário dinâmico de onboarding.

```sql
CREATE TABLE onboarding_responses (
  id INT PRIMARY KEY AUTO_INCREMENT,
  organizationId INT NOT NULL,
  questionId VARCHAR(100) NOT NULL,
  question TEXT NOT NULL,
  response TEXT,
  responseType ENUM('TEXT', 'MULTIPLE_CHOICE', 'YES_NO', 'RATING') DEFAULT 'TEXT',
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (organizationId) REFERENCES organizations(id) ON DELETE CASCADE
);
```

**Campos:**
- `id`: Identificador único da resposta
- `organizationId`: Referência à organização
- `questionId`: Identificador único da pergunta
- `question`: Texto da pergunta
- `response`: Resposta fornecida
- `responseType`: Tipo de resposta
- `createdAt`: Data da resposta

### 4. policies (Políticas de Segurança)

Armazena políticas de segurança (importadas ou geradas pela IA).

```sql
CREATE TABLE policies (
  id INT PRIMARY KEY AUTO_INCREMENT,
  organizationId INT NOT NULL,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  content LONGTEXT NOT NULL,
  contentUrl VARCHAR(500),
  status ENUM('DRAFT', 'REVIEW', 'APPROVED', 'ACTIVE', 'ARCHIVED') DEFAULT 'DRAFT',
  type ENUM('IMPORTED', 'AI_GENERATED', 'MANUAL') DEFAULT 'MANUAL',
  generatedByAI BOOLEAN DEFAULT FALSE,
  version INT DEFAULT 1,
  approvedBy INT,
  approvedAt TIMESTAMP NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (organizationId) REFERENCES organizations(id) ON DELETE CASCADE,
  FOREIGN KEY (approvedBy) REFERENCES users(id) ON DELETE SET NULL
);
```

**Campos:**
- `id`: Identificador único da política
- `organizationId`: Referência à organização
- `name`: Nome da política
- `description`: Descrição breve
- `content`: Conteúdo completo da política
- `contentUrl`: URL do documento em S3
- `status`: Estado da política (Draft/Review/Approved/Active)
- `type`: Tipo de política (Importada/IA/Manual)
- `generatedByAI`: Flag indicando se foi gerada por IA
- `version`: Número de versão
- `approvedBy`: Utilizador que aprovou
- `approvedAt`: Data de aprovação
- `createdAt`: Data de criação
- `updatedAt`: Data da última atualização

### 5. gap_analysis_results (Resultados da Análise de Gap)

Armazena os resultados da análise de gap entre políticas existentes e requisitos.

```sql
CREATE TABLE gap_analysis_results (
  id INT PRIMARY KEY AUTO_INCREMENT,
  organizationId INT NOT NULL,
  policyName VARCHAR(255) NOT NULL,
  status ENUM('MISSING', 'INCOMPLETE', 'NEEDS_UPDATE', 'COMPLIANT') DEFAULT 'MISSING',
  description TEXT,
  severity ENUM('CRITICAL', 'HIGH', 'MEDIUM', 'LOW') DEFAULT 'MEDIUM',
  dlRequirement VARCHAR(255),
  suggestedPolicyId INT,
  analysisDate TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (organizationId) REFERENCES organizations(id) ON DELETE CASCADE,
  FOREIGN KEY (suggestedPolicyId) REFERENCES policies(id) ON DELETE SET NULL
);
```

**Campos:**
- `id`: Identificador único
- `organizationId`: Referência à organização
- `policyName`: Nome da política analisada
- `status`: Estado da conformidade
- `description`: Descrição do gap
- `severity`: Severidade do gap
- `dlRequirement`: Requisito específico do DL 125/2025
- `suggestedPolicyId`: Referência à política sugerida
- `analysisDate`: Data da análise

### 6. risks (Registro de Riscos)

Armazena riscos de cibersegurança identificados.

```sql
CREATE TABLE risks (
  id INT PRIMARY KEY AUTO_INCREMENT,
  organizationId INT NOT NULL,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  category VARCHAR(100),
  probability ENUM('BAIXA', 'MÉDIA', 'ALTA') DEFAULT 'MÉDIA',
  impact ENUM('BAIXO', 'MÉDIO', 'ALTO', 'CRÍTICO') DEFAULT 'MÉDIO',
  riskScore INT GENERATED ALWAYS AS (
    CASE 
      WHEN probability = 'ALTA' AND impact = 'CRÍTICO' THEN 9
      WHEN probability = 'ALTA' AND impact = 'ALTO' THEN 8
      WHEN probability = 'ALTA' AND impact = 'MÉDIO' THEN 6
      WHEN probability = 'MÉDIA' AND impact = 'CRÍTICO' THEN 8
      ELSE 3
    END
  ) STORED,
  status ENUM('IDENTIFIED', 'ASSESSED', 'MITIGATING', 'MITIGATED', 'ACCEPTED') DEFAULT 'IDENTIFIED',
  treatmentStrategy ENUM('MITIGATE', 'ACCEPT', 'TRANSFER', 'AVOID') DEFAULT 'MITIGATE',
  mitigationMeasures LONGTEXT,
  owner VARCHAR(255),
  targetDate DATE,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (organizationId) REFERENCES organizations(id) ON DELETE CASCADE
);
```

**Campos:**
- `id`: Identificador único do risco
- `organizationId`: Referência à organização
- `name`: Nome do risco
- `description`: Descrição detalhada
- `category`: Categoria (e.g., "Malware", "Acesso não autorizado")
- `probability`: Probabilidade (Baixa/Média/Alta)
- `impact`: Impacto (Baixo/Médio/Alto/Crítico)
- `riskScore`: Score calculado automaticamente
- `status`: Estado do risco
- `treatmentStrategy`: Estratégia de tratamento
- `mitigationMeasures`: Medidas de mitigação
- `owner`: Responsável pelo risco
- `targetDate`: Data alvo para mitigação
- `createdAt`: Data de criação
- `updatedAt`: Data da última atualização

### 7. incidents (Incidentes de Segurança)

Armazena incidentes de segurança registados.

```sql
CREATE TABLE incidents (
  id INT PRIMARY KEY AUTO_INCREMENT,
  organizationId INT NOT NULL,
  title VARCHAR(255) NOT NULL,
  description LONGTEXT,
  type VARCHAR(100),
  severity ENUM('BAIXA', 'MÉDIA', 'ALTA', 'CRÍTICA') DEFAULT 'MÉDIA',
  status ENUM('REPORTED', 'INVESTIGATING', 'CONTAINED', 'RESOLVED', 'CLOSED') DEFAULT 'REPORTED',
  affectedSystems TEXT,
  potentialImpact TEXT,
  requiresCNCSNotification BOOLEAN DEFAULT FALSE,
  cncsNotificationDate TIMESTAMP NULL,
  reportingDeadline TIMESTAMP,
  resolvedAt TIMESTAMP NULL,
  rootCause TEXT,
  lessonsLearned TEXT,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (organizationId) REFERENCES organizations(id) ON DELETE CASCADE
);
```

**Campos:**
- `id`: Identificador único do incidente
- `organizationId`: Referência à organização
- `title`: Título do incidente
- `description`: Descrição detalhada
- `type`: Tipo de incidente
- `severity`: Severidade
- `status`: Estado do incidente
- `affectedSystems`: Sistemas afetados
- `potentialImpact`: Impacto potencial
- `requiresCNCSNotification`: Se requer notificação ao CNCS
- `cncsNotificationDate`: Data de notificação ao CNCS
- `reportingDeadline`: Prazo de reporte
- `resolvedAt`: Data de resolução
- `rootCause`: Causa raiz
- `lessonsLearned`: Lições aprendidas
- `createdAt`: Data de criação
- `updatedAt`: Data da última atualização

### 8. suppliers (Fornecedores)

Armazena informações de fornecedores.

```sql
CREATE TABLE suppliers (
  id INT PRIMARY KEY AUTO_INCREMENT,
  organizationId INT NOT NULL,
  name VARCHAR(255) NOT NULL,
  serviceType VARCHAR(100),
  contactEmail VARCHAR(320),
  contactPerson VARCHAR(255),
  riskLevel ENUM('BAIXO', 'MÉDIO', 'ALTO') DEFAULT 'MÉDIO',
  riskScore INT,
  status ENUM('ACTIVE', 'INACTIVE', 'UNDER_REVIEW', 'SUSPENDED') DEFAULT 'ACTIVE',
  lastAssessmentDate TIMESTAMP NULL,
  nextAssessmentDate TIMESTAMP NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (organizationId) REFERENCES organizations(id) ON DELETE CASCADE
);
```

**Campos:**
- `id`: Identificador único do fornecedor
- `organizationId`: Referência à organização
- `name`: Nome do fornecedor
- `serviceType`: Tipo de serviço prestado
- `contactEmail`: Email de contacto
- `contactPerson`: Pessoa de contacto
- `riskLevel`: Nível de risco (Baixo/Médio/Alto)
- `riskScore`: Score de risco (0-100)
- `status`: Estado do fornecedor
- `lastAssessmentDate`: Data da última avaliação
- `nextAssessmentDate`: Data da próxima avaliação
- `createdAt`: Data de criação
- `updatedAt`: Data da última atualização

### 9. supplier_assessments (Avaliações de Fornecedores)

Armazena questionários e respostas de avaliação de fornecedores.

```sql
CREATE TABLE supplier_assessments (
  id INT PRIMARY KEY AUTO_INCREMENT,
  supplierId INT NOT NULL,
  organizationId INT NOT NULL,
  questionnaire LONGTEXT,
  responses LONGTEXT,
  riskScore INT,
  analysis LONGTEXT,
  status ENUM('PENDING', 'IN_PROGRESS', 'COMPLETED', 'EXPIRED') DEFAULT 'PENDING',
  sentDate TIMESTAMP NULL,
  completedDate TIMESTAMP NULL,
  expiryDate TIMESTAMP NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (supplierId) REFERENCES suppliers(id) ON DELETE CASCADE,
  FOREIGN KEY (organizationId) REFERENCES organizations(id) ON DELETE CASCADE
);
```

**Campos:**
- `id`: Identificador único da avaliação
- `supplierId`: Referência ao fornecedor
- `organizationId`: Referência à organização
- `questionnaire`: Questionário em JSON
- `responses`: Respostas em JSON
- `riskScore`: Score de risco calculado
- `analysis`: Análise da IA
- `status`: Estado da avaliação
- `sentDate`: Data de envio
- `completedDate`: Data de conclusão
- `expiryDate`: Data de expiração
- `createdAt`: Data de criação
- `updatedAt`: Data da última atualização

### 10. reports (Relatórios)

Armazena relatórios gerados para o CNCS e outros fins.

```sql
CREATE TABLE reports (
  id INT PRIMARY KEY AUTO_INCREMENT,
  organizationId INT NOT NULL,
  title VARCHAR(255) NOT NULL,
  type ENUM('INCIDENT', 'ANNUAL_COMPLIANCE', 'RISK_ASSESSMENT', 'CUSTOM') DEFAULT 'CUSTOM',
  content LONGTEXT,
  contentUrl VARCHAR(500),
  status ENUM('DRAFT', 'REVIEW', 'APPROVED', 'SUBMITTED') DEFAULT 'DRAFT',
  submittedToCNCS BOOLEAN DEFAULT FALSE,
  submissionDate TIMESTAMP NULL,
  submissionReference VARCHAR(255),
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (organizationId) REFERENCES organizations(id) ON DELETE CASCADE
);
```

**Campos:**
- `id`: Identificador único do relatório
- `organizationId`: Referência à organização
- `title`: Título do relatório
- `type`: Tipo de relatório
- `content`: Conteúdo do relatório
- `contentUrl`: URL do documento em S3
- `status`: Estado do relatório
- `submittedToCNCS`: Se foi submetido ao CNCS
- `submissionDate`: Data de submissão
- `submissionReference`: Referência de submissão do CNCS
- `createdAt`: Data de criação
- `updatedAt`: Data da última atualização

### 11. training_modules (Módulos de Formação)

Armazena módulos de formação obrigatória.

```sql
CREATE TABLE training_modules (
  id INT PRIMARY KEY AUTO_INCREMENT,
  organizationId INT NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  content LONGTEXT,
  contentUrl VARCHAR(500),
  targetAudience ENUM('ADMIN', 'STAFF', 'MANAGEMENT', 'ALL') DEFAULT 'ALL',
  duration INT,
  status ENUM('DRAFT', 'ACTIVE', 'ARCHIVED') DEFAULT 'DRAFT',
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (organizationId) REFERENCES organizations(id) ON DELETE CASCADE
);
```

**Campos:**
- `id`: Identificador único do módulo
- `organizationId`: Referência à organização
- `title`: Título do módulo
- `description`: Descrição
- `content`: Conteúdo do módulo
- `contentUrl`: URL do conteúdo em S3
- `targetAudience`: Público-alvo
- `duration`: Duração em minutos
- `status`: Estado do módulo
- `createdAt`: Data de criação
- `updatedAt`: Data da última atualização

### 12. training_completions (Conclusões de Formação)

Armazena o histórico de conclusão de formações por utilizadores.

```sql
CREATE TABLE training_completions (
  id INT PRIMARY KEY AUTO_INCREMENT,
  userId INT NOT NULL,
  trainingModuleId INT NOT NULL,
  completedAt TIMESTAMP,
  score INT,
  certificateUrl VARCHAR(500),
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (trainingModuleId) REFERENCES training_modules(id) ON DELETE CASCADE
);
```

**Campos:**
- `id`: Identificador único
- `userId`: Referência ao utilizador
- `trainingModuleId`: Referência ao módulo
- `completedAt`: Data de conclusão
- `score`: Score obtido
- `certificateUrl`: URL do certificado

## Índices Recomendados

```sql
-- Performance queries comuns
CREATE INDEX idx_organizations_userId ON organizations(userId);
CREATE INDEX idx_policies_organizationId ON policies(organizationId);
CREATE INDEX idx_risks_organizationId ON risks(organizationId);
CREATE INDEX idx_incidents_organizationId ON incidents(organizationId);
CREATE INDEX idx_suppliers_organizationId ON suppliers(organizationId);
CREATE INDEX idx_reports_organizationId ON reports(organizationId);
CREATE INDEX idx_incidents_status ON incidents(status);
CREATE INDEX idx_risks_status ON risks(status);
CREATE INDEX idx_suppliers_riskLevel ON suppliers(riskLevel);
```

## Estratégia de Retenção de Dados

- **Incidentes:** Manter por 7 anos (requisito regulatório)
- **Relatórios:** Manter por 7 anos
- **Políticas:** Manter histórico completo (versioning)
- **Riscos:** Manter histórico de mudanças
- **Fornecedores:** Manter enquanto ativo, arquivo após desativação

## Segurança de Dados

- Todos os dados sensíveis são encriptados em repouso
- Acesso controlado via RBAC
- Auditoria de todas as operações críticas
- Conformidade com RGPD e NIS2
