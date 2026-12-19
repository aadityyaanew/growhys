'use client';

import { cn } from '@/lib/utils';

/**
 * 21st.dev-inspired BorderBeam frame matching the Growhys logo palette.
 */
export default function BorderBeamCard({ children, className = '', innerClassName = '' }) {
  return (
    <div className={cn('relative rounded-2xl p-[1px] overflow-hidden bg-slate-200/70', className)}>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[-120%] animate-beam-spin opacity-60"
        style={{
          background:
            'conic-gradient(from 0deg, transparent 0deg, #0052FF 45deg, #6D28D9 90deg, #E11D8F 130deg, #FF6B00 165deg, transparent 210deg)',
        }}
      />
      <div className={cn('relative z-10 rounded-[15px] bg-white h-full', innerClassName)}>
        {children}
      </div>
    </div>
  );
}
