import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  KeyRound,
  LogIn,
  Mail,
  RefreshCw,
  ShieldCheck,
  UserPlus,
  Wifi,
} from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { KckLogo } from '../components/KckLogo';
import { TechCanvasBackground } from '../components/TechCanvasBackground';
import { useAppData } from '../context/AppDataContext';
import { checkIsAdminUser } from '../lib/api';
import { isAuthorizedAdminEmail } from '../lib/security';
import {
  getAuthRedirectUrl,
  supabase,
  supabaseDiagnostics,
  testSupabaseConnection,
  type ConnectionTestResult,
} from '../lib/supabase';

export type AuthMode = 'signin' | 'signup' | 'forgot' | 'reset';

const ADMIN_SETUP_SQL = `CREATE TABLE IF NOT EXISTS public.admin_users (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('admin', 'super_admin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.admin_users DROP CONSTRAINT IF EXISTS admin_users_email_check;
DELETE FROM public.admin_users WHERE lower(email) <> 'sksariful357@gmail.com';
ALTER TABLE public.admin_users ADD CONSTRAINT admin_users_email_check CHECK (lower(email) = 'sksariful357@gmail.com');

ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admins can view own record" ON public.admin_users;
CREATE POLICY "Admins can view own record"
  ON public.admin_users FOR SELECT TO authenticated USING (user_id = auth.uid());

CREATE OR REPLACE FUNCTION public.is_kck_admin()
RETURNS BOOLEAN LANGUAGE sql SECURITY DEFINER STABLE SET search_path = public, auth AS $$
  SELECT lower(coalesce(auth.jwt() ->> 'email', '')) = 'sksariful357@gmail.com'
    AND EXISTS (
      SELECT 1 FROM public.admin_users au
      JOIN auth.users u ON u.id = au.user_id
      WHERE au.user_id = auth.uid()
        AND lower(au.email) = 'sksariful357@gmail.com'
        AND lower(u.email) = 'sksariful357@gmail.com'
        AND u.email_confirmed_at IS NOT NULL
    );
$$;

INSERT INTO public.admin_users (user_id, email, role)
SELECT id, lower(email), 'super_admin'
FROM auth.users
WHERE lower(email) = 'sksariful357@gmail.com'
ON CONFLICT (user_id) DO UPDATE SET email = EXCLUDED.email, role = 'super_admin';

SELECT user_id, email, role, created_at FROM public.admin_users;`;

interface AuthPageProps {
  /** When true, renders as the dedicated Admin Portal login at /admin */
  adminPortal?: boolean;
  /** Optional starting view (e.g. 'reset' on /reset-password) */
  initialMode?: AuthMode;
}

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

export function AuthPage({ adminPortal = false, initialMode = 'signin' }: AuthPageProps) {
  const {
    isConfigured,
    user,
    isAdmin,
    adminCheckResult,
    authLoading,
    isPasswordRecovery,
    clearPasswordRecovery,
    refreshAdminStatus,
    signOut,
  } = useAppData();
  const navigate = useNavigate();

  const [mode, setMode] = useState<AuthMode>(isPasswordRecovery ? 'reset' : initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [recheckingAdmin, setRecheckingAdmin] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);
  const [testingConnection, setTestingConnection] = useState(false);
  const [connectionTest, setConnectionTest] = useState<ConnectionTestResult | null>(null);
  const [needsVerificationEmail, setNeedsVerificationEmail] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleRecheckAdmin = async () => {
    setRecheckingAdmin(true);
    setError(null);
    setSuccessMessage(null);
    try {
      const allowed = await refreshAdminStatus();
      if (allowed) {
        navigate('/admin', { replace: true });
      } else {
        setError('Admin access is still not active in public.admin_users yet. Run the SQL in Supabase SQL Editor and try again.');
      }
    } finally {
      setRecheckingAdmin(false);
    }
  };

  const handleCopyAdminSql = async () => {
    try {
      await navigator.clipboard.writeText(ADMIN_SETUP_SQL);
      setCopiedSql(true);
      setTimeout(() => setCopiedSql(false), 2500);
    } catch {
      setError('Could not copy automatically. Run supabase/schema.sql in Supabase SQL Editor.');
    }
  };

  // Automatically switch into password reset form when Supabase recovery link is opened
  useEffect(() => {
    if (isPasswordRecovery) {
      setMode('reset');
      setError(null);
      setSuccessMessage(null);
    }
  }, [isPasswordRecovery]);

  // Surface OAuth or recovery errors from both query string and URL hash fragment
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
          ? 'Google sign-in was cancelled or blocked. Make sure your Gmail is allowed under Test users in Google Cloud OAuth if the app is in Testing mode.'
          : `Authentication error: ${errCode}`
      );
    }
  }, []);

  // Redirect already signed-in verified users when not resetting their password
  useEffect(() => {
    if (authLoading || !user || isPasswordRecovery || mode === 'reset') return;
    if (isAdmin && user.email_confirmed_at) {
      navigate('/admin', { replace: true });
      return;
    }
    if (!adminPortal && !isAuthorizedAdminEmail(user.email) && user.email_confirmed_at) {
      navigate('/', { replace: true });
    }
  }, [authLoading, user, isAdmin, adminPortal, isPasswordRecovery, mode, navigate]);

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

  const getCallbackTarget = () => (adminPortal ? 'admin' : '');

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
          redirectTo: getAuthRedirectUrl(getCallbackTarget()),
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
          redirectTo: getAuthRedirectUrl(getCallbackTarget()),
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
        options: { emailRedirectTo: getAuthRedirectUrl(getCallbackTarget()) },
      });
      if (resendErr) {
        setError(resendErr.message);
      } else {
        setSuccessMessage('Verification email sent. Please check your inbox and spam folder.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not resend verification email.');
    } finally {
      setResending(false);
    }
  };

  const routeAfterAuth = async (
    userId: string,
    userEmail: string | undefined,
    emailConfirmed: boolean
  ) => {
    if (isAuthorizedAdminEmail(userEmail)) {
      const allowed = await checkIsAdminUser(userId, userEmail, emailConfirmed);
      if (allowed) {
        navigate('/admin', { replace: true });
        return;
      }
      setSuccessMessage(
        'Your admin Gmail is verified. Run the admin_users INSERT query in Supabase SQL Editor to activate Admin Dashboard access.'
      );
      return;
    }

    if (adminPortal) {
      setError('Access denied. This account does not have administrator privileges.');
      return;
    }

    navigate('/', { replace: true });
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

    // Password reset completion step
    if (mode === 'reset') {
      if (password.length < 8) {
        setError('New password must be at least 8 characters long.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
      setSubmitting(true);
      try {
        const { error: updateErr } = await supabase.auth.updateUser({ password });
        if (updateErr) {
          setError(updateErr.message);
          return;
        }
        clearPasswordRecovery();
        setPassword('');
        setConfirmPassword('');
        setSuccessMessage('Password updated successfully. You can now continue.');
        if (user?.id) {
          await routeAfterAuth(user.id, user.email, Boolean(user.email_confirmed_at));
        } else {
          setMode('signin');
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to update password.');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    // Forgot Password request
    if (mode === 'forgot') {
      setSubmitting(true);
      try {
        const { error: resetErr } = await supabase.auth.resetPasswordForEmail(normalizedEmail, {
          redirectTo: getAuthRedirectUrl('reset-password'),
        });
        if (resetErr) {
          setError(resetErr.message);
          return;
        }
        setSuccessMessage(
          'If an account exists for that email, a password reset link has been sent. Please check your inbox and spam folder.'
        );
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Could not send password reset email.');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (mode === 'signup' && password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'signup') {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: normalizedEmail,
          password,
          options: {
            emailRedirectTo: getAuthRedirectUrl(getCallbackTarget()),
          },
        });
        if (signUpError) {
          setError(signUpError.message);
          return;
        }
        if (data.user && !data.user.email_confirmed_at) {
          setNeedsVerificationEmail(normalizedEmail);
          setSuccessMessage(
            'Account created! Please open the verification link sent to your email inbox, then sign in.'
          );
          setPassword('');
          setConfirmPassword('');
          return;
        }
        if (data.user && data.user.email_confirmed_at) {
          await routeAfterAuth(
            data.user.id,
            data.user.email,
            Boolean(data.user.email_confirmed_at)
          );
          return;
        }
        setSuccessMessage('Account created. You can now sign in.');
        setMode('signin');
        return;
      }

      // Sign In with email + password
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email: normalizedEmail,
        password,
      });

      if (signInError || !data.user) {
        if (signInError?.message?.toLowerCase().includes('email not confirmed')) {
          setNeedsVerificationEmail(normalizedEmail);
          setError('Your email address is not verified yet. Please verify it from your inbox.');
        } else {
          setError(signInError?.message || 'Invalid email or password.');
        }
        return;
      }

      if (!data.user.email_confirmed_at) {
        setNeedsVerificationEmail(normalizedEmail);
        await supabase.auth.signOut();
        setError('Please verify your email address before signing in.');
        return;
      }

      await routeAfterAuth(
        data.user.id,
        data.user.email,
        Boolean(data.user.email_confirmed_at)
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const titleText =
    mode === 'reset'
      ? 'Set New Password'
      : mode === 'forgot'
        ? 'Reset Your Password'
        : adminPortal
          ? 'Admin Portal'
          : mode === 'signup'
            ? 'Create Your Account'
            : 'Sign In to KCK GROUP';

  const subtitleText =
    mode === 'reset'
      ? 'Enter a strong new password for your KCK GROUP account.'
      : mode === 'forgot'
        ? 'Enter your email address and we will send a secure password reset link.'
        : adminPortal
          ? 'Restricted portal. Sign in with your verified administrator account.'
          : mode === 'signup'
            ? 'Sign up with Google or email to access KCK GROUP.'
            : 'Innovating Technology, Building Tomorrow. Sign in with Google or email.';

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setError(null);
    setSuccessMessage(null);
    setNeedsVerificationEmail(null);
  };

  return (
    <div className="relative min-h-screen bg-[#071120] text-white flex flex-col overflow-hidden">
      <SeoHead
        title={adminPortal ? 'Admin Portal' : mode === 'signup' ? 'Sign Up' : 'Sign In'}
        description="Sign in or create a KCK GROUP account using Google OAuth or email."
      />

      <div aria-hidden="true" className="absolute inset-0 kck-grid-pattern pointer-events-none" />
      <TechCanvasBackground />

      {/* Top Navigation */}
      <header className="relative z-10 border-b border-white/10 bg-[#071120]/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-6">
          <Link to={adminPortal ? '/home' : '/'} className="shrink-0">
            <KckLogo variant="light" size="md" />
          </Link>

          <nav
            aria-label="Quick navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300"
          >
            <Link to="/home" className="hover:text-white transition-colors">
              Overview
            </Link>
            <Link to="/projects" className="hover:text-white transition-colors">
              Projects
            </Link>
            <Link to="/releases" className="hover:text-white transition-colors">
              Releases
            </Link>
            <Link to="/about" className="hover:text-white transition-colors">
              About
            </Link>
            <Link to="/contact" className="hover:text-white transition-colors">
              Contact
            </Link>
          </nav>

          <Link
            to={adminPortal ? '/' : '/admin'}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white transition-colors whitespace-nowrap"
          >
            {adminPortal ? (
              <>
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                Back to Login
              </>
            ) : (
              'Admin'
            )}
          </Link>
        </div>
      </header>

      <main className="relative z-10 flex-1 flex items-center justify-center px-5 py-12 sm:py-16">
        <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#0B1A30]/95 backdrop-blur-sm p-7 sm:p-9">
          <div className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-[#1D6FF2]/20 border border-[#3B82F6]/30 text-blue-300 mb-5">
            {mode === 'forgot' || mode === 'reset' ? (
              <KeyRound className="w-5 h-5" aria-hidden="true" />
            ) : mode === 'signup' ? (
              <UserPlus className="w-5 h-5" aria-hidden="true" />
            ) : adminPortal ? (
              <ShieldCheck className="w-5 h-5" aria-hidden="true" />
            ) : (
              <LogIn className="w-5 h-5" aria-hidden="true" />
            )}
          </div>

          <h1 className="font-display text-2xl font-bold text-white mb-2">{titleText}</h1>
          <p className="text-sm text-slate-300 mb-6 leading-relaxed">{subtitleText}</p>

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
                <CheckCircle2
                  className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
              ) : (
                <AlertCircle
                  className="w-4 h-4 text-amber-300 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
              )}
              <span>{connectionTest.message}</span>
            </div>
          )}

          {user && !isAdmin && !authLoading && mode !== 'reset' && (
            <div className="mb-6 rounded-lg border border-amber-400/30 bg-amber-500/10 p-4 text-xs text-amber-100 space-y-3 leading-relaxed">
              <p>
                Signed in as <strong>{user.email}</strong>.{' '}
                {adminCheckResult?.message ||
                  (!user.email_confirmed_at
                    ? 'Please verify your email address from your inbox to continue.'
                    : isAuthorizedAdminEmail(user.email)
                      ? 'Run the admin_users INSERT query in Supabase SQL Editor to activate Admin Dashboard access.'
                      : adminPortal
                        ? 'This account does not have Admin Dashboard access.'
                        : 'Your account is active.')}
              </p>

              {isAuthorizedAdminEmail(user.email) && Boolean(user.email_confirmed_at) && (
                <div className="flex flex-wrap items-center gap-2 pt-0.5">
                  <button
                    type="button"
                    disabled={recheckingAdmin}
                    onClick={() => void handleRecheckAdmin()}
                    className="inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-md bg-[#1D6FF2] hover:bg-[#155CD1] disabled:opacity-60 text-white font-semibold transition-colors"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${recheckingAdmin ? 'animate-spin' : ''}`} aria-hidden="true" />
                    {recheckingAdmin ? 'Checking...' : 'Recheck Access'}
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleCopyAdminSql()}
                    className="inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-md bg-white/10 hover:bg-white/20 text-white font-semibold transition-colors"
                  >
                    {copiedSql ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-300" aria-hidden="true" />
                        Copied SQL
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        Copy Admin SQL
                      </>
                    )}
                  </button>
                  <Link
                    to="/home"
                    className="inline-flex items-center min-h-[36px] px-3 rounded-md border border-white/15 hover:bg-white/10 text-white font-semibold transition-colors"
                  >
                    Open Website
                  </Link>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3">
                {!user.email_confirmed_at && user.email && (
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

          {(mode === 'signin' || mode === 'signup') && (
            <>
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
                <span className="text-xs text-slate-400">or with email</span>
                <div className="h-px flex-1 bg-white/10" />
              </div>

              {/* Clean 2-Tab Switcher: Sign In & Sign Up */}
              {!adminPortal && (
                <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[#071120] border border-white/10 mb-5">
                  {(
                    [
                      { id: 'signin', label: 'Sign In' },
                      { id: 'signup', label: 'Sign Up' },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => switchMode(tab.id)}
                      className={`min-h-[36px] rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                        mode === tab.id
                          ? 'bg-[#1D6FF2] text-white'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}

          {successMessage && (
            <div className="mb-4 rounded-lg border border-emerald-400/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-100 space-y-2 leading-relaxed">
              <div className="flex items-start gap-2">
                <CheckCircle2
                  className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{successMessage}</span>
              </div>
              {needsVerificationEmail && (
                <button
                  type="button"
                  disabled={resending}
                  onClick={() => void handleResendVerification(needsVerificationEmail)}
                  className="inline-flex items-center gap-1.5 underline font-semibold text-white"
                >
                  <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                  {resending ? 'Sending verification email...' : 'Resend verification email'}
                </button>
              )}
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
                  {resending ? 'Sending verification email...' : 'Resend verification email'}
                </button>
              )}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode !== 'reset' && (
              <div>
                <label
                  htmlFor="auth-email"
                  className="block text-xs font-semibold text-slate-200 mb-1.5"
                >
                  Email Address
                </label>
                <input
                  id="auth-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full min-h-[44px] px-3.5 rounded-lg border border-white/15 bg-[#071120] text-sm text-white placeholder:text-slate-500 focus:border-[#3B82F6] focus:outline-none"
                />
              </div>
            )}

            {mode !== 'forgot' && (
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="auth-password"
                    className="block text-xs font-semibold text-slate-200"
                  >
                    {mode === 'reset' ? 'New Password' : 'Password'}
                  </label>
                  {mode === 'signin' && (
                    <button
                      type="button"
                      onClick={() => switchMode('forgot')}
                      className="text-xs font-medium text-blue-300 hover:text-blue-200 transition-colors"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <input
                  id="auth-password"
                  type="password"
                  required
                  minLength={mode === 'signup' || mode === 'reset' ? 8 : undefined}
                  autoComplete={
                    mode === 'signup' || mode === 'reset' ? 'new-password' : 'current-password'
                  }
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={
                    mode === 'signup' || mode === 'reset'
                      ? 'Minimum 8 characters'
                      : 'Enter your password'
                  }
                  className="w-full min-h-[44px] px-3.5 rounded-lg border border-white/15 bg-[#071120] text-sm text-white placeholder:text-slate-500 focus:border-[#3B82F6] focus:outline-none"
                />
              </div>
            )}

            {(mode === 'signup' || mode === 'reset') && (
              <div>
                <label
                  htmlFor="auth-confirm-password"
                  className="block text-xs font-semibold text-slate-200 mb-1.5"
                >
                  Confirm Password
                </label>
                <input
                  id="auth-confirm-password"
                  type="password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your password"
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
                : mode === 'reset'
                  ? 'Update Password'
                  : mode === 'forgot'
                    ? 'Send Reset Link'
                    : mode === 'signup'
                      ? 'Create Account'
                      : 'Sign In'}
            </button>
          </form>

          {(mode === 'forgot' || mode === 'reset') && (
            <button
              type="button"
              onClick={() => switchMode('signin')}
              className="mt-4 w-full text-center text-xs font-medium text-slate-300 hover:text-white transition-colors"
            >
              Back to Sign In
            </button>
          )}

          <p className="mt-6 text-center text-xs text-slate-400">
            Secured by Supabase Authentication, Google OAuth, and Row Level Security.
          </p>
        </div>
      </main>
    </div>
  );
}
