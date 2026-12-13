-- CreateTable
CREATE TABLE "SpotEditImage" (
    "id" SERIAL NOT NULL,
    "requestId" INTEGER NOT NULL,
    "mimeType" TEXT NOT NULL,
    "data" BYTEA NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SpotEditImage_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "SpotEditImage_requestId_id_idx" ON "SpotEditImage"("requestId", "id");

-- AddForeignKey
ALTER TABLE "SpotEditImage" ADD CONSTRAINT "SpotEditImage_requestId_fkey" FOREIGN KEY ("requestId") REFERENCES "SpotEditRequest"("id") ON DELETE CASCADE ON UPDATE CASCADE;
