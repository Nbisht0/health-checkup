import { Brain, CalendarClock, Heart, ListChecks, Mic, PhoneCall } from 'lucide-react';
import PatientActionTile from '../../components/patient/PatientActionTile.jsx';
import { usePreview } from '../../context/PreviewContext.jsx';
import { DEMO_REMINDERS } from '../../utils/demoData.js';

export default function PatientDashboard() {
  const { selectedPatient } = usePreview();
  const nextReminder =
    DEMO_REMINDERS.find((r) => r.patientId === selectedPatient.id) || DEMO_REMINDERS[0];

  const todayFormatted = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  }).format(new Date());

  return (
    <div className="space-y-8">
      <section className="bg-white border-2 border-[#D6D2C9] rounded-3xl p-6 sm:p-8 space-y-3">
        <p className="text-base sm:text-lg font-medium text-[#0F766E]">{todayFormatted}</p>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#18222D] tracking-tight">
          Hello, {selectedPatient.preferredName}
        </h1>
        <p className="text-lg text-[#475569] leading-relaxed">
          Take your time today. Choose any large card below to get started.
        </p>

        {nextReminder ? (
          <div className="mt-4 pt-5 border-t border-[#E5E2DC] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-[#64748B]">Next Sample Reminder</p>
              <p className="text-xl font-semibold text-[#18222D]">{nextReminder.title}</p>
            </div>
            <p className="font-mono-tabular text-xl font-bold text-[#0F766E] shrink-0">
              {nextReminder.time}
            </p>
          </div>
        ) : null}
      </section>

      <section aria-label="Main patient choices" className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <PatientActionTile
          to="/patient/reminders"
          icon={CalendarClock}
          title="My Reminders"
          description="See today’s medicine and routine schedule"
          tone="teal"
        />
        <PatientActionTile
          to="/patient/memories"
          icon={Heart}
          title="Family Memories"
          description="Look through familiar family photos"
          tone="warm"
        />
        <PatientActionTile
          to="/patient/games"
          icon={Brain}
          title="Cognitive Games"
          description="Gentle word and matching activities"
          tone="teal"
        />
        <PatientActionTile
          to="/patient/activities"
          icon={ListChecks}
          title="Daily Activities"
          description="Simple step-by-step plans for today"
          tone="neutral"
        />
        <PatientActionTile
          to="/patient/assistant"
          icon={Mic}
          title="Voice Assistant"
          description="Ask a question using your voice"
          tone="teal"
        />
        <PatientActionTile
          to="/patient/help"
          icon={PhoneCall}
          title="Ask for Help"
          description="Reach your caregiver or family member"
          tone="help"
        />
      </section>
    </div>
  );
}
