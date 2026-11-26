import { CalendarClock } from 'lucide-react';
import Card from '../../components/common/Card.jsx';
import DemoNotice from '../../components/common/DemoNotice.jsx';
import { usePreview } from '../../context/PreviewContext.jsx';
import { DEMO_REMINDERS } from '../../utils/demoData.js';

export default function PatientReminders() {
  const { selectedPatient } = usePreview();
  const reminders = DEMO_REMINDERS.filter((r) => r.patientId === selectedPatient.id);

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl sm:text-4xl font-bold text-[#18222D]">My Reminders</h1>
        <p className="text-lg text-[#475569] leading-relaxed">
          Clear daily reminders prepared by your caregiver for {selectedPatient.preferredName}.
        </p>
      </div>

      <DemoNotice
        title="Stage 1 Preview"
        message="Demonstration reminders are shown below. Real-time reminder confirmations will be added in later stages."
      />

      <div className="space-y-4">
        {reminders.map((rem) => (
          <Card key={rem.id} padding="p-6" className="border-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-[#E6F4F1] text-[#0F766E] flex items-center justify-center shrink-0">
                  <CalendarClock className="w-6 h-6" aria-hidden="true" />
                </div>
                <div className="space-y-1.5">
                  <p className="text-sm font-medium text-[#0F766E]">
                    {rem.category} · {rem.stateLabel}
                  </p>
                  <h2 className="text-2xl font-semibold text-[#18222D]">{rem.title}</h2>
                  <p className="text-base text-[#475569] leading-relaxed">{rem.instructions}</p>
                </div>
              </div>
              <p className="font-mono-tabular text-2xl font-bold text-[#18222D] shrink-0">
                {rem.time}
              </p>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
