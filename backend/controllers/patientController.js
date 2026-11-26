import { getPrisma } from '../config/prisma.js';
import { deletePhotoObject } from '../services/storageService.js';
import AppError from '../utils/appError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { serializePatient } from '../utils/serializers.js';
import {
  assertPlainString,
  assertValidUuid,
  validateDateOfBirth,
  validateSafeImageUrl,
} from '../utils/validators.js';

const ALLOWED_GENDERS = new Set(['female', 'male', 'non-binary', 'prefer-not-to-say', '']);

function sanitizeEmergencyContact(raw) {
  if (raw === undefined || raw === null) return undefined;
  if (typeof raw !== 'object' || Array.isArray(raw)) {
    throw new AppError('Emergency contact must be an object.', 400, 'VALIDATION_ERROR');
  }
  return {
    emergencyContactName: assertPlainString(raw.name, 'Emergency contact name', { maxLength: 100 }),
    emergencyContactPhone: assertPlainString(raw.phone, 'Emergency contact phone', {
      maxLength: 30,
    }),
    emergencyContactRelationship: assertPlainString(
      raw.relationship,
      'Emergency contact relationship',
      { maxLength: 60 }
    ),
  };
}

export const listPatients = asyncHandler(async (req, res) => {
  const prisma = getPrisma();
  const patients = await prisma.patient.findMany({
    where: { caregiverId: req.caregiver.id },
    orderBy: { createdAt: 'desc' },
  });

  res.status(200).json({
    success: true,
    data: {
      patients: patients.map((p) => serializePatient(p)),
    },
  });
});

export const createPatient = asyncHandler(async (req, res) => {
  const name = assertPlainString(req.body?.name, 'Patient name', {
    required: true,
    minLength: 2,
    maxLength: 100,
  });
  const dateOfBirth = validateDateOfBirth(req.body?.dateOfBirth, true);
  const gender = assertPlainString(req.body?.gender, 'Gender', { maxLength: 30 });
  if (!ALLOWED_GENDERS.has(gender)) {
    throw new AppError('Invalid gender option.', 400, 'VALIDATION_ERROR');
  }
  const profileImage = validateSafeImageUrl(req.body?.profileImage, 'Patient profile image URL');
  const medicalNotes = assertPlainString(req.body?.medicalNotes, 'Medical notes', {
    maxLength: 2000,
  });
  const emergency = sanitizeEmergencyContact(req.body?.emergencyContact) || {
    emergencyContactName: '',
    emergencyContactPhone: '',
    emergencyContactRelationship: '',
  };

  const prisma = getPrisma();
  const patient = await prisma.patient.create({
    data: {
      caregiverId: req.caregiver.id,
      name,
      dateOfBirth,
      gender,
      profileImage,
      medicalNotes,
      ...emergency,
    },
  });

  res.status(201).json({
    success: true,
    data: {
      patient: serializePatient(patient),
    },
  });
});

export const getPatientById = asyncHandler(async (req, res) => {
  const { patientId } = req.params;
  assertValidUuid(patientId, 'patient ID');

  const prisma = getPrisma();
  const patient = await prisma.patient.findFirst({
    where: {
      id: patientId,
      caregiverId: req.caregiver.id,
    },
  });

  if (!patient) {
    throw new AppError('Patient record not found.', 404, 'PATIENT_NOT_FOUND');
  }

  res.status(200).json({
    success: true,
    data: {
      patient: serializePatient(patient),
    },
  });
});

export const updatePatient = asyncHandler(async (req, res) => {
  const { patientId } = req.params;
  assertValidUuid(patientId, 'patient ID');

  const prisma = getPrisma();
  const existing = await prisma.patient.findFirst({
    where: { id: patientId, caregiverId: req.caregiver.id },
  });

  if (!existing) {
    throw new AppError('Patient record not found.', 404, 'PATIENT_NOT_FOUND');
  }

  const data = {};

  if (req.body?.name !== undefined) {
    data.name = assertPlainString(req.body.name, 'Patient name', {
      required: true,
      minLength: 2,
      maxLength: 100,
    });
  }
  if (req.body?.dateOfBirth !== undefined) {
    data.dateOfBirth = validateDateOfBirth(req.body.dateOfBirth, true);
  }
  if (req.body?.gender !== undefined) {
    const gender = assertPlainString(req.body.gender, 'Gender', { maxLength: 30 });
    if (!ALLOWED_GENDERS.has(gender)) {
      throw new AppError('Invalid gender option.', 400, 'VALIDATION_ERROR');
    }
    data.gender = gender;
  }
  if (req.body?.profileImage !== undefined) {
    data.profileImage = validateSafeImageUrl(
      req.body.profileImage,
      'Patient profile image URL'
    );
  }
  if (req.body?.medicalNotes !== undefined) {
    data.medicalNotes = assertPlainString(req.body.medicalNotes, 'Medical notes', {
      maxLength: 2000,
    });
  }
  if (req.body?.emergencyContact !== undefined) {
    Object.assign(data, sanitizeEmergencyContact(req.body.emergencyContact));
  }

  const patient = await prisma.patient.update({
    where: { id: existing.id },
    data,
  });

  res.status(200).json({
    success: true,
    data: {
      patient: serializePatient(patient),
    },
  });
});

export const deletePatient = asyncHandler(async (req, res) => {
  const { patientId } = req.params;
  assertValidUuid(patientId, 'patient ID');

  const prisma = getPrisma();
  const patient = await prisma.patient.findFirst({
    where: {
      id: patientId,
      caregiverId: req.caregiver.id,
    },
  });

  if (!patient) {
    throw new AppError('Patient record not found.', 404, 'PATIENT_NOT_FOUND');
  }

  const memories = await prisma.memory.findMany({
    where: { patientId: patient.id, caregiverId: req.caregiver.id },
  });

  const deletedMemoryIds = [];
  for (const memory of memories) {
    try {
      await deletePhotoObject({ storageKey: memory.storageKey });
      deletedMemoryIds.push(memory.id);
    } catch (err) {
      if (deletedMemoryIds.length > 0) {
        await prisma.memory.deleteMany({
          where: { id: { in: deletedMemoryIds }, caregiverId: req.caregiver.id },
        });
      }
      throw err;
    }
  }

  await prisma.$transaction(async (tx) => {
    await tx.memory.deleteMany({
      where: { patientId: patient.id, caregiverId: req.caregiver.id },
    });
    await tx.familyMember.deleteMany({
      where: { patientId: patient.id },
    });
    await tx.patient.delete({
      where: { id: patient.id },
    });
  });

  res.status(200).json({
    success: true,
    message: 'Patient record, associated family members, and memories deleted.',
  });
});
