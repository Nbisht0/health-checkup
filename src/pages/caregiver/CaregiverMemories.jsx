import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  Edit3,
  Filter,
  Heart,
  Plus,
  Search,
  Trash2,
  Users,
} from 'lucide-react';
import Button from '../../components/common/Button.jsx';
import Card from '../../components/common/Card.jsx';
import PageHeader from '../../components/common/PageHeader.jsx';
import FamilyMemberSelector from '../../components/memories/FamilyMemberSelector.jsx';
import MemoryGallery from '../../components/memories/MemoryGallery.jsx';
import MemoryUploadForm from '../../components/memories/MemoryUploadForm.jsx';
import MemoryViewer from '../../components/memories/MemoryViewer.jsx';
import {
  createFamilyMember,
  deleteFamilyMember,
  listFamilyMembers,
  updateFamilyMember,
} from '../../services/familyService.js';
import {
  deleteMemory,
  listMemories,
  updateMemory,
  uploadMemoryWithProgress,
} from '../../services/memoryService.js';
import { listPatients } from '../../services/patientService.js';

export default function CaregiverMemories() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialPatientParam = searchParams.get('patientId') || '';

  const [patients, setPatients] = useState([]);
  const [familyMembersByPatient, setFamilyMembersByPatient] = useState({});
  const [memories, setMemories] = useState([]);
  const [storageConfigured, setStorageConfigured] = useState(true);

  const [selectedPatientId, setSelectedPatientId] = useState(initialPatientParam);
  const [selectedFamilyId, setSelectedFamilyId] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const [loadingPatients, setLoadingPatients] = useState(true);
  const [loadingMemories, setLoadingMemories] = useState(true);
  const [error, setError] = useState('');

  const [showForm, setShowForm] = useState(false);
  const [editingMemory, setEditingMemory] = useState(null);
  const [viewerIndex, setViewerIndex] = useState(-1);
  const [confirmDeleteMemory, setConfirmDeleteMemory] = useState(null);
  const [deletingId, setDeletingId] = useState('');

  const [showFamilyPanel, setShowFamilyPanel] = useState(false);
  const [familyFormOpen, setFamilyFormOpen] = useState(false);
  const [editingFamilyMember, setEditingFamilyMember] = useState(null);
  const [familyForm, setFamilyForm] = useState({ name: '', relationship: '', description: '' });
  const [familyError, setFamilyError] = useState('');
  const [savingFamily, setSavingFamily] = useState(false);

  const loadFamilyForPatient = useCallback(async (patientId) => {
    if (!patientId) return [];
    const members = await listFamilyMembers(patientId);
    setFamilyMembersByPatient((prev) => ({
      ...prev,
      [patientId]: members,
    }));
    return members;
  }, []);

  const loadPatientsAndFamilies = useCallback(async () => {
    setLoadingPatients(true);
    setError('');
    try {
      const patientList = await listPatients();
      setPatients(patientList);

      const resolvedPatientId =
        initialPatientParam && patientList.some((p) => p._id === initialPatientParam)
          ? initialPatientParam
          : selectedPatientId && patientList.some((p) => p._id === selectedPatientId)
            ? selectedPatientId
            : '';

      if (resolvedPatientId !== selectedPatientId) {
        setSelectedPatientId(resolvedPatientId);
      }

      if (patientList.length > 0) {
        const familyEntries = await Promise.all(
          patientList.map(async (patient) => {
            try {
              const members = await listFamilyMembers(patient._id);
              return [patient._id, members];
            } catch {
              return [patient._id, []];
            }
          })
        );
        setFamilyMembersByPatient(Object.fromEntries(familyEntries));
      }
    } catch (err) {
      setPatients([]);
      setError(err?.message || 'Unable to load caregiver patient records.');
    } finally {
      setLoadingPatients(false);
    }
  }, [initialPatientParam, selectedPatientId]);

  const loadMemories = useCallback(async () => {
    setLoadingMemories(true);
    setError('');
    try {
      const data = await listMemories({
        patientId: selectedPatientId || undefined,
        familyMemberId: selectedFamilyId || undefined,
        search: searchQuery.trim() || undefined,
        dateFrom: dateFrom || undefined,
        dateTo: dateTo || undefined,
      });
      setMemories(data.memories || []);
      setStorageConfigured(Boolean(data.storageConfigured));
    } catch (err) {
      setMemories([]);
      setError(err?.message || 'Unable to load family memories.');
    } finally {
      setLoadingMemories(false);
    }
  }, [selectedPatientId, selectedFamilyId, searchQuery, dateFrom, dateTo]);

  useEffect(() => {
    loadPatientsAndFamilies();
  }, [loadPatientsAndFamilies]);

  useEffect(() => {
    loadMemories();
  }, [loadMemories]);

  const activeFamilyMembers = useMemo(() => {
    if (selectedPatientId) {
      return familyMembersByPatient[selectedPatientId] || [];
    }
    return Object.values(familyMembersByPatient).flat();
  }, [selectedPatientId, familyMembersByPatient]);

  function handleSelectPatientFilter(nextId) {
    setSelectedPatientId(nextId);
    setSelectedFamilyId('');
    if (nextId) {
      setSearchParams({ patientId: nextId });
      if (!familyMembersByPatient[nextId]) {
        loadFamilyForPatient(nextId).catch(() => {});
      }
    } else {
      setSearchParams({});
    }
  }

  function clearFilters() {
    setSelectedFamilyId('');
    setSearchQuery('');
    setDateFrom('');
    setDateTo('');
  }

  function openCreateForm() {
    setEditingMemory(null);
    setShowForm(true);
  }

  function openEditForm(memory) {
    setEditingMemory(memory);
    setShowForm(true);
  }

  async function handleSaveMemory({
    memoryId,
    patientId,
    familyMemberId,
    title,
    caption,
    memoryDate,
    file,
    onProgress,
  }) {
    if (memoryId) {
      let payload;
      if (file) {
        const formData = new FormData();
        formData.append('familyMemberId', familyMemberId || '');
        formData.append('title', title);
        formData.append('caption', caption || '');
        formData.append('memoryDate', memoryDate);
        formData.append('photo', file);
        payload = formData;
      } else {
        payload = {
          familyMemberId: familyMemberId || '',
          title,
          caption: caption || '',
          memoryDate,
        };
      }
      const updated = await updateMemory(memoryId, payload);
      setMemories((prev) => prev.map((m) => (m._id === memoryId ? updated : m)));
    } else {
      const created = await uploadMemoryWithProgress({
        patientId,
        familyMemberId,
        title,
        caption,
        memoryDate,
        file,
        onProgress,
      });
      setMemories((prev) => [created, ...prev]);
    }

    setShowForm(false);
    setEditingMemory(null);
  }

  async function handleConfirmDelete() {
    if (!confirmDeleteMemory?._id) return;
    const targetId = confirmDeleteMemory._id;
    setDeletingId(targetId);
    setError('');
    try {
      await deleteMemory(targetId);
      setMemories((prev) => prev.filter((m) => m._id !== targetId));
      setConfirmDeleteMemory(null);
      setViewerIndex(-1);
    } catch (err) {
      setError(err?.message || 'Unable to delete family memory.');
    } finally {
      setDeletingId('');
    }
  }

  const familyTargetPatientId = selectedPatientId || patients[0]?._id || '';
  const targetPatientMembers = familyMembersByPatient[familyTargetPatientId] || [];

  function openNewFamilyMember() {
    setEditingFamilyMember(null);
    setFamilyForm({ name: '', relationship: '', description: '' });
    setFamilyError('');
    setFamilyFormOpen(true);
  }

  function openEditFamilyMember(member) {
    setEditingFamilyMember(member);
    setFamilyForm({
      name: member.name || '',
      relationship: member.relationship || '',
      description: member.description || '',
    });
    setFamilyError('');
    setFamilyFormOpen(true);
  }

  async function handleSaveFamilyMember(event) {
    event.preventDefault();
    setFamilyError('');
    if (!familyTargetPatientId) {
      setFamilyError('Create or select a patient before adding family members.');
      return;
    }
    if (!familyForm.name.trim() || !familyForm.relationship.trim()) {
      setFamilyError('Name and relationship are required.');
      return;
    }
    setSavingFamily(true);
    try {
      const payload = {
        name: familyForm.name.trim(),
        relationship: familyForm.relationship.trim(),
        description: familyForm.description.trim(),
      };
      if (editingFamilyMember?._id) {
        const updated = await updateFamilyMember(
          familyTargetPatientId,
          editingFamilyMember._id,
          payload
        );
        setFamilyMembersByPatient((prev) => ({
          ...prev,
          [familyTargetPatientId]: (prev[familyTargetPatientId] || []).map((m) =>
            m._id === updated._id ? updated : m
          ),
        }));
      } else {
        const created = await createFamilyMember(familyTargetPatientId, payload);
        setFamilyMembersByPatient((prev) => ({
          ...prev,
          [familyTargetPatientId]: [created, ...(prev[familyTargetPatientId] || [])],
        }));
      }
      setFamilyFormOpen(false);
      setEditingFamilyMember(null);
      await loadMemories();
    } catch (err) {
      setFamilyError(err?.message || 'Unable to save family member.');
    } finally {
      setSavingFamily(false);
    }
  }

  async function handleDeleteFamilyMember(memberId) {
    if (!familyTargetPatientId) return;
    setFamilyError('');
    try {
      await deleteFamilyMember(familyTargetPatientId, memberId);
      setFamilyMembersByPatient((prev) => ({
        ...prev,
        [familyTargetPatientId]: (prev[familyTargetPatientId] || []).filter(
          (m) => m._id !== memberId
        ),
      }));
      if (selectedFamilyId === memberId) {
        setSelectedFamilyId('');
      }
      await loadMemories();
    } catch (err) {
      setFamilyError(err?.message || 'Unable to remove family member.');
    }
  }

  const hasFilters = Boolean(selectedFamilyId || searchQuery.trim() || dateFrom || dateTo);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Family Reminiscence"
        title="Family Memories & Photo Albums"
        subtitle="Upload private family photographs, associate relatives, and preserve comforting stories for your patients."
        action={
          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="secondary"
              onClick={() => setShowFamilyPanel((prev) => !prev)}
            >
              <Heart className="w-4 h-4 text-[#B45309]" aria-hidden="true" />
              <span>{showFamilyPanel ? 'Hide Family Circle' : 'Manage Family Circle'}</span>
            </Button>
            <Button
              onClick={openCreateForm}
              disabled={loadingPatients || patients.length === 0}
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Upload Memory</span>
            </Button>
          </div>
        }
      />

      {!loadingPatients && patients.length === 0 && !error ? (
        <Card className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#F8F7F4]">
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-[#18222D]">Create a patient profile first</h2>
            <p className="text-sm text-[#475569]">
              Every family memory is organized under a patient record under your caregiver account.
            </p>
          </div>
          <Link to="/caregiver/patients">
            <Button>
              <Users className="w-4 h-4" aria-hidden="true" />
              <span>Go to Patients</span>
            </Button>
          </Link>
        </Card>
      ) : null}

      {confirmDeleteMemory ? (
        <Card
          padding="p-5"
          className="border-[#FECACA] bg-[#FEF2F2] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="flex items-start gap-3 text-[#991B1B]">
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold">
                Delete &ldquo;{confirmDeleteMemory.title}&rdquo;?
              </p>
              <p className="text-xs mt-0.5">
                This permanently removes the photograph from private storage and deletes the memory record.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Button
              variant="secondary"
              onClick={() => setConfirmDeleteMemory(null)}
              disabled={Boolean(deletingId)}
            >
              Cancel
            </Button>
            <button
              type="button"
              onClick={handleConfirmDelete}
              disabled={Boolean(deletingId)}
              className="min-h-[44px] px-4 py-2 rounded-lg bg-[#991B1B] hover:bg-[#7F1D1D] text-white text-sm font-medium cursor-pointer disabled:opacity-50"
            >
              {deletingId ? 'Deleting...' : 'Confirm Delete'}
            </button>
          </div>
        </Card>
      ) : null}

      {showForm ? (
        <MemoryUploadForm
          patients={patients}
          familyMembersByPatient={familyMembersByPatient}
          selectedPatientId={selectedPatientId || patients[0]?._id || ''}
          initialMemory={editingMemory}
          storageConfigured={storageConfigured}
          onPatientChange={(nextId) => {
            if (nextId && !familyMembersByPatient[nextId]) {
              loadFamilyForPatient(nextId).catch(() => {});
            }
          }}
          onSubmit={handleSaveMemory}
          onCancel={() => {
            setShowForm(false);
            setEditingMemory(null);
          }}
        />
      ) : null}

      {showFamilyPanel ? (
        <Card padding="p-6" className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-[#18222D]">
                Family Circle{patients.find((p) => p._id === familyTargetPatientId)?.name
                  ? ` — ${patients.find((p) => p._id === familyTargetPatientId).name}`
                  : ''}
              </h2>
              <p className="text-sm text-[#475569]">
                Add relatives so caregivers can tag who appears in each uploaded photograph.
              </p>
            </div>
            <Button variant="secondary" onClick={openNewFamilyMember} disabled={!familyTargetPatientId}>
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Add Family Member</span>
            </Button>
          </div>

          {familyFormOpen ? (
            <form
              onSubmit={handleSaveFamilyMember}
              noValidate
              className="p-4 rounded-xl bg-[#F8F7F4] border border-[#E5E2DC] space-y-3"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  aria-label="Family member name"
                  value={familyForm.name}
                  onChange={(e) => setFamilyForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="Relative name (e.g., Clara Holloway)"
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#D6D2C9] bg-white text-sm"
                />
                <input
                  type="text"
                  aria-label="Relationship"
                  value={familyForm.relationship}
                  onChange={(e) => setFamilyForm((f) => ({ ...f, relationship: e.target.value }))}
                  placeholder="Relationship (e.g., Daughter)"
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#D6D2C9] bg-white text-sm"
                />
              </div>
              <input
                type="text"
                aria-label="Family member context"
                value={familyForm.description}
                onChange={(e) => setFamilyForm((f) => ({ ...f, description: e.target.value }))}
                placeholder="Optional note (e.g., Visits on Sunday afternoons)"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#D6D2C9] bg-white text-sm"
              />
              {familyError ? (
                <p role="alert" className="text-xs text-[#991B1B]">
                  {familyError}
                </p>
              ) : null}
              <div className="flex justify-end gap-2">
                <Button variant="secondary" onClick={() => setFamilyFormOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={savingFamily}>
                  {savingFamily ? 'Saving...' : editingFamilyMember ? 'Update Member' : 'Save Member'}
                </Button>
              </div>
            </form>
          ) : null}

          {targetPatientMembers.length === 0 ? (
            <p className="text-sm text-[#475569]">
              No family members added yet for this patient.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {targetPatientMembers.map((member) => (
                <div
                  key={member._id}
                  className="p-3.5 rounded-xl border border-[#E5E2DC] bg-[#F8F7F4] flex items-start justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-[#0F766E]">{member.relationship}</p>
                    <p className="text-sm font-semibold text-[#18222D] truncate">{member.name}</p>
                    {member.description ? (
                      <p className="text-xs text-[#475569] mt-1 line-clamp-2">
                        {member.description}
                      </p>
                    ) : null}
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEditFamilyMember(member)}
                      className="p-2 rounded-lg text-[#475569] hover:bg-white cursor-pointer"
                      aria-label={`Edit ${member.name}`}
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteFamilyMember(member._id)}
                      className="p-2 rounded-lg text-[#991B1B] hover:bg-[#FEF2F2] cursor-pointer"
                      aria-label={`Remove ${member.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      ) : null}

      <Card padding="p-5" className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#18222D]">
            <Filter className="w-4 h-4 text-[#0F766E]" aria-hidden="true" />
            <span>Filter Memories</span>
          </div>
          {hasFilters ? (
            <button
              type="button"
              onClick={clearFilters}
              className="text-xs font-medium text-[#0F766E] hover:underline cursor-pointer"
            >
              Clear Filters
            </button>
          ) : null}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="space-y-1.5">
            <label htmlFor="filter-patient" className="block text-sm font-medium text-[#18222D]">
              Patient
            </label>
            <select
              id="filter-patient"
              value={selectedPatientId}
              onChange={(e) => handleSelectPatientFilter(e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#D6D2C9] bg-white text-sm text-[#18222D]"
            >
              <option value="">All patients</option>
              {patients.map((patient) => (
                <option key={patient._id} value={patient._id}>
                  {patient.name}
                </option>
              ))}
            </select>
          </div>

          <FamilyMemberSelector
            id="filter-family"
            label="Family Member"
            familyMembers={activeFamilyMembers}
            value={selectedFamilyId}
            onChange={setSelectedFamilyId}
            includeAllOption
          />

          <div className="space-y-1.5">
            <label htmlFor="filter-search" className="block text-sm font-medium text-[#18222D]">
              Search Title
            </label>
            <div className="relative">
              <Search
                className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="filter-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search memories..."
                className="w-full min-h-[44px] pl-9 pr-3 py-2 rounded-xl border border-[#D6D2C9] bg-white text-sm text-[#18222D]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="filter-date-from" className="block text-sm font-medium text-[#18222D]">
              From Date
            </label>
            <input
              id="filter-date-from"
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#D6D2C9] bg-white text-sm text-[#18222D]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="filter-date-to" className="block text-sm font-medium text-[#18222D]">
              To Date
            </label>
            <input
              id="filter-date-to"
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#D6D2C9] bg-white text-sm text-[#18222D]"
            />
          </div>
        </div>
      </Card>

      <MemoryGallery
        memories={memories}
        variant="caregiver"
        loading={loadingMemories}
        error={error}
        onRetry={loadMemories}
        showPatientName={!selectedPatientId}
        deletingId={deletingId}
        emptyTitle={
          hasFilters
            ? 'No memories match your current filters'
            : 'No family memories uploaded yet'
        }
        emptyDescription={
          hasFilters
            ? 'Try clearing the search query or selecting a broader date range.'
            : 'Upload a photograph with a familiar title, date, and story to share in the patient gallery.'
        }
        emptyActionLabel={!hasFilters && patients.length > 0 ? 'Upload First Memory' : ''}
        onEmptyAction={!hasFilters && patients.length > 0 ? openCreateForm : null}
        onSelectMemory={setViewerIndex}
        onEditMemory={openEditForm}
        onDeleteMemory={setConfirmDeleteMemory}
      />

      <MemoryViewer
        memories={memories}
        activeIndex={viewerIndex}
        variant="caregiver"
        onClose={() => setViewerIndex(-1)}
        onSelectIndex={setViewerIndex}
      />
    </div>
  );
}
