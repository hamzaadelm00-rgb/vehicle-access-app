-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('ADMINISTRATOR', 'GATE_SECURITY', 'EMPLOYEE');

-- CreateEnum
CREATE TYPE "ApplicationStatus" AS ENUM ('PENDING_SECURITY_CLEARANCE', 'APPROVED', 'REJECTED', 'NON_GRATA');

-- CreateEnum
CREATE TYPE "FileCategory" AS ENUM ('CONSOLIDATED_PDF', 'VEHICLE_PHOTO');

-- CreateEnum
CREATE TYPE "GateVerdict" AS ENUM ('AUTHORIZED', 'PENDING_OR_REJECTED', 'NOT_FOUND', 'BLACKLISTED');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "role" "UserRole" NOT NULL DEFAULT 'EMPLOYEE',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Company" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Company_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UploadedFile" (
    "id" TEXT NOT NULL,
    "originalName" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "sizeBytes" INTEGER NOT NULL,
    "category" "FileCategory" NOT NULL,
    "data" BYTEA NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UploadedFile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VehicleApplication" (
    "id" TEXT NOT NULL,
    "appId" SERIAL NOT NULL,
    "submittedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "status" "ApplicationStatus" NOT NULL DEFAULT 'PENDING_SECURITY_CLEARANCE',
    "workflowType" TEXT NOT NULL DEFAULT 'Vehicle Access Pass',
    "formVariant" TEXT NOT NULL DEFAULT 'Full Registration',
    "fullName" TEXT NOT NULL,
    "email" TEXT NOT NULL DEFAULT '',
    "mobile" TEXT NOT NULL,
    "whatsapp" TEXT NOT NULL DEFAULT '',
    "govIdType" TEXT NOT NULL DEFAULT 'Iqama',
    "govIdNumber" TEXT NOT NULL,
    "driversIdNumber" TEXT NOT NULL DEFAULT '',
    "jobTrade" TEXT NOT NULL DEFAULT '',
    "employeeNumber" TEXT NOT NULL DEFAULT '',
    "employeeCardCode" TEXT NOT NULL,
    "organization" TEXT NOT NULL,
    "subcontractor" TEXT NOT NULL DEFAULT '',
    "thirdPartySponsor" TEXT NOT NULL DEFAULT 'No',
    "dateJoined" TEXT NOT NULL DEFAULT '',
    "reportsTo" TEXT NOT NULL DEFAULT '',
    "iqamaExpiry" TEXT NOT NULL DEFAULT '',
    "passportExpiry" TEXT NOT NULL DEFAULT '',
    "insuranceExpiry" TEXT NOT NULL DEFAULT '',
    "gender" TEXT NOT NULL DEFAULT 'Male',
    "nationality" TEXT NOT NULL DEFAULT '',
    "dateOfBirth" TEXT NOT NULL DEFAULT '',
    "passportNumber" TEXT NOT NULL DEFAULT '',
    "language" TEXT NOT NULL DEFAULT 'Arabic / English',
    "safetyInductionDate" TEXT NOT NULL DEFAULT '',
    "sponsorName" TEXT NOT NULL DEFAULT '',
    "submittedBy" TEXT NOT NULL DEFAULT 'Self Portal',
    "submittedByUserId" TEXT,
    "plateLettersAr" TEXT NOT NULL DEFAULT '',
    "plateLettersEn" TEXT NOT NULL DEFAULT '',
    "plateNumbers" TEXT NOT NULL,
    "plateNormalizedEn" TEXT NOT NULL DEFAULT '',
    "plateNormalizedAr" TEXT NOT NULL DEFAULT '',
    "registrationInfo" TEXT NOT NULL DEFAULT '',
    "permitNumber" TEXT NOT NULL DEFAULT '',
    "qrToken" TEXT NOT NULL,
    "documentsPdfName" TEXT NOT NULL DEFAULT '',
    "documentsPdfFileId" TEXT,
    "vehiclePhotoName" TEXT NOT NULL DEFAULT '',
    "vehiclePhotoFileId" TEXT,
    "approvedByUserId" TEXT,
    "approvedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "VehicleApplication_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "NonGrataEntry" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "plateLettersAr" TEXT NOT NULL DEFAULT '',
    "plateLettersEn" TEXT NOT NULL DEFAULT '',
    "plateNumbers" TEXT NOT NULL DEFAULT '',
    "plateNormalizedEn" TEXT NOT NULL DEFAULT '',
    "plateNormalizedAr" TEXT NOT NULL DEFAULT '',
    "govIdNumber" TEXT NOT NULL DEFAULT '',
    "fullName" TEXT NOT NULL DEFAULT 'Flagged Individual',
    "organization" TEXT NOT NULL DEFAULT 'External / Unspecified',
    "reason" TEXT NOT NULL,
    "dateFlagged" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdByUserId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "NonGrataEntry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GateScanLog" (
    "id" TEXT NOT NULL,
    "query" TEXT NOT NULL,
    "verdict" "GateVerdict" NOT NULL,
    "matchedAppId" INTEGER,
    "matchedNonGrataCode" TEXT,
    "scannedByUserId" TEXT,
    "scannedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GateScanLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Company_name_key" ON "Company"("name");

-- CreateIndex
CREATE UNIQUE INDEX "VehicleApplication_appId_key" ON "VehicleApplication"("appId");

-- CreateIndex
CREATE UNIQUE INDEX "VehicleApplication_qrToken_key" ON "VehicleApplication"("qrToken");

-- CreateIndex
CREATE UNIQUE INDEX "VehicleApplication_documentsPdfFileId_key" ON "VehicleApplication"("documentsPdfFileId");

-- CreateIndex
CREATE UNIQUE INDEX "VehicleApplication_vehiclePhotoFileId_key" ON "VehicleApplication"("vehiclePhotoFileId");

-- CreateIndex
CREATE INDEX "VehicleApplication_status_idx" ON "VehicleApplication"("status");

-- CreateIndex
CREATE INDEX "VehicleApplication_govIdNumber_idx" ON "VehicleApplication"("govIdNumber");

-- CreateIndex
CREATE INDEX "VehicleApplication_employeeCardCode_idx" ON "VehicleApplication"("employeeCardCode");

-- CreateIndex
CREATE INDEX "VehicleApplication_plateNumbers_idx" ON "VehicleApplication"("plateNumbers");

-- CreateIndex
CREATE INDEX "VehicleApplication_plateNormalizedEn_idx" ON "VehicleApplication"("plateNormalizedEn");

-- CreateIndex
CREATE INDEX "VehicleApplication_organization_idx" ON "VehicleApplication"("organization");

-- CreateIndex
CREATE UNIQUE INDEX "NonGrataEntry_code_key" ON "NonGrataEntry"("code");

-- CreateIndex
CREATE INDEX "NonGrataEntry_isActive_idx" ON "NonGrataEntry"("isActive");

-- CreateIndex
CREATE INDEX "NonGrataEntry_plateNumbers_idx" ON "NonGrataEntry"("plateNumbers");

-- CreateIndex
CREATE INDEX "NonGrataEntry_govIdNumber_idx" ON "NonGrataEntry"("govIdNumber");

-- CreateIndex
CREATE INDEX "GateScanLog_scannedAt_idx" ON "GateScanLog"("scannedAt");

-- AddForeignKey
ALTER TABLE "VehicleApplication" ADD CONSTRAINT "VehicleApplication_documentsPdfFileId_fkey" FOREIGN KEY ("documentsPdfFileId") REFERENCES "UploadedFile"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VehicleApplication" ADD CONSTRAINT "VehicleApplication_vehiclePhotoFileId_fkey" FOREIGN KEY ("vehiclePhotoFileId") REFERENCES "UploadedFile"("id") ON DELETE SET NULL ON UPDATE CASCADE;
