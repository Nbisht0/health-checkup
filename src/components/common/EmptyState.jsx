import Button from './Button.jsx';

export default function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel = '',
  onAction = null,
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-12 px-6 bg-[#F8F7F4] border border-dashed border-[#D6D2C9] rounded-2xl">
      {Icon ? (
        <div className="w-12 h-12 rounded-xl bg-white border border-[#E5E2DC] flex items-center justify-center text-[#0F766E] mb-4">
          <Icon className="w-6 h-6" aria-hidden="true" />
        </div>
      ) : null}
      <h3 className="text-base font-semibold text-[#18222D]">{title}</h3>
      <p className="mt-1.5 text-sm text-[#475569] max-w-md leading-relaxed">{description}</p>
      {actionLabel && onAction ? (
        <div className="mt-5">
          <Button variant="secondary" onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      ) : null}
    </div>
  );
}
