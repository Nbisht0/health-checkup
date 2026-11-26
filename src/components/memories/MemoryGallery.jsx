import MemoryCard from './MemoryCard.jsx';
import MemoryEmptyState from './MemoryEmptyState.jsx';
import MemoryErrorState from './MemoryErrorState.jsx';
import MemoryLoadingState from './MemoryLoadingState.jsx';

export default function MemoryGallery({
  memories = [],
  variant = 'caregiver',
  loading = false,
  error = '',
  onRetry = null,
  showPatientName = false,
  deletingId = '',
  emptyTitle,
  emptyDescription,
  emptyActionLabel = '',
  onEmptyAction = null,
  onSelectMemory,
  onEditMemory = null,
  onDeleteMemory = null,
}) {
  const isPatient = variant === 'patient';

  if (loading) {
    return <MemoryLoadingState variant={variant} count={isPatient ? 2 : 3} />;
  }

  if (error) {
    return <MemoryErrorState variant={variant} message={error} onRetry={onRetry} />;
  }

  if (memories.length === 0) {
    return (
      <MemoryEmptyState
        variant={variant}
        title={emptyTitle}
        description={emptyDescription}
        actionLabel={emptyActionLabel}
        onAction={onEmptyAction}
      />
    );
  }

  return (
    <div
      className={`grid grid-cols-1 ${
        isPatient ? 'md:grid-cols-2 gap-6' : 'sm:grid-cols-2 lg:grid-cols-3 gap-5'
      }`}
    >
      {memories.map((memory, index) => (
        <MemoryCard
          key={memory._id || memory.id}
          memory={memory}
          variant={variant}
          showPatientName={showPatientName}
          deleting={Boolean(deletingId && deletingId === (memory._id || memory.id))}
          onView={() => onSelectMemory?.(index)}
          onEdit={onEditMemory}
          onDelete={onDeleteMemory}
        />
      ))}
    </div>
  );
}
