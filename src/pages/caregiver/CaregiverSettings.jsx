import BackendHealthPanel from '../../components/common/BackendHealthPanel.jsx';
import Card from '../../components/common/Card.jsx';
import DemoNotice from '../../components/common/DemoNotice.jsx';
import PageHeader from '../../components/common/PageHeader.jsx';
import { usePreview } from '../../context/PreviewContext.jsx';

export default function CaregiverSettings() {
  const { patientLargeText, setPatientLargeText } = usePreview();

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Caregiver Workspace"
        title="Settings & System Status"
        subtitle="Preview accessibility defaults and inspect live backend health communication."
      />

      <DemoNotice
        title="Stage 1 Settings Shell"
        message="Caregiver account settings, notification preferences, and persistent accessibility profiles will save to the backend in Stage 2."
      />

      <Card className="space-y-4">
        <h2 className="text-lg font-semibold text-[#18222D]">
          Patient Interface Accessibility Preview
        </h2>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
          <div>
            <p className="text-sm font-medium text-[#18222D]">
              Default Patient Large-Text Mode
            </p>
            <p className="text-xs text-[#64748B]">
              Increases base typography size across the Patient application shell preview.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setPatientLargeText((prev) => !prev)}
            aria-pressed={patientLargeText}
            className={`min-h-[44px] px-4 py-2 rounded-xl border text-sm font-medium cursor-pointer transition-colors whitespace-nowrap ${
              patientLargeText
                ? 'bg-[#0F766E] text-white border-[#0F766E]'
                : 'bg-white text-[#18222D] border-[#D6D2C9] hover:border-[#0F766E]'
            }`}
          >
            {patientLargeText ? 'Large Text: On' : 'Large Text: Off'}
          </button>
        </div>
      </Card>

      <BackendHealthPanel />
    </div>
  );
}
