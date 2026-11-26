import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Plus, Search, Trash2, Users, X } from 'lucide-react';
import Button from '../../components/common/Button.jsx';
import Card from '../../components/common/Card.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import PageHeader from '../../components/common/PageHeader.jsx';
import {
  createPatient,
  deletePatient,
  listPatients,
} from '../../services/patientService.js';

const EMPTY_FORM = {
  name: '',
  dateOfBirth: '',
  gender: '',
  profileImage: '',
  medicalNotes: '',
  emergencyName: '',
  emergencyPhone: '',
  emergencyRelationship: '',
};

function formatDate(dateValue) {
  if (!dateValue) return '—';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(date);
}

export default function CaregiverPatients() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [confirmDeleteId, setConfirmDeleteId] = useState('');
  const [deletingId, setDeletingId] = useState('');

  const loadPatients = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const records = await listPatients();
      setPatients(records);
    } catch (err) {
      setError(err?.message || 'Failed to load patients.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPatients();
  }, [loadPatients]);

  const filteredPatients = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return patients;
    return patients.filter((p) => p.name.toLowerCase().includes(normalized));
  }, [patients, query]);

  async function handleCreateSubmit(e) {
    e.preventDefault();
    setFormError('');

    if (form.name.trim().length < 2) {
      setFormError('Patient name must be at least 2 characters.');
      return;
    }
    if (!form.dateOfBirth) {
      setFormError('Date of birth is required.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await createPatient({
        name: form.name.trim(),
        dateOfBirth: form.dateOfBirth,
        gender: form.gender,
        profileImage: form.profileImage.trim(),
        medicalNotes: form.medicalNotes.trim(),
        emergencyContact: {
          name: form.emergencyName.trim(),
          phone: form.emergencyPhone.trim(),
          relationship: form.emergencyRelationship.trim(),
        },
      });
      setPatients((prev) => [created, ...prev]);
      setForm(EMPTY_FORM);
      setShowCreateForm(false);
    } catch (err) {
      setFormError(err?.message || 'Unable to create patient record.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(patientId) {
    setDeletingId(patientId);
    setError('');
    try {
      await deletePatient(patientId);
      setPatients((prev) => prev.filter((item) => item._id !== patientId));
      setConfirmDeleteId('');
    } catch (err) {
      setError(err?.message || 'Unable to delete patient record.');
    } finally {
      setDeletingId('');
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Caregiver Workspace"
        title="Patient Management"
        subtitle="Create and manage patient profiles securely scoped to your caregiver account."
        action={
          <Button onClick={() => setShowCreateForm((prev) => !prev)}>
            {showCreateForm ? (
              <>
                <X className="w-4 h-4" aria-hidden="true" />
                <span>Cancel</span>
              </>
            ) : (
              <>
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Add Patient</span>
              </>
            )}
          </Button>
        }
      />

      {error ? (
        <div
          role="alert"
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#991B1B]"
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{error}</span>
          </div>
          <Button variant="secondary" onClick={loadPatients}>
            Retry
          </Button>
        </div>
      ) : null}

      {showCreateForm ? (
        <Card padding="p-6">
          <h2 className="text-lg font-semibold text-[#18222D] mb-4">Add New Patient</h2>
          <form onSubmit={handleCreateSubmit} noValidate className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="pt-name" className="block text-sm font-medium text-[#18222D]">
                  Full Name *
                </label>
                <input
                  id="pt-name"
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="Margaret Holloway"
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#D6D2C9] bg-white text-sm text-[#18222D] focus:border-[#0F766E] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="pt-dob" className="block text-sm font-medium text-[#18222D]">
                  Date of Birth *
                </label>
                <input
                  id="pt-dob"
                  type="date"
                  value={form.dateOfBirth}
                  onChange={(e) => setForm((f) => ({ ...f, dateOfBirth: e.target.value }))}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#D6D2C9] bg-white text-sm text-[#18222D] focus:border-[#0F766E] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="pt-gender" className="block text-sm font-medium text-[#18222D]">
                  Gender <span className="text-[#64748B] font-normal">(optional)</span>
                </label>
                <select
                  id="pt-gender"
                  value={form.gender}
                  onChange={(e) => setForm((f) => ({ ...f, gender: e.target.value }))}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#D6D2C9] bg-white text-sm text-[#18222D] focus:border-[#0F766E] focus:outline-none"
                >
                  <option value="">Prefer not to specify</option>
                  <option value="female">Female</option>
                  <option value="male">Male</option>
                  <option value="non-binary">Non-binary</option>
                  <option value="prefer-not-to-say">Prefer not to say</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="pt-img" className="block text-sm font-medium text-[#18222D]">
                  Profile Image URL <span className="text-[#64748B] font-normal">(optional)</span>
                </label>
                <input
                  id="pt-img"
                  type="url"
                  value={form.profileImage}
                  onChange={(e) => setForm((f) => ({ ...f, profileImage: e.target.value }))}
                  placeholder="https://..."
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#D6D2C9] bg-white text-sm text-[#18222D] focus:border-[#0F766E] focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="pt-notes" className="block text-sm font-medium text-[#18222D]">
                Care &amp; Support Notes <span className="text-[#64748B] font-normal">(restricted to caregiver)</span>
              </label>
              <textarea
                id="pt-notes"
                rows={3}
                value={form.medicalNotes}
                onChange={(e) => setForm((f) => ({ ...f, medicalNotes: e.target.value }))}
                placeholder="Preferred routines, calming topics, communication preferences..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D6D2C9] bg-white text-sm text-[#18222D] focus:border-[#0F766E] focus:outline-none"
              />
            </div>

            <div className="pt-2 border-t border-[#E5E2DC]">
              <p className="text-sm font-medium text-[#18222D] mb-3">
                Emergency Contact <span className="text-[#64748B] font-normal">(optional)</span>
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <input
                  type="text"
                  aria-label="Emergency contact name"
                  value={form.emergencyName}
                  onChange={(e) => setForm((f) => ({ ...f, emergencyName: e.target.value }))}
                  placeholder="Contact name"
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#D6D2C9] bg-white text-sm text-[#18222D] focus:border-[#0F766E] focus:outline-none"
                />
                <input
                  type="tel"
                  aria-label="Emergency contact phone"
                  value={form.emergencyPhone}
                  onChange={(e) => setForm((f) => ({ ...f, emergencyPhone: e.target.value }))}
                  placeholder="Phone number"
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#D6D2C9] bg-white text-sm text-[#18222D] focus:border-[#0F766E] focus:outline-none"
                />
                <input
                  type="text"
                  aria-label="Emergency contact relationship"
                  value={form.emergencyRelationship}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, emergencyRelationship: e.target.value }))
                  }
                  placeholder="Relationship (e.g., Daughter)"
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#D6D2C9] bg-white text-sm text-[#18222D] focus:border-[#0F766E] focus:outline-none"
                />
              </div>
            </div>

            {formError ? (
              <p role="alert" className="text-sm text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-xl px-3.5 py-2.5">
                {formError}
              </p>
            ) : null}

            <div className="flex items-center justify-end gap-3 pt-2">
              <Button
                variant="secondary"
                onClick={() => {
                  setShowCreateForm(false);
                  setFormError('');
                }}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? 'Saving...' : 'Save Patient'}
              </Button>
            </div>
          </form>
        </Card>
      ) : null}

      <Card padding="p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E5E2DC]">
          <div className="relative flex-1 max-w-md">
            <Search
              className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <label htmlFor="patient-search" className="sr-only">
              Search patients
            </label>
            <input
              id="patient-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search patients by name..."
              className="w-full min-h-[44px] pl-10 pr-4 py-2 rounded-xl border border-[#D6D2C9] bg-white text-sm text-[#18222D] focus:border-[#0F766E] focus:outline-none"
            />
          </div>
          <p className="text-sm text-[#475569] tabular-nums">
            {loading ? 'Loading...' : `${filteredPatients.length} of ${patients.length} patients`}
          </p>
        </div>

        {loading ? (
          <div className="space-y-3 pt-5 animate-pulse" aria-busy="true">
            <div className="h-16 bg-[#F1EFE9] rounded-xl" />
            <div className="h-16 bg-[#F1EFE9] rounded-xl" />
          </div>
        ) : filteredPatients.length === 0 ? (
          <div className="pt-6">
            <EmptyState
              icon={Users}
              title={patients.length === 0 ? 'No patients created yet' : 'No matching patients'}
              description={
                patients.length === 0
                  ? 'Add a patient profile to start managing care details and family circle members.'
                  : 'Clear your search filter to view all patients.'
              }
              actionLabel={patients.length === 0 ? 'Add First Patient' : 'Clear Search'}
              onAction={() => {
                if (patients.length === 0) {
                  setShowCreateForm(true);
                } else {
                  setQuery('');
                }
              }}
            />
          </div>
        ) : (
          <div className="divide-y divide-[#E5E2DC]">
            {filteredPatients.map((patient) => (
              <div
                key={patient._id}
                className="py-5 last:pb-1 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-sm">
                    <h2 className="text-lg font-semibold text-[#18222D]">{patient.name}</h2>
                    <span className="text-[#64748B]" aria-hidden="true">·</span>
                    <span className="text-[#475569]">DOB {formatDate(patient.dateOfBirth)}</span>
                    {patient.gender ? (
                      <>
                        <span className="text-[#64748B]" aria-hidden="true">·</span>
                        <span className="text-[#475569] capitalize">{patient.gender}</span>
                      </>
                    ) : null}
                  </div>
                  {patient.emergencyContact?.name ? (
                    <p className="text-xs text-[#64748B]">
                      Emergency Contact: {patient.emergencyContact.name}
                      {patient.emergencyContact.phone
                        ? ` (${patient.emergencyContact.phone})`
                        : ''}
                    </p>
                  ) : null}
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <Link
                    to={`/caregiver/patients/${patient._id}`}
                    className="inline-flex items-center justify-center min-h-[44px] px-4 py-2 rounded-lg border border-[#D6D2C9] bg-white hover:border-[#0F766E] text-sm font-medium text-[#18222D] whitespace-nowrap"
                  >
                    View &amp; Family
                  </Link>

                  {confirmDeleteId === patient._id ? (
                    <div className="flex items-center gap-2">
                      <Button
                        variant="secondary"
                        onClick={() => setConfirmDeleteId('')}
                        disabled={deletingId === patient._id}
                      >
                        Cancel
                      </Button>
                      <button
                        type="button"
                        onClick={() => handleDelete(patient._id)}
                        disabled={deletingId === patient._id}
                        className="min-h-[44px] px-4 py-2 rounded-lg bg-[#DC2626] text-white hover:bg-[#B91C1C] text-sm font-medium cursor-pointer whitespace-nowrap disabled:opacity-50"
                      >
                        {deletingId === patient._id ? 'Deleting...' : 'Confirm Delete'}
                      </button>
                    </div>
                  ) : (
                    <Button
                      variant="ghost"
                      onClick={() => setConfirmDeleteId(patient._id)}
                      aria-label={`Delete ${patient.name}`}
                      className="text-[#991B1B] hover:bg-[#FEF2F2]"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                      <span>Delete</span>
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
