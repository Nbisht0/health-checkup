import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Edit3,
  Heart,
  Images,
  Plus,
  Trash2,
  User,
  X,
} from 'lucide-react';
import Button from '../../components/common/Button.jsx';
import Card from '../../components/common/Card.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import PageHeader from '../../components/common/PageHeader.jsx';
import SafeImage from '../../components/common/SafeImage.jsx';
import {
  createFamilyMember,
  deleteFamilyMember,
  listFamilyMembers,
  updateFamilyMember,
} from '../../services/familyService.js';
import { getPatientById, updatePatient } from '../../services/patientService.js';

function formatDateInput(dateValue) {
  if (!dateValue) return '';
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().slice(0, 10);
}

function formatReadableDate(dateValue) {
  if (!dateValue) return '—';
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return '—';
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(d);
}

export default function CaregiverPatientDetails() {
  const { patientId } = useParams();

  const [patient, setPatient] = useState(null);
  const [familyMembers, setFamilyMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('overview');

  const [editingPatient, setEditingPatient] = useState(false);
  const [patientForm, setPatientForm] = useState({
    name: '',
    dateOfBirth: '',
    gender: '',
    medicalNotes: '',
    emergencyName: '',
    emergencyPhone: '',
    emergencyRelationship: '',
  });
  const [patientFormError, setPatientFormError] = useState('');
  const [savingPatient, setSavingPatient] = useState(false);

  const [showFamilyForm, setShowFamilyForm] = useState(false);
  const [editingMemberId, setEditingMemberId] = useState('');
  const [familyForm, setFamilyForm] = useState({
    name: '',
    relationship: '',
    profileImage: '',
    description: '',
  });
  const [familyFormError, setFamilyFormError] = useState('');
  const [savingFamily, setSavingFamily] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [patientRecord, familyList] = await Promise.all([
        getPatientById(patientId),
        listFamilyMembers(patientId),
      ]);
      setPatient(patientRecord);
      setFamilyMembers(familyList);
      setPatientForm({
        name: patientRecord.name || '',
        dateOfBirth: formatDateInput(patientRecord.dateOfBirth),
        gender: patientRecord.gender || '',
        medicalNotes: patientRecord.medicalNotes || '',
        emergencyName: patientRecord.emergencyContact?.name || '',
        emergencyPhone: patientRecord.emergencyContact?.phone || '',
        emergencyRelationship: patientRecord.emergencyContact?.relationship || '',
      });
    } catch (err) {
      setPatient(null);
      setError(err?.message || 'Unable to load patient details.');
    } finally {
      setLoading(false);
    }
  }, [patientId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleSavePatient(e) {
    e.preventDefault();
    setPatientFormError('');
    if (patientForm.name.trim().length < 2) {
      setPatientFormError('Patient name must be at least 2 characters.');
      return;
    }
    if (!patientForm.dateOfBirth) {
      setPatientFormError('Date of birth is required.');
      return;
    }

    setSavingPatient(true);
    try {
      const updated = await updatePatient(patientId, {
        name: patientForm.name.trim(),
        dateOfBirth: patientForm.dateOfBirth,
        gender: patientForm.gender,
        medicalNotes: patientForm.medicalNotes.trim(),
        emergencyContact: {
          name: patientForm.emergencyName.trim(),
          phone: patientForm.emergencyPhone.trim(),
          relationship: patientForm.emergencyRelationship.trim(),
        },
      });
      setPatient(updated);
      setEditingPatient(false);
    } catch (err) {
      setPatientFormError(err?.message || 'Unable to update patient profile.');
    } finally {
      setSavingPatient(false);
    }
  }

  function openNewFamilyForm() {
    setEditingMemberId('');
    setFamilyForm({ name: '', relationship: '', profileImage: '', description: '' });
    setFamilyFormError('');
    setShowFamilyForm(true);
  }

  function openEditFamilyForm(member) {
    setEditingMemberId(member._id);
    setFamilyForm({
      name: member.name || '',
      relationship: member.relationship || '',
      profileImage: member.profileImage || '',
      description: member.description || '',
    });
    setFamilyFormError('');
    setShowFamilyForm(true);
  }

  async function handleSaveFamily(e) {
    e.preventDefault();
    setFamilyFormError('');
    if (!familyForm.name.trim()) {
      setFamilyFormError('Family member name is required.');
      return;
    }
    if (!familyForm.relationship.trim()) {
      setFamilyFormError('Relationship is required.');
      return;
    }

    setSavingFamily(true);
    try {
      const payload = {
        name: familyForm.name.trim(),
        relationship: familyForm.relationship.trim(),
        profileImage: familyForm.profileImage.trim(),
        description: familyForm.description.trim(),
      };
      if (editingMemberId) {
        const updated = await updateFamilyMember(patientId, editingMemberId, payload);
        setFamilyMembers((prev) =>
          prev.map((m) => (m._id === editingMemberId ? updated : m))
        );
      } else {
        const created = await createFamilyMember(patientId, payload);
        setFamilyMembers((prev) => [created, ...prev]);
      }
      setShowFamilyForm(false);
      setEditingMemberId('');
    } catch (err) {
      setFamilyFormError(err?.message || 'Unable to save family member.');
    } finally {
      setSavingFamily(false);
    }
  }

  async function handleDeleteFamily(familyMemberId) {
    try {
      await deleteFamilyMember(patientId, familyMemberId);
      setFamilyMembers((prev) => prev.filter((m) => m._id !== familyMemberId));
    } catch (err) {
      setError(err?.message || 'Unable to delete family member.');
    }
  }

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse" aria-busy="true">
        <div className="h-8 w-56 bg-[#F1EFE9] rounded-lg" />
        <div className="h-44 bg-white border border-[#E5E2DC] rounded-2xl" />
      </div>
    );
  }

  if (!patient) {
    return (
      <div className="space-y-6">
        <Link
          to="/caregiver/patients"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#0F766E] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Patients</span>
        </Link>
        <EmptyState
          icon={User}
          title="Patient record unavailable"
          description={error || 'This patient profile could not be found under your account.'}
          actionLabel="Retry"
          onAction={loadData}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/caregiver/patients"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#0F766E] hover:underline mb-3"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Patients</span>
        </Link>
        <PageHeader
          eyebrow="Patient Profile"
          title={patient.name}
          subtitle={`Born ${formatReadableDate(patient.dateOfBirth)}${
            patient.gender ? ` · ${patient.gender}` : ''
          }`}
          action={
            <div className="flex flex-wrap items-center gap-3">
              <Link to={`/caregiver/memories?patientId=${encodeURIComponent(patient._id)}`}>
                <Button variant="secondary">
                  <Images className="w-4 h-4 text-[#0F766E]" aria-hidden="true" />
                  <span>Family Memories</span>
                </Button>
              </Link>
              <Button variant="secondary" onClick={() => setEditingPatient((prev) => !prev)}>
                {editingPatient ? (
                  <>
                    <X className="w-4 h-4" aria-hidden="true" />
                    <span>Close Edit</span>
                  </>
                ) : (
                  <>
                    <Edit3 className="w-4 h-4" aria-hidden="true" />
                    <span>Edit Profile</span>
                  </>
                )}
              </Button>
            </div>
          }
        />
      </div>

      {error ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 p-4 rounded-2xl bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#991B1B]"
        >
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{error}</span>
        </div>
      ) : null}

      {editingPatient ? (
        <Card padding="p-6">
          <h2 className="text-lg font-semibold text-[#18222D] mb-4">Edit Patient Profile</h2>
          <form onSubmit={handleSavePatient} noValidate className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="edit-name" className="block text-sm font-medium text-[#18222D]">
                  Full Name *
                </label>
                <input
                  id="edit-name"
                  type="text"
                  value={patientForm.name}
                  onChange={(e) => setPatientForm((f) => ({ ...f, name: e.target.value }))}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#D6D2C9] bg-white text-sm text-[#18222D]"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="edit-dob" className="block text-sm font-medium text-[#18222D]">
                  Date of Birth *
                </label>
                <input
                  id="edit-dob"
                  type="date"
                  value={patientForm.dateOfBirth}
                  onChange={(e) =>
                    setPatientForm((f) => ({ ...f, dateOfBirth: e.target.value }))
                  }
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#D6D2C9] bg-white text-sm text-[#18222D]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="edit-notes" className="block text-sm font-medium text-[#18222D]">
                Care Notes
              </label>
              <textarea
                id="edit-notes"
                rows={3}
                value={patientForm.medicalNotes}
                onChange={(e) =>
                  setPatientForm((f) => ({ ...f, medicalNotes: e.target.value }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D6D2C9] bg-white text-sm text-[#18222D]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <input
                type="text"
                aria-label="Emergency contact name"
                value={patientForm.emergencyName}
                onChange={(e) =>
                  setPatientForm((f) => ({ ...f, emergencyName: e.target.value }))
                }
                placeholder="Emergency contact name"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#D6D2C9] bg-white text-sm"
              />
              <input
                type="tel"
                aria-label="Emergency contact phone"
                value={patientForm.emergencyPhone}
                onChange={(e) =>
                  setPatientForm((f) => ({ ...f, emergencyPhone: e.target.value }))
                }
                placeholder="Emergency phone"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#D6D2C9] bg-white text-sm"
              />
              <input
                type="text"
                aria-label="Emergency contact relationship"
                value={patientForm.emergencyRelationship}
                onChange={(e) =>
                  setPatientForm((f) => ({ ...f, emergencyRelationship: e.target.value }))
                }
                placeholder="Relationship"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#D6D2C9] bg-white text-sm"
              />
            </div>

            {patientFormError ? (
              <p role="alert" className="text-sm text-[#991B1B]">
                {patientFormError}
              </p>
            ) : null}

            <div className="flex justify-end gap-3">
              <Button variant="secondary" onClick={() => setEditingPatient(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={savingPatient}>
                {savingPatient ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </form>
        </Card>
      ) : null}

      <div
        role="tablist"
        aria-label="Patient profile sections"
        className="inline-flex items-center gap-1 p-1 bg-[#F1EFE9] border border-[#E5E2DC] rounded-xl"
      >
        {[
          { id: 'overview', label: 'Profile & Care Notes' },
          { id: 'family', label: `Family Members (${familyMembers.length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 text-sm font-medium rounded-lg min-h-[40px] transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === tab.id
                ? 'bg-white text-[#18222D] shadow-xs'
                : 'text-[#475569] hover:text-[#18222D]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'overview' ? (
        <Card className="space-y-5">
          <div>
            <h2 className="text-lg font-semibold text-[#18222D]">Care Preferences &amp; Notes</h2>
            <p className="mt-2 text-sm text-[#475569] leading-relaxed">
              {patient.medicalNotes || 'No care notes added yet.'}
            </p>
          </div>
          <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-[#E5E2DC] text-sm">
            <div>
              <dt className="text-xs text-[#64748B]">Emergency Contact</dt>
              <dd className="mt-1 font-medium text-[#18222D]">
                {patient.emergencyContact?.name || 'Not specified'}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#64748B]">Contact Phone</dt>
              <dd className="mt-1 font-medium text-[#18222D] font-mono-tabular">
                {patient.emergencyContact?.phone || '—'}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#64748B]">Relationship</dt>
              <dd className="mt-1 font-medium text-[#18222D]">
                {patient.emergencyContact?.relationship || '—'}
              </dd>
            </div>
          </dl>
        </Card>
      ) : null}

      {activeTab === 'family' ? (
        <div className="space-y-5">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-lg font-semibold text-[#18222D]">Family Circle</h2>
            <Button onClick={openNewFamilyForm}>
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Add Family Member</span>
            </Button>
          </div>

          {showFamilyForm ? (
            <Card padding="p-6">
              <h3 className="text-base font-semibold text-[#18222D] mb-4">
                {editingMemberId ? 'Edit Family Member' : 'Add Family Member'}
              </h3>
              <form onSubmit={handleSaveFamily} noValidate className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="fm-name" className="block text-sm font-medium text-[#18222D]">
                      Name *
                    </label>
                    <input
                      id="fm-name"
                      type="text"
                      value={familyForm.name}
                      onChange={(e) => setFamilyForm((f) => ({ ...f, name: e.target.value }))}
                      placeholder="Clara Holloway"
                      className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#D6D2C9] bg-white text-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="fm-rel" className="block text-sm font-medium text-[#18222D]">
                      Relationship *
                    </label>
                    <input
                      id="fm-rel"
                      type="text"
                      value={familyForm.relationship}
                      onChange={(e) =>
                        setFamilyForm((f) => ({ ...f, relationship: e.target.value }))
                      }
                      placeholder="Daughter"
                      className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#D6D2C9] bg-white text-sm"
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="fm-img" className="block text-sm font-medium text-[#18222D]">
                    Photo URL{' '}
                    <span className="text-[#64748B] font-normal">
                      (optional; upload full album photos in Family Memories)
                    </span>
                  </label>
                  <input
                    id="fm-img"
                    type="url"
                    value={familyForm.profileImage}
                    onChange={(e) =>
                      setFamilyForm((f) => ({ ...f, profileImage: e.target.value }))
                    }
                    placeholder="https://..."
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#D6D2C9] bg-white text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="fm-desc" className="block text-sm font-medium text-[#18222D]">
                    Familiar Story / Context
                  </label>
                  <textarea
                    id="fm-desc"
                    rows={2}
                    value={familyForm.description}
                    onChange={(e) =>
                      setFamilyForm((f) => ({ ...f, description: e.target.value }))
                    }
                    placeholder="Visits every Sunday afternoon for tea and garden walks."
                    className="w-full px-3.5 py-2 rounded-xl border border-[#D6D2C9] bg-white text-sm"
                  />
                </div>
                {familyFormError ? (
                  <p role="alert" className="text-sm text-[#991B1B]">
                    {familyFormError}
                  </p>
                ) : null}
                <div className="flex justify-end gap-3">
                  <Button variant="secondary" onClick={() => setShowFamilyForm(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={savingFamily}>
                    {savingFamily ? 'Saving...' : 'Save Family Member'}
                  </Button>
                </div>
              </form>
            </Card>
          ) : null}

          {familyMembers.length === 0 ? (
            <EmptyState
              icon={Heart}
              title="No family members added yet"
              description="Add close relatives and comforting descriptions for this patient."
              actionLabel="Add Family Member"
              onAction={openNewFamilyForm}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {familyMembers.map((member) => (
                <Card key={member._id} padding="p-0" className="overflow-hidden">
                  {member.profileImage ? (
                    <div className="aspect-[16/9] bg-[#F1EFE9]">
                      <SafeImage
                        src={member.profileImage}
                        alt={member.name}
                        fallbackTitle={member.name}
                        className="w-full h-full object-cover"
                        wrapperClassName="w-full h-full"
                      />
                    </div>
                  ) : null}
                  <div className="p-5 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-medium text-[#0F766E]">
                          {member.relationship}
                        </p>
                        <h3 className="text-lg font-semibold text-[#18222D]">{member.name}</h3>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEditFamilyForm(member)}
                          className="p-2 rounded-lg text-[#475569] hover:bg-[#F1EFE9] cursor-pointer"
                          aria-label={`Edit ${member.name}`}
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteFamily(member._id)}
                          className="p-2 rounded-lg text-[#991B1B] hover:bg-[#FEF2F2] cursor-pointer"
                          aria-label={`Remove ${member.name}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    {member.description ? (
                      <p className="text-sm text-[#475569] leading-relaxed">
                        {member.description}
                      </p>
                    ) : null}
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
