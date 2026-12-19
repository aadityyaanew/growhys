'use client';

import Link from 'next/link';
import { cn } from '@/lib/utils';

/**
 * 21st.dev-inspired ShimmerButton for primary corporate actions.
 */
export default function ShimmerButton({
  href,
  children,
  className = '',
  variant = 'primary',
  onClick,
  type = 'button',
  ...props
}) {
  const base = cn(
    'group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-xl px-6 py-3 text-sm font-semibold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#0052FF]/35 cursor-pointer',
    variant === 'primary' &&
      'bg-[#0B1224] text-white shadow-[0_8px_24px_-8px_rgba(11,18,36,0.45)] hover:bg-[#13203C] hover:-translate-y-0.5',
    variant === 'brand' &&
      'bg-[#0052FF] text-white shadow-[0_8px_24px_-8px_rgba(0,82,255,0.5)] hover:bg-[#0043D6] hover:-translate-y-0.5',
    variant === 'outline' &&
      'border border-slate-300 bg-white text-[#0B1224] hover:border-[#0B1224] hover:bg-slate-50',
    className
  );

  const shimmer =
    variant !== 'outline' ? (
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer-sweep"
      />
    ) : null;

  if (href) {
    return (
      <Link href={href} className={base} {...props}>
        {shimmer}
        <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
      </Link>
    );
  }

  return (
    <button type={type} onClick={onClick} className={base} {...props}>
      {shimmer}
      <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
    </button>
  );
}
