import { getPrisma } from '../config/prisma.js';
import AppError from '../utils/appError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { serializeFamilyMember } from '../utils/serializers.js';
import {
  assertPlainString,
  assertValidUuid,
  validateSafeImageUrl,
} from '../utils/validators.js';

async function findOwnedPatient(patientId, caregiverId) {
  assertValidUuid(patientId, 'patient ID');
  const prisma = getPrisma();
  const patient = await prisma.patient.findFirst({
    where: { id: patientId, caregiverId },
  });
  if (!patient) {
    throw new AppError('Patient record not found.', 404, 'PATIENT_NOT_FOUND');
  }
  return patient;
}

export const listFamilyMembers = asyncHandler(async (req, res) => {
  const patient = await findOwnedPatient(req.params.patientId, req.caregiver.id);
  const prisma = getPrisma();

  const familyMembers = await prisma.familyMember.findMany({
    where: { patientId: patient.id },
    orderBy: { createdAt: 'desc' },
  });

  res.status(200).json({
    success: true,
    data: {
      familyMembers: familyMembers.map(serializeFamilyMember),
    },
  });
});

export const createFamilyMember = asyncHandler(async (req, res) => {
  const patient = await findOwnedPatient(req.params.patientId, req.caregiver.id);

  const name = assertPlainString(req.body?.name, 'Family member name', {
    required: true,
    minLength: 1,
    maxLength: 100,
  });
  const relationship = assertPlainString(req.body?.relationship, 'Relationship', {
    required: true,
    minLength: 1,
    maxLength: 60,
  });
  const profileImage = validateSafeImageUrl(
    req.body?.profileImage,
    'Family member image URL'
  );
  const description = assertPlainString(req.body?.description, 'Description', {
    maxLength: 1000,
  });

  const prisma = getPrisma();
  const familyMember = await prisma.familyMember.create({
    data: {
      patientId: patient.id,
      name,
      relationship,
      profileImage,
      description,
    },
  });

  res.status(201).json({
    success: true,
    data: {
      familyMember: serializeFamilyMember(familyMember),
    },
  });
});

export const updateFamilyMember = asyncHandler(async (req, res) => {
  const patient = await findOwnedPatient(req.params.patientId, req.caregiver.id);
  const { familyMemberId } = req.params;
  assertValidUuid(familyMemberId, 'family member ID');

  const prisma = getPrisma();
  const existing = await prisma.familyMember.findFirst({
    where: { id: familyMemberId, patientId: patient.id },
  });
  if (!existing) {
    throw new AppError('Family member record not found.', 404, 'FAMILY_MEMBER_NOT_FOUND');
  }

  const data = {};
  if (req.body?.name !== undefined) {
    data.name = assertPlainString(req.body.name, 'Family member name', {
      required: true,
      minLength: 1,
      maxLength: 100,
    });
  }
  if (req.body?.relationship !== undefined) {
    data.relationship = assertPlainString(req.body.relationship, 'Relationship', {
      required: true,
      minLength: 1,
      maxLength: 60,
    });
  }
  if (req.body?.profileImage !== undefined) {
    data.profileImage = validateSafeImageUrl(
      req.body.profileImage,
      'Family member image URL'
    );
  }
  if (req.body?.description !== undefined) {
    data.description = assertPlainString(req.body.description, 'Description', {
      maxLength: 1000,
    });
  }

  const familyMember = await prisma.familyMember.update({
    where: { id: existing.id },
    data,
  });

  res.status(200).json({
    success: true,
    data: {
      familyMember: serializeFamilyMember(familyMember),
    },
  });
});

export const deleteFamilyMember = asyncHandler(async (req, res) => {
  const patient = await findOwnedPatient(req.params.patientId, req.caregiver.id);
  const { familyMemberId } = req.params;
  assertValidUuid(familyMemberId, 'family member ID');

  const prisma = getPrisma();
  const existing = await prisma.familyMember.findFirst({
    where: { id: familyMemberId, patientId: patient.id },
  });

  if (!existing) {
    throw new AppError('Family member record not found.', 404, 'FAMILY_MEMBER_NOT_FOUND');
  }

  await prisma.$transaction(async (tx) => {
    await tx.memory.updateMany({
      where: { patientId: patient.id, familyMemberId: existing.id },
      data: { familyMemberId: null },
    });
    await tx.familyMember.delete({
      where: { id: existing.id },
    });
  });

  res.status(200).json({
    success: true,
    message: 'Family member deleted.',
  });
});
