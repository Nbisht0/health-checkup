import { useMemo, useState } from 'react';
import { CalendarClock } from 'lucide-react';
import Card from '../../components/common/Card.jsx';
import DemoNotice from '../../components/common/DemoNotice.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import PageHeader from '../../components/common/PageHeader.jsx';
import { DEMO_PATIENTS, DEMO_REMINDERS } from '../../utils/demoData.js';

const CATEGORIES = ['All', 'Medication', 'Hydration', 'Routine'];

export default function CaregiverReminders() {
  const [category, setCategory] = useState('All');

  const reminders = useMemo(() => {
    if (category === 'All') return DEMO_REMINDERS;
    return DEMO_REMINDERS.filter((item) => item.category === category);
  }, [category]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Caregiver Workspace"
        title="Reminders & Daily Routines"
        subtitle="Organize gentle prompts for medication, meals, hydration, and daily activities."
      />

      <DemoNotice
        title="Reminder Schedule Shell"
        message="Creating, editing, and triggering scheduled reminders will be connected to MongoDB and background schedules in subsequent stages."
      />

      <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#F1EFE9] border border-[#E5E2DC] rounded-xl">
        {CATEGORIES.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setCategory(item)}
            className={`px-4 py-2 text-sm font-medium rounded-lg min-h-[40px] cursor-pointer transition-colors whitespace-nowrap ${
              category === item
                ? 'bg-white text-[#18222D] shadow-xs'
                : 'text-[#475569] hover:text-[#18222D]'
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      <Card padding="p-6">
        {reminders.length === 0 ? (
          <EmptyState
            icon={CalendarClock}
            title="No reminders in this category"
            description="Select All to preview the sample daily routine schedule."
            actionLabel="Show All Reminders"
            onAction={() => setCategory('All')}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E5E2DC] text-xs font-medium text-[#64748B]">
                  <th className="py-3 pr-4">Time</th>
                  <th className="py-3 pr-4">Reminder</th>
                  <th className="py-3 pr-4">Patient</th>
                  <th className="py-3 pr-4">Category</th>
                  <th className="py-3 text-right">Preview Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E2DC] text-sm">
                {reminders.map((rem) => {
                  const patient = DEMO_PATIENTS.find((p) => p.id === rem.patientId);
                  return (
                    <tr key={rem.id} className="hover:bg-[#F8F7F4]">
                      <td className="py-3.5 pr-4 font-mono-tabular font-medium text-[#0F766E] whitespace-nowrap">
                        {rem.time}
                      </td>
                      <td className="py-3.5 pr-4">
                        <p className="font-medium text-[#18222D]">{rem.title}</p>
                        <p className="text-xs text-[#64748B]">{rem.instructions}</p>
                      </td>
                      <td className="py-3.5 pr-4 text-[#475569] whitespace-nowrap">
                        {patient?.preferredName || 'Sample Patient'}
                      </td>
                      <td className="py-3.5 pr-4 text-[#475569] whitespace-nowrap">
                        {rem.category}
                      </td>
                      <td className="py-3.5 text-right text-xs font-medium text-[#475569] whitespace-nowrap">
                        {rem.stateLabel}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
