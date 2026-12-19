'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, Loader2, AlertCircle, ShieldCheck } from 'lucide-react';

export default function PortalLoginPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [forgot, setForgot] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/portal/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, password }),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error || 'Authentication failed.');
      else {
        router.push('/internal-portal');
        router.refresh();
      }
    } catch {
      setError('Unable to reach server.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#060B18] flex items-center justify-center p-4 relative overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute -top-24 left-1/4 h-96 w-96 rounded-full bg-[#0052FF]/20 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 right-1/4 h-96 w-96 rounded-full bg-[#C8102E]/15 blur-3xl" />

      <div className="relative z-10 w-full max-w-md rounded-3xl bg-white p-8 shadow-2xl overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-1.5 growhys-gradient-bar" />

        <div className="flex flex-col items-center text-center mb-6">
          <div className="h-14 w-14 overflow-hidden rounded-2xl border border-slate-200 bg-white p-1 shadow-sm mb-3">
            <img src="/images/growhys-logo.jpg" alt="Growhys" className="h-full w-full object-contain" />
          </div>
          <h1 className="text-2xl font-extrabold text-[#0B1224]">HR &amp; Finance Portal</h1>
          <p className="mt-1 text-xs text-slate-500">
            Growhys Innovations Private Limited — Authorized Access Only
          </p>
        </div>

        <div className="mb-5 flex items-center justify-center gap-2 rounded-xl bg-slate-50 border border-slate-200 py-2 px-3 text-[11px] font-medium text-slate-600">
          <ShieldCheck className="h-4 w-4 text-emerald-600" />
          Super Admin • HR Department • Finance Department
        </div>

        {error && (
          <div className="mb-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700 break-words overflow-hidden">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span className="min-w-0 break-all">{error}</span>
          </div>
        )}

        {forgot ? (
          <div className="space-y-4 text-sm text-slate-600 text-center py-4">
            <p>
              For security reasons, self-service password reset is disabled. Contact your <strong>Super Admin</strong> or email{' '}
              <a href="mailto:info@growhysinnovations.com" className="text-[#0052FF] font-semibold">info@growhysinnovations.com</a>.
            </p>
            <button type="button" onClick={() => setForgot(false)} className="text-xs font-semibold text-[#0052FF] hover:underline cursor-pointer">
              ← Back to Login
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Official Email or Username</label>
              <input
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="hr@growhysinnovations.com"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-[#0B1224] focus:border-[#0052FF] focus:outline-none focus:ring-2 focus:ring-[#0052FF]/15"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Password</label>
              <input
                required
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-[#0B1224] focus:border-[#0052FF] focus:outline-none focus:ring-2 focus:ring-[#0052FF]/15"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#071022] px-5 py-3 text-sm font-semibold text-white hover:bg-[#13203C] disabled:opacity-60 cursor-pointer"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
              {loading ? 'Authenticating...' : 'Sign In Securely'}
            </button>
            <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
              <span>No public registration.</span>
              <button type="button" onClick={() => setForgot(true)} className="text-[#0052FF] font-semibold hover:underline cursor-pointer">
                Forgot password?
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
