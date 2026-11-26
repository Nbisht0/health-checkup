const VARIANT_CLASSES = {
  primary:
    'bg-[#0F766E] text-white hover:bg-[#0D5E58] border border-transparent shadow-xs',
  secondary:
    'bg-white text-[#18222D] hover:bg-[#F1EFE9] border border-[#D6D2C9]',
  ghost:
    'bg-transparent text-[#334155] hover:bg-[#F1EFE9] border border-transparent',
  patientPrimary:
    'bg-[#0F766E] text-white hover:bg-[#0D5E58] border-2 border-[#0F766E] shadow-sm',
  patientWarm:
    'bg-[#B45309] text-white hover:bg-[#92400E] border-2 border-[#B45309] shadow-sm',
};

const SIZE_CLASSES = {
  md: 'min-h-[44px] px-4 py-2 text-sm font-medium rounded-lg',
  lg: 'min-h-[48px] px-5 py-2.5 text-base font-medium rounded-xl',
  patient: 'min-h-[56px] px-6 py-3.5 text-lg font-semibold rounded-2xl',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  type = 'button',
  className = '',
  disabled = false,
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary} ${SIZE_CLASSES[size] || SIZE_CLASSES.md} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
