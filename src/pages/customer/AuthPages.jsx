import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, KeyRound, Mail, UserCheck } from 'lucide-react';
import { NearlyLogo } from '@/components/brand/NearlyLogo';
import { Button } from '@/components/ui/Button';
import { ApiError } from '@/api/client';
import { authApi } from '@/api/services';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';

export const LoginPage = () => {
    const navigate = useNavigate();
    const { login } = useAuth();
    const { pushToast } = useToast();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);

    const submitLogin = async (targetEmail, targetPassword) => {
        setError(null);
        setLoading(true);
        try {
            const user = await login(targetEmail, targetPassword);
            pushToast({ title: `Welcome back, ${user.displayName}`, tone: 'success' });
            if (user.role === 'MERCHANT_OWNER' || user.role === 'MERCHANT_STAFF') {
                navigate('/merchant');
            }
            else if (user.role === 'ADMIN' || user.role === 'MODERATOR') {
                navigate('/admin');
            }
            else {
                navigate('/discover');
            }
        }
        catch (err) {
            setError(err instanceof ApiError
                ? err.message
                : 'Unable to sign in right now. Please check your credentials.');
        }
        finally {
            setLoading(false);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        void submitLogin(email, password);
    };

    return (<div className="max-w-md mx-auto py-6">
      <div className="surface-card p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="flex justify-center">
            <NearlyLogo variant="stacked" size="md" showTagline/>
          </div>
          <h1 className="text-2xl font-bold text-ink pt-2">Sign in to NEARLY</h1>
          <p className="text-sm text-ink-muted">
            Save local offers, redeem deals in-store, or manage your merchant profile.
          </p>
        </div>

        {error ? (<div role="alert" className="p-3.5 rounded-control bg-danger-bg border border-[var(--color-danger-border)] text-sm text-danger font-medium">
            {error}
          </div>) : null}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-sm font-semibold text-ink mb-1.5">
              Email address
            </label>
            <input id="login-email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="w-full h-11 px-3.5 rounded-control bg-surface border border-[var(--color-border-strong)] text-sm text-ink"/>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="login-password" className="block text-sm font-semibold text-ink">
                Password
              </label>
              <Link to="/forgot-password" className="text-xs font-semibold text-[var(--color-coral-ink)] hover:underline">
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <input id="login-password" type={showPassword ? 'text' : 'password'} required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full h-11 pl-3.5 pr-11 rounded-control bg-surface border border-[var(--color-border-strong)] text-sm text-ink"/>
              <button type="button" onClick={() => setShowPassword((p) => !p)} aria-label={showPassword ? 'Hide password' : 'Show password'} className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-ink-muted hover:text-ink">
                {showPassword ? (<EyeOff className="w-4 h-4" aria-hidden="true"/>) : (<Eye className="w-4 h-4" aria-hidden="true"/>)}
              </button>
            </div>
          </div>

          <Button type="submit" size="lg" loading={loading} className="w-full">
            Sign in
          </Button>
        </form>

        {import.meta.env.DEV ? (<div className="pt-4 border-t border-border space-y-2">
            <p className="text-xs font-semibold text-ink-muted uppercase tracking-wide">
              Local dev seed accounts
            </p>
            <div className="grid grid-cols-3 gap-2">
              <Button variant="outline" size="sm" onClick={() => submitLogin('ananya@nearly.local', 'NearlyDemo#2026')}>
                Customer
              </Button>
              <Button variant="outline" size="sm" onClick={() => submitLogin('roast@nearly.local', 'NearlyDemo#2026')}>
                Merchant
              </Button>
              <Button variant="outline" size="sm" onClick={() => submitLogin('admin@nearly.local', 'NearlyDemo#2026')}>
                Admin
              </Button>
            </div>
          </div>) : null}

        <p className="text-center text-sm text-ink-muted">
          New to NEARLY?{' '}
          <Link to="/register" className="font-semibold text-[var(--color-coral-ink)] hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>);
};

export const RegisterPage = () => {
    const navigate = useNavigate();
    const [params] = useSearchParams();
    const { register } = useAuth();
    const { pushToast } = useToast();

    const initialRole = params.get('role') === 'MERCHANT_OWNER' ? 'MERCHANT_OWNER' : 'CUSTOMER';

    const [displayName, setDisplayName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState(initialRole);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        if (password.length < 8) {
            setError('Password must be at least 8 characters long.');
            return;
        }
        setLoading(true);
        try {
            const user = await register({ displayName, email, password, role });
            pushToast({ title: 'Account created', tone: 'success' });
            navigate(user.role === 'MERCHANT_OWNER' ? '/merchant/business' : '/discover');
        }
        catch (err) {
            setError(err instanceof ApiError ? err.message : 'Unable to register account.');
        }
        finally {
            setLoading(false);
        }
    };

    return (<div className="max-w-md mx-auto py-6">
      <div className="surface-card p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-1.5">
          <h1 className="text-2xl font-bold text-ink">Create your NEARLY account</h1>
          <p className="text-sm text-ink-muted">
            Choose whether you are discovering nearby offers or promoting a local business.
          </p>
        </div>

        {error ? (<div role="alert" className="p-3.5 rounded-control bg-danger-bg border border-[var(--color-danger-border)] text-sm text-danger font-medium">
            {error}
          </div>) : null}

        <form onSubmit={handleSubmit} className="space-y-4">
          <fieldset className="grid grid-cols-2 gap-2.5">
            <legend className="text-sm font-semibold text-ink mb-2">Account type</legend>
            <button type="button" onClick={() => setRole('CUSTOMER')} className={`p-3 rounded-control border text-left transition-colors ${role === 'CUSTOMER'
            ? 'bg-[var(--color-discovery-bg)] text-[var(--color-discovery-ink)] border-[var(--nearly-midnight)] font-semibold'
            : 'bg-surface border-border text-ink'}`}>
              <div className="text-sm font-bold">Customer</div>
              <div className="text-xs opacity-80">Discover &amp; save offers</div>
            </button>
            <button type="button" onClick={() => setRole('MERCHANT_OWNER')} className={`p-3 rounded-control border text-left transition-colors ${role === 'MERCHANT_OWNER'
            ? 'bg-[var(--color-discovery-bg)] text-[var(--color-discovery-ink)] border-[var(--nearly-midnight)] font-semibold'
            : 'bg-surface border-border text-ink'}`}>
              <div className="text-sm font-bold">Business Owner</div>
              <div className="text-xs opacity-80">Publish offers &amp; videos</div>
            </button>
          </fieldset>

          <div>
            <label htmlFor="reg-name" className="block text-sm font-semibold text-ink mb-1.5">
              Full name
            </label>
            <input id="reg-name" type="text" required value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="e.g. Ananya Rao" className="w-full h-11 px-3.5 rounded-control bg-surface border border-[var(--color-border-strong)] text-sm text-ink"/>
          </div>

          <div>
            <label htmlFor="reg-email" className="block text-sm font-semibold text-ink mb-1.5">
              Email address
            </label>
            <input id="reg-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="w-full h-11 px-3.5 rounded-control bg-surface border border-[var(--color-border-strong)] text-sm text-ink"/>
          </div>

          <div>
            <label htmlFor="reg-password" className="block text-sm font-semibold text-ink mb-1.5">
              Password (minimum 8 characters)
            </label>
            <input id="reg-password" type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} className="w-full h-11 px-3.5 rounded-control bg-surface border border-[var(--color-border-strong)] text-sm text-ink"/>
          </div>

          <Button type="submit" size="lg" loading={loading} className="w-full" leftIcon={<UserCheck className="w-4 h-4" aria-hidden="true"/>}>
            Create account
          </Button>
        </form>

        <p className="text-center text-sm text-ink-muted">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-[var(--color-coral-ink)] hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>);
};

export const ForgotPasswordPage = () => {
    const [email, setEmail] = useState('');
    const [sentMessage, setSentMessage] = useState(null);
    const [resetToken, setResetToken] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [resetDone, setResetDone] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleRequestReset = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await authApi.forgotPassword(email);
            setSentMessage(res.message);
        }
        finally {
            setLoading(false);
        }
    };

    const handleConfirmReset = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await authApi.resetPassword({ token: resetToken, newPassword });
            setResetDone(true);
        }
        finally {
            setLoading(false);
        }
    };

    return (<div className="max-w-md mx-auto py-6">
      <div className="surface-card p-6 sm:p-8 space-y-5">
        <div className="flex items-center gap-2.5">
          <KeyRound className="w-5 h-5 text-[var(--color-coral-ink)]" aria-hidden="true"/>
          <h1 className="text-xl font-bold text-ink">Reset your password</h1>
        </div>

        {resetDone ? (<div className="space-y-4">
            <p className="text-sm text-success bg-success-bg border border-[var(--color-success-border)] rounded-control p-3.5 font-medium">
              Your password has been updated. You can now sign in with your new credentials.
            </p>
            <Link to="/login" className="block">
              <Button className="w-full">Back to Sign in</Button>
            </Link>
          </div>) : !sentMessage ? (<form onSubmit={handleRequestReset} className="space-y-4">
            <p className="text-sm text-ink-muted">
              Enter the email linked to your NEARLY account and we will send reset instructions.
            </p>
            <div>
              <label htmlFor="forgot-email" className="block text-sm font-semibold text-ink mb-1.5">
                Email address
              </label>
              <input id="forgot-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full h-11 px-3.5 rounded-control bg-surface border border-[var(--color-border-strong)] text-sm text-ink"/>
            </div>
            <Button type="submit" loading={loading} className="w-full" leftIcon={<Mail className="w-4 h-4" aria-hidden="true"/>}>
              Send reset link
            </Button>
          </form>) : (<form onSubmit={handleConfirmReset} className="space-y-4">
            <p className="text-sm text-info bg-info-bg border border-[var(--color-info-border)] rounded-control p-3.5">
              {sentMessage}
            </p>
            <div>
              <label htmlFor="reset-token" className="block text-sm font-semibold text-ink mb-1.5">
                Reset token
              </label>
              <input id="reset-token" type="text" required value={resetToken} onChange={(e) => setResetToken(e.target.value)} placeholder="Paste reset token" className="w-full h-11 px-3.5 rounded-control bg-surface border border-[var(--color-border-strong)] text-sm text-ink"/>
            </div>
            <div>
              <label htmlFor="reset-new-pw" className="block text-sm font-semibold text-ink mb-1.5">
                New password
              </label>
              <input id="reset-new-pw" type="password" required minLength={8} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="w-full h-11 px-3.5 rounded-control bg-surface border border-[var(--color-border-strong)] text-sm text-ink"/>
            </div>
            <Button type="submit" loading={loading} className="w-full">
              Update password
            </Button>
          </form>)}
      </div>
    </div>);
};

