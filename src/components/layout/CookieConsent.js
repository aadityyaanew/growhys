'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Cookie } from 'lucide-react';

export default function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem('growhys_cookie_consent');
      if (!saved) setVisible(true);
    } catch {
      // ignore storage errors
    }
  }, []);

  function decide(val) {
    try {
      window.localStorage.setItem('growhys_cookie_consent', val);
    } catch {
      // ignore
    }
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white/95 backdrop-blur-md p-4 shadow-[0_20px_50px_-16px_rgba(11,18,36,0.22)]">
      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="flex items-start gap-3 flex-1">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-[#0052FF]">
            <Cookie className="h-4 w-4" />
          </div>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            We use essential cookies to ensure reliable website operation and optional analytics to improve experience. See our{' '}
            <Link href="/privacy-policy" className="font-semibold text-[#0052FF] hover:underline">
              Privacy Policy
            </Link>
            .
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => decide('essential')}
            className="rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            Essential Only
          </button>
          <button
            type="button"
            onClick={() => decide('all')}
            className="rounded-lg bg-[#0B1224] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#13203C] cursor-pointer"
          >
            Accept All
          </button>
        </div>
      </div>
    </div>
  );
}
