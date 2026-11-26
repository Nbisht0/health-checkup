import { isStorageConfigured } from '../config/env.js';
import { getPrisma } from '../config/prisma.js';
import {
  deletePhotoObject,
  getPhotoObjectBuffer,
  putPhotoObject,
} from '../services/storageService.js';
import AppError from '../utils/appError.js';
import asyncHandler from '../utils/asyncHandler.js';
import {
  generateSafeStorageKey,
  processAndSanitizeImage,
} from '../utils/imageValidation.js';
import { serializeMemory } from '../utils/serializers.js';
import {
  assertPlainString,
  assertValidUuid,
  validateMemoryDate,
} from '../utils/validators.js';

async function assertOwnedPatient(patientId, caregiverId) {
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

async function assertPatientFamilyMember(familyMemberId, patientId) {
  if (familyMemberId === undefined || familyMemberId === null || familyMemberId === '') {
    return null;
  }
  assertValidUuid(familyMemberId, 'family member ID');
  const prisma = getPrisma();
  const member = await prisma.familyMember.findFirst({
    where: { id: familyMemberId, patientId },
  });
  if (!member) {
    throw new AppError(
      'Selected family member does not belong to this patient.',
      400,
      'INVALID_FAMILY_MEMBER'
    );
  }
  return member.id;
}

async function recordStorageCleanupTask({
  storageKey,
  memoryId = null,
  caregiverId,
  reason,
  errorMessage = '',
}) {
  try {
    const prisma = getPrisma();
    const safeMessage = String(errorMessage || '').slice(0, 500);
    await prisma.storageCleanupTask.upsert({
      where: { storageKey },
      create: {
        storageKey,
        memoryId,
        caregiverId,
        reason,
        attempts: 1,
        lastError: safeMessage,
      },
      update: {
        memoryId,
        reason,
        attempts: { increment: 1 },
        lastError: safeMessage,
        resolvedAt: null,
      },
    });
  } catch (logErr) {
    console.error('[NeuroAid Cleanup] Failed to record cleanup task:', logErr?.message);
  }
}

export const listMemories = asyncHandler(async (req, res) => {
  const prisma = getPrisma();
  const where = {
    caregiverId: req.caregiver.id,
    status: 'active',
  };

  if (req.query?.patientId) {
    const patient = await assertOwnedPatient(String(req.query.patientId), req.caregiver.id);
    where.patientId = patient.id;
  }

  if (req.query?.familyMemberId) {
    const memberId = String(req.query.familyMemberId);
    assertValidUuid(memberId, 'family member ID');
    where.familyMemberId = memberId;
  }

  if (req.query?.search) {
    const searchText = assertPlainString(String(req.query.search), 'Search query', {
      required: false,
      maxLength: 100,
    });
    if (searchText) {
      where.title = { contains: searchText, mode: 'insensitive' };
    }
  }

  if (req.query?.dateFrom || req.query?.dateTo) {
    const dateFilter = {};
    if (req.query.dateFrom) {
      dateFilter.gte = validateMemoryDate(String(req.query.dateFrom), true);
    }
    if (req.query.dateTo) {
      const endDate = validateMemoryDate(String(req.query.dateTo), true);
      endDate.setUTCHours(23, 59, 59, 999);
      dateFilter.lte = endDate;
    }
    where.memoryDate = dateFilter;
  }

  const memories = await prisma.memory.findMany({
    where,
    include: {
      patient: { select: { id: true, name: true } },
      familyMember: { select: { id: true, name: true, relationship: true } },
    },
    orderBy: [{ memoryDate: 'desc' }, { createdAt: 'desc' }],
  });

  res.status(200).json({
    success: true,
    data: {
      memories: memories.map(serializeMemory),
      storageConfigured: isStorageConfigured(),
    },
  });
});

export const getMemoryById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  assertValidUuid(id, 'memory ID');

  const prisma = getPrisma();
  const memory = await prisma.memory.findFirst({
    where: { id, caregiverId: req.caregiver.id, status: 'active' },
    include: {
      patient: { select: { id: true, name: true } },
      familyMember: { select: { id: true, name: true, relationship: true } },
    },
  });

  if (!memory) {
    throw new AppError('Memory record not found.', 404, 'MEMORY_NOT_FOUND');
  }

  res.status(200).json({
    success: true,
    data: {
      memory: serializeMemory(memory),
    },
  });
});

export const getMemoryPhoto = asyncHandler(async (req, res) => {
  const { id } = req.params;
  assertValidUuid(id, 'memory ID');

  const prisma = getPrisma();
  const memory = await prisma.memory.findFirst({
    where: { id, caregiverId: req.caregiver.id, status: 'active' },
  });
  if (!memory) {
    throw new AppError('Memory record not found.', 404, 'MEMORY_NOT_FOUND');
  }

  const { buffer, contentType } = await getPhotoObjectBuffer({
    storageKey: memory.storageKey,
  });

  res.set({
    'Content-Type': memory.mimeType || contentType,
    'Content-Length': String(buffer.length),
    'Cache-Control': 'private, max-age=300',
    'X-Content-Type-Options': 'nosniff',
    'Content-Security-Policy': "default-src 'none'",
  });

  res.status(200).send(buffer);
});

export const createMemory = asyncHandler(async (req, res) => {
  const patient = await assertOwnedPatient(req.body?.patientId, req.caregiver.id);
  const familyMemberId = await assertPatientFamilyMember(req.body?.familyMemberId, patient.id);

  const title = assertPlainString(req.body?.title, 'Memory title', {
    required: true,
    minLength: 2,
    maxLength: 120,
  });
  const caption = assertPlainString(req.body?.caption, 'Caption', {
    required: false,
    maxLength: 1500,
  });
  const memoryDate = validateMemoryDate(req.body?.memoryDate, true);

  if (!req.file?.buffer) {
    throw new AppError('A photograph file is required.', 400, 'PHOTO_REQUIRED');
  }

  if (!isStorageConfigured()) {
    throw new AppError(
      'Photo object storage is not configured. Set STORAGE_BUCKET, STORAGE_REGION, STORAGE_ACCESS_KEY_ID, and STORAGE_SECRET_ACCESS_KEY on the server.',
      503,
      'STORAGE_NOT_CONFIGURED'
    );
  }

  const processed = await processAndSanitizeImage(req.file.buffer);
  const storageKey = generateSafeStorageKey({
    caregiverId: req.caregiver.id,
    patientId: patient.id,
    extension: processed.extension,
  });

  await putPhotoObject({
    storageKey,
    buffer: processed.buffer,
    mimeType: processed.mimeType,
  });

  const prisma = getPrisma();
  let createdMemory;
  try {
    createdMemory = await prisma.memory.create({
      data: {
        patientId: patient.id,
        caregiverId: req.caregiver.id,
        familyMemberId,
        title,
        caption,
        memoryDate,
        storageKey,
        mimeType: processed.mimeType,
        fileSize: processed.fileSize,
        width: processed.width,
        height: processed.height,
        createdBy: req.caregiver.id,
      },
      include: {
        patient: { select: { id: true, name: true } },
        familyMember: { select: { id: true, name: true, relationship: true } },
      },
    });
  } catch (dbErr) {
    try {
      await deletePhotoObject({ storageKey });
    } catch (rollbackErr) {
      console.error('[NeuroAid Memory] Failed to roll back orphaned photo object after DB error.');
      await recordStorageCleanupTask({
        storageKey,
        caregiverId: req.caregiver.id,
        reason: 'create_rollback_failed',
        errorMessage: rollbackErr?.message || 'Rollback delete failed',
      });
    }
    throw dbErr;
  }

  res.status(201).json({
    success: true,
    data: {
      memory: serializeMemory(createdMemory),
    },
  });
});

export const updateMemory = asyncHandler(async (req, res) => {
  const { id } = req.params;
  assertValidUuid(id, 'memory ID');

  const prisma = getPrisma();
  const existing = await prisma.memory.findFirst({
    where: { id, caregiverId: req.caregiver.id, status: 'active' },
  });
  if (!existing) {
    throw new AppError('Memory record not found.', 404, 'MEMORY_NOT_FOUND');
  }

  const updates = {};
  if (req.body?.title !== undefined) {
    updates.title = assertPlainString(req.body.title, 'Memory title', {
      required: true,
      minLength: 2,
      maxLength: 120,
    });
  }
  if (req.body?.caption !== undefined) {
    updates.caption = assertPlainString(req.body.caption, 'Caption', {
      required: false,
      maxLength: 1500,
    });
  }
  if (req.body?.memoryDate !== undefined) {
    updates.memoryDate = validateMemoryDate(req.body.memoryDate, true);
  }
  if (req.body?.familyMemberId !== undefined) {
    updates.familyMemberId = await assertPatientFamilyMember(
      req.body.familyMemberId,
      existing.patientId
    );
  }

  let newStorageKey = null;
  const previousStorageKey = existing.storageKey;

  if (req.file?.buffer) {
    if (!isStorageConfigured()) {
      throw new AppError(
        'Photo object storage is not configured. Set STORAGE_BUCKET, STORAGE_REGION, STORAGE_ACCESS_KEY_ID, and STORAGE_SECRET_ACCESS_KEY on the server.',
        503,
        'STORAGE_NOT_CONFIGURED'
      );
    }
    const processed = await processAndSanitizeImage(req.file.buffer);
    newStorageKey = generateSafeStorageKey({
      caregiverId: req.caregiver.id,
      patientId: existing.patientId,
      extension: processed.extension,
    });
    await putPhotoObject({
      storageKey: newStorageKey,
      buffer: processed.buffer,
      mimeType: processed.mimeType,
    });
    updates.storageKey = newStorageKey;
    updates.mimeType = processed.mimeType;
    updates.fileSize = processed.fileSize;
    updates.width = processed.width;
    updates.height = processed.height;
  }

  let updated;
  try {
    updated = await prisma.memory.update({
      where: { id: existing.id },
      data: updates,
      include: {
        patient: { select: { id: true, name: true } },
        familyMember: { select: { id: true, name: true, relationship: true } },
      },
    });
  } catch (dbErr) {
    if (newStorageKey) {
      await deletePhotoObject({ storageKey: newStorageKey }).catch(async (rollbackErr) => {
        await recordStorageCleanupTask({
          storageKey: newStorageKey,
          memoryId: existing.id,
          caregiverId: req.caregiver.id,
          reason: 'update_rollback_failed',
          errorMessage: rollbackErr?.message || 'Rollback delete failed',
        });
      });
    }
    throw dbErr;
  }

  let cleanupWarning = null;
  if (newStorageKey && previousStorageKey && previousStorageKey !== newStorageKey) {
    try {
      await deletePhotoObject({ storageKey: previousStorageKey });
    } catch (cleanupErr) {
      await recordStorageCleanupTask({
        storageKey: previousStorageKey,
        memoryId: existing.id,
        caregiverId: req.caregiver.id,
        reason: 'replaced_photo_cleanup_failed',
        errorMessage: cleanupErr?.message || 'Old photo cleanup failed',
      });
      cleanupWarning = 'Previous photograph cleanup failed and has been queued for retry.';
    }
  }

  res.status(200).json({
    success: true,
    data: {
      memory: serializeMemory(updated),
      ...(cleanupWarning ? { warning: cleanupWarning } : {}),
    },
  });
});

export const deleteMemory = asyncHandler(async (req, res) => {
  const { id } = req.params;
  assertValidUuid(id, 'memory ID');

  const prisma = getPrisma();
  const memory = await prisma.memory.findFirst({
    where: { id, caregiverId: req.caregiver.id },
  });
  if (!memory) {
    throw new AppError('Memory record not found.', 404, 'MEMORY_NOT_FOUND');
  }

  try {
    await deletePhotoObject({ storageKey: memory.storageKey });
  } catch (storageErr) {
    await recordStorageCleanupTask({
      storageKey: memory.storageKey,
      memoryId: memory.id,
      caregiverId: req.caregiver.id,
      reason: 'storage_delete_failed',
      errorMessage: storageErr?.message || 'Object storage delete failed',
    });
    throw storageErr;
  }

  try {
    await prisma.$transaction(async (tx) => {
      await tx.memory.delete({
        where: { id: memory.id },
      });
      await tx.storageCleanupTask.updateMany({
        where: { storageKey: memory.storageKey, resolvedAt: null },
        data: { resolvedAt: new Date() },
      });
    });
  } catch (dbErr) {
    await prisma.memory
      .update({
        where: { id: memory.id },
        data: { status: 'pending_cleanup' },
      })
      .catch(() => {});

    await recordStorageCleanupTask({
      storageKey: memory.storageKey,
      memoryId: memory.id,
      caregiverId: req.caregiver.id,
      reason: 'db_delete_failed_after_storage_delete',
      errorMessage: dbErr?.message || 'Database record deletion failed after storage deletion',
    });

    throw new AppError(
      'Photograph was removed from storage, but the database cleanup could not complete. The memory has been marked pending cleanup and queued for retry.',
      500,
      'MEMORY_DELETE_INCOMPLETE'
    );
  }

  res.status(200).json({
    success: true,
    message: 'Family memory and photograph deleted.',
  });
});

export const listCleanupTasks = asyncHandler(async (req, res) => {
  const prisma = getPrisma();
  const tasks = await prisma.storageCleanupTask.findMany({
    where: { caregiverId: req.caregiver.id },
    orderBy: { updatedAt: 'desc' },
    take: 50,
  });

  res.status(200).json({
    success: true,
    data: {
      tasks,
    },
  });
});

export const retryCleanupTasks = asyncHandler(async (req, res) => {
  const prisma = getPrisma();
  const pendingTasks = await prisma.storageCleanupTask.findMany({
    where: { caregiverId: req.caregiver.id, resolvedAt: null },
  });

  const summary = {
    attempted: pendingTasks.length,
    resolved: 0,
    failed: 0,
  };

  for (const task of pendingTasks) {
    try {
      if (task.reason === 'db_delete_failed_after_storage_delete' && task.memoryId) {
        await prisma.memory.deleteMany({
          where: { id: task.memoryId, caregiverId: req.caregiver.id },
        });
      } else {
        await deletePhotoObject({ storageKey: task.storageKey });
        if (task.reason === 'storage_delete_failed' && task.memoryId) {
          await prisma.memory.deleteMany({
            where: { id: task.memoryId, caregiverId: req.caregiver.id },
          });
        }
      }

      await prisma.storageCleanupTask.update({
        where: { id: task.id },
        data: { resolvedAt: new Date(), lastError: '' },
      });
      summary.resolved += 1;
    } catch (err) {
      await prisma.storageCleanupTask.update({
        where: { id: task.id },
        data: {
          attempts: { increment: 1 },
          lastError: String(err?.message || 'Retry failed').slice(0, 500),
        },
      });
      summary.failed += 1;
    }
  }

  res.status(200).json({
    success: true,
    data: { summary },
  });
});
