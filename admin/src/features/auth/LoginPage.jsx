import { useEffect, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { Navigate, useLocation, useNavigate } from 'react-router';

import NoticeBanner from '../../components/ui/NoticeBanner.jsx';
import { adminBrand, adminPageTitle } from '../../config/brand.js';
import { useAuth } from '../../hooks/useAuth.js';
import { joinAdminPath, useAdminBasePath } from '../../routes/adminPaths.js';
import { countCodePoints } from '../../utils/formatters.js';

import styles from './LoginPage.module.css';

const REASON_MESSAGES = {
  unauthorized: {
    tone: 'info',
    text: 'Sign in with an administrator account to access AYRA Operations.',
  },
  session_expired: {
    tone: 'warning',
    text: 'Your previous administrator session expired after 4 hours. Sign in again to resume.',
  },
  account_unavailable: {
    tone: 'error',
    text: 'This administrator account is currently unavailable or disabled.',
  },
  forbidden: {
    tone: 'error',
    text: 'Your current session does not hold administrator privileges on this origin.',
  },
  service_unavailable: {
    tone: 'error',
    text: 'Authentication service is unavailable right now. Retry when the backend is reachable.',
  },
};

function sanitizeReturnPath(candidate, basePath = '') {
  const homePath = joinAdminPath(basePath, '');
  const loginPath = joinAdminPath(basePath, '/login');
  if (typeof candidate !== 'string') return homePath;
  if (
    !candidate.startsWith('/') ||
    candidate.startsWith('//') ||
    candidate.startsWith('/\\') ||
    candidate === loginPath ||
    candidate.startsWith(`${loginPath}/`) ||
    candidate.startsWith(`${loginPath}?`)
  ) {
    return homePath;
  }
  if (basePath && candidate !== homePath && !candidate.startsWith(`${homePath}/`)) {
    return homePath;
  }
  return candidate;
}

export default function LoginPage() {
  const {
    status,
    errorReason,
    errorMessage,
    isPreviewCapable,
    signIn,
    requestPasswordReset,
    enterDevPreview,
    simulateAuthReason,
    clearAuthError,
  } = useAuth();

  const location = useLocation();
  const navigate = useNavigate();
  const basePath = useAdminBasePath();

  const [mode, setMode] = useState('signin'); // 'signin' | 'recovery'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mfaCode, setMfaCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [resetSubmittedMsg, setResetSubmittedMsg] = useState('');

  useEffect(() => {
    document.title = adminPageTitle('Administrator Sign In');
  }, []);

  const redirectTarget = sanitizeReturnPath(location.state?.from, basePath);
  if (status === 'authenticated') {
    return <Navigate to={redirectTarget} replace />;
  }

  const routeReason = errorReason || location.state?.reason || null;
  const activeBanner = formError
    ? { tone: 'error', text: formError }
    : errorMessage
      ? { tone: REASON_MESSAGES[routeReason]?.tone || 'error', text: errorMessage }
      : routeReason && routeReason !== 'unauthorized' && REASON_MESSAGES[routeReason]
        ? REASON_MESSAGES[routeReason]
        : null;

  const handleSignInSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    clearAuthError();

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setFormError('Enter a valid administrator email address.');
      return;
    }

    const cpLen = countCodePoints(password);
    if (cpLen < 1 || cpLen > 128) {
      setFormError('Password must be between 1 and 128 characters.');
      return;
    }

    const trimmedMfa = mfaCode.trim();
    if (trimmedMfa && !/^\d{6}$/.test(trimmedMfa)) {
      setFormError('Authenticator code must be a 6-digit number when provided.');
      return;
    }

    setSubmitting(true);
    try {
      await signIn({ email: trimmedEmail, password, mfaCode: trimmedMfa || undefined });
      navigate(redirectTarget, { replace: true });
    } catch (err) {
      setFormError(err?.message || 'Sign-in failed. Verify your credentials and origin.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRecoverySubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setResetSubmittedMsg('');

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setFormError('Enter the email address associated with your administrator account.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await requestPasswordReset(trimmedEmail);
      setResetSubmittedMsg(
        res?.previewNotice ||
          'If an eligible administrator account exists for that email, recovery instructions have been requested.',
      );
    } catch (err) {
      setFormError(err?.message || 'Unable to process recovery request.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEnterPreview = () => {
    enterDevPreview();
    navigate(redirectTarget, { replace: true });
  };

  return (
    <div className={styles.page}>
      <a className="skip-link" href="#login-card">
        Skip to sign in form
      </a>

      {import.meta.env.DEV && isPreviewCapable ? (
        <section className={styles.previewPanel} aria-label="Development preview controls">
          <div className={styles.previewRow}>
            <div>
              <strong>Development Preview Mode (Non-Production)</strong>
              <p className={styles.previewHint}>
                Offline sample workspace. Disabled automatically in production builds (which fail
                closed).
              </p>
            </div>
            <button type="button" className={styles.previewBtn} onClick={handleEnterPreview}>
              Enter Development Preview Workspace
            </button>
          </div>
          <div className={styles.simRow}>
            <span className={styles.simLabel}>Preview Auth States:</span>
            {[
              ['session_expired', 'Session Expired'],
              ['account_unavailable', 'Account Unavailable'],
              ['unauthorized', 'Unauthorized'],
              ['forbidden', 'Forbidden'],
              ['service_unavailable', 'Service Unavailable'],
            ].map(([key, label]) => (
              <button
                key={key}
                type="button"
                className={styles.simBtn}
                onClick={() => {
                  setFormError('');
                  simulateAuthReason(key);
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </section>
      ) : null}

      <main id="login-card" className={styles.card}>
        <div className={styles.brandLockup}>
          <h1 className={styles.wordmark} data-brand-mark="">
            {adminBrand.wordmark}
          </h1>
          <div className={styles.descriptor}>
            {adminBrand.descriptor} · {mode === 'signin' ? 'Operations Sign In' : 'Reset Password'}
          </div>
        </div>

        {activeBanner ? (
          <NoticeBanner tone={activeBanner.tone}>{activeBanner.text}</NoticeBanner>
        ) : null}

        {resetSubmittedMsg ? <NoticeBanner tone="success">{resetSubmittedMsg}</NoticeBanner> : null}

        {mode === 'signin' ? (
          <form onSubmit={handleSignInSubmit} className={styles.form} noValidate>
            <div className={styles.field}>
              <label htmlFor="admin-email">Administrator Email</label>
              <input
                id="admin-email"
                type="email"
                autoComplete="username"
                className={styles.input}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="operator@example.com"
                required
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="admin-password">Password</label>
              <div className={styles.passwordWrap}>
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  className={styles.input}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password (new accounts use 15–128 chars)"
                  required
                />
                <button
                  type="button"
                  className={styles.togglePwBtn}
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <EyeOff size={15} strokeWidth={1.5} aria-hidden="true" />
                  ) : (
                    <Eye size={15} strokeWidth={1.5} aria-hidden="true" />
                  )}
                </button>
              </div>
              <span className={styles.hint}>
                Phase 15 cookie session · 4-hour administrator lifetime · exact origin protected.
              </span>
            </div>

            <div className={styles.field}>
              <label htmlFor="admin-mfa">Administrator Authenticator Code (6-digit TOTP)</label>
              <input
                id="admin-mfa"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                className={styles.input}
                value={mfaCode}
                onChange={(e) => setMfaCode(e.target.value)}
                placeholder="6-digit TOTP required for administrator sign-in"
                required
                aria-required="true"
              />
            </div>

            <button type="submit" className={styles.submitBtn} disabled={submitting}>
              {submitting ? 'Verifying…' : 'Sign In to Operations'}
            </button>

            <div className={styles.formFooter}>
              <button
                type="button"
                className={styles.linkBtn}
                onClick={() => {
                  setFormError('');
                  clearAuthError();
                  setResetSubmittedMsg('');
                  setMode('recovery');
                }}
              >
                Forgot password?
              </button>
              <span className={styles.policyNote}>Public signup disabled</span>
            </div>
          </form>
        ) : (
          <form onSubmit={handleRecoverySubmit} className={styles.form} noValidate>
            <p className={styles.recoveryCopy}>
              Enter your provisioned administrator email. Reset confirmation never discloses whether
              an account exists, and new passwords require 15–128 Unicode code points.
            </p>
            <div className={styles.field}>
              <label htmlFor="recovery-email">Administrator Email</label>
              <input
                id="recovery-email"
                type="email"
                autoComplete="email"
                className={styles.input}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="operator@example.com"
                required
              />
            </div>

            <button type="submit" className={styles.submitBtn} disabled={submitting}>
              {submitting ? 'Sending request…' : 'Request Reset Link'}
            </button>
            <button
              type="button"
              className={styles.secondaryBtn}
              onClick={() => {
                setFormError('');
                setResetSubmittedMsg('');
                setMode('signin');
              }}
            >
              Back to Sign In
            </button>
          </form>
        )}
      </main>
    </div>
  );
}
