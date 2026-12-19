'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, ArrowUpRight, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About Us' },
  { href: '/verticals', label: 'Business Verticals' },
  { href: '/brands', label: 'Our Brands', hasDropdown: true },
  { href: '/careers', label: 'Careers' },
  { href: '/contact', label: 'Contact' },
];

export default function Navbar({ settings, brands = [] }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [brandsOpen, setBrandsOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setBrandsOpen(false);
  }, [pathname]);

  return (
    <header
      className={cn(
        'sticky top-0 z-40 w-full transition-all duration-300',
        scrolled
          ? 'bg-white/92 backdrop-blur-md border-b border-slate-200/80 shadow-[0_6px_28px_-14px_rgba(11,18,36,0.12)]'
          : 'bg-white/95 backdrop-blur-sm border-b border-slate-100'
      )}
    >
      {/* Subtle 2px top corporate brand accent line matching the logo */}
      <div className="h-[2.5px] w-full growhys-gradient-bar" />

      <div className="mx-auto flex h-[74px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Official Brand Logo */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-xl border border-slate-200/80 bg-white p-0.5 shadow-sm transition-transform duration-200 group-hover:scale-[1.03]">
            <img
              src={settings?.logo_url || '/images/growhys-logo.jpg'}
              alt="Growhys Innovations Private Limited"
              className="h-full w-full object-contain"
            />
          </div>
          <div className="flex flex-col leading-none">
            <span className="font-display text-[17px] font-extrabold tracking-tight text-[#0B1224]">
              GROWHYS
            </span>
            <span className="mt-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
              Innovations Pvt. Ltd.
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-1">
          {NAV_LINKS.map((link) => {
            const active =
              link.href === '/' ? pathname === '/' : pathname.startsWith(link.href);

            if (link.hasDropdown) {
              return (
                <div
                  key={link.href}
                  className="relative"
                  onMouseEnter={() => setBrandsOpen(true)}
                  onMouseLeave={() => setBrandsOpen(false)}
                >
                  <Link
                    href={link.href}
                    className={cn(
                      'inline-flex items-center gap-1 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors',
                      active
                        ? 'text-[#0052FF] bg-[#0052FF]/6'
                        : 'text-slate-700 hover:text-[#0B1224] hover:bg-slate-50'
                    )}
                  >
                    {link.label}
                    <ChevronDown className={cn('h-3.5 w-3.5 transition-transform', brandsOpen && 'rotate-180')} />
                  </Link>
                  {brandsOpen && (
                    <div className="absolute left-0 top-full pt-2 w-80">
                      <div className="rounded-2xl border border-slate-200/90 bg-white p-2 shadow-[0_20px_50px_-15px_rgba(11,18,36,0.18)]">
                        {brands.map((brand) => (
                          <Link
                            key={brand.slug}
                            href={`/brands#${brand.slug}`}
                            className="flex items-start gap-3 rounded-xl p-3 hover:bg-slate-50 transition-colors"
                          >
                            {brand.logo_url ? (
                              <div className="mt-0.5 flex h-10 w-24 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white px-1.5 py-0.5">
                                <img
                                  src={brand.logo_url}
                                  alt={brand.name}
                                  className="h-full w-full object-contain"
                                />
                              </div>
                            ) : (
                              <div
                                className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white text-sm font-bold"
                                style={{
                                  background: `linear-gradient(135deg, ${brand.accent_color || '#C8102E'}, ${brand.secondary_color || '#881337'})`,
                                }}
                              >
                                {brand.name?.charAt(0)}
                              </div>
                            )}
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5 text-sm font-semibold text-[#0B1224]">
                                {brand.name}
                                <ArrowUpRight className="h-3.5 w-3.5 text-slate-400" />
                              </div>
                              <p className="mt-0.5 text-xs text-slate-500 line-clamp-2">
                                {brand.tagline || brand.category}
                              </p>
                            </div>
                          </Link>
                        ))}
                        <div className="mt-1 border-t border-slate-100 pt-1.5 px-3 pb-1">
                          <Link
                            href="/brands"
                            className="text-xs font-semibold text-[#0052FF] hover:underline"
                          >
                            View entire brand ecosystem →
                          </Link>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            }

            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'rounded-lg px-3.5 py-2 text-sm font-medium transition-colors',
                  active
                    ? 'text-[#0052FF] bg-[#0052FF]/6'
                    : 'text-slate-700 hover:text-[#0B1224] hover:bg-slate-50'
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="hidden lg:flex items-center gap-3">
          <Link
            href="/contact"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B1224] px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#13203C] transition-colors"
          >
            Get in Touch
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Mobile Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Toggle menu"
          className="inline-flex lg:hidden items-center justify-center rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-50 cursor-pointer"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-100 bg-white px-4 pb-6 pt-3 shadow-lg">
          <div className="flex flex-col space-y-1">
            {NAV_LINKS.map((link) => {
              const active =
                link.href === '/' ? pathname === '/' : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    'rounded-lg px-3.5 py-2.5 text-sm font-medium',
                    active ? 'bg-[#0052FF]/8 text-[#0052FF]' : 'text-slate-700 hover:bg-slate-50'
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
            <div className="pt-3 mt-2 border-t border-slate-100">
              <Link
                href="/contact"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0B1224] px-4 py-3 text-sm font-semibold text-white"
              >
                Get in Touch
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
