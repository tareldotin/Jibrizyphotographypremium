import React from 'react';
import { motion } from 'framer-motion';
import { Aperture, ArrowRight, ArrowUpRight, Camera, Mail, MapPin } from 'lucide-react';
import { HybridText } from './HybridText';

interface FooterSectionProps {
  onOpenBooking: (presetPackage?: string) => void;
}

export const FooterSection: React.FC<FooterSectionProps> = ({ onOpenBooking }) => {
  return (
    <footer className="relative bg-[#050507] border-t border-white/10 overflow-hidden">
      {/* Ambient bottom radial green glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 -translate-x-1/2 w-[680px] h-[280px] rounded-full blur-[130px] opacity-20"
        style={{ background: 'radial-gradient(circle, #8CFF1A 0%, transparent 70%)' }}
      />

      {/* High-Impact CTA Banner */}
      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-8 py-24 sm:py-32 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.7 }}
        >
          <div className="inline-flex items-center gap-2 font-mono-tech text-[11px] tracking-[0.24em] text-[#8CFF1A] uppercase mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-[#8CFF1A] shadow-[0_0_8px_#8CFF1A]" />
            <span>Open for Q1/Q2 2026 Commissions</span>
          </div>

          <h2 className="font-display text-4xl sm:text-6xl font-medium tracking-tight text-white leading-[1.08]">
            <HybridText text="Ready to *Frame* Your" />
            <br />
            <HybridText text="Next *Campaign*?" />
          </h2>

          <p className="mt-4 text-sm sm:text-base text-[#8B909A] max-w-md mx-auto">
            Available worldwide across Milan, Tokyo, London, and remote darkroom post-production.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => onOpenBooking()}
              data-cursor="BOOK NOW"
              className="laser-pill-btn px-7 py-3.5 rounded-full text-sm font-medium text-white inline-flex items-center gap-2.5 cursor-pointer"
            >
              <span>Schedule a Discovery Call</span>
              <ArrowRight className="w-4 h-4 text-[#8CFF1A]" />
            </button>

            <a
              href="mailto:studio@kroma-atelier.example"
              className="px-6 py-3.5 rounded-full border border-white/12 bg-white/[0.03] hover:border-white/30 text-sm text-white/80 hover:text-white inline-flex items-center gap-2 transition-colors"
            >
              <Mail className="w-4 h-4 text-[#8CFF1A]" />
              <span>studio@kroma-atelier.example</span>
            </a>
          </div>
        </motion.div>
      </div>

      {/* Bottom Legal & Studio Bar */}
      <div className="relative z-10 border-t border-white/8 bg-[#040406]">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <Aperture className="w-4 h-4 text-[#8CFF1A]" />
            <span className="font-display text-sm font-medium text-white">
              KROM<span className="font-pixel text-[#8CFF1A]">A</span> STUDIO
            </span>
            <span className="text-xs text-white/35">•</span>
            <span className="font-mono-tech text-[11px] text-white/45 flex items-center gap-1">
              <MapPin className="w-3 h-3 text-[#8CFF1A]/75" />
              MILAN / TOKYO / LONDON
            </span>
          </div>

          <div className="flex items-center gap-6 text-xs text-white/55">
            <a
              href="#showcase"
              className="hover:text-white transition-colors"
            >
              Showcase
            </a>
            <a
              href="#portfolio"
              className="hover:text-white transition-colors"
            >
              Archive
            </a>
            <a
              href="#darkroom"
              className="hover:text-white transition-colors"
            >
              Darkroom Lab
            </a>
            <a
              href="#pricing"
              className="hover:text-white transition-colors"
            >
              Commissions
            </a>
          </div>

          <div className="flex items-center gap-4">
            <a
              href="#showcase"
              aria-label="Instagram"
              className="inline-flex items-center gap-1 font-mono-tech text-[11px] text-white/60 hover:text-[#8CFF1A] transition-colors"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>@KROMA.ATELIER</span>
              <ArrowUpRight className="w-3 h-3" />
            </a>
            <span className="text-xs text-white/25">|</span>
            <span className="font-mono-tech text-[11px] text-white/40">
              © 2026 KROMA
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};
