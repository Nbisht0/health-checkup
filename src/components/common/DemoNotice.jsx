import { Info } from 'lucide-react';

export default function DemoNotice({
  title = 'Stage 1 Application Shell',
  message = 'Demonstration data is shown for layout preview only. Persistent database records and live workflows will be connected in Stage 2 and subsequent stages.',
}) {
  return (
    <div
      role="note"
      className="flex items-start gap-3 px-4 py-3.5 rounded-xl bg-[#F1EFE9] border border-[#E5E2DC] text-sm text-[#334155]"
    >
      <Info className="w-5 h-5 text-[#0F766E] shrink-0 mt-0.5" aria-hidden="true" />
      <div>
        <span className="font-semibold text-[#18222D]">{title}: </span>
        <span>{message}</span>
      </div>
    </div>
  );
}
