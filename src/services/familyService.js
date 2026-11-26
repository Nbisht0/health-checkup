import { apiRequest } from './apiClient.js';

export async function listFamilyMembers(patientId) {
  const response = await apiRequest(
    `/api/patients/${encodeURIComponent(patientId)}/family`,
    { method: 'GET' }
  );
  return response.data.familyMembers;
}

export async function createFamilyMember(patientId, payload) {
  const response = await apiRequest(
    `/api/patients/${encodeURIComponent(patientId)}/family`,
    {
      method: 'POST',
      body: JSON.stringify(payload),
    }
  );
  return response.data.familyMember;
}

export async function updateFamilyMember(patientId, familyMemberId, payload) {
  const response = await apiRequest(
    `/api/patients/${encodeURIComponent(patientId)}/family/${encodeURIComponent(familyMemberId)}`,
    {
      method: 'PUT',
      body: JSON.stringify(payload),
    }
  );
  return response.data.familyMember;
}

export async function deleteFamilyMember(patientId, familyMemberId) {
  return apiRequest(
    `/api/patients/${encodeURIComponent(patientId)}/family/${encodeURIComponent(familyMemberId)}`,
    { method: 'DELETE' }
  );
}
