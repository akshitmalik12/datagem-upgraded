import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { ShieldCheck, CheckCircle2, ArrowRight } from 'lucide-react';
import DataGemLogo from './DataGemLogo';
import SEO from './SEO';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const result = await login(email, password);
      if (result && result.success) {
        navigate('/chat');
      } else {
        setError(result?.error || 'Invalid email or password. Please try again.');
      }
    } catch (err) {
      setError(err.response?.data?.detail || err.message || 'Failed to login. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0D14] text-slate-100 font-sans tracking-tight flex flex-col justify-between selection:bg-emerald-500 selection:text-black">
      <SEO
        title="Sign In | DataGem Decision Platform"
        description="Sign in to your DataGem workspace to access automated e-commerce reconciliation, DuckDB analytics, and Monday morning watchdog alerts."
        path="/login"
      />

      {/* Simple Top Nav */}
      <header className="border-b border-slate-800/60 px-6 sm:px-8 py-5">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <DataGemLogo size="sm" showWordmark={true} />
          </Link>
          <div className="text-xs text-slate-400">
            Don't have an account?{' '}
            <Link to="/signup" className="text-white hover:underline font-semibold ml-1">
              Create Account
            </Link>
          </div>
        </div>
      </header>

      {/* Main Form Center */}
      <main className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
          
          {/* Left Column: Context & Proof */}
          <div className="hidden md:block space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-slate-800 bg-slate-900/60 text-slate-300 text-xs font-medium">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Zero-Retention Settlement Analytics</span>
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-white leading-tight">
              Sign in to your operator workspace.
            </h1>

            <p className="text-sm text-slate-400 leading-relaxed font-normal">
              Access your reconciled settlement ledgers, automated dispute dockets, and scheduled watchdog briefings.
            </p>

            <div className="space-y-3 pt-2 text-xs text-slate-300">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Deterministic in-memory DuckDB compute</span>
              </div>
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Amazon SP-API and Flipkart SPF policy claim packets</span>
              </div>
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>HttpOnly secure authentication sessions</span>
              </div>
            </div>
          </div>

          {/* Right Column: Clean Form Card */}
          <div className="p-8 rounded-2xl bg-slate-900/40 border border-slate-800/80">
            <h2 className="text-xl font-bold text-white mb-2">
              Welcome back
            </h2>
            <p className="text-xs text-slate-400 mb-6 font-normal">
              Enter your work credentials to open your workspace.
            </p>

            {error && (
              <div className="mb-4 p-3 rounded-xl bg-rose-950/40 border border-rose-800/60 text-rose-300 text-xs font-normal">
                <div>{error}</div>
                <Link to="/forgot-password" className="text-rose-400 hover:underline font-semibold text-[11px] mt-1 inline-block">
                  Reset password with OTP →
                </Link>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-medium text-slate-300 block mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full bg-slate-900 border border-slate-700/80 focus:border-white focus:ring-1 focus:ring-white rounded-xl px-4 py-2.5 text-xs text-slate-100 outline-none transition-all placeholder-slate-500"
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="text-xs font-medium text-slate-300">
                    Password
                  </label>
                  <Link to="/forgot-password" className="text-xs text-slate-400 hover:text-white transition-colors">
                    Forgot password?
                  </Link>
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full bg-slate-900 border border-slate-700/80 focus:border-white focus:ring-1 focus:ring-white rounded-xl px-4 py-2.5 text-xs text-slate-100 outline-none transition-all placeholder-slate-500"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-white text-slate-950 hover:bg-slate-100 font-semibold text-xs transition-all flex items-center justify-center gap-2 shadow-sm mt-2"
              >
                <span>{loading ? 'Authenticating...' : 'Sign In'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>

        </div>
      </main>

      {/* Simple Footer */}
      <footer className="border-t border-slate-800/60 py-6 px-6 text-center text-xs text-slate-500">
        © 2026 DataGem Inc. All rights reserved.
      </footer>
    </div>
  );
}