import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff, AlertCircle, CheckCircle2, ArrowRight, Check } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { BrandLogo } from '../components/BrandLogo';

function friendlyAuthError(err: unknown): string {
  const code = (err as { code?: string })?.code || '';
  if (code === 'auth/operation-not-allowed') {
    return 'Email/Password sign-in is not yet enabled in this Firebase project. Use "Continue with Google" for instant verified login, or enable Email/Password inside Firebase Console → Authentication → Sign-in method.';
  }
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
    return 'Incorrect email or password. Please check your details and try again.';
  }
  if (code === 'auth/email-already-in-use') {
    return 'An account with this email already exists. Try logging in instead.';
  }
  if (code === 'auth/weak-password') {
    return 'Please choose a password with at least 6 characters.';
  }
  if (code === 'auth/popup-closed-by-user') {
    return 'Sign-in window was closed before completing.';
  }
  return err instanceof Error ? err.message : 'Authentication failed. Please try again.';
}

export const AuthPage: React.FC<{ mode: 'login' | 'signup' }> = ({ mode }) => {
  const { signInWithGoogle, signInWithEmail, registerWithEmail, resetPassword, enterDemoMode } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string })?.from || '/dashboard';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [forgotMode, setForgotMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const handleGoogle = async () => {
    setError('');
    setInfo('');
    setLoading(true);
    try {
      await signInWithGoogle();
      navigate(from, { replace: true });
    } catch (err) {
      setError(friendlyAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleDemo = () => {
    enterDemoMode(name.trim() || 'Guest Patient');
    navigate('/dashboard', { replace: true });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    if (forgotMode) {
      setLoading(true);
      try {
        await resetPassword(email);
        setInfo('If an account exists for that email, a password reset link has been sent.');
      } catch (err) {
        setError(friendlyAuthError(err));
      } finally {
        setLoading(false);
      }
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (mode === 'signup') {
      if (name.trim().length < 2) {
        setError('Please enter your full name.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
    }

    setLoading(true);
    try {
      if (mode === 'signup') {
        const res = await registerWithEmail(name, email, password);
        if (res.needsVerification) {
          setInfo(
            'Account created! Please check your email inbox to verify your address before syncing private cloud records, or sign in with Google for instant verified access.'
          );
        } else {
          navigate(from, { replace: true });
        }
      } else {
        await signInWithEmail(email, password);
        navigate(from, { replace: true });
      }
    } catch (err) {
      setError(friendlyAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] hero-mesh flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden border border-slate-200/80 shadow-md bg-white">
        {/* Left Startup Trust Panel */}
        <div className="hidden lg:flex lg:col-span-5 flex-col justify-between bg-gradient-to-br from-[#1557B8] to-[#1E40AF] text-white p-9">
          <div>
            <BrandLogo compact light />
            <h2 className="mt-10 font-display text-2xl font-bold leading-snug">
              Your personal health companion, ready whenever you need clarity.
            </h2>
            <p className="mt-3 text-sm text-blue-100 leading-relaxed">
              Sign in to keep your saved wellness tips, bilingual AI conversations, and demonstration booking history together securely.
            </p>
            <ul className="mt-8 space-y-3 text-sm text-blue-50">
              {[
                'Private owner-only Firebase records',
                'Resume English & Hindi AI chats anytime',
                'Bookmark daily & AI-generated health tips',
                'Track sample appointments & simulated orders',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span className="mt-0.5 w-4.5 h-4.5 rounded-full bg-[#65B83D] text-white flex items-center justify-center shrink-0">
                    <Check className="w-3 h-3" />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <p className="text-xs text-blue-200">
            Emergency in India? Always call <a href="tel:112" className="font-bold text-white underline">112</a> immediately.
          </p>
        </div>

        {/* Right Auth Form */}
        <div className="lg:col-span-7 p-7 sm:p-10 space-y-6">
          <div className="text-center lg:text-left">
            <div className="lg:hidden mb-4 flex justify-center">
              <Link to="/">
                <BrandLogo compact />
              </Link>
            </div>
            <h1 className="font-display text-2xl font-bold text-[#17243A]">
              {forgotMode
                ? 'Reset Password'
                : mode === 'signup'
                ? 'Create Patient Account'
                : 'Welcome Back'}
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">
              {forgotMode
                ? 'Enter your account email to receive a reset link.'
                : mode === 'signup'
                ? 'Save your health tips, chat history, and appointment requests.'
                : 'Sign in to access your DOCTOR-JI patient dashboard.'}
            </p>
          </div>

          {error && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-900 flex items-start gap-2 leading-relaxed">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {info && (
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-950 flex items-start gap-2 leading-relaxed">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>{info}</span>
            </div>
          )}

          {!forgotMode && (
            <>
              <button
                type="button"
                onClick={handleGoogle}
                disabled={loading}
                className="w-full py-2.5 px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-sm font-semibold text-[#17243A] flex items-center justify-center gap-2.5 transition-colors cursor-pointer disabled:opacity-60"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                </svg>
                Continue with Google
              </button>

              <div className="relative flex items-center justify-center">
                <span className="border-t border-slate-200 w-full" />
                <span className="bg-white px-3 text-xs text-slate-400 whitespace-nowrap">or with email</span>
                <span className="border-t border-slate-200 w-full" />
              </div>
            </>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && !forgotMode && (
              <div>
                <label htmlFor="auth-name" className="block text-xs font-semibold text-slate-700 mb-1">
                  Full Name
                </label>
                <input
                  id="auth-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={100}
                  placeholder="Your full name"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#1557B8]"
                />
              </div>
            )}

            <div>
              <label htmlFor="auth-email" className="block text-xs font-semibold text-slate-700 mb-1">
                Email Address
              </label>
              <input
                id="auth-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                maxLength={200}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#1557B8]"
              />
            </div>

            {!forgotMode && (
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor="auth-password" className="text-xs font-semibold text-slate-700">
                    Password
                  </label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => {
                        setForgotMode(true);
                        setError('');
                        setInfo('');
                      }}
                      className="text-xs font-medium text-[#1557B8] hover:underline cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <input
                    id="auth-password"
                    type={showPass ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-3.5 pr-10 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#1557B8]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((s) => !s)}
                    aria-label={showPass ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}

            {mode === 'signup' && !forgotMode && (
              <div>
                <label htmlFor="auth-confirm" className="block text-xs font-semibold text-slate-700 mb-1">
                  Confirm Password
                </label>
                <input
                  id="auth-confirm"
                  type={showPass ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat password"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#1557B8]"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-[#1557B8] hover:bg-[#10469A] disabled:opacity-60 text-white font-semibold text-sm transition-colors cursor-pointer"
            >
              {loading
                ? 'Please wait...'
                : forgotMode
                ? 'Send Reset Link'
                : mode === 'signup'
                ? 'Create Account'
                : 'Sign In'}
            </button>
          </form>

          {forgotMode ? (
            <button
              type="button"
              onClick={() => {
                setForgotMode(false);
                setError('');
                setInfo('');
              }}
              className="w-full text-center text-xs font-semibold text-[#1557B8] hover:underline cursor-pointer"
            >
              Back to Login
            </button>
          ) : (
            <div className="space-y-3 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={handleDemo}
                className="w-full py-2.5 px-4 rounded-xl bg-[#F5F8FC] hover:bg-slate-200/70 text-[#17243A] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                Explore Dashboard in Local Demo Mode
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <p className="text-center text-xs text-slate-600">
                {mode === 'signup' ? (
                  <>
                    Already have an account?{' '}
                    <Link to="/login" className="font-semibold text-[#1557B8] hover:underline">
                      Login
                    </Link>
                  </>
                ) : (
                  <>
                    New to DOCTOR-JI?{' '}
                    <Link to="/signup" className="font-semibold text-[#1557B8] hover:underline">
                      Get Started
                    </Link>
                  </>
                )}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
