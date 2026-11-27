import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';
import { ShieldCheck, CheckCircle2, KeyRound, ArrowRight } from 'lucide-react';
import DataGemLogo from './DataGemLogo';
import SEO from './SEO';

export default function ForgotPassword() {
  const [step, setStep] = useState('email'); // 'email', 'otp', 'reset', 'success'
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSendOTP = async (e) => {
    e.preventDefault();
    setError('');
    const cleanEmail = email.trim();
    if (!cleanEmail) {
      return setError('Please enter your work email address.');
    }
    setIsLoading(true);
    try {
      await authAPI.forgotPassword(cleanEmail);
      setEmail(cleanEmail);
      setStep('otp');
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to send OTP. Please check your email or try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    setError('');
    const cleanEmail = email.trim();
    const cleanOtp = otp.trim();
    if (!cleanOtp) {
      return setError('Please enter the 6-digit verification code.');
    }
    setIsLoading(true);
    try {
      await authAPI.verifyOTP(cleanEmail, cleanOtp);
      setStep('reset');
    } catch (err) {
      setError(err.response?.data?.detail || 'Invalid or expired OTP.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');
    if (newPassword.length < 8) {
      return setError('Password must be at least 8 characters long.');
    }
    const cleanEmail = email.trim();
    const cleanOtp = otp.trim();
    setIsLoading(true);
    try {
      await authAPI.resetPassword(cleanEmail, cleanOtp, newPassword);
      setStep('success');
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to reset password.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0D14] text-slate-100 font-sans tracking-tight flex flex-col justify-between selection:bg-emerald-500 selection:text-black">
      <SEO
        title="Reset Password | DataGem Account Recovery"
        description="Reset your DataGem account password securely using a 6-digit one-time verification code."
        path="/forgot-password"
        robots="noindex, follow"
      />

      {/* Header */}
      <header className="border-b border-slate-800/60 px-6 sm:px-8 py-5">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <DataGemLogo size="sm" showWordmark={true} />
          </Link>
          <div className="text-xs text-slate-400">
            Remember your password?{' '}
            <Link to="/login" className="text-white hover:underline font-semibold ml-1">
              Sign In
            </Link>
          </div>
        </div>
      </header>

      {/* Main Form Center */}
      <main className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
          
          {/* Left Column: Context & Security Proof */}
          <div className="hidden md:block space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-slate-800 bg-slate-900/60 text-slate-300 text-xs font-medium">
              <KeyRound className="w-3.5 h-3.5 text-emerald-400" />
              <span>Cryptographic Account Recovery</span>
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-white leading-tight">
              Reset your operator credentials.
            </h1>

            <p className="text-sm text-slate-400 leading-relaxed font-normal">
              We send a single-use 6-digit one-time code to verify domain ownership before allowing password changes.
            </p>

            <div className="space-y-3 pt-2 text-xs text-slate-300">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Single-use OTP code expiring in 10 minutes</span>
              </div>
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Argon2id cryptographic password hashing</span>
              </div>
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Immediate invalidation of existing active sessions</span>
              </div>
            </div>
          </div>

          {/* Right Column: Clean Form Card */}
          <div className="p-8 rounded-2xl bg-slate-900/40 border border-slate-800/80">
            <h2 className="text-xl font-bold text-white mb-2">
              {step === 'email' && 'Password recovery'}
              {step === 'otp' && 'Verify one-time code'}
              {step === 'reset' && 'Set new password'}
              {step === 'success' && 'Password updated'}
            </h2>
            <p className="text-xs text-slate-400 mb-6 font-normal">
              {step === 'email' && 'Enter your work email address to receive an OTP code.'}
              {step === 'otp' && `Enter the 6-digit code sent to ${email}.`}
              {step === 'reset' && 'Choose a strong password with at least 8 characters.'}
              {step === 'success' && 'Your account password has been safely restored.'}
            </p>

            {error && (
              <div className="mb-4 p-3 rounded-xl bg-rose-950/40 border border-rose-800/60 text-rose-300 text-xs font-normal">
                {error}
              </div>
            )}

            {/* STEP 1: ENTER EMAIL */}
            {step === 'email' && (
              <form onSubmit={handleSendOTP} className="space-y-4">
                <div>
                  <label className="text-xs font-medium text-slate-300 block mb-1.5">
                    Work Email
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder="name@company.com"
                    className="w-full bg-slate-900 border border-slate-700/80 focus:border-white focus:ring-1 focus:ring-white rounded-xl px-4 py-2.5 text-xs text-slate-100 outline-none transition-all placeholder-slate-500"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 rounded-xl bg-white text-slate-950 hover:bg-slate-100 font-semibold text-xs transition-all flex items-center justify-center gap-2 shadow-sm mt-2"
                >
                  <span>{isLoading ? 'Transmitting Code...' : 'Send Recovery Code'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </form>
            )}

            {/* STEP 2: ENTER OTP */}
            {step === 'otp' && (
              <form onSubmit={handleVerifyOTP} className="space-y-4">
                <div>
                  <label className="text-xs font-medium text-slate-300 block mb-1.5">
                    6-Digit Verification Code
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    required
                    placeholder="123456"
                    className="w-full text-center tracking-widest text-lg font-mono font-bold bg-slate-900 border border-slate-700/80 focus:border-white focus:ring-1 focus:ring-white rounded-xl px-4 py-3 text-white outline-none transition-all placeholder-slate-600"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isLoading || otp.length < 6}
                  className="w-full py-3 rounded-xl bg-white text-slate-950 hover:bg-slate-100 font-semibold text-xs transition-all flex items-center justify-center gap-2 shadow-sm mt-2"
                >
                  <span>{isLoading ? 'Verifying...' : 'Verify Code'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <div className="flex justify-between items-center text-xs text-slate-400 pt-2">
                  <button
                    type="button"
                    onClick={handleSendOTP}
                    className="hover:text-white transition-colors"
                  >
                    Resend code
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep('email')}
                    className="hover:text-white transition-colors"
                  >
                    Change email
                  </button>
                </div>
              </form>
            )}

            {/* STEP 3: RESET PASSWORD */}
            {step === 'reset' && (
              <form onSubmit={handleResetPassword} className="space-y-4">
                <div>
                  <label className="text-xs font-medium text-slate-300 block mb-1.5">
                    New Password
                  </label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    placeholder="••••••••••••"
                    className="w-full bg-slate-900 border border-slate-700/80 focus:border-white focus:ring-1 focus:ring-white rounded-xl px-4 py-2.5 text-xs text-slate-100 outline-none transition-all placeholder-slate-500"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 rounded-xl bg-white text-slate-950 hover:bg-slate-100 font-semibold text-xs transition-all flex items-center justify-center gap-2 shadow-sm mt-2"
                >
                  <span>{isLoading ? 'Updating Password...' : 'Save New Password'}</span>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                </button>
              </form>
            )}

            {/* STEP 4: SUCCESS */}
            {step === 'success' && (
              <div className="text-center py-4">
                <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mx-auto mb-4">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-white mb-1">Password updated</h3>
                <p className="text-xs text-slate-400 mb-6">You can now authenticate to your analytics workspace.</p>
                <Link
                  to="/login"
                  className="w-full inline-flex py-3 rounded-xl bg-white text-slate-950 hover:bg-slate-100 font-semibold text-xs items-center justify-center gap-2 transition-all shadow-sm"
                >
                  Sign in with new password
                </Link>
              </div>
            )}

            {step !== 'success' && (
              <div className="mt-6 pt-4 border-t border-slate-800/60 text-center text-xs text-slate-500">
                Remember your credentials?{' '}
                <Link to="/login" className="text-white hover:underline font-semibold">
                  Sign In
                </Link>
              </div>
            )}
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
