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
  const { status, errorReason, errorMessage, signIn, clearAuthError } = useAuth();

  const location = useLocation();
  const navigate = useNavigate();
  const basePath = useAdminBasePath();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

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

    const normalizedUsername = username.trim().toLowerCase();
    if (!/^[a-z0-9][a-z0-9._-]{2,31}$/.test(normalizedUsername)) {
      setFormError(
        'Enter a valid username using 3–32 letters, numbers, dots, underscores or hyphens.',
      );
      return;
    }

    const cpLen = countCodePoints(password);
    if (cpLen < 1 || cpLen > 128) {
      setFormError('Password must be between 1 and 128 characters.');
      return;
    }

    setSubmitting(true);
    try {
      await signIn({ username: normalizedUsername, password });
      navigate(redirectTarget, { replace: true });
    } catch (err) {
      setFormError(
        err?.code === 'INVALID_CREDENTIALS'
          ? 'Username or password was not accepted.'
          : err?.message || 'Sign-in failed. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={styles.page}>
      <a className="skip-link" href="#login-card">
        Skip to sign in form
      </a>

      <main id="login-card" className={styles.card}>
        <div className={styles.brandLockup}>
          <h1 className={styles.wordmark} data-brand-mark="">
            {adminBrand.wordmark}
          </h1>
          <div className={styles.descriptor}>{adminBrand.descriptor} · Operations Sign In</div>
        </div>

        {activeBanner ? (
          <NoticeBanner tone={activeBanner.tone}>{activeBanner.text}</NoticeBanner>
        ) : null}

        <form onSubmit={handleSignInSubmit} className={styles.form} noValidate>
          <div className={styles.field}>
            <label htmlFor="admin-username">Username</label>
            <input
              id="admin-username"
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              className={styles.input}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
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
          </div>

          <button type="submit" className={styles.submitBtn} disabled={submitting}>
            {submitting ? 'Verifying…' : 'Sign In to Operations'}
          </button>
        </form>
      </main>
    </div>
  );
}
