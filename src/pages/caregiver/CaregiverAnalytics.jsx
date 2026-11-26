import { BarChart3 } from 'lucide-react';
import Card from '../../components/common/Card.jsx';
import DemoNotice from '../../components/common/DemoNotice.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import PageHeader from '../../components/common/PageHeader.jsx';

export default function CaregiverAnalytics() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Caregiver Workspace"
        title="Engagement Analytics"
        subtitle="Structured layout for daily routine adherence and supportive cognitive engagement summaries."
      />

      <DemoNotice
        title="Stage 1 Analytics Shell"
        message="Real engagement calculations and weekly summaries will be computed from stored activity records in later stages. NeuroAid does not diagnose dementia or measure clinical disease progression."
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="space-y-3">
          <h2 className="text-lg font-semibold text-[#18222D]">
            Weekly Routine Consistency
          </h2>
          <p className="text-sm text-[#475569]">
            Once reminder logs are stored in Stage 2+, this panel will summarize completed morning, midday, and evening routines.
          </p>
          <div className="pt-2">
            <EmptyState
              icon={BarChart3}
              title="Awaiting Activity History"
              description="No real activity logs exist in Stage 1. Routine completion charts will populate once database logging is active."
            />
          </div>
        </Card>

        <Card className="space-y-3">
          <h2 className="text-lg font-semibold text-[#18222D]">
            Cognitive Activity Preferences
          </h2>
          <p className="text-sm text-[#475569]">
            Planned overview of which gentle games and family memory prompts each individual enjoys most.
          </p>
          <div className="pt-2">
            <EmptyState
              icon={BarChart3}
              title="Awaiting Session Records"
              description="Playable cognitive activities and session analytics belong to Stage 4 and subsequent analytics stages."
            />
          </div>
        </Card>
      </div>
    </div>
  );
}
