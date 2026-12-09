CREATE TABLE "SpotImage" (
    "id" SERIAL NOT NULL,
    "spotId" INTEGER NOT NULL,
    "mimeType" TEXT NOT NULL,
    "data" BYTEA NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SpotImage_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "SpotImage_spotId_id_idx" ON "SpotImage"("spotId", "id");

ALTER TABLE "SpotImage"
    ADD CONSTRAINT "SpotImage_spotId_fkey"
    FOREIGN KEY ("spotId") REFERENCES "Spot"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;
