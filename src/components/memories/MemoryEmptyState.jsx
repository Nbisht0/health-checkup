import { Images, Plus } from 'lucide-react';
import Button from '../common/Button.jsx';

export default function MemoryEmptyState({
  variant = 'caregiver',
  title = 'No family memories yet',
  description = 'Upload a cherished photograph with a warm story and date to help preserve familiar moments.',
  actionLabel = '',
  onAction = null,
}) {
  const isPatient = variant === 'patient';

  return (
    <div
      className={`flex flex-col items-center justify-center text-center bg-[#F8F7F4] border border-dashed border-[#D6D2C9] rounded-2xl ${
        isPatient ? 'py-14 px-8' : 'py-12 px-6'
      }`}
    >
      <div
        className={`${
          isPatient ? 'w-16 h-16' : 'w-12 h-12'
        } rounded-xl bg-white border border-[#E5E2DC] flex items-center justify-center text-[#0F766E] mb-4`}
      >
        <Images className={isPatient ? 'w-8 h-8' : 'w-6 h-6'} aria-hidden="true" />
      </div>
      <h3 className={`${isPatient ? 'text-2xl' : 'text-base'} font-semibold text-[#18222D]`}>
        {title}
      </h3>
      <p
        className={`mt-2 ${
          isPatient ? 'text-lg max-w-xl' : 'text-sm max-w-md'
        } text-[#475569] leading-relaxed`}
      >
        {description}
      </p>
      {actionLabel && onAction ? (
        <div className="mt-6">
          <Button
            variant={isPatient ? 'patientPrimary' : 'primary'}
            size={isPatient ? 'patient' : 'md'}
            onClick={onAction}
          >
            {!isPatient ? <Plus className="w-4 h-4" aria-hidden="true" /> : null}
            <span>{actionLabel}</span>
          </Button>
        </div>
      ) : null}
    </div>
  );
}
