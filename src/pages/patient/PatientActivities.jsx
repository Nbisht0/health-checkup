import { CheckCircle2, Clock } from 'lucide-react';
import Card from '../../components/common/Card.jsx';
import DemoNotice from '../../components/common/DemoNotice.jsx';
import { DEMO_ACTIVITIES } from '../../utils/demoData.js';

export default function PatientActivities() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl sm:text-4xl font-bold text-[#18222D]">Daily Activities</h1>
        <p className="text-lg text-[#475569] leading-relaxed">
          Your calm daily rhythm, one gentle step at a time.
        </p>
      </div>

      <DemoNotice
        title="Stage 1 Preview"
        message="Sample daily activities are shown below. Interactive check-ins connect in Stage 2 and Stage 3."
      />

      <div className="space-y-4">
        {DEMO_ACTIVITIES.map((activity) => (
          <Card key={activity.id} padding="p-6" className="border-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-[#E6F4F1] text-[#0F766E] flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
                </div>
                <div className="space-y-1">
                  <h2 className="text-xl font-semibold text-[#18222D]">{activity.title}</h2>
                  <p className="text-base text-[#475569]">{activity.summary}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 font-mono-tabular text-base font-semibold text-[#0F766E] shrink-0">
                <Clock className="w-5 h-5" aria-hidden="true" />
                <span>{activity.time}</span>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
