-- CreateTable
CREATE TABLE "SpotEditRequest" (
    "id" SERIAL NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "status" "SpotStatus" NOT NULL DEFAULT 'PENDING',
    "spotId" INTEGER NOT NULL,
    "submittedByUserId" INTEGER,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "location" TEXT,
    "coverage" "Coverage" NOT NULL,
    "outlets" "YesNoUnknown" NOT NULL DEFAULT 'unknown',
    "foodAllowed" "YesNoUnknown" NOT NULL DEFAULT 'unknown',
    "microwave" "YesNoUnknown" NOT NULL DEFAULT 'unknown',
    "groupstudy" "YesNoUnknown" NOT NULL DEFAULT 'unknown',
    "ac" "YesNoUnknown" NOT NULL DEFAULT 'unknown',
    "printer" "YesNoUnknown" NOT NULL DEFAULT 'unknown',
    "computers" "YesNoUnknown" NOT NULL DEFAULT 'unknown',
    "whiteboard" "YesNoUnknown" NOT NULL DEFAULT 'unknown',
    "projector" "YesNoUnknown" NOT NULL DEFAULT 'unknown',
    "chalkboard" "YesNoUnknown" NOT NULL DEFAULT 'unknown',
    "windows" "YesNoUnknown" NOT NULL DEFAULT 'unknown',
    "tutors" "YesNoUnknown" NOT NULL DEFAULT 'unknown',
    "freePaper" "YesNoUnknown" NOT NULL DEFAULT 'unknown',
    "largeFormatPrinter" "YesNoUnknown" NOT NULL DEFAULT 'unknown',
    "nearBathroom" "YesNoUnknown" NOT NULL DEFAULT 'unknown',
    "nearWaterFountain" "YesNoUnknown" NOT NULL DEFAULT 'unknown',
    "nearVendingMachine" "YesNoUnknown" NOT NULL DEFAULT 'unknown',
    "nearFoodStore" "YesNoUnknown" NOT NULL DEFAULT 'unknown',
    "nearBusStop" "YesNoUnknown" NOT NULL DEFAULT 'unknown',
    "nearShuttle" "YesNoUnknown" NOT NULL DEFAULT 'unknown',
    "noiselvl" "NoiseLevel" NOT NULL,
    "imageUrl" TEXT,
    "comments" TEXT,
    "reason" TEXT,

    CONSTRAINT "SpotEditRequest_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "SpotEditRequest_status_createdAt_idx" ON "SpotEditRequest"("status", "createdAt");

-- CreateIndex
CREATE INDEX "SpotEditRequest_spotId_idx" ON "SpotEditRequest"("spotId");

-- AddForeignKey
ALTER TABLE "SpotEditRequest" ADD CONSTRAINT "SpotEditRequest_spotId_fkey" FOREIGN KEY ("spotId") REFERENCES "Spot"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SpotEditRequest" ADD CONSTRAINT "SpotEditRequest_submittedByUserId_fkey" FOREIGN KEY ("submittedByUserId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
