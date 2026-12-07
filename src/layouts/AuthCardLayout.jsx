// Centered auth card used by the password-recovery screens (Figma: Forgot Password,
// Reset Password). Logo above the card, purple top bar on the card, portal footer line
// underneath. The Login screen keeps the split brand layout.
import { Outlet } from 'react-router-dom';

import AuthCenteredLayout from './AuthCenteredLayout';
import Logo from '../components/ui/Logo';

const FOOTER_LINE =
  'Z06-BE Encrypted Academic Portal • Faculty of Computers & Information • Gradify Secure Access v4.2';

export default function AuthCardLayout() {
  return (
    <AuthCenteredLayout
      footer={<p className="max-w-[420px] text-center text-[11px] text-gray-500">{FOOTER_LINE}</p>}
    >
      <div className="mb-6">
        <Logo size="md" />
      </div>

      <div className="w-full max-w-[520px] overflow-hidden rounded-2xl border border-border-subtle bg-white shadow-panel">
        <div className="h-1.5 w-full bg-linear-to-r from-primary via-[#7c3aed] to-ai-accent" />
        <div className="p-6 sm:p-8">
          <Outlet />
        </div>
      </div>
    </AuthCenteredLayout>
  );
}
