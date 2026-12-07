import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MdPsychology } from 'react-icons/md';

import Input from '../../../components/ui/Input';
import Button from '../../../components/ui/Button';
import Badge from '../../../components/ui/Badge';
import { useAuth } from '../../../hooks/useAuth';

// Module 01 — Admin Portal / Session Expired (Figma frame 1113-465).
// The admin sign-in card with the amber "session expired" banner on top.
// Rendered inside AuthSplitLayout, and it reads the app theme tokens so the
// card follows light and dark mode like the rest of the app.
export default function SessionExpired() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    emailOrUsername: 'admin@gradify.edu.eg',
    password: '',
    rememberMe: false,
  });
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const canSubmit = form.emailOrUsername.trim() !== '' && form.password !== '';

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!canSubmit || isSubmitting) return;
    setIsSubmitting(true);
    setServerError('');
    try {
      await login({
        emailOrUsername: form.emailOrUsername.trim(),
        password: form.password,
        rememberMe: form.rememberMe,
      });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setServerError(err.message || 'Something went wrong. Please try again.');
      setIsSubmitting(false);
    }
  };

  return (
    <form noValidate onSubmit={handleSubmit} className="flex w-full flex-col gap-5">
      <div
        role="status"
        className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/50 dark:text-amber-200"
      >
        Session expired. Please log in again.
      </div>

      <div className="text-center">
        <h1 className="text-2xl font-bold text-[#1B2858]">Welcome back</h1>
        <p className="mt-1 text-sm text-[#5D6B82]">Sign in to your graduation workspace</p>
      </div>

      {serverError && (
        <div role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-200">
          {serverError}
        </div>
      )}

      <div className="flex flex-col gap-4">
        <Input
          label={
            <>
              Email or Username <span className="text-red-500">*</span>
            </>
          }
          name="emailOrUsername"
          value={form.emailOrUsername}
          onChange={handleChange}
          placeholder="admin@gradify.edu.eg"
          autoComplete="username"
        />

        <Input
          label={
            <>
              Password <span className="text-red-500">*</span>
            </>
          }
          labelAction={
            <Link to="/auth/forgot-password" className="text-xs font-medium text-link hover:underline">
              Forgot password?
            </Link>
          }
          name="password"
          type="password"
          value={form.password}
          onChange={handleChange}
          placeholder="Enter your password"
          autoComplete="current-password"
        />
      </div>

      <div className="flex items-center gap-2">
        <input
          id="sessionRememberMe"
          name="rememberMe"
          type="checkbox"
          checked={form.rememberMe}
          onChange={handleChange}
          className="size-4 cursor-pointer rounded border-border-subtle accent-primary"
        />
        <label htmlFor="sessionRememberMe" className="cursor-pointer text-sm text-gray-600">
          Remember me for 30 days
        </label>
      </div>

      <Button type="submit" fullWidth disabled={!canSubmit} loading={isSubmitting}>
        {isSubmitting ? 'Signing In…' : 'Sign In'}
      </Button>

      <p className="text-center text-sm text-gray-600">
        Don&apos;t have an account?{' '}
        <Link to="/register" className="font-semibold text-link-navy hover:underline">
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
