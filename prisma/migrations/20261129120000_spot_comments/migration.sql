CREATE TYPE "SpotCommentReaction" AS ENUM ('LIKE', 'DISLIKE');

CREATE TABLE "SpotComment" (
    "id" SERIAL NOT NULL,
    "spotId" INTEGER NOT NULL,
    "authorUserId" INTEGER,
    "userName" TEXT NOT NULL,
    "text" TEXT,
    "likes" INTEGER NOT NULL DEFAULT 0,
    "dislikes" INTEGER NOT NULL DEFAULT 0,
    "isPinned" BOOLEAN NOT NULL DEFAULT false,
    "summaryKey" TEXT,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SpotComment_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "SpotCommentVote" (
    "commentId" INTEGER NOT NULL,
    "userId" INTEGER NOT NULL,
    "reaction" "SpotCommentReaction" NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SpotCommentVote_pkey" PRIMARY KEY ("commentId", "userId")
);

CREATE UNIQUE INDEX "SpotComment_summaryKey_key" ON "SpotComment"("summaryKey");
CREATE INDEX "SpotComment_spotId_isPinned_createdAt_idx" ON "SpotComment"("spotId", "isPinned", "createdAt");
CREATE INDEX "SpotCommentVote_userId_idx" ON "SpotCommentVote"("userId");

ALTER TABLE "SpotComment"
    ADD CONSTRAINT "SpotComment_spotId_fkey"
    FOREIGN KEY ("spotId") REFERENCES "Spot"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "SpotComment"
    ADD CONSTRAINT "SpotComment_authorUserId_fkey"
    FOREIGN KEY ("authorUserId") REFERENCES "User"("id")
    ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "SpotCommentVote"
    ADD CONSTRAINT "SpotCommentVote_commentId_fkey"
    FOREIGN KEY ("commentId") REFERENCES "SpotComment"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "SpotCommentVote"
    ADD CONSTRAINT "SpotCommentVote_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "User"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;
