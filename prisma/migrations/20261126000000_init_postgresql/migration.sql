-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateTable
CREATE TABLE "caregivers" (
    "id" UUID NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "email" VARCHAR(254) NOT NULL,
    "password_hash" TEXT NOT NULL,
    "phone" VARCHAR(30) NOT NULL DEFAULT '',
    "profile_image" VARCHAR(500) NOT NULL DEFAULT '',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "caregivers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "patients" (
    "id" UUID NOT NULL,
    "caregiver_id" UUID NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "date_of_birth" TIMESTAMP(3) NOT NULL,
    "gender" VARCHAR(30) NOT NULL DEFAULT '',
    "profile_image" VARCHAR(500) NOT NULL DEFAULT '',
    "medical_notes" VARCHAR(2000) NOT NULL DEFAULT '',
    "emergency_contact_name" VARCHAR(100) NOT NULL DEFAULT '',
    "emergency_contact_phone" VARCHAR(30) NOT NULL DEFAULT '',
    "emergency_contact_relationship" VARCHAR(60) NOT NULL DEFAULT '',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "patients_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "family_members" (
    "id" UUID NOT NULL,
    "patient_id" UUID NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "relationship" VARCHAR(60) NOT NULL,
    "profile_image" VARCHAR(500) NOT NULL DEFAULT '',
    "description" VARCHAR(1000) NOT NULL DEFAULT '',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "family_members_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "memories" (
    "id" UUID NOT NULL,
    "patient_id" UUID NOT NULL,
    "caregiver_id" UUID NOT NULL,
    "family_member_id" UUID,
    "title" VARCHAR(120) NOT NULL,
    "caption" VARCHAR(1500) NOT NULL DEFAULT '',
    "memory_date" TIMESTAMP(3) NOT NULL,
    "storage_key" VARCHAR(320) NOT NULL,
    "mime_type" VARCHAR(50) NOT NULL,
    "file_size" INTEGER NOT NULL,
    "width" INTEGER,
    "height" INTEGER,
    "status" VARCHAR(30) NOT NULL DEFAULT 'active',
    "created_by" UUID NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "memories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "storage_cleanup_tasks" (
    "id" UUID NOT NULL,
    "storage_key" VARCHAR(320) NOT NULL,
    "memory_id" UUID,
    "caregiver_id" UUID NOT NULL,
    "reason" VARCHAR(80) NOT NULL,
    "attempts" INTEGER NOT NULL DEFAULT 1,
    "last_error" VARCHAR(500) NOT NULL DEFAULT '',
    "resolved_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "storage_cleanup_tasks_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "caregivers_email_key" ON "caregivers"("email");

-- CreateIndex
CREATE INDEX "patients_caregiver_id_created_at_idx" ON "patients"("caregiver_id", "created_at" DESC);

-- CreateIndex
CREATE INDEX "family_members_patient_id_created_at_idx" ON "family_members"("patient_id", "created_at" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "memories_storage_key_key" ON "memories"("storage_key");

-- CreateIndex
CREATE INDEX "memories_caregiver_id_patient_id_memory_date_idx" ON "memories"("caregiver_id", "patient_id", "memory_date" DESC);

-- CreateIndex
CREATE INDEX "memories_patient_id_created_at_idx" ON "memories"("patient_id", "created_at" DESC);

-- CreateIndex
CREATE INDEX "memories_family_member_id_idx" ON "memories"("family_member_id");

-- CreateIndex
CREATE INDEX "memories_status_idx" ON "memories"("status");

-- CreateIndex
CREATE UNIQUE INDEX "storage_cleanup_tasks_storage_key_key" ON "storage_cleanup_tasks"("storage_key");

-- CreateIndex
CREATE INDEX "storage_cleanup_tasks_caregiver_id_resolved_at_idx" ON "storage_cleanup_tasks"("caregiver_id", "resolved_at");

-- AddForeignKey
ALTER TABLE "patients" ADD CONSTRAINT "patients_caregiver_id_fkey" FOREIGN KEY ("caregiver_id") REFERENCES "caregivers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "family_members" ADD CONSTRAINT "family_members_patient_id_fkey" FOREIGN KEY ("patient_id") REFERENCES "patients"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "memories" ADD CONSTRAINT "memories_patient_id_fkey" FOREIGN KEY ("patient_id") REFERENCES "patients"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "memories" ADD CONSTRAINT "memories_caregiver_id_fkey" FOREIGN KEY ("caregiver_id") REFERENCES "caregivers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "memories" ADD CONSTRAINT "memories_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "caregivers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "memories" ADD CONSTRAINT "memories_family_member_id_fkey" FOREIGN KEY ("family_member_id") REFERENCES "family_members"("id") ON DELETE SET NULL ON UPDATE CASCADE;

