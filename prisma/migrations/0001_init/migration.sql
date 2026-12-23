-- 0001_init
CREATE TYPE "Role" AS ENUM ('STUDENT', 'TEACHER', 'REVIEWER', 'ADMIN');

CREATE TYPE "ContentStatus" AS ENUM ('DRAFT', 'SME_REVIEW', 'LANG_RIGHTS_REVIEW', 'PUBLISHED', 'RETIRED');

CREATE TABLE "User" (
  "id" TEXT NOT NULL,
  "email" TEXT,
  "name" TEXT,
  "passwordHash" TEXT,
  "isGuest" BOOLEAN NOT NULL DEFAULT true,
  "isMinor" BOOLEAN NOT NULL DEFAULT false,
  "role" "Role" NOT NULL DEFAULT 'STUDENT',
  "qualification" TEXT,
  "dailyMinutes" INTEGER NOT NULL DEFAULT 30,
  "examDate" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "lastSeenAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Session" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "expiresAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Session_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Consent" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "kind" TEXT NOT NULL,
  "granted" BOOLEAN NOT NULL,
  "version" TEXT NOT NULL,
  "at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Consent_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "TeacherLink" (
  "teacherId" TEXT NOT NULL,
  "studentId" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "TeacherLink_pkey" PRIMARY KEY ("teacherId", "studentId")
);

CREATE TABLE "ParentLink" (
  "tokenHash" TEXT NOT NULL,
  "studentId" TEXT NOT NULL,
  "expiresAt" TIMESTAMP(3) NOT NULL,
  "revokedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ParentLink_pkey" PRIMARY KEY ("tokenHash")
);

CREATE TABLE "Course" (
  "id" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "section" TEXT NOT NULL,
  CONSTRAINT "Course_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Skill" (
  "code" TEXT NOT NULL,
  "section" TEXT NOT NULL,
  "domain" TEXT NOT NULL,
  "nameUz" TEXT NOT NULL,
  "nameEn" TEXT NOT NULL,
  "prereq" JSONB NOT NULL,
  CONSTRAINT "Skill_pkey" PRIMARY KEY ("code")
);

CREATE TABLE "Lesson" (
  "id" TEXT NOT NULL,
  "courseId" TEXT NOT NULL,
  "skillCode" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "position" INTEGER NOT NULL,
  "isFree" BOOLEAN NOT NULL DEFAULT false,
  "status" "ContentStatus" NOT NULL DEFAULT 'DRAFT',
  "version" INTEGER NOT NULL DEFAULT 1,
  "content" JSONB NOT NULL,
  CONSTRAINT "Lesson_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "LessonProgress" (
  "userId" TEXT NOT NULL,
  "lessonId" TEXT NOT NULL,
  "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "finishedAt" TIMESTAMP(3),
  "score" DOUBLE PRECISION,
  CONSTRAINT "LessonProgress_pkey" PRIMARY KEY ("userId", "lessonId")
);

CREATE TABLE "License" (
  "id" TEXT NOT NULL,
  "owner" TEXT NOT NULL,
  "sourceUrl" TEXT NOT NULL,
  "license" TEXT NOT NULL,
  "commercialUse" BOOLEAN NOT NULL,
  "downloadAllowed" BOOLEAN NOT NULL,
  "evidence" TEXT NOT NULL,
  "expiresAt" TIMESTAMP(3),
  CONSTRAINT "License_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Resource" (
  "id" TEXT NOT NULL,
  "licenseId" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "author" TEXT NOT NULL,
  "language" TEXT NOT NULL,
  "level" TEXT NOT NULL,
  "edition" TEXT NOT NULL,
  "section" TEXT NOT NULL,
  "fits" TEXT NOT NULL,
  "price" TEXT NOT NULL,
  "sourceUrl" TEXT NOT NULL,
  "readUrl" TEXT,
  "filePath" TEXT,
  "access" TEXT NOT NULL,
  "checkedAt" TIMESTAMP(3) NOT NULL,
  "position" INTEGER NOT NULL,
  CONSTRAINT "Resource_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Question" (
  "id" TEXT NOT NULL,
  "bank" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Question_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "QuestionVersion" (
  "id" TEXT NOT NULL,
  "questionId" TEXT NOT NULL,
  "version" INTEGER NOT NULL,
  "isCurrent" BOOLEAN NOT NULL DEFAULT true,
  "section" TEXT NOT NULL,
  "domain" TEXT NOT NULL,
  "skillCode" TEXT NOT NULL,
  "difficulty" INTEGER NOT NULL,
  "type" TEXT NOT NULL,
  "slot" TEXT NOT NULL DEFAULT '',
  "passage" TEXT,
  "stem" TEXT NOT NULL,
  "figure" JSONB,
  "answer" JSONB NOT NULL,
  "solutionEn" TEXT NOT NULL,
  "solutionUz" TEXT NOT NULL,
  "hints" JSONB NOT NULL,
  "origin" TEXT NOT NULL,
  "contentHash" TEXT NOT NULL,
  "isDemo" BOOLEAN NOT NULL DEFAULT true,
  "status" "ContentStatus" NOT NULL DEFAULT 'DRAFT',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "QuestionVersion_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Choice" (
  "id" TEXT NOT NULL,
  "versionId" TEXT NOT NULL,
  "label" TEXT NOT NULL,
  "text" TEXT NOT NULL,
  "whyUz" TEXT NOT NULL,
  CONSTRAINT "Choice_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Review" (
  "id" TEXT NOT NULL,
  "versionId" TEXT,
  "lessonId" TEXT,
  "stage" TEXT NOT NULL,
  "decision" TEXT NOT NULL,
  "reviewerId" TEXT,
  "reviewer" TEXT NOT NULL,
  "note" TEXT NOT NULL,
  "at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Review_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ExamForm" (
  "id" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "isShort" BOOLEAN NOT NULL DEFAULT true,
  "status" "ContentStatus" NOT NULL DEFAULT 'DRAFT',
  "config" JSONB NOT NULL,
  CONSTRAINT "ExamForm_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Module" (
  "id" TEXT NOT NULL,
  "formId" TEXT NOT NULL,
  "section" TEXT NOT NULL,
  "stage" INTEGER NOT NULL,
  "variant" TEXT NOT NULL,
  CONSTRAINT "Module_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ModuleItem" (
  "moduleId" TEXT NOT NULL,
  "position" INTEGER NOT NULL,
  "versionId" TEXT NOT NULL,
  CONSTRAINT "ModuleItem_pkey" PRIMARY KEY ("moduleId", "position")
);

CREATE TABLE "Attempt" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "kind" TEXT NOT NULL,
  "refId" TEXT,
  "status" TEXT NOT NULL DEFAULT 'OPEN',
  "step" INTEGER NOT NULL DEFAULT 0,
  "config" JSONB NOT NULL,
  "result" JSONB,
  "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "finishedAt" TIMESTAMP(3),
  CONSTRAINT "Attempt_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "AttemptModule" (
  "attemptId" TEXT NOT NULL,
  "step" INTEGER NOT NULL,
  "moduleId" TEXT,
  "startedAt" TIMESTAMP(3) NOT NULL,
  "deadlineAt" TIMESTAMP(3) NOT NULL,
  "submittedAt" TIMESTAMP(3),
  "closedBy" TEXT,
  "correct" INTEGER,
  "total" INTEGER,
  "routing" JSONB,
  CONSTRAINT "AttemptModule_pkey" PRIMARY KEY ("attemptId", "step")
);

CREATE TABLE "Response" (
  "attemptId" TEXT NOT NULL,
  "versionId" TEXT NOT NULL,
  "raw" TEXT,
  "lateRaw" TEXT,
  "isCorrect" BOOLEAN,
  "confidence" INTEGER,
  "timeMs" INTEGER NOT NULL DEFAULT 0,
  "flagged" BOOLEAN NOT NULL DEFAULT false,
  "rev" INTEGER NOT NULL DEFAULT 1,
  "mutationId" TEXT,
  "cause" TEXT,
  "savedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Response_pkey" PRIMARY KEY ("attemptId", "versionId")
);

CREATE TABLE "Mastery" (
  "userId" TEXT NOT NULL,
  "skillCode" TEXT NOT NULL,
  "correct" INTEGER NOT NULL,
  "total" INTEGER NOT NULL,
  "lastSets" JSONB NOT NULL,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Mastery_pkey" PRIMARY KEY ("userId", "skillCode")
);

CREATE TABLE "ReviewDue" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "versionId" TEXT NOT NULL,
  "skillCode" TEXT NOT NULL,
  "source" TEXT NOT NULL,
  "raw" TEXT,
  "cause" TEXT,
  "stage" INTEGER NOT NULL DEFAULT 0,
  "dueAt" TIMESTAMP(3) NOT NULL,
  "seen" JSONB NOT NULL,
  "resolvedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ReviewDue_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "PaymentOrder" (
  "id" TEXT NOT NULL,
  "userId" TEXT,
  "plan" TEXT NOT NULL,
  "amountUzs" INTEGER NOT NULL,
  "provider" TEXT NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'PENDING',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "PaymentOrder_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "PaymentEvent" (
  "id" TEXT NOT NULL,
  "provider" TEXT NOT NULL,
  "eventId" TEXT NOT NULL,
  "orderId" TEXT NOT NULL,
  "type" TEXT NOT NULL,
  "payload" JSONB NOT NULL,
  "at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "PaymentEvent_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Subscription" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "orderId" TEXT NOT NULL,
  "plan" TEXT NOT NULL,
  "status" TEXT NOT NULL,
  "startsAt" TIMESTAMP(3) NOT NULL,
  "endsAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Subscription_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Event" (
  "id" TEXT NOT NULL,
  "userId" TEXT,
  "name" TEXT NOT NULL,
  "utm" JSONB,
  "at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Event_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "AuditLog" (
  "id" TEXT NOT NULL,
  "actorId" TEXT,
  "action" TEXT NOT NULL,
  "target" TEXT NOT NULL,
  "detail" JSONB NOT NULL,
  "at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
CREATE INDEX "Session_userId_idx" ON "Session"("userId");
CREATE INDEX "Consent_userId_idx" ON "Consent"("userId");
CREATE INDEX "ParentLink_studentId_idx" ON "ParentLink"("studentId");
CREATE UNIQUE INDEX "QuestionVersion_questionId_version_key" ON "QuestionVersion"("questionId", "version");
CREATE INDEX "QuestionVersion_skillCode_idx" ON "QuestionVersion"("skillCode");
CREATE INDEX "QuestionVersion_contentHash_idx" ON "QuestionVersion"("contentHash");
CREATE UNIQUE INDEX "Choice_versionId_label_key" ON "Choice"("versionId", "label");
CREATE UNIQUE INDEX "Module_formId_section_stage_variant_key" ON "Module"("formId", "section", "stage", "variant");
CREATE INDEX "Attempt_userId_kind_idx" ON "Attempt"("userId", "kind");
CREATE UNIQUE INDEX "ReviewDue_userId_versionId_key" ON "ReviewDue"("userId", "versionId");
CREATE INDEX "ReviewDue_userId_dueAt_idx" ON "ReviewDue"("userId", "dueAt");
CREATE UNIQUE INDEX "PaymentEvent_provider_eventId_key" ON "PaymentEvent"("provider", "eventId");
CREATE UNIQUE INDEX "Subscription_orderId_key" ON "Subscription"("orderId");
CREATE INDEX "Subscription_userId_idx" ON "Subscription"("userId");
CREATE INDEX "Event_name_at_idx" ON "Event"("name", "at");

ALTER TABLE "Session" ADD CONSTRAINT "Session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Consent" ADD CONSTRAINT "Consent_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "TeacherLink" ADD CONSTRAINT "TeacherLink_teacherId_fkey" FOREIGN KEY ("teacherId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "TeacherLink" ADD CONSTRAINT "TeacherLink_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ParentLink" ADD CONSTRAINT "ParentLink_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Lesson" ADD CONSTRAINT "Lesson_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "Course"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Lesson" ADD CONSTRAINT "Lesson_skillCode_fkey" FOREIGN KEY ("skillCode") REFERENCES "Skill"("code") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "LessonProgress" ADD CONSTRAINT "LessonProgress_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "LessonProgress" ADD CONSTRAINT "LessonProgress_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "Lesson"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Resource" ADD CONSTRAINT "Resource_licenseId_fkey" FOREIGN KEY ("licenseId") REFERENCES "License"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "QuestionVersion" ADD CONSTRAINT "QuestionVersion_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "Question"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Choice" ADD CONSTRAINT "Choice_versionId_fkey" FOREIGN KEY ("versionId") REFERENCES "QuestionVersion"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Review" ADD CONSTRAINT "Review_versionId_fkey" FOREIGN KEY ("versionId") REFERENCES "QuestionVersion"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Module" ADD CONSTRAINT "Module_formId_fkey" FOREIGN KEY ("formId") REFERENCES "ExamForm"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ModuleItem" ADD CONSTRAINT "ModuleItem_moduleId_fkey" FOREIGN KEY ("moduleId") REFERENCES "Module"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ModuleItem" ADD CONSTRAINT "ModuleItem_versionId_fkey" FOREIGN KEY ("versionId") REFERENCES "QuestionVersion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Attempt" ADD CONSTRAINT "Attempt_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "AttemptModule" ADD CONSTRAINT "AttemptModule_attemptId_fkey" FOREIGN KEY ("attemptId") REFERENCES "Attempt"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "AttemptModule" ADD CONSTRAINT "AttemptModule_moduleId_fkey" FOREIGN KEY ("moduleId") REFERENCES "Module"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Response" ADD CONSTRAINT "Response_attemptId_fkey" FOREIGN KEY ("attemptId") REFERENCES "Attempt"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Response" ADD CONSTRAINT "Response_versionId_fkey" FOREIGN KEY ("versionId") REFERENCES "QuestionVersion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Mastery" ADD CONSTRAINT "Mastery_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ReviewDue" ADD CONSTRAINT "ReviewDue_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "PaymentEvent" ADD CONSTRAINT "PaymentEvent_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "PaymentOrder"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Subscription" ADD CONSTRAINT "Subscription_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Subscription" ADD CONSTRAINT "Subscription_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "PaymentOrder"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
