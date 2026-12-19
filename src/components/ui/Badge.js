import { cn } from '@/lib/utils';

export default function Badge({ children, tone = 'neutral', className = '' }) {
  const tones = {
    neutral: 'bg-slate-100 text-slate-700 border-slate-200',
    blue: 'bg-[#0052FF]/8 text-[#0052FF] border-[#0052FF]/20',
    violet: 'bg-[#6D28D9]/8 text-[#6D28D9] border-[#6D28D9]/20',
    magenta: 'bg-[#E11D8F]/8 text-[#E11D8F] border-[#E11D8F]/20',
    orange: 'bg-[#FF6B00]/10 text-[#C2410C] border-[#FF6B00]/25',
    emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    amber: 'bg-amber-50 text-amber-800 border-amber-200',
    red: 'bg-rose-50 text-rose-700 border-rose-200',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium',
        tones[tone] || tones.neutral,
        className
      )}
    >
      {children}
    </span>
  );
}
