import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Heart, Info, LogIn } from 'lucide-react';
import Button from '../../components/common/Button.jsx';
import Card from '../../components/common/Card.jsx';
import MemoryGallery from '../../components/memories/MemoryGallery.jsx';
import MemoryViewer from '../../components/memories/MemoryViewer.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { fetchBackendHealth } from '../../services/apiClient.js';
import { listMemories } from '../../services/memoryService.js';
import { listPatients } from '../../services/patientService.js';
import { DEMO_MEMORIES } from '../../utils/demoData.js';

export default function PatientMemories() {
  const { isAuthenticated, authStatus } = useAuth();

  const [backendChecked, setBackendChecked] = useState(false);
  const [dbConnected, setDbConnected] = useState(false);
  const [patients, setPatients] = useState([]);
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [selectedFamilyId, setSelectedFamilyId] = useState('');
  const [memories, setMemories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [viewerIndex, setViewerIndex] = useState(-1);
  const [showDemoPreview, setShowDemoPreview] = useState(false);

  const loadLiveMemories = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const health = await fetchBackendHealth();
      const connected = Boolean(health?.database?.connected);
      setDbConnected(connected);
      setBackendChecked(true);

      if (!connected || !isAuthenticated) {
        setMemories([]);
        setPatients([]);
        return;
      }

      const [patientList, memoryData] = await Promise.all([
        listPatients(),
        listMemories({
          patientId: selectedPatientId || undefined,
          familyMemberId: selectedFamilyId || undefined,
        }),
      ]);
      setPatients(patientList || []);
      if (!selectedPatientId && patientList?.length === 1) {
        setSelectedPatientId(patientList[0]._id);
      }
      setMemories(memoryData.memories || []);
    } catch (err) {
      setMemories([]);
      setError(err?.message || 'Unable to load saved family memories.');
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, selectedPatientId, selectedFamilyId]);

  useEffect(() => {
    if (authStatus !== 'loading') {
      loadLiveMemories();
    }
  }, [authStatus, loadLiveMemories]);

  const familyFilters = useMemo(() => {
    const map = new Map();
    memories.forEach((memory) => {
      if (memory.familyMemberId?._id) {
        map.set(memory.familyMemberId._id, memory.familyMemberId);
      }
    });
    return Array.from(map.values());
  }, [memories]);

  const liveMemoriesAvailable = backendChecked && dbConnected && isAuthenticated;
  const displayedMemories = liveMemoriesAvailable
    ? memories
    : showDemoPreview
      ? DEMO_MEMORIES
      : [];

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl sm:text-4xl font-bold text-[#18222D]">Family Memories</h1>
        <p className="text-lg text-[#475569] leading-relaxed">
          Warm photographs and familiar stories shared by your family.
        </p>
      </div>

      {!loading && !liveMemoriesAvailable ? (
        <Card padding="p-6" className="bg-[#F8F7F4] border-2 border-[#D6D2C9] space-y-4">
          <div className="flex items-start gap-3">
            <Info className="w-6 h-6 text-[#0F766E] shrink-0 mt-1" aria-hidden="true" />
            <div className="space-y-1.5">
              <h2 className="text-xl font-semibold text-[#18222D]">
                {!dbConnected
                  ? 'Saved family album service is not connected yet'
                  : 'Caregiver sign-in required for saved family photos'}
              </h2>
              <p className="text-base text-[#475569] leading-relaxed">
                {!dbConnected
                  ? 'Real patient family albums require a configured database and private photo storage on the server. Sample photographs are kept separate so they are never mistaken for real saved records.'
                  : 'Private family photographs are protected. Have a caregiver sign in to open this patient’s real family album.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {dbConnected && !isAuthenticated ? (
              <Link to="/login">
                <Button variant="patientPrimary" size="patient">
                  <LogIn className="w-5 h-5" aria-hidden="true" />
                  <span>Caregiver Sign In</span>
                </Button>
              </Link>
            ) : null}

            <Button
              variant="secondary"
              size="patient"
              onClick={() => setShowDemoPreview((prev) => !prev)}
            >
              <Eye className="w-5 h-5" aria-hidden="true" />
              <span>
                {showDemoPreview
                  ? 'Hide Visual Sample Preview'
                  : 'View Visual Sample Preview (Demo Only)'}
              </span>
            </Button>
          </div>
        </Card>
      ) : null}

      {liveMemoriesAvailable && patients.length > 1 ? (
        <div className="flex flex-wrap items-center gap-3" role="group" aria-label="Choose patient album">
          <button
            type="button"
            onClick={() => {
              setSelectedPatientId('');
              setSelectedFamilyId('');
            }}
            className={`min-h-[52px] px-5 py-2.5 rounded-2xl text-base font-semibold border-2 cursor-pointer transition-colors ${
              !selectedPatientId
                ? 'bg-[#0F766E] text-white border-[#0F766E]'
                : 'bg-white text-[#18222D] border-[#D6D2C9] hover:border-[#0F766E]'
            }`}
          >
            All Family Albums
          </button>
          {patients.map((patient) => (
            <button
              key={patient._id}
              type="button"
              onClick={() => {
                setSelectedPatientId(patient._id);
                setSelectedFamilyId('');
              }}
              className={`min-h-[52px] px-5 py-2.5 rounded-2xl text-base font-semibold border-2 cursor-pointer transition-colors ${
                selectedPatientId === patient._id
                  ? 'bg-[#0F766E] text-white border-[#0F766E]'
                  : 'bg-white text-[#18222D] border-[#D6D2C9] hover:border-[#0F766E]'
              }`}
            >
              {patient.name}
            </button>
          ))}
        </div>
      ) : null}

      {liveMemoriesAvailable && familyFilters.length > 0 ? (
        <div className="flex flex-wrap items-center gap-3" role="group" aria-label="Filter by family member">
          <button
            type="button"
            onClick={() => setSelectedFamilyId('')}
            className={`min-h-[48px] px-4 py-2 rounded-xl text-base font-medium border cursor-pointer transition-colors ${
              !selectedFamilyId
                ? 'bg-[#E6F4F1] text-[#0F766E] border-[#0F766E]'
                : 'bg-white text-[#334155] border-[#D6D2C9]'
            }`}
          >
            Everyone
          </button>
          {familyFilters.map((member) => (
            <button
              key={member._id}
              type="button"
              onClick={() => setSelectedFamilyId(member._id)}
              className={`min-h-[48px] px-4 py-2 rounded-xl text-base font-medium border inline-flex items-center gap-2 cursor-pointer transition-colors ${
                selectedFamilyId === member._id
                  ? 'bg-[#E6F4F1] text-[#0F766E] border-[#0F766E]'
                  : 'bg-white text-[#334155] border-[#D6D2C9]'
              }`}
            >
              <Heart className="w-4 h-4 text-[#B45309]" aria-hidden="true" />
              <span>{member.name}</span>
            </button>
          ))}
        </div>
      ) : null}

      {!liveMemoriesAvailable && showDemoPreview ? (
        <div
          role="note"
          className="px-4 py-3 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-base font-medium text-[#92400E]"
        >
          Sample Preview Only — These example photographs are for visual layout demonstration, not saved patient records.
        </div>
      ) : null}

      {liveMemoriesAvailable || showDemoPreview || loading || error ? (
        <MemoryGallery
          memories={displayedMemories}
          variant="patient"
          loading={loading}
          error={error}
          onRetry={loadLiveMemories}
          emptyTitle="No family photographs uploaded yet"
          emptyDescription="Ask a caregiver to add familiar family photographs and stories in the Caregiver Workspace."
          onSelectMemory={setViewerIndex}
        />
      ) : null}

      <MemoryViewer
        memories={displayedMemories}
        activeIndex={viewerIndex}
        variant="patient"
        onClose={() => setViewerIndex(-1)}
        onSelectIndex={setViewerIndex}
      />
    </div>
  );
}
