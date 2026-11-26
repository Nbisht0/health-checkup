import { Link } from 'react-router-dom';
import Card from '../components/common/Card.jsx';

export default function NotFoundPage() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-12">
      <Card padding="p-8" className="max-w-md w-full text-center space-y-5">
        <p className="font-mono-tabular text-sm font-semibold text-[#0F766E]">404</p>
        <h1 className="text-2xl font-semibold text-[#18222D]">Page not found</h1>
        <p className="text-sm text-[#475569] leading-relaxed">
          The page you requested does not exist in this NeuroAid Stage 1 preview.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            to="/"
            className="inline-flex items-center justify-center min-h-[44px] px-4 py-2 rounded-xl bg-[#0F766E] text-white text-sm font-medium hover:bg-[#0D5E58]"
          >
            Go Home
          </Link>
          <Link
            to="/caregiver/dashboard"
            className="inline-flex items-center justify-center min-h-[44px] px-4 py-2 rounded-xl border border-[#D6D2C9] bg-white text-[#18222D] text-sm font-medium hover:border-[#0F766E]"
          >
            Caregiver Shell
          </Link>
        </div>
      </Card>
    </div>
  );
}
