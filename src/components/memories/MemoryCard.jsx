import { Edit3, Eye, Trash2 } from 'lucide-react';
import Button from '../common/Button.jsx';
import Card from '../common/Card.jsx';
import MemoryDetails from './MemoryDetails.jsx';
import ProtectedMemoryImage from './ProtectedMemoryImage.jsx';

export default function MemoryCard({
  memory,
  variant = 'caregiver',
  showPatientName = false,
  onView,
  onEdit = null,
  onDelete = null,
  deleting = false,
}) {
  const isPatient = variant === 'patient';
  const imageSrc = memory.photoUrl || memory.imageUrl;

  return (
    <Card
      padding="p-0"
      className={`overflow-hidden flex flex-col ${isPatient ? 'border-2' : ''}`}
    >
      <button
        type="button"
        onClick={() => onView?.(memory)}
        className="group relative aspect-[4/3] w-full bg-[#F1EFE9] overflow-hidden text-left cursor-pointer focus:outline-none focus:ring-2 focus:ring-inset focus:ring-[#0F766E]"
        aria-label={`Open full view of ${memory.title}`}
      >
        <ProtectedMemoryImage
          src={imageSrc}
          alt={memory.alt || memory.title}
          fallbackTitle={memory.title}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          wrapperClassName="w-full h-full"
        />
      </button>

      <div className={`${isPatient ? 'p-6 space-y-5' : 'p-5 space-y-4'} flex-1 flex flex-col justify-between`}>
        <MemoryDetails
          memory={memory}
          variant={variant}
          showPatientName={showPatientName}
          compact
        />

        {isPatient ? (
          <Button
            variant="patientPrimary"
            size="patient"
            onClick={() => onView?.(memory)}
            className="w-full"
          >
            <Eye className="w-5 h-5" aria-hidden="true" />
            <span>View Full Photo</span>
          </Button>
        ) : (
          <div className="pt-3 border-t border-[#E5E2DC] flex items-center justify-between gap-2">
            <Button variant="secondary" size="md" onClick={() => onView?.(memory)}>
              <Eye className="w-4 h-4" aria-hidden="true" />
              <span>View</span>
            </Button>
            <div className="flex items-center gap-2">
              {onEdit ? (
                <button
                  type="button"
                  onClick={() => onEdit(memory)}
                  className="min-h-[44px] min-w-[44px] px-3 rounded-lg border border-[#E5E2DC] bg-white hover:bg-[#F1EFE9] text-[#334155] inline-flex items-center justify-center gap-1.5 text-sm font-medium cursor-pointer"
                  aria-label={`Edit ${memory.title}`}
                >
                  <Edit3 className="w-4 h-4" aria-hidden="true" />
                  <span>Edit</span>
                </button>
              ) : null}
              {onDelete ? (
                <button
                  type="button"
                  onClick={() => onDelete(memory)}
                  disabled={deleting}
                  className="min-h-[44px] min-w-[44px] px-3 rounded-lg border border-[#FECACA] bg-white hover:bg-[#FEF2F2] text-[#991B1B] inline-flex items-center justify-center gap-1.5 text-sm font-medium cursor-pointer disabled:opacity-50"
                  aria-label={`Delete ${memory.title}`}
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                  <span>{deleting ? 'Removing...' : 'Delete'}</span>
                </button>
              ) : null}
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}
