import { Link, useLocation } from 'react-router-dom';
import { Clock3 } from 'lucide-react';

import AuthCenteredLayout from '../../../layouts/AuthCenteredLayout';
import Logo from '../../../components/ui/Logo';
import Button from '../../../components/ui/Button';

// Supervisor path after registration: the account exists but stays inactive until
// a System Admin approves it (Figma: "01 / Email Verified / Waiting for Admin Approval").
export default function WaitingApproval() {
  const { state } = useLocation();
  const email = state?.email;

  return (
    <AuthCenteredLayout>
      <div className="flex w-full max-w-[640px] flex-col items-center gap-6 rounded-xl border border-border-subtle bg-white p-6 text-center shadow-panel sm:p-10">
        <Logo size="md" />

        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#F1EDFF] text-[#7C3AED]">
          <Clock3 size={28} aria-hidden="true" />
        </span>

        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-bold text-primary">Waiting for Admin Approval</h1>

          <p className="text-sm text-gray-600">
            Your supervisor account has been submitted. A System Admin reviews supervisor
            requests before the account is activated.
          </p>

          {email && (
            <p className="text-sm font-semibold text-[#1B2858]">{email}</p>
          )}

          <p className="text-xs text-gray-500">
            You will be able to sign in once the request is approved. If it is rejected,
            you will receive the reason by email.
          </p>
        </div>

        <Link to="/auth/login" className="w-full no-underline sm:w-auto">
          <Button variant="primary" size="md">
            Back to Sign In
          </Button>
        </Link>
      </div>
    </AuthCenteredLayout>
  );
}
