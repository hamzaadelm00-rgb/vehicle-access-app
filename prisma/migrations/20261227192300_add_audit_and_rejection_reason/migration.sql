-- AlterTable
ALTER TABLE "VehicleApplication" ADD COLUMN     "rejectionReason" TEXT,
ADD COLUMN     "reviewedByName" TEXT,
ADD COLUMN     "reviewedAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "NonGrataEntry" ADD COLUMN     "createdByName" TEXT;
