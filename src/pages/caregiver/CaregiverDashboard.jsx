import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertTriangle, ArrowRight, Brain, CalendarClock, Plus, Users } from 'lucide-react';
import BackendHealthPanel from '../../components/common/BackendHealthPanel.jsx';
import Button from '../../components/common/Button.jsx';
import Card from '../../components/common/Card.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import PageHeader from '../../components/common/PageHeader.jsx';
import MetricBlock from '../../components/caregiver/MetricBlock.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { listPatients } from '../../services/patientService.js';
import { DEMO_GAME_CATALOG } from '../../utils/demoData.js';

function formatDob(dateValue) {
  if (!dateValue) return 'Not set';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return 'Invalid date';
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(date);
}

export default function CaregiverDashboard() {
  const { caregiver } = useAuth();
  const navigate = useNavigate();
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadPatients = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const records = await listPatients();
      setPatients(records);
    } catch (err) {
      setError(err?.message || 'Unable to load patient records.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPatients();
  }, [loadPatients]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Caregiver Workspace"
        title={`Welcome, ${caregiver?.name || 'Caregiver'}`}
        subtitle="Manage your patients, review emergency contacts, and prepare family memory circles."
        action={
          <Link
            to="/caregiver/patients"
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-[#0F766E] text-white hover:bg-[#0D5E58] text-sm font-medium transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Manage Patients</span>
          </Link>
        }
      />

      <section
        aria-label="Workspace summary metrics"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <MetricBlock
          label="Your Patients"
          value={loading ? '—' : patients.length}
          caption="Stored in PostgreSQL"
        />
        <MetricBlock
          label="Planned Reminders"
          value="Stage 3"
          caption="Scheduled routines"
        />
        <MetricBlock
          label="Planned Games"
          value={DEMO_GAME_CATALOG.length}
          caption="Interactive play in Stage 4"
        />
        <MetricBlock
          label="Account Status"
          value="Active"
          caption="JWT authenticated"
        />
      </section>

      {error ? (
        <div
          role="alert"
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#991B1B]"
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="font-semibold">Failed to load patients</p>
              <p className="mt-0.5">{error}</p>
            </div>
          </div>
          <Button variant="secondary" onClick={loadPatients}>
            Retry
          </Button>
        </div>
      ) : null}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-7 space-y-5">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <Users className="w-5 h-5 text-[#0F766E]" aria-hidden="true" />
              <h2 className="text-lg font-semibold text-[#18222D]">Your Patients</h2>
            </div>
            <Link
              to="/caregiver/patients"
              className="text-sm font-medium text-[#0F766E] hover:underline whitespace-nowrap"
            >
              Manage all
            </Link>
          </div>

          {loading ? (
            <div className="space-y-3 animate-pulse" aria-busy="true">
              <div className="h-14 bg-[#F1EFE9] rounded-xl" />
              <div className="h-14 bg-[#F1EFE9] rounded-xl" />
            </div>
          ) : patients.length === 0 ? (
            <EmptyState
              icon={Users}
              title="No patients added yet"
              description="Add your first patient profile to organize emergency contacts and family memories."
              actionLabel="Add Patient"
              onAction={() => navigate('/caregiver/patients')}
            />
          ) : (
            <div className="divide-y divide-[#E5E2DC]">
              {patients.slice(0, 5).map((patient) => (
                <div
                  key={patient._id}
                  className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <p className="font-semibold text-[#18222D] text-base">{patient.name}</p>
                    <p className="text-xs text-[#64748B]">
                      DOB: {formatDob(patient.dateOfBirth)}
                      {patient.emergencyContact?.name
                        ? ` · Emergency Contact: ${patient.emergencyContact.name}`
                        : ''}
                    </p>
                  </div>
                  <Link
                    to={`/caregiver/patients/${patient._id}`}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-1.5 rounded-lg border border-[#D6D2C9] hover:border-[#0F766E] text-sm font-medium text-[#18222D] whitespace-nowrap shrink-0"
                  >
                    <span>Open Profile</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>
              ))}
            </div>
          )}
        </Card>

        <div className="lg:col-span-5 space-y-6">
          <Card className="space-y-3">
            <div className="flex items-center gap-2.5">
              <CalendarClock className="w-5 h-5 text-[#0F766E]" aria-hidden="true" />
              <h2 className="text-lg font-semibold text-[#18222D]">Daily Reminders</h2>
            </div>
            <p className="text-sm text-[#475569] leading-relaxed">
              Scheduled medication and routine reminders will connect to MongoDB in Stage 3.
            </p>
            <Link
              to="/caregiver/reminders"
              className="inline-flex text-sm font-medium text-[#0F766E] hover:underline"
            >
              View reminder layout
            </Link>
          </Card>

          <Card className="space-y-3">
            <div className="flex items-center gap-2.5">
              <Brain className="w-5 h-5 text-[#0F766E]" aria-hidden="true" />
              <h2 className="text-lg font-semibold text-[#18222D]">Cognitive Activities</h2>
            </div>
            <p className="text-sm text-[#475569] leading-relaxed">
              Playable cognitive engagement modules and session logging are planned for Stage 4.
            </p>
            <Link
              to="/caregiver/games"
              className="inline-flex text-sm font-medium text-[#0F766E] hover:underline"
            >
              View planned game catalog
            </Link>
          </Card>
        </div>
      </div>

      <BackendHealthPanel compact />
    </div>
  );
}
