import { AlertTriangle, RefreshCw } from 'lucide-react';
import Button from '../common/Button.jsx';

export default function MemoryErrorState({
  variant = 'caregiver',
  title = 'Unable to load family memories',
  message = 'We could not reach the memory storage service right now.',
  onRetry = null,
}) {
  const isPatient = variant === 'patient';

  return (
    <div
      role="alert"
      className={`rounded-2xl bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] ${
        isPatient ? 'p-6 space-y-4' : 'p-5 space-y-3'
      }`}
    >
      <div className="flex items-start gap-3">
        <AlertTriangle
          className={`${isPatient ? 'w-7 h-7' : 'w-5 h-5'} shrink-0 mt-0.5`}
          aria-hidden="true"
        />
        <div className="space-y-1">
          <h3 className={`${isPatient ? 'text-xl' : 'text-base'} font-semibold`}>{title}</h3>
          <p className={`${isPatient ? 'text-base' : 'text-sm'} leading-relaxed`}>{message}</p>
        </div>
      </div>
      {onRetry ? (
        <div>
          <Button
            variant="secondary"
            size={isPatient ? 'lg' : 'md'}
            onClick={onRetry}
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            <span>Try Again</span>
          </Button>
        </div>
      ) : null}
    </div>
  );
}
