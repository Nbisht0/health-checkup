import { Link, Outlet, useLocation } from 'react-router-dom';
import { ArrowLeft, Home, ShieldCheck, Type } from 'lucide-react';
import { usePreview } from '../context/PreviewContext.jsx';

export default function PatientLayout() {
  const location = useLocation();
  const { patientLargeText, setPatientLargeText } = usePreview();
  const isHome = location.pathname === '/patient/dashboard';

  return (
    <div
      className={`min-h-screen flex flex-col bg-[#F8F7F4] text-[#18222D] ${
        patientLargeText ? 'text-lg sm:text-xl' : 'text-base sm:text-lg'
      }`}
    >
      <div className="bg-[#F1EFE9] border-b border-[#E5E2DC] px-4 sm:px-6 py-2">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-[#475569]">
          <span>Stage 1 Patient Shell Preview</span>
          <div className="flex items-center gap-4">
            <Link
              to="/caregiver/dashboard"
              className="inline-flex items-center gap-1.5 font-medium text-[#0F766E] hover:underline whitespace-nowrap"
            >
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>Switch to Caregiver Shell</span>
            </Link>
            <Link
              to="/"
              className="font-medium text-[#334155] hover:underline whitespace-nowrap"
            >
              Home Overview
            </Link>
          </div>
        </div>
      </div>

      <header className="sticky top-0 z-30 bg-white border-b-2 border-[#E5E2DC]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
          {!isHome ? (
            <Link
              to="/patient/dashboard"
              className="inline-flex items-center gap-2.5 min-h-[52px] px-5 py-2.5 rounded-2xl bg-[#E6F4F1] text-[#0F766E] hover:bg-[#D1ECE6] font-semibold text-base sm:text-lg transition-colors whitespace-nowrap"
            >
              <ArrowLeft className="w-5 h-5" aria-hidden="true" />
              <span>Back to Home</span>
            </Link>
          ) : (
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-[#0F766E] text-white flex items-center justify-center shrink-0">
                <Home className="w-6 h-6" aria-hidden="true" />
              </div>
              <span className="font-display text-2xl font-bold text-[#18222D] whitespace-nowrap">
                NeuroAid
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={() => setPatientLargeText((prev) => !prev)}
            className="inline-flex items-center gap-2 min-h-[52px] px-4 py-2 rounded-2xl border-2 border-[#D6D2C9] bg-white hover:border-[#0F766E] text-sm sm:text-base font-semibold text-[#18222D] cursor-pointer whitespace-nowrap"
            aria-pressed={patientLargeText}
          >
            <Type className="w-5 h-5 text-[#0F766E]" aria-hidden="true" />
            <span>{patientLargeText ? 'Standard Text' : 'Larger Text'}</span>
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-10">
        <Outlet />
      </main>
    </div>
  );
}
