-- 0002_phase2: faqat qo'shiladi, eski ustun va yozuvlar o'zgarmaydi. Qaytarish: down.sql
ALTER TABLE "User" ADD COLUMN "usage" TEXT, ADD COLUMN "track" TEXT, ADD COLUMN "goal" INTEGER, ADD COLUMN "planDays" INTEGER,
  ADD COLUMN "timezone" TEXT NOT NULL DEFAULT 'Asia/Tashkent', ADD COLUMN "alias" TEXT, ADD COLUMN "showRank" BOOLEAN NOT NULL DEFAULT false, ADD COLUMN "region" TEXT;
ALTER TABLE "Question" ADD COLUMN "ownerId" TEXT, ADD COLUMN "family" TEXT;

CREATE TABLE "Card" (
  "id" TEXT NOT NULL,
  "term" TEXT NOT NULL,
  "uz" TEXT NOT NULL,
  "sense" TEXT NOT NULL,
  "formula" TEXT NOT NULL,
  "say" TEXT NOT NULL,
  "exampleEn" TEXT NOT NULL,
  "exampleUz" TEXT NOT NULL,
  "solution" TEXT NOT NULL,
  "mistake" TEXT NOT NULL,
  "topic" TEXT NOT NULL,
  "lessonId" TEXT,
  "synonyms" JSONB NOT NULL,
  "opposites" JSONB NOT NULL,
  "position" INTEGER NOT NULL,
  "isFree" BOOLEAN NOT NULL DEFAULT false,
  "status" "ContentStatus" NOT NULL DEFAULT 'DRAFT',
  CONSTRAINT "Card_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "UserCard" (
  "userId" TEXT NOT NULL,
  "cardId" TEXT NOT NULL,
  "addedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "starred" BOOLEAN NOT NULL DEFAULT false,
  "selfRating" INTEGER,
  "selfAt" TIMESTAMP(3),
  "stage" INTEGER NOT NULL DEFAULT 0,
  "dueOn" TEXT,
  "movedOn" TEXT,
  "correct" INTEGER NOT NULL DEFAULT 0,
  "wrong" INTEGER NOT NULL DEFAULT 0,
  "lastOk" BOOLEAN,
  CONSTRAINT "UserCard_pkey" PRIMARY KEY ("userId", "cardId")
);

CREATE TABLE "PracticeTest" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "source" TEXT NOT NULL,
  "mode" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "seed" INTEGER NOT NULL,
  "config" JSONB NOT NULL,
  "items" JSONB NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'OPEN',
  "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "deadlineAt" TIMESTAMP(3),
  "finishedAt" TIMESTAMP(3),
  "assignmentId" TEXT,
  "contestId" TEXT,
  "isLate" BOOLEAN NOT NULL DEFAULT false,
  CONSTRAINT "PracticeTest_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "TestAnswer" (
  "testId" TEXT NOT NULL,
  "idx" INTEGER NOT NULL,
  "versionId" TEXT,
  "cardId" TEXT,
  "raw" TEXT,
  "isCorrect" BOOLEAN,
  "confidence" INTEGER,
  "timeMs" INTEGER NOT NULL DEFAULT 0,
  "helped" BOOLEAN NOT NULL DEFAULT false,
  "flagged" BOOLEAN NOT NULL DEFAULT false,
  "isNew" BOOLEAN NOT NULL DEFAULT true,
  "cause" TEXT,
  "mutationId" TEXT NOT NULL,
  "channel" TEXT NOT NULL DEFAULT 'web',
  "at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "TestAnswer_pkey" PRIMARY KEY ("testId", "idx")
);

CREATE TABLE "BookNote" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "bookId" TEXT NOT NULL,
  "edition" TEXT NOT NULL,
  "blockId" TEXT NOT NULL,
  "kind" TEXT NOT NULL,
  "quote" TEXT NOT NULL,
  "text" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "BookNote_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "BookProgress" (
  "userId" TEXT NOT NULL,
  "bookId" TEXT NOT NULL,
  "blockId" TEXT,
  "sections" JSONB NOT NULL,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "BookProgress_pkey" PRIMARY KEY ("userId", "bookId")
);

CREATE TABLE "ExportJob" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "kind" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "data" JSONB NOT NULL,
  "parts" JSONB NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'QUEUED',
  "error" TEXT,
  "token" TEXT NOT NULL,
  "expiresAt" TIMESTAMP(3) NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ExportJob_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Org" (
  "id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "maxTeachers" INTEGER NOT NULL DEFAULT 5,
  "maxGroups" INTEGER NOT NULL DEFAULT 20,
  "maxStudents" INTEGER NOT NULL DEFAULT 200,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Org_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "OrgMember" (
  "orgId" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "role" TEXT NOT NULL,
  CONSTRAINT "OrgMember_pkey" PRIMARY KEY ("orgId", "userId")
);

CREATE TABLE "Group" (
  "id" TEXT NOT NULL,
  "ownerId" TEXT NOT NULL,
  "orgId" TEXT,
  "name" TEXT NOT NULL,
  "archivedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Group_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "GroupMember" (
  "groupId" TEXT NOT NULL,
  "studentId" TEXT NOT NULL,
  "joinedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "removedAt" TIMESTAMP(3),
  CONSTRAINT "GroupMember_pkey" PRIMARY KEY ("groupId", "studentId")
);

CREATE TABLE "GroupInvite" (
  "code" TEXT NOT NULL,
  "groupId" TEXT NOT NULL,
  "expiresAt" TIMESTAMP(3) NOT NULL,
  "revokedAt" TIMESTAMP(3),
  CONSTRAINT "GroupInvite_pkey" PRIMARY KEY ("code")
);

CREATE TABLE "Assignment" (
  "id" TEXT NOT NULL,
  "groupId" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "kind" TEXT NOT NULL,
  "refId" TEXT,
  "items" JSONB NOT NULL,
  "studentIds" JSONB NOT NULL,
  "startsAt" TIMESTAMP(3) NOT NULL,
  "dueAt" TIMESTAMP(3) NOT NULL,
  "maxAttempts" INTEGER NOT NULL DEFAULT 1,
  "allowLate" BOOLEAN NOT NULL DEFAULT true,
  "reveal" TEXT NOT NULL DEFAULT 'AFTER_DUE',
  "grading" TEXT NOT NULL DEFAULT 'BEST',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Assignment_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Contest" (
  "id" TEXT NOT NULL,
  "ownerId" TEXT,
  "kind" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "items" JSONB NOT NULL,
  "startsAt" TIMESTAMP(3) NOT NULL,
  "endsAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Contest_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "AiLog" (
  "id" TEXT NOT NULL,
  "userId" TEXT,
  "action" TEXT NOT NULL,
  "provider" TEXT NOT NULL,
  "tokensIn" INTEGER NOT NULL DEFAULT 0,
  "tokensOut" INTEGER NOT NULL DEFAULT 0,
  "error" TEXT,
  "at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "AiLog_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "TelegramLink" (
  "userId" TEXT NOT NULL,
  "chatId" TEXT NOT NULL,
  "settings" JSONB NOT NULL,
  "stoppedAt" TIMESTAMP(3),
  "openTest" TEXT,
  CONSTRAINT "TelegramLink_pkey" PRIMARY KEY ("userId")
);

CREATE TABLE "TelegramCode" (
  "code" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "expiresAt" TIMESTAMP(3) NOT NULL,
  "usedAt" TIMESTAMP(3),
  CONSTRAINT "TelegramCode_pkey" PRIMARY KEY ("code")
);

CREATE TABLE "TelegramMessage" (
  "id" TEXT NOT NULL,
  "chatId" TEXT NOT NULL,
  "dedupe" TEXT NOT NULL,
  "text" TEXT NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'QUEUED',
  "at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "TelegramMessage_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Certificate" (
  "code" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "course" TEXT NOT NULL,
  "issuedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Certificate_pkey" PRIMARY KEY ("code")
);

CREATE INDEX "UserCard_userId_dueOn_idx" ON "UserCard"("userId", "dueOn");
CREATE INDEX "PracticeTest_userId_status_idx" ON "PracticeTest"("userId", "status");
CREATE INDEX "PracticeTest_assignmentId_idx" ON "PracticeTest"("assignmentId");
CREATE INDEX "BookNote_userId_bookId_idx" ON "BookNote"("userId", "bookId");
CREATE UNIQUE INDEX "ExportJob_token_key" ON "ExportJob"("token");
CREATE INDEX "AiLog_userId_at_idx" ON "AiLog"("userId", "at");
CREATE UNIQUE INDEX "TelegramLink_chatId_key" ON "TelegramLink"("chatId");
CREATE UNIQUE INDEX "TelegramMessage_dedupe_key" ON "TelegramMessage"("dedupe");
CREATE UNIQUE INDEX "Certificate_userId_course_key" ON "Certificate"("userId", "course");

ALTER TABLE "UserCard" ADD CONSTRAINT "UserCard_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "UserCard" ADD CONSTRAINT "UserCard_cardId_fkey" FOREIGN KEY ("cardId") REFERENCES "Card"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "PracticeTest" ADD CONSTRAINT "PracticeTest_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "PracticeTest" ADD CONSTRAINT "PracticeTest_assignmentId_fkey" FOREIGN KEY ("assignmentId") REFERENCES "Assignment"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "PracticeTest" ADD CONSTRAINT "PracticeTest_contestId_fkey" FOREIGN KEY ("contestId") REFERENCES "Contest"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "TestAnswer" ADD CONSTRAINT "TestAnswer_testId_fkey" FOREIGN KEY ("testId") REFERENCES "PracticeTest"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "BookNote" ADD CONSTRAINT "BookNote_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "BookProgress" ADD CONSTRAINT "BookProgress_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ExportJob" ADD CONSTRAINT "ExportJob_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "OrgMember" ADD CONSTRAINT "OrgMember_orgId_fkey" FOREIGN KEY ("orgId") REFERENCES "Org"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "OrgMember" ADD CONSTRAINT "OrgMember_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Group" ADD CONSTRAINT "Group_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Group" ADD CONSTRAINT "Group_orgId_fkey" FOREIGN KEY ("orgId") REFERENCES "Org"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "GroupMember" ADD CONSTRAINT "GroupMember_groupId_fkey" FOREIGN KEY ("groupId") REFERENCES "Group"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "GroupMember" ADD CONSTRAINT "GroupMember_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "GroupInvite" ADD CONSTRAINT "GroupInvite_groupId_fkey" FOREIGN KEY ("groupId") REFERENCES "Group"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Assignment" ADD CONSTRAINT "Assignment_groupId_fkey" FOREIGN KEY ("groupId") REFERENCES "Group"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "TelegramLink" ADD CONSTRAINT "TelegramLink_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Certificate" ADD CONSTRAINT "Certificate_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
