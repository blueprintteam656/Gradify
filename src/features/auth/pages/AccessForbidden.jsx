import { Link } from 'react-router-dom';
import { GraduationCap, Lock } from 'lucide-react';

// Module 01 — Admin Portal / Access Forbidden (Figma frame 1113-442).
// Standalone 403 screen: the Admin Portal is limited to authenticated admin
// accounts, so a non-admin (or signed-out) visitor gets this page with no
// platform data behind it. Colours come from the app theme tokens, so the page
// follows light and dark mode.
export default function AccessForbidden() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FBF9F4] px-4 py-10 font-sans">
      <section className="w-full max-w-[430px] rounded-2xl border border-[#E6EAF0] bg-white px-6 py-9 text-center shadow-[0_18px_40px_rgba(20,35,80,0.08)] sm:px-10">
        <div className="flex flex-col items-center gap-1">
          <GraduationCap size={26} className="text-violet-600 dark:text-violet-400" aria-hidden="true" />
          <p className="text-base font-bold text-violet-700 dark:text-violet-400">Gradify</p>
        </div>

        <div className="mt-6 flex justify-center">
          <span className="flex size-14 items-center justify-center rounded-full bg-red-50 dark:bg-red-950/40">
            <Lock size={22} className="text-red-600 dark:text-red-400" aria-hidden="true" />
          </span>
        </div>

        <p className="mt-4 inline-flex items-center rounded-md bg-red-50 px-2.5 py-1 text-[11px] font-bold text-red-700 dark:bg-red-950/50 dark:text-red-300">
          HTTP 403 · Access Forbidden
        </p>

        <h1 className="mt-4 text-2xl font-bold leading-snug text-[#1B2858]">
          You do not have permission to access this page.
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-[#6B7891]">
          The Admin Portal is restricted to authenticated Admin accounts. No platform data or
          administrative controls are displayed.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/dashboard"
            className="rounded-lg bg-[#12275A] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0d1d44]"
          >
            Return to My Dashboard
          </Link>
          <Link
            to="/auth/login"
            className="rounded-lg border border-[#E3E8F2] bg-white px-4 py-2.5 text-sm font-semibold text-[#12275A] transition-colors hover:bg-[#F4F6FB]"
          >
            Back to Login
          </Link>
        </div>
      </section>
    </div>
  );
}
