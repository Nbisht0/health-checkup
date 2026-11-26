import { useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import Button from '../common/Button.jsx';
import MemoryDetails from './MemoryDetails.jsx';
import ProtectedMemoryImage from './ProtectedMemoryImage.jsx';

export default function MemoryViewer({
  memories = [],
  activeIndex = -1,
  variant = 'caregiver',
  onClose,
  onSelectIndex,
}) {
  const isOpen = activeIndex >= 0 && activeIndex < memories.length;
  const memory = isOpen ? memories[activeIndex] : null;
  const isPatient = variant === 'patient';

  useEffect(() => {
    if (!isOpen) return undefined;

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose?.();
      } else if (event.key === 'ArrowLeft' && activeIndex > 0) {
        onSelectIndex?.(activeIndex - 1);
      } else if (event.key === 'ArrowRight' && activeIndex < memories.length - 1) {
        onSelectIndex?.(activeIndex + 1);
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, activeIndex, memories.length, onClose, onSelectIndex]);

  if (!isOpen || !memory) {
    return null;
  }

  const hasPrev = activeIndex > 0;
  const hasNext = activeIndex < memories.length - 1;
  const imageSrc = memory.photoUrl || memory.imageUrl;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Viewing memory: ${memory.title}`}
      className="fixed inset-0 z-50 bg-[#18222D]/80 flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
    >
      <div className="bg-white border border-[#E5E2DC] rounded-2xl max-w-4xl w-full overflow-hidden shadow-xl my-auto">
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-[#E5E2DC] bg-[#F8F7F4]">
          <p className={`${isPatient ? 'text-lg' : 'text-sm'} font-medium text-[#475569]`}>
            Memory {activeIndex + 1} of {memories.length}
          </p>
          <Button
            variant="secondary"
            size={isPatient ? 'lg' : 'md'}
            onClick={onClose}
            aria-label="Close memory viewer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
            <span>Close</span>
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5">
          <div className="lg:col-span-3 bg-[#18222D] flex items-center justify-center min-h-[260px] max-h-[65vh]">
            <ProtectedMemoryImage
              src={imageSrc}
              alt={memory.alt || memory.title}
              fallbackTitle={memory.title}
              className="w-full h-full max-h-[65vh] object-contain"
              wrapperClassName="w-full h-full min-h-[260px]"
            />
          </div>

          <div className="lg:col-span-2 p-6 sm:p-7 flex flex-col justify-between gap-6">
            <MemoryDetails memory={memory} variant={variant} showPatientName={!isPatient} />

            <div className="pt-4 border-t border-[#E5E2DC] flex items-center justify-between gap-3">
              <Button
                variant="secondary"
                size={isPatient ? 'patient' : 'md'}
                disabled={!hasPrev}
                onClick={() => onSelectIndex?.(activeIndex - 1)}
              >
                <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                <span>Previous</span>
              </Button>
              <Button
                variant={isPatient ? 'patientPrimary' : 'primary'}
                size={isPatient ? 'patient' : 'md'}
                disabled={!hasNext}
                onClick={() => onSelectIndex?.(activeIndex + 1)}
              >
                <span>Next</span>
                <ChevronRight className="w-5 h-5" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
