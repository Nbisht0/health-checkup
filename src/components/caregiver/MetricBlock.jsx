export default function MetricBlock({ label, value, caption = '' }) {
  return (
    <div className="bg-white border border-[#E5E2DC] rounded-2xl p-5 flex flex-col justify-between gap-2">
      <p className="text-sm font-medium text-[#475569]">{label}</p>
      <p className="text-2xl sm:text-3xl font-semibold text-[#18222D] font-mono-tabular">
        {value}
      </p>
      {caption ? <p className="text-xs text-[#64748B]">{caption}</p> : null}
    </div>
  );
}
