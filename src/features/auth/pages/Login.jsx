import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { User, Lock, Eye, EyeOff, ArrowRight, AlertTriangle } from 'lucide-react';
import { MdPsychology } from 'react-icons/md';

import Input from '../../../components/ui/Input';
import Button from '../../../components/ui/Button';
import Badge from '../../../components/ui/Badge';
import { useAuth } from '../../../hooks/useAuth';
import { ROLES } from '../../../constants/roles';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Banner styling per auth state, matching the Module 01 frames:
// invalid / locked / disabled / rejected are red, pending approval is amber.
const BANNER_STYLES = {
  danger: 'border-red-200 bg-red-50 text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300',
  warning:
    'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300',
};

const NOTICE_KIND = {
  invalid: 'danger',
  locked: 'danger',
  disabled: 'danger',
  rejected: 'danger',
  pending: 'warning',
  unverified: 'warning',
};

function validate({ emailOrUsername, password }) {
  const errors = {};
  const identifier = emailOrUsername.trim();
  if (!identifier) {
    errors.emailOrUsername = 'Email or username is required.';
  } else if (identifier.includes('@') && !EMAIL_PATTERN.test(identifier)) {
    errors.emailOrUsername = 'Please enter a valid university email address (e.g., student@university.edu)';
  }
  if (!password) errors.password = 'Password is required.';
  return errors;
}

function getHomeRoute(role) {
  return role === ROLES.SUPERVISOR ? '/supervisor' : '/dashboard';
}



export default function Login() {
  const { currentUser, login } = useAuth();
  const location = useLocation();

  const [form, setForm] = useState({ emailOrUsername: '', password: '', rememberMe: false });
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [notice, setNotice] = useState(null); // { kind, message }
  const [isLocked, setIsLocked] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Covers both "already logged in" and "just logged in": send back to the
  // protected route that bounced here, otherwise to the role's home.
  if (currentUser) {
    const from = location.state?.from;
    const target = from ? `${from.pathname}${from.search ?? ''}${from.hash ?? ''}` : getHomeRoute(currentUser.role);
    return <Navigate to={target} replace />;
  }

  const canSubmit = form.emailOrUsername.trim() !== '' && form.password !== '';

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    if (fieldErrors[name]) setFieldErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    const errors = validate(form);
    setFieldErrors(errors);
    setNotice(null);
    if (Object.keys(errors).length > 0) return;

    setIsSubmitting(true);
    try {
      await login({
        emailOrUsername: form.emailOrUsername.trim(),
        password: form.password,
        rememberMe: form.rememberMe,
      });
      // Redirect happens on re-render via the currentUser check above.
    } catch (err) {
      const kind = NOTICE_KIND[err.code] ?? 'danger';
      setNotice({ kind, message: err.message || 'Something went wrong. Please try again.' });
      // A locked account cannot retry until the lockout window passes.
      if (err.code === 'locked') setIsLocked(true);
      setIsSubmitting(false);
    }
  };

  return (
    <form noValidate onSubmit={handleSubmit} className="flex w-full flex-col gap-[23px]">
      <h1 className="text-center text-2xl font-bold text-primary">Welcome Back</h1>

      {notice && (
        <div
          role="alert"
          className={`flex items-start gap-2 rounded-lg border px-4 py-3 text-sm ${BANNER_STYLES[notice.kind]}`}
        >
          <AlertTriangle size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
          <span>{notice.message}</span>
        </div>
      )}

      <div className="flex flex-col gap-4">
        <Input
          label="Email or Username"
          name="emailOrUsername"
          value={form.emailOrUsername}
          onChange={handleChange}
          placeholder="student@university.edu"
          autoComplete="username"
          leftIcon={<User size={18} />}
          error={fieldErrors.emailOrUsername}
        />

        <Input
          label="Password"
          labelAction={
            <Link to="/auth/forgot-password" className="text-xs font-medium text-link hover:underline">
              Forgot password?
            </Link>
          }
          name="password"
          type={showPassword ? 'text' : 'password'}
          value={form.password}
          onChange={handleChange}
          autoComplete="current-password"
          leftIcon={<Lock size={18} />}
          rightSlot={
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="rounded text-gray-400 transition-colors hover:text-gray-600 focus-visible:text-primary focus-visible:outline-none"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          }
          error={fieldErrors.password}
        />
      </div>

      <div className="flex items-center gap-2">
        <input
          id="rememberMe"
          name="rememberMe"
          type="checkbox"
          checked={form.rememberMe}
          onChange={handleChange}
          className="size-4 cursor-pointer rounded border-border-subtle accent-primary"
        />
        <label htmlFor="rememberMe" className="cursor-pointer text-sm text-gray-600">
          Remember me for 30 days
        </label>
      </div>

      <Button
        type="submit"
        fullWidth
        disabled={!canSubmit || isLocked}
        loading={isSubmitting}
        rightIcon={isLocked ? undefined : <ArrowRight size={16} />}
      >
        {isLocked ? 'Sign In — Locked' : isSubmitting ? 'Signing In…' : 'Sign In'}
      </Button>

      <p className="pb-[18px] text-center text-sm text-gray-600">
        Don&apos;t have an account?{' '}
        <Link to="/register"className="font-semibold text-link-navy hover:underline">
          Sign Up
        </Link>
      </p>

      <hr className="border-border-subtle" />

      <div className="flex justify-center">
        <Badge icon={<MdPsychology size={16} aria-hidden="true" />}>AI-Powered Academic Planning</Badge>
      </div>
    </form>
  );
}
