import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Aperture, ArrowRight, ShieldCheck } from 'lucide-react';
import { useStudio } from '../context/useStudio';

interface NavbarProps {
  onOpenBooking: (presetPackage?: string) => void;
  onOpenAdmin: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenBooking, onOpenAdmin }) => {
  const [scrolled, setScrolled] = useState(false);
  const { enquiries, bookings, settings } = useStudio();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const unreadCount =
    enquiries.filter((e) => e.status === 'new').length +
    bookings.filter((b) => b.status === 'pending').length;

  const navItems = [
    { label: 'Trending', href: '#trending' },
    { label: 'Collections', href: '#collections' },
    { label: 'New Arrivals', href: '#new-arrivals' },
    { label: 'Enquire', href: '#enquire' },
  ];

  const brandParts = settings.brandName.split(' ');
  const firstWord = brandParts[0] || 'Jibrizy';
  const restWords = brandParts.slice(1).join(' ') || 'Photography';

  return (
    <motion.header
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="fixed top-0 left-0 right-0 z-50 px-3 sm:px-6 py-4 pointer-events-none"
    >
      <div
        className={`max-w-7xl mx-auto flex items-center justify-between px-4 sm:px-6 py-2.5 rounded-full transition-all duration-500 pointer-events-auto ${
          scrolled
            ? 'bg-[#090b0d]/88 backdrop-blur-xl border border-white/10 shadow-[0_12px_40px_rgba(0,0,0,0.75)]'
            : 'bg-[#090b0d]/40 backdrop-blur-md border border-white/[0.05]'
        }`}
      >
        {/* Brand */}
        <a href="#showcase" className="flex items-center gap-2.5 group" data-cursor="HOME">
          <div className="relative w-8 h-8 rounded-full border border-white/15 bg-white/5 flex items-center justify-center group-hover:border-[#8CFF1A]/60 transition-colors">
            <Aperture className="w-4 h-4 text-[#8CFF1A] transition-transform duration-700 group-hover:rotate-90" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="font-display font-semibold tracking-tight text-white text-sm sm:text-base">
              {firstWord.slice(0, -1)}
              <span className="font-pixel text-[#8CFF1A]">{firstWord.slice(-1)}</span>
            </span>
            <span className="font-mono-tech text-[10px] tracking-[0.2em] text-white/50 uppercase hidden sm:inline">
              {restWords}
            </span>
          </div>
        </a>

        {/* Links */}
        <nav className="hidden lg:flex items-center gap-6">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-xs font-medium tracking-wide text-white/65 hover:text-white transition-colors relative group py-1"
            >
              {item.label}
              <span className="absolute bottom-0 left-0 w-0 h-[1px] bg-[#8CFF1A] group-hover:w-full transition-all duration-300" />
            </a>
          ))}
        </nav>

        {/* Actions: Pro Admin + Book Shoot */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onOpenAdmin}
            data-cursor="ADMIN"
            title="Open Pro Admin Studio ($0)"
            className="relative px-3 py-2 rounded-full border border-white/12 bg-white/[0.04] hover:border-[#8CFF1A]/55 text-[11px] font-mono-tech text-white/75 hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-[#8CFF1A]" />
            <span className="hidden sm:inline">ADMIN</span>
            {unreadCount > 0 && (
              <span className="ml-0.5 px-1.5 py-0.2 rounded-full bg-[#8CFF1A] text-black text-[9px] font-bold leading-tight">
                {unreadCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => onOpenBooking()}
            data-cursor="BOOK"
            className="laser-pill-btn px-3.5 sm:px-5 py-2 rounded-full text-xs font-medium text-white flex items-center gap-2 cursor-pointer"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#8CFF1A] shadow-[0_0_8px_#8CFF1A]" />
            <span>Book Shoot</span>
            <ArrowRight className="w-3.5 h-3.5 text-white/80" />
          </button>
        </div>
      </div>
    </motion.header>
  );
};
