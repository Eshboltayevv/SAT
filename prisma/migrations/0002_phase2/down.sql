-- Qo'lda ishlatiladi. 2-bosqich ma'lumotini o'chiradi, A bosqich jadvallariga tegmaydi. Avval zaxira oling.
BEGIN;
DROP TABLE "Certificate", "TelegramMessage", "TelegramCode", "TelegramLink", "AiLog", "Contest", "Assignment", "GroupInvite", "GroupMember", "Group", "OrgMember", "Org", "ExportJob", "BookProgress", "BookNote", "TestAnswer", "PracticeTest", "UserCard", "Card" CASCADE;
ALTER TABLE "User" DROP COLUMN "usage", DROP COLUMN "track", DROP COLUMN "goal", DROP COLUMN "planDays", DROP COLUMN "timezone", DROP COLUMN "alias", DROP COLUMN "showRank", DROP COLUMN "region";
ALTER TABLE "Question" DROP COLUMN "ownerId", DROP COLUMN "family";
DELETE FROM "_migrations" WHERE name = '0002_phase2';
COMMIT;
