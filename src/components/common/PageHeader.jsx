export default function PageHeader({ title, subtitle, action = null, eyebrow = '' }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between pb-6 border-b border-[#E5E2DC]">
      <div className="space-y-1.5 min-w-0">
        {eyebrow ? (
          <p className="text-xs font-medium text-[#0F766E] tracking-wide">{eyebrow}</p>
        ) : null}
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#18222D] text-balance">
          {title}
        </h1>
        {subtitle ? (
          <p className="text-sm sm:text-base text-[#475569] max-w-2xl leading-relaxed">
            {subtitle}
          </p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
