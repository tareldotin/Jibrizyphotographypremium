import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Aperture } from 'lucide-react';

interface NavbarProps {
  onOpenBooking: (presetPackage?: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenBooking }) => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navItems = [
    { label: 'Showcase', href: '#showcase' },
    { label: 'Portfolio', href: '#portfolio' },
    { label: 'Darkroom Lab', href: '#darkroom' },
    { label: 'Workflow', href: '#process' },
    { label: 'Commissions', href: '#pricing' },
  ];

  return (
    <motion.header
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="fixed top-0 left-0 right-0 z-50 px-4 sm:px-8 py-4 pointer-events-none"
    >
      <div
        className={`max-w-7xl mx-auto flex items-center justify-between px-4 sm:px-6 py-2.5 rounded-full transition-all duration-500 pointer-events-auto ${
          scrolled
            ? 'bg-[#090b0d]/85 backdrop-blur-xl border border-white/10 shadow-[0_12px_40px_rgba(0,0,0,0.75)]'
            : 'bg-transparent border border-transparent'
        }`}
      >
        {/* Brand */}
        <a href="#showcase" className="flex items-center gap-2.5 group" data-cursor="HOME">
          <div className="relative w-8 h-8 rounded-full border border-white/15 bg-white/5 flex items-center justify-center group-hover:border-[#8CFF1A]/60 transition-colors">
            <Aperture className="w-4 h-4 text-[#8CFF1A] transition-transform duration-700 group-hover:rotate-90" />
            <span className="absolute -inset-0.5 rounded-full bg-[#8CFF1A]/20 blur-md opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="font-display font-semibold tracking-tight text-white text-base">
              KROM<span className="font-pixel text-[#8CFF1A]">A</span>
            </span>
            <span className="font-mono-tech text-[10px] tracking-[0.22em] text-white/45 uppercase hidden sm:inline">
              // ATELIER
            </span>
          </div>
        </a>

        {/* Links */}
        <nav className="hidden md:flex items-center gap-7">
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

        {/* CTA */}
        <button
          onClick={() => onOpenBooking()}
          data-cursor="BOOK"
          className="laser-pill-btn px-4 sm:px-5 py-2 rounded-full text-xs font-medium text-white flex items-center gap-2 cursor-pointer"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[#8CFF1A] shadow-[0_0_8px_#8CFF1A]" />
          <span>Book a Shoot</span>
          <ArrowRight className="w-3.5 h-3.5 text-white/80" />
        </button>
      </div>
    </motion.header>
  );
};
