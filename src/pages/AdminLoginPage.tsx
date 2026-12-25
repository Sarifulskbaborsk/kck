import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Lock,
  Mail,
  RefreshCw,
  ShieldCheck,
  Wifi,
} from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { KckLogo } from '../components/KckLogo';
import { useAppData } from '../context/AppDataContext';
import { checkIsAdminUser } from '../lib/api';
import { isAuthorizedAdminEmail } from '../lib/security';
import {
  supabase,
  supabaseDiagnostics,
  testSupabaseConnection,
  type ConnectionTestResult,
} from '../lib/supabase';

type AuthMode = 'password' | 'otp' | 'register';

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}

export function AdminLoginPage() {
  const { isConfigured, user, isAdmin, authLoading, signOut } = useAppData();
  const navigate = useNavigate();

  const [mode, setMode] = useState<AuthMode>('password');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [testingConnection, setTestingConnection] = useState(false);
  const [connectionTest, setConnectionTest] = useState<ConnectionTestResult | null>(null);
  const [needsVerificationEmail, setNeedsVerificationEmail] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleTestConnection = async () => {
    setTestingConnection(true);
    setConnectionTest(null);
    try {
      const result = await testSupabaseConnection();
      setConnectionTest(result);
    } finally {
      setTestingConnection(false);
    }
  };

  const getRedirectUrl = () => {
    const base = import.meta.env.BASE_URL.endsWith('/')
      ? import.meta.env.BASE_URL
      : `${import.meta.env.BASE_URL}/`;
    return `${window.location.origin}${base}admin/login`;
  };

  // Redirect once verified authorized admin session is active
  useEffect(() => {
    if (!authLoading && user && isAdmin && user.email_confirmed_at) {
      navigate('/admin', { replace: true });
    }
  }, [authLoading, user, isAdmin, navigate]);

  // Surface OAuth errors safely if Supabase redirects back with query or hash error params
  useEffect(() => {
    const queryParams = new URLSearchParams(window.location.search);
    const hashParams = new URLSearchParams(
      window.location.hash.startsWith('#') ? window.location.hash.slice(1) : window.location.hash
    );
    const errCode = queryParams.get('error') || hashParams.get('error');
    const errDesc =
      queryParams.get('error_description') || hashParams.get('error_description');
    if (errDesc) {
      setError(errDesc.replace(/\+/g, ' '));
    } else if (errCode) {
      setError(
        errCode === 'access_denied'
          ? 'Google sign-in was cancelled or blocked. Make sure the selected Gmail is added under Test users in Google Cloud OAuth if your app is in Testing mode.'
          : `Google sign-in error: ${errCode}`
      );
    }
  }, []);

  const handleGoogleLogin = async () => {
    setError(null);
    setSuccessMessage(null);
    setNeedsVerificationEmail(null);

    if (!supabase || !isConfigured) {
      setError(
        'Supabase is not connected yet. Configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.'
      );
      return;
    }

    setGoogleLoading(true);
    try {
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: getRedirectUrl(),
          queryParams: {
            prompt: 'select_account',
          },
        },
      });
      if (oauthError) {
        setError(oauthError.message);
        setGoogleLoading(false);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start Google sign-in.');
      setGoogleLoading(false);
    }
  };

  const handleSwitchGoogleAccount = async () => {
    if (!supabase || !isConfigured) return;
    setError(null);
    setSuccessMessage(null);
    setNeedsVerificationEmail(null);
    setGoogleLoading(true);
    try {
      await supabase.auth.signOut({ scope: 'local' });
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: getRedirectUrl(),
          queryParams: {
            prompt: 'select_account',
          },
        },
      });
      if (oauthError) {
        setError(oauthError.message);
        setGoogleLoading(false);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to switch Google account.');
      setGoogleLoading(false);
    }
  };

  const handleResendVerification = async (targetEmail: string) => {
    if (!supabase || !isConfigured) return;
    setResending(true);
    setError(null);
    setSuccessMessage(null);
    try {
      const { error: resendErr } = await supabase.auth.resend({
        type: 'signup',
        email: targetEmail,
        options: { emailRedirectTo: getRedirectUrl() },
      });
      if (resendErr) {
        setError(resendErr.message);
      } else {
        setSuccessMessage('Verification email sent. Please check your Gmail inbox and spam folder.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not resend verification email.');
    } finally {
      setResending(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);
    setNeedsVerificationEmail(null);

    if (!supabase || !isConfigured) {
      setError(
        'Supabase is not connected yet. Configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.'
      );
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    if (!isAuthorizedAdminEmail(normalizedEmail)) {
      setError('Access denied. Only the authorized KCK GROUP admin Gmail can sign in.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'otp') {
        const { error: otpError } = await supabase.auth.signInWithOtp({
          email: normalizedEmail,
          options: {
            emailRedirectTo: getRedirectUrl(),
            shouldCreateUser: false,
          },
        });
        if (otpError) {
          setError(otpError.message);
          return;
        }
        setSuccessMessage(
          'A secure verification link has been sent to your Gmail inbox. Click the link to sign in.'
        );
        return;
      }

      if (mode === 'register') {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: normalizedEmail,
          password,
          options: {
            emailRedirectTo: getRedirectUrl(),
          },
        });
        if (signUpError) {
          setError(signUpError.message);
          return;
        }
        if (data.user && !data.user.email_confirmed_at) {
          setNeedsVerificationEmail(normalizedEmail);
          setSuccessMessage(
            'Account created. Please open the verification email sent to your Gmail inbox before signing in.'
          );
          return;
        }
        setSuccessMessage(
          'Admin account verified. Make sure this user is registered in public.admin_users, then sign in.'
        );
        setMode('password');
        return;
      }

      // Standard email + password sign-in
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email: normalizedEmail,
        password,
      });

      if (signInError || !data.user) {
        if (signInError?.message?.toLowerCase().includes('email not confirmed')) {
          setNeedsVerificationEmail(normalizedEmail);
          setError('Your Gmail address is not verified yet. Please verify it from your inbox.');
        } else {
          setError(signInError?.message || 'Invalid email or password.');
        }
        return;
      }

      if (!data.user.email_confirmed_at) {
        setNeedsVerificationEmail(normalizedEmail);
        await supabase.auth.signOut();
        setError('Please verify your Gmail address before accessing the Admin Dashboard.');
        return;
      }

      const allowed = await checkIsAdminUser(
        data.user.id,
        data.user.email,
        Boolean(data.user.email_confirmed_at)
      );
      if (!allowed) {
        await supabase.auth.signOut();
        setError(
          'Access denied. Your Gmail is verified, but it must also be registered in public.admin_users.'
        );
        return;
      }

      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#071120] text-white flex flex-col">
      <SeoHead
        title="Admin Login"
        description="Secure Google OAuth and Gmail-verified sign-in portal for authorized KCK GROUP administrators."
      />

      <div className="p-5 sm:p-8 flex items-center justify-between max-w-7xl w-full mx-auto">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-slate-300 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to Website
        </Link>
        <KckLogo variant="light" size="sm" />
      </div>

      <main className="flex-1 flex items-center justify-center px-5 pb-16">
        <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#0B1A30] p-7 sm:p-9">
          <div className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-[#1D6FF2]/20 border border-[#3B82F6]/30 text-blue-300 mb-5">
            <Lock className="w-5 h-5" aria-hidden="true" />
          </div>

          <h1 className="font-display text-2xl font-bold text-white mb-2">
            Admin Portal Sign In
          </h1>
          <p className="text-sm text-slate-300 mb-6 leading-relaxed">
            Sign in with your verified Google account or email verification link to manage KCK
            GROUP.
          </p>

          {!isConfigured && (
            <div className="mb-6 rounded-lg border border-blue-400/30 bg-blue-500/10 p-4 text-xs text-blue-100 leading-relaxed space-y-2.5">
              <p className="font-semibold flex items-center gap-1.5 text-white">
                <ShieldCheck className="w-4 h-4 text-blue-300" aria-hidden="true" />
                Supabase Connection Required
              </p>
              <ul className="space-y-1 text-blue-100/90 font-mono text-[11px]">
                <li>
                  VITE_SUPABASE_URL:{' '}
                  {supabaseDiagnostics.urlValid
                    ? 'detected & valid'
                    : supabaseDiagnostics.urlPresent
                      ? 'invalid format'
                      : 'missing at build time'}
                </li>
                <li>
                  VITE_SUPABASE_ANON_KEY:{' '}
                  {supabaseDiagnostics.keyValid
                    ? `detected (${supabaseDiagnostics.keyKind})`
                    : supabaseDiagnostics.keyKind === 'secret_rejected'
                      ? 'secret key rejected'
                      : 'missing at build time'}
                </li>
              </ul>
              {(supabaseDiagnostics.urlError || supabaseDiagnostics.keyError) && (
                <p className="text-amber-200">
                  {supabaseDiagnostics.urlError || supabaseDiagnostics.keyError}
                </p>
              )}
              <p className="text-blue-100/80">
                Vite embeds <code className="font-mono text-white">VITE_*</code> variables during
                the build. After adding them in Netlify (with <strong>Builds</strong> scope
                enabled), trigger <strong>Clear cache and deploy site</strong>.
              </p>
              <button
                type="button"
                disabled={testingConnection}
                onClick={() => void handleTestConnection()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white/10 hover:bg-white/20 text-white font-semibold transition-colors"
              >
                <Wifi className="w-3.5 h-3.5" aria-hidden="true" />
                {testingConnection ? 'Checking...' : 'Run Connection Check'}
              </button>
            </div>
          )}

          {connectionTest && (
            <div
              role="status"
              className={`mb-5 rounded-lg border px-4 py-3 text-xs leading-relaxed flex items-start gap-2 ${
                connectionTest.ok
                  ? 'border-emerald-400/30 bg-emerald-500/10 text-emerald-100'
                  : 'border-amber-400/30 bg-amber-500/10 text-amber-100'
              }`}
            >
              {connectionTest.ok ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" aria-hidden="true" />
              ) : (
                <AlertCircle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" aria-hidden="true" />
              )}
              <span>{connectionTest.message}</span>
            </div>
          )}

          {user && (!isAdmin || !user.email_confirmed_at) && !authLoading && (
            <div className="mb-6 rounded-lg border border-amber-400/30 bg-amber-500/10 p-4 text-xs text-amber-100 space-y-2.5">
              <p>
                Signed in as <strong>{user.email}</strong>.{' '}
                {!user.email_confirmed_at
                  ? 'This email address is not verified yet.'
                  : !isAuthorizedAdminEmail(user.email)
                    ? 'Only the authorized KCK GROUP admin Gmail can access this dashboard.'
                    : 'Run the admin_users INSERT query in Supabase SQL Editor to activate access.'}
              </p>
              <div className="flex flex-wrap items-center gap-3">
                {!user.email_confirmed_at && user.email && isAuthorizedAdminEmail(user.email) && (
                  <button
                    type="button"
                    disabled={resending}
                    onClick={() => void handleResendVerification(user.email!)}
                    className="inline-flex items-center gap-1.5 underline font-semibold text-white"
                  >
                    <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                    {resending ? 'Sending...' : 'Resend Verification'}
                  </button>
                )}
                <button
                  type="button"
                  disabled={googleLoading || !isConfigured}
                  onClick={() => void handleSwitchGoogleAccount()}
                  className="underline font-semibold text-white disabled:opacity-50"
                >
                  {googleLoading ? 'Opening Google...' : 'Switch Google account'}
                </button>
                <button
                  type="button"
                  onClick={() => void signOut()}
                  className="underline font-semibold text-white"
                >
                  Sign out
                </button>
              </div>
            </div>
          )}

          {/* Google OAuth Button */}
          <button
            type="button"
            disabled={googleLoading || !isConfigured}
            onClick={() => void handleGoogleLogin()}
            className="w-full min-h-[46px] px-4 rounded-lg bg-white hover:bg-slate-100 disabled:opacity-50 text-slate-900 text-sm font-semibold flex items-center justify-center gap-2.5 transition-colors"
          >
            <GoogleIcon />
            {googleLoading ? 'Connecting to Google...' : 'Continue with Google'}
          </button>

          <div className="flex items-center gap-3 my-5">
            <div className="h-px flex-1 bg-white/10" />
            <span className="text-xs text-slate-400">or use verified email</span>
            <div className="h-px flex-1 bg-white/10" />
          </div>

          {/* Auth Mode Tabs */}
          <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-[#071120] border border-white/10 mb-5">
            {(
              [
                { id: 'password', label: 'Sign In' },
                { id: 'otp', label: 'Email Link' },
                { id: 'register', label: 'Verify Setup' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setMode(tab.id);
                  setError(null);
                  setSuccessMessage(null);
                }}
                className={`min-h-[34px] rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                  mode === tab.id
                    ? 'bg-[#1D6FF2] text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {successMessage && (
            <div className="mb-4 rounded-lg border border-emerald-400/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-100 flex items-start gap-2 leading-relaxed">
              <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{successMessage}</span>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mb-4 rounded-lg border border-red-400/30 bg-red-500/10 px-4 py-3 text-xs text-red-200 leading-relaxed space-y-2"
            >
              <p>{error}</p>
              {needsVerificationEmail && (
                <button
                  type="button"
                  disabled={resending}
                  onClick={() => void handleResendVerification(needsVerificationEmail)}
                  className="inline-flex items-center gap-1.5 underline font-semibold text-white"
                >
                  <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                  {resending ? 'Sending verification email...' : 'Resend Gmail verification link'}
                </button>
              )}
            </div>
          )}

          {mode === 'register' && (
            <div className="mb-4 rounded-lg border border-white/10 bg-[#071120] p-3.5 text-xs text-slate-300 space-y-2.5">
              <p className="leading-relaxed">
                Check your live Supabase connection and database tables, or register &amp; verify
                your authorized admin account below.
              </p>
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-400">
                <span>Key: {supabaseDiagnostics.keyKind.replace('_', ' ')}</span>
                <button
                  type="button"
                  disabled={testingConnection}
                  onClick={() => void handleTestConnection()}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-[#1D6FF2]/20 hover:bg-[#1D6FF2]/35 text-blue-200 font-sans font-semibold transition-colors"
                >
                  <Wifi className="w-3.5 h-3.5" aria-hidden="true" />
                  {testingConnection ? 'Testing...' : 'Test Connection'}
                </button>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-semibold text-slate-200 mb-1.5"
              >
                Authorized Gmail Address
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your authorized Gmail"
                className="w-full min-h-[44px] px-3.5 rounded-lg border border-white/15 bg-[#071120] text-sm text-white placeholder:text-slate-500 focus:border-[#3B82F6] focus:outline-none"
              />
            </div>

            {mode !== 'otp' && (
              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-xs font-semibold text-slate-200 mb-1.5"
                >
                  Password
                </label>
                <input
                  id="admin-password"
                  type="password"
                  required
                  minLength={mode === 'register' ? 8 : undefined}
                  autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === 'register' ? 'Choose a strong password (8+ chars)' : 'Enter your password'}
                  className="w-full min-h-[44px] px-3.5 rounded-lg border border-white/15 bg-[#071120] text-sm text-white placeholder:text-slate-500 focus:border-[#3B82F6] focus:outline-none"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || !isConfigured}
              className="w-full min-h-[46px] mt-1 rounded-lg bg-[#1D6FF2] hover:bg-[#155CD1] disabled:opacity-50 text-white text-sm font-semibold transition-colors"
            >
              {submitting
                ? 'Please wait...'
                : mode === 'otp'
                  ? 'Send Gmail Verification Link'
                  : mode === 'register'
                    ? 'Create & Verify Admin Account'
                    : 'Sign In'}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-slate-400">
            Protected by Google OAuth, Gmail verification, and Supabase Row Level Security.
          </p>
        </div>
      </main>
    </div>
  );
}
