import { cn } from '@/lib/utils';

export default function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  dark = false,
  className = '',
}) {
  return (
    <div
      className={cn(
        align === 'center' && 'mx-auto text-center max-w-3xl',
        align === 'left' && 'max-w-2xl',
        className
      )}
    >
      {eyebrow && (
        <div
          className={cn(
            'inline-flex items-center gap-2 rounded-full border px-3.5 py-1 text-xs font-semibold tracking-wide uppercase mb-4',
            dark
              ? 'border-white/15 bg-white/5 text-slate-200'
              : 'border-slate-200 bg-slate-50 text-[#0B1224]'
          )}
        >
          <span className="h-1.5 w-1.5 rounded-full growhys-gradient-bg" />
          {eyebrow}
        </div>
      )}
      <h2
        className={cn(
          'text-3xl sm:text-4xl font-bold tracking-tight leading-[1.15]',
          dark ? 'text-white' : 'text-[#0B1224]'
        )}
      >
        {title}
      </h2>
      {description && (
        <p
          className={cn(
            'mt-4 text-base sm:text-lg leading-relaxed',
            dark ? 'text-slate-300' : 'text-slate-600'
          )}
        >
          {description}
        </p>
      )}
    </div>
  );
}
