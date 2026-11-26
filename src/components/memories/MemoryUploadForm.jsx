import { useEffect, useState } from 'react';
import { AlertTriangle, Upload, X } from 'lucide-react';
import Button from '../common/Button.jsx';
import Card from '../common/Card.jsx';
import FamilyMemberSelector from './FamilyMemberSelector.jsx';

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_FILE_BYTES = 5 * 1024 * 1024;

function toDateInputValue(raw) {
  if (!raw) return '';
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return '';
  return parsed.toISOString().slice(0, 10);
}

export default function MemoryUploadForm({
  patients = [],
  familyMembersByPatient = {},
  selectedPatientId = '',
  initialMemory = null,
  storageConfigured = true,
  onPatientChange,
  onSubmit,
  onCancel,
}) {
  const isEditMode = Boolean(initialMemory?._id);

  const [patientId, setPatientId] = useState(
    initialMemory?.patientId?._id || initialMemory?.patientId || selectedPatientId || ''
  );
  const [familyMemberId, setFamilyMemberId] = useState(
    initialMemory?.familyMemberId?._id || initialMemory?.familyMemberId || ''
  );
  const [title, setTitle] = useState(initialMemory?.title || '');
  const [memoryDate, setMemoryDate] = useState(
    toDateInputValue(initialMemory?.memoryDate) || new Date().toISOString().slice(0, 10)
  );
  const [caption, setCaption] = useState(initialMemory?.caption || '');
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [progress, setProgress] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (!isEditMode && selectedPatientId && !patientId) {
      setPatientId(selectedPatientId);
    }
  }, [isEditMode, selectedPatientId, patientId]);

  useEffect(() => {
    if (!file) {
      setPreviewUrl('');
      return undefined;
    }
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  const availableFamilyMembers = familyMembersByPatient[patientId] || [];

  function handlePatientSelection(nextId) {
    setPatientId(nextId);
    setFamilyMemberId('');
    onPatientChange?.(nextId);
  }

  function handleFileChange(event) {
    setFormError('');
    const picked = event.target.files?.[0] || null;
    if (!picked) {
      setFile(null);
      return;
    }

    if (!ALLOWED_MIME_TYPES.includes(picked.type)) {
      setFile(null);
      setFormError('Please select a JPEG, PNG, or WebP photograph.');
      return;
    }

    if (picked.size > MAX_FILE_BYTES) {
      setFile(null);
      setFormError('Photograph exceeds the 5 MB upload limit. Please choose a smaller file.');
      return;
    }

    setFile(picked);
  }

  async function handleFormSubmit(event) {
    event.preventDefault();
    setFormError('');

    if (!patientId) {
      setFormError('Please choose a patient for this memory.');
      return;
    }
    if (title.trim().length < 2) {
      setFormError('Memory title must be at least 2 characters.');
      return;
    }
    if (!memoryDate) {
      setFormError('Please provide the date for this memory.');
      return;
    }
    if (!isEditMode && !file) {
      setFormError('Please select a photograph file to upload.');
      return;
    }

    setSubmitting(true);
    setProgress(0);
    try {
      await onSubmit({
        memoryId: initialMemory?._id || '',
        patientId,
        familyMemberId,
        title: title.trim(),
        caption: caption.trim(),
        memoryDate,
        file,
        onProgress: setProgress,
      });
    } catch (err) {
      setFormError(err?.message || 'Unable to save memory.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card padding="p-6" className="space-y-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-[#18222D]">
            {isEditMode ? 'Edit Family Memory' : 'Upload New Family Memory'}
          </h2>
          <p className="text-sm text-[#475569] mt-0.5">
            Photographs are validated, stripped of location metadata, and stored privately.
          </p>
        </div>
        {onCancel ? (
          <button
            type="button"
            onClick={onCancel}
            className="p-2 rounded-lg text-[#475569] hover:bg-[#F1EFE9] min-h-[40px] min-w-[40px] flex items-center justify-center cursor-pointer"
            aria-label="Close memory form"
          >
            <X className="w-5 h-5" />
          </button>
        ) : null}
      </div>

      {!storageConfigured ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 px-4 py-3 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-sm text-[#92400E]"
        >
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            Private photo object storage is not configured on the server yet. Photo uploads will return a configuration notice until storage credentials are provided.
          </span>
        </div>
      ) : null}

      <form onSubmit={handleFormSubmit} noValidate className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="memory-patient" className="block text-sm font-medium text-[#18222D]">
              Patient *
            </label>
            <select
              id="memory-patient"
              value={patientId}
              disabled={isEditMode || submitting}
              onChange={(e) => handlePatientSelection(e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#D6D2C9] bg-white text-sm text-[#18222D] focus:border-[#0F766E] focus:outline-none disabled:bg-[#F8F7F4]"
            >
              <option value="">Select patient...</option>
              {patients.map((patient) => (
                <option key={patient._id} value={patient._id}>
                  {patient.name}
                </option>
              ))}
            </select>
          </div>

          <FamilyMemberSelector
            familyMembers={availableFamilyMembers}
            value={familyMemberId}
            onChange={setFamilyMemberId}
            disabled={!patientId || submitting}
            helperText={
              patientId && availableFamilyMembers.length === 0
                ? 'No family members saved for this patient yet.'
                : ''
            }
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-2 space-y-1.5">
            <label htmlFor="memory-title" className="block text-sm font-medium text-[#18222D]">
              Memory Title *
            </label>
            <input
              id="memory-title"
              type="text"
              maxLength={120}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Sunday afternoon in the garden"
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#D6D2C9] bg-white text-sm text-[#18222D] focus:border-[#0F766E] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="memory-date" className="block text-sm font-medium text-[#18222D]">
              Memory Date *
            </label>
            <input
              id="memory-date"
              type="date"
              value={memoryDate}
              max={new Date().toISOString().slice(0, 10)}
              onChange={(e) => setMemoryDate(e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#D6D2C9] bg-white text-sm text-[#18222D] focus:border-[#0F766E] focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="memory-caption" className="block text-sm font-medium text-[#18222D]">
            Story / Comforting Context
          </label>
          <textarea
            id="memory-caption"
            rows={3}
            maxLength={1500}
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Who was there, what made this day special, or reassuring details to share."
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#D6D2C9] bg-white text-sm text-[#18222D] focus:border-[#0F766E] focus:outline-none"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="memory-photo" className="block text-sm font-medium text-[#18222D]">
            {isEditMode ? 'Replace Photograph (Optional)' : 'Photograph *'}
          </label>
          <input
            id="memory-photo"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            disabled={submitting}
            className="block w-full text-sm text-[#475569] file:mr-4 file:min-h-[44px] file:px-4 file:py-2 file:rounded-xl file:border file:border-[#D6D2C9] file:bg-[#F8F7F4] file:text-sm file:font-medium file:text-[#18222D] hover:file:bg-[#E6F4F1] cursor-pointer"
          />
          <p className="text-xs text-[#64748B]">
            Accepted formats: JPEG, PNG, WebP. Maximum size: 5 MB.
          </p>

          {previewUrl ? (
            <div className="mt-2 rounded-xl border border-[#E5E2DC] overflow-hidden max-w-xs bg-[#F8F7F4]">
              <img
                src={previewUrl}
                alt="Selected photograph preview"
                className="w-full h-40 object-cover"
              />
              <div className="px-3 py-2 text-xs text-[#475569] truncate">
                {file?.name} ({Math.round((file?.size || 0) / 1024)} KB)
              </div>
            </div>
          ) : null}
        </div>

        {submitting && !isEditMode ? (
          <div className="space-y-1.5" role="status" aria-label="Upload progress">
            <div className="flex items-center justify-between text-xs text-[#475569]">
              <span>Uploading photograph...</span>
              <span className="font-mono-tabular">{progress}%</span>
            </div>
            <progress
              value={progress}
              max={100}
              aria-label="Photo upload progress"
              className="w-full h-2 rounded-full overflow-hidden accent-[#0F766E]"
            />
          </div>
        ) : null}

        {formError ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 text-sm text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-xl px-3.5 py-2.5"
          >
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{formError}</span>
          </div>
        ) : null}

        <div className="flex items-center justify-end gap-3 pt-2">
          {onCancel ? (
            <Button variant="secondary" onClick={onCancel} disabled={submitting}>
              Cancel
            </Button>
          ) : null}
          <Button type="submit" disabled={submitting}>
            <Upload className="w-4 h-4" aria-hidden="true" />
            <span>
              {submitting
                ? isEditMode
                  ? 'Saving...'
                  : 'Uploading...'
                : isEditMode
                  ? 'Save Memory'
                  : 'Upload Memory'}
            </span>
          </Button>
        </div>
      </form>
    </Card>
  );
}
