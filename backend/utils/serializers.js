export function serializeCaregiver(doc) {
  if (!doc) return null;
  return {
    id: doc.id,
    _id: doc.id,
    name: doc.name,
    email: doc.email,
    phone: doc.phone || '',
    profileImage: doc.profileImage || '',
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

export function serializePatient(doc, { includeMedicalNotes = true } = {}) {
  if (!doc) return null;
  const serialized = {
    id: doc.id,
    _id: doc.id,
    caregiverId: doc.caregiverId,
    name: doc.name,
    dateOfBirth: doc.dateOfBirth,
    gender: doc.gender || '',
    profileImage: doc.profileImage || '',
    emergencyContact: {
      name: doc.emergencyContactName || '',
      phone: doc.emergencyContactPhone || '',
      relationship: doc.emergencyContactRelationship || '',
    },
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
  if (includeMedicalNotes) {
    serialized.medicalNotes = doc.medicalNotes || '';
  }
  return serialized;
}

export function serializeFamilyMember(doc) {
  if (!doc) return null;
  return {
    id: doc.id,
    _id: doc.id,
    patientId: doc.patientId,
    name: doc.name,
    relationship: doc.relationship,
    profileImage: doc.profileImage || '',
    description: doc.description || '',
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

export function serializeMemory(doc) {
  if (!doc) return null;

  const patientObj =
    doc.patient && typeof doc.patient === 'object'
      ? { id: doc.patient.id, _id: doc.patient.id, name: doc.patient.name }
      : doc.patientId;

  const familyObj =
    doc.familyMember && typeof doc.familyMember === 'object'
      ? {
          id: doc.familyMember.id,
          _id: doc.familyMember.id,
          name: doc.familyMember.name,
          relationship: doc.familyMember.relationship,
        }
      : doc.familyMemberId || null;

  return {
    id: doc.id,
    _id: doc.id,
    patientId: patientObj,
    caregiverId: doc.caregiverId,
    familyMemberId: familyObj,
    title: doc.title,
    caption: doc.caption || '',
    memoryDate: doc.memoryDate,
    mimeType: doc.mimeType,
    fileSize: doc.fileSize,
    width: doc.width,
    height: doc.height,
    status: doc.status || 'active',
    createdBy: doc.createdBy,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
    photoUrl: `/api/memories/${String(doc.id)}/photo`,
  };
}
