export default function MemoryLoadingState({ variant = 'caregiver', count = 4 }) {
  const isPatient = variant === 'patient';
  const cards = Array.from({ length: count }, (_, idx) => idx);

  return (
    <div
      className={`grid grid-cols-1 ${isPatient ? 'md:grid-cols-2 gap-6' : 'sm:grid-cols-2 lg:grid-cols-3 gap-5'}`}
      aria-busy="true"
      aria-label="Loading family memories"
    >
      {cards.map((item) => (
        <div
          key={item}
          className="bg-white border border-[#E5E2DC] rounded-2xl overflow-hidden animate-pulse"
        >
          <div className="aspect-[4/3] bg-[#F1EFE9]" />
          <div className={isPatient ? 'p-6 space-y-3' : 'p-5 space-y-2.5'}>
            <div className="h-4 w-32 bg-[#F1EFE9] rounded-md" />
            <div className="h-6 w-3/4 bg-[#F1EFE9] rounded-md" />
            <div className="h-4 w-full bg-[#F1EFE9] rounded-md" />
          </div>
        </div>
      ))}
    </div>
  );
}
