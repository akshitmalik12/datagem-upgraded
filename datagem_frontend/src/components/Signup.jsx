import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { authAPI } from '../services/api';
import { ShieldCheck, CheckCircle2, Mail, ArrowRight, RefreshCw } from 'lucide-react';
import DataGemLogo from './DataGemLogo';
import SEO from './SEO';

export default function Signup() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [step, setStep] = useState('form'); // 'form' | 'verify'
  const [otp, setOtp] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [isResending, setIsResending] = useState(false);

  const navigate = useNavigate();
  const { signup } = useAuth();

  const handleSignup = async (e) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    setIsLoading(true);

    try {
      const result = await signup(email, password, fullName);
      if (result.success) {
        if (result.user && !result.user.is_verified) {
          setStep('verify');
        } else {
          navigate('/chat');
        }
      } else {
        setError(result.error || 'Failed to create account.');
      }
    } catch (err) {
      setError(err.message || 'Cannot connect to server. Please check your backend.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyEmail = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const res = await authAPI.verifyEmail(email, otp);
      if (res.success) {
        setInfoMsg('Email verified successfully. Redirecting to workspace...');
        setTimeout(() => navigate('/chat'), 1000);
      } else {
        setError(res.detail || 'Verification failed. Please try again.');
      }
    } catch (err) {
      setError(err.response?.data?.detail || err.message || 'Invalid or expired OTP code.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOTP = async () => {
    setError('');
    setIsResending(true);
    try {
      await authAPI.resendVerification(email);
      setInfoMsg('A fresh 6-digit code has been sent to your email.');
      setTimeout(() => setInfoMsg(''), 4000);
    } catch (err) {
      setError(err.response?.data?.detail || 'Could not resend code. Please try again.');
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0D14] text-slate-100 font-sans tracking-tight flex flex-col justify-between selection:bg-emerald-500 selection:text-black">
      <SEO
        title="Create Your Free Workspace | DataGem"
        description="Sign up for DataGem to start auditing marketplace overcharges, recovering lost profits, and automating business reporting."
        path="/signup"
      />

      {/* Header */}
      <header className="border-b border-slate-800/60 px-6 sm:px-8 py-5">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <DataGemLogo size="sm" showWordmark={true} />
          </Link>
          <div className="text-xs text-slate-400">
            Already have an account?{' '}
            <Link to="/login" className="text-white hover:underline font-semibold ml-1">
              Sign In
            </Link>
          </div>
        </div>
      </header>

      {/* Main Center */}
      <main className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
          
          {/* Left Column: Context & Proof */}
          <div className="hidden md:block space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-slate-800 bg-slate-900/60 text-slate-300 text-xs font-medium">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Instant Workspace Provisioning</span>
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-white leading-tight">
              Launch your automated financial audit operations.
            </h1>

            <p className="text-sm text-slate-400 leading-relaxed font-normal">
              No credit card required. Reconcile settlement statements, detect fee overcharges, and generate dispute dockets in minutes.
            </p>

            <div className="space-y-3 pt-2 text-xs text-slate-300">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Deterministic DuckDB analytics with row-level isolation</span>
              </div>
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Automated dispute packets ready for marketplace submission</span>
              </div>
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Scheduled Monday morning executive watchdog digests</span>
              </div>
            </div>
          </div>

          {/* Right Column: Clean Form Card */}
          <div className="p-8 rounded-2xl bg-slate-900/40 border border-slate-800/80">
            <h2 className="text-xl font-bold text-white mb-2">
              {step === 'form' ? 'Create your workspace' : 'Verify your email'}
            </h2>
            <p className="text-xs text-slate-400 mb-6 font-normal">
              {step === 'form' 
                ? 'Get started with free access to standard reconciliation tools.'
                : `We sent a 6-digit verification code to ${email}.`}
            </p>

            {error && (
              <div className="mb-4 p-3 rounded-xl bg-rose-950/40 border border-rose-800/60 text-rose-300 text-xs font-normal">
                {error}
              </div>
            )}

            {infoMsg && (
              <div className="mb-4 p-3 rounded-xl bg-emerald-950/40 border border-emerald-800/60 text-emerald-300 text-xs font-normal">
                {infoMsg}
              </div>
            )}

            {step === 'form' ? (
              <form onSubmit={handleSignup} className="space-y-3.5">
                <div>
                  <label className="text-xs font-medium text-slate-300 block mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Alex Morgan"
                    className="w-full bg-slate-900 border border-slate-700/80 focus:border-white focus:ring-1 focus:ring-white rounded-xl px-4 py-2.5 text-xs text-slate-100 outline-none transition-all placeholder-slate-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-medium text-slate-300 block mb-1.5">
                    Work Email
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="alex@company.com"
                    className="w-full bg-slate-900 border border-slate-700/80 focus:border-white focus:ring-1 focus:ring-white rounded-xl px-4 py-2.5 text-xs text-slate-100 outline-none transition-all placeholder-slate-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-medium text-slate-300 block mb-1.5">
                      Password
                    </label>
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••••••"
                      className="w-full bg-slate-900 border border-slate-700/80 focus:border-white focus:ring-1 focus:ring-white rounded-xl px-4 py-2.5 text-xs text-slate-100 outline-none transition-all placeholder-slate-500"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-medium text-slate-300 block mb-1.5">
                      Confirm
                    </label>
                    <input
                      type="password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••••••"
                      className="w-full bg-slate-900 border border-slate-700/80 focus:border-white focus:ring-1 focus:ring-white rounded-xl px-4 py-2.5 text-xs text-slate-100 outline-none transition-all placeholder-slate-500"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 rounded-xl bg-white text-slate-950 hover:bg-slate-100 font-semibold text-xs transition-all flex items-center justify-center gap-2 shadow-sm mt-3"
                >
                  <span>{isLoading ? 'Creating Workspace...' : 'Create Free Account'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyEmail} className="space-y-4">
                <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-300 flex items-start gap-2.5">
                  <Mail className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>Enter the 6-digit confirmation code delivered to <strong>{email}</strong>.</span>
                </div>

                <div>
                  <label className="text-xs font-medium text-slate-300 block mb-1.5">
                    Verification Code
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    required
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    placeholder="123456"
                    className="w-full bg-slate-900 border border-slate-700/80 focus:border-white focus:ring-1 focus:ring-white rounded-xl px-4 py-3 text-lg font-mono tracking-widest text-center text-white outline-none transition-all placeholder-slate-600"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoading || otp.length < 6}
                  className="w-full py-3 rounded-xl bg-white text-slate-950 hover:bg-slate-100 font-semibold text-xs transition-all flex items-center justify-center gap-2 shadow-sm"
                >
                  <span>{isLoading ? 'Verifying Code...' : 'Verify & Launch Workspace'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>

                <div className="flex items-center justify-between pt-2 text-xs text-slate-400">
                  <button
                    type="button"
                    onClick={handleResendOTP}
                    disabled={isResending}
                    className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
                  >
                    <RefreshCw className={`w-3 h-3 ${isResending ? 'animate-spin' : ''}`} />
                    <span>Resend code</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep('form')}
                    className="hover:text-white transition-colors"
                  >
                    Change email
                  </button>
                </div>
              </form>
            )}

            <div className="mt-6 pt-4 border-t border-slate-800/60 text-center text-xs text-slate-500">
              By registering, you agree to our terms of service and zero-retention data policy.
            </div>
          </div>

        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/60 py-6 px-6 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} DataGem Technologies Inc. All rights reserved.
      </footer>
    </div>
  );
}
