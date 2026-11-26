import { Calendar, Heart, User } from 'lucide-react';

export function formatMemoryDate(memory) {
  if (memory?.yearLabel) {
    return memory.yearLabel;
  }
  const raw = memory?.memoryDate;
  if (!raw) return 'Undated memory';
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return 'Undated memory';
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(parsed);
}

export function getFamilyLabel(memory) {
  if (memory?.personOrPlace) {
    return memory.personOrPlace;
  }
  if (memory?.familyMemberId && typeof memory.familyMemberId === 'object') {
    const name = memory.familyMemberId.name || '';
    const rel = memory.familyMemberId.relationship || '';
    return rel ? `${name} · ${rel}` : name;
  }
  return '';
}

export function getPatientLabel(memory) {
  if (memory?.patientId && typeof memory.patientId === 'object') {
    return memory.patientId.name || '';
  }
  return '';
}

export default function MemoryDetails({
  memory,
  variant = 'caregiver',
  showPatientName = false,
  compact = false,
}) {
  const isPatient = variant === 'patient';
  const dateLabel = formatMemoryDate(memory);
  const familyLabel = getFamilyLabel(memory);
  const patientLabel = showPatientName ? getPatientLabel(memory) : '';

  return (
    <div className={isPatient ? 'space-y-3' : 'space-y-2'}>
      <div
        className={`flex flex-wrap items-center gap-x-3 gap-y-1 font-medium ${
          isPatient ? 'text-base text-[#0F766E]' : 'text-xs text-[#0F766E]'
        }`}
      >
        <span className="inline-flex items-center gap-1.5">
          <Calendar className={isPatient ? 'w-4 h-4' : 'w-3.5 h-3.5'} aria-hidden="true" />
          <span>{dateLabel}</span>
        </span>
        {familyLabel ? (
          <span className="inline-flex items-center gap-1.5 text-[#18222D]">
            <Heart
              className={`${isPatient ? 'w-4 h-4' : 'w-3.5 h-3.5'} text-[#B45309]`}
              aria-hidden="true"
            />
            <span>{familyLabel}</span>
          </span>
        ) : null}
        {patientLabel ? (
          <span className="inline-flex items-center gap-1.5 text-[#475569]">
            <User className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{patientLabel}</span>
          </span>
        ) : null}
      </div>

      <h3
        className={`${
          isPatient ? 'text-2xl font-bold' : 'text-lg font-semibold'
        } text-[#18222D] leading-snug`}
      >
        {memory.title}
      </h3>

      {memory.caption ? (
        <p
          className={`${
            isPatient ? 'text-lg leading-relaxed' : 'text-sm leading-relaxed'
          } text-[#475569] ${compact ? 'line-clamp-3' : ''}`}
        >
          {memory.caption}
        </p>
      ) : null}
    </div>
  );
}
