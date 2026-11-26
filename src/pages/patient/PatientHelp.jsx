import { useState } from 'react';
import { CheckCircle2, PhoneCall } from 'lucide-react';
import Button from '../../components/common/Button.jsx';
import Card from '../../components/common/Card.jsx';
import DemoNotice from '../../components/common/DemoNotice.jsx';

const HELP_REASONS = [
  {
    id: 'question',
    label: 'I have a question about today',
    detail: 'Preview how a gentle question request appears to your caregiver.',
  },
  {
    id: 'call',
    label: 'Please call me when free',
    detail: 'Preview a calm callback request without urgent alarm.',
  },
  {
    id: 'assistance',
    label: 'I need help right now',
    detail: 'Preview an immediate assistance alert for your caregiver.',
  },
];

export default function PatientHelp() {
  const [previewSent, setPreviewSent] = useState('');

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl sm:text-4xl font-bold text-[#18222D]">
          Ask for Caregiver Help
        </h1>
        <p className="text-lg text-[#475569] leading-relaxed">
          If you ever feel unsure or want to talk, choose a large button below.
        </p>
      </div>

      <DemoNotice
        title="Stage 1 Help Request Shell"
        message="Clicking a button below previews the confirmation layout only. Real caregiver notifications will be delivered through the backend in Stage 2+."
      />

      <div className="space-y-4">
        {HELP_REASONS.map((reason) => (
          <Card key={reason.id} padding="p-6" className="border-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h2 className="text-xl font-semibold text-[#18222D]">{reason.label}</h2>
                <p className="text-base text-[#475569]">{reason.detail}</p>
              </div>
              <Button
                variant={reason.id === 'assistance' ? 'patientWarm' : 'patientPrimary'}
                size="patient"
                onClick={() => setPreviewSent(reason.label)}
              >
                <PhoneCall className="w-5 h-5" aria-hidden="true" />
                <span>Preview Request</span>
              </Button>
            </div>
          </Card>
        ))}
      </div>

      {previewSent ? (
        <div
          role="status"
          className="flex items-start gap-3 p-5 rounded-2xl bg-[#E6F4F1] border-2 border-[#0F766E] text-[#18222D]"
        >
          <CheckCircle2 className="w-6 h-6 text-[#0F766E] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1">
            <p className="text-lg font-semibold">Preview Confirmation: “{previewSent}”</p>
            <p className="text-base text-[#334155]">
              No live alert was dispatched in Stage 1. Backend caregiver alert delivery is scheduled for Stage 2+.
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
