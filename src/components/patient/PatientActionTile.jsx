import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

const TONE_CLASSES = {
  teal: 'bg-[#E6F4F1] text-[#0F766E] border-[#B8DED6]',
  warm: 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]',
  neutral: 'bg-[#F1EFE9] text-[#18222D] border-[#D6D2C9]',
  help: 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]',
};

export default function PatientActionTile({
  to,
  icon: Icon,
  title,
  description,
  tone = 'teal',
}) {
  return (
    <Link
      to={to}
      className="group flex items-center justify-between gap-5 p-6 bg-white border-2 border-[#D6D2C9] hover:border-[#0F766E] rounded-3xl min-h-[124px] transition-colors duration-150 shadow-xs"
    >
      <div className="flex items-center gap-5 min-w-0">
        <div
          className={`w-16 h-16 rounded-2xl border flex items-center justify-center shrink-0 ${TONE_CLASSES[tone] || TONE_CLASSES.teal}`}
        >
          <Icon className="w-8 h-8" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <h2 className="text-xl sm:text-2xl font-semibold text-[#18222D] leading-snug">
            {title}
          </h2>
          <p className="mt-1 text-base text-[#475569] leading-snug">{description}</p>
        </div>
      </div>
      <ChevronRight
        className="w-7 h-7 text-[#64748B] group-hover:text-[#0F766E] shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
        aria-hidden="true"
      />
    </Link>
  );
}
