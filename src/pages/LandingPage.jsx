import { Link } from 'react-router-dom';
import { ArrowRight, Brain, CalendarClock, HeartHandshake, ShieldCheck } from 'lucide-react';
import BackendHealthPanel from '../components/common/BackendHealthPanel.jsx';
import Card from '../components/common/Card.jsx';
import SafeImage from '../components/common/SafeImage.jsx';
import { HERO_IMAGE } from '../utils/demoData.js';

const PILLARS = [
  {
    number: '01',
    title: 'Daily Routine & Medication Support',
    description:
      'Caregivers structure gentle, predictable daily schedules while elderly users see clear, uncluttered reminders.',
    icon: CalendarClock,
  },
  {
    number: '02',
    title: 'Calming Cognitive Engagement',
    description:
      'Accessible memory activities and paced cognitive games crafted around large text, high contrast, and encouragement.',
    icon: Brain,
  },
  {
    number: '03',
    title: 'Family Memories & Voice Guidance',
    description:
      'Familiar family photographs, reassuring captions, and voice-assisted navigation planned for upcoming stages.',
    icon: HeartHandshake,
  },
  {
    number: '04',
    title: 'Dedicated Caregiver & Patient Shells',
    description:
      'Two purpose-built interfaces: a structured dashboard for caregivers and a simplified, large-button view for patients.',
    icon: ShieldCheck,
  },
];

export default function LandingPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-16 space-y-16">
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <p className="text-sm font-medium text-[#0F766E]">
              Stage 1 Foundation · Supportive Cognitive Care
            </p>
            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#18222D] leading-[1.12] text-balance">
              Calm daily structure for seniors and their caregivers.
            </h1>
            <p className="text-base sm:text-lg text-[#475569] leading-relaxed max-w-xl">
              NeuroAid brings daily reminders, family memory support, and gentle cognitive engagement together in two tailored experiences — without clinical clutter or diagnostic claims.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              to="/caregiver/dashboard"
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-2.5 rounded-xl bg-[#0F766E] text-white hover:bg-[#0D5E58] font-medium text-base transition-colors whitespace-nowrap"
            >
              <span>Explore Caregiver Shell</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <Link
              to="/patient/dashboard"
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-2.5 rounded-xl bg-white border border-[#D6D2C9] hover:border-[#0F766E] text-[#18222D] font-medium text-base transition-colors whitespace-nowrap"
            >
              <span>Preview Patient Shell</span>
            </Link>
          </div>

          <p className="text-xs text-[#64748B] leading-relaxed">
            Stage 1 provides the responsive UI shells, routing, design system, and live Express backend health check. Authentication and MongoDB persistence begin in Stage 2.
          </p>
        </div>

        <div className="lg:col-span-6">
          <div className="h-full min-h-[280px] rounded-2xl overflow-hidden border border-[#E5E2DC] bg-white">
            <SafeImage
              src={HERO_IMAGE}
              alt="An older woman and her adult caregiver smiling together while looking at family photographs over tea"
              fallbackTitle="NeuroAid Family & Caregiver Support"
              className="w-full h-full object-cover"
              wrapperClassName="w-full h-full min-h-[280px]"
            />
          </div>
        </div>
      </section>

      <section aria-labelledby="architecture-pillars" className="space-y-6">
        <div className="space-y-1.5">
          <h2 id="architecture-pillars" className="text-2xl font-semibold text-[#18222D]">
            Platform Architecture & Role Separation
          </h2>
          <p className="text-sm sm:text-base text-[#475569]">
            Designed from the ground up with separate caregiver management and elderly-friendly patient navigation.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.number} padding="p-6">
                <div className="flex items-start gap-4">
                  <div className="w-11 h-11 rounded-xl bg-[#E6F4F1] text-[#0F766E] flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="text-base font-semibold text-[#18222D]">
                      {item.number}. {item.title}
                    </h3>
                    <p className="text-sm text-[#475569] leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="backend-verification" className="space-y-4">
        <h2 id="backend-verification" className="text-xl font-semibold text-[#18222D]">
          System Connectivity Verification
        </h2>
        <BackendHealthPanel />
      </section>
    </div>
  );
}
