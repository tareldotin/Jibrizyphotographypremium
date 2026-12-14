import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { type PhotoWork, STUDIO_PILLARS } from '../data/photos';
import { HybridText } from './HybridText';
import { CurvedScannerShowcase } from './CurvedScannerShowcase';

interface HeroSectionProps {
  photos: PhotoWork[];
  onSelectPhoto: (photo: PhotoWork) => void;
  onOpenBooking: (presetPackage?: string) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  photos,
  onSelectPhoto,
  onOpenBooking,
}) => {
  return (
    <section
      id="showcase"
      className="relative pt-28 sm:pt-32 pb-16 sm:pb-24 overflow-hidden bg-[#050507]"
    >
      {/* Subtle darkroom ceiling glow & grid dust */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[360px] opacity-25 blur-[120px]"
        style={{
          background:
            'radial-gradient(ellipse at top, rgba(255,255,255,0.16) 0%, rgba(140,255,26,0.06) 45%, transparent 75%)',
        }}
      />

      {/* Top Centered Headline + Subtitle + CTA (exact visual rhythm of reference) */}
      <div className="relative z-20 max-w-4xl mx-auto px-4 text-center">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/10 bg-white/[0.03] mb-6"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[#8CFF1A] shadow-[0_0_8px_#8CFF1A]" />
          <span className="font-mono-tech text-[10px] tracking-[0.22em] text-white/65 uppercase">
            Medium Format Atelier // Est. 2026
          </span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="font-display text-4xl sm:text-5xl md:text-[64px] font-medium tracking-[-0.03em] leading-[1.08] text-white"
        >
          <HybridText text="Capture *Iconic* Frames" />
          <br />
          <HybridText text="Beyond the *Visible*" />
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.2 }}
          className="mt-4 sm:mt-5 text-sm sm:text-base text-[#8B909A] max-w-md mx-auto leading-relaxed font-normal"
        >
          Turn raw light and shadow into timeless editorial imagery.
          <br className="hidden sm:inline" /> Medium-format precision crafted for print and screen.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.3 }}
          className="mt-7 flex items-center justify-center gap-4"
        >
          <a
            href="#portfolio"
            data-cursor="EXPLORE"
            className="laser-pill-btn px-6 py-3 rounded-full text-sm font-medium text-white inline-flex items-center gap-2.5 group"
          >
            <span>Explore Portfolio</span>
            <ArrowRight className="w-4 h-4 text-white/80 transition-transform duration-300 group-hover:translate-x-1 group-hover:text-[#8CFF1A]" />
          </a>

          <button
            type="button"
            onClick={() => onOpenBooking()}
            className="px-5 py-3 rounded-full text-sm font-medium text-white/65 hover:text-white border border-transparent hover:border-white/15 transition-all cursor-pointer"
          >
            Book a Shoot
          </button>
        </motion.div>
      </div>

      {/* 3D Curved Panorama Scanner with Live Halftone -> Color Laser Beam */}
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1, delay: 0.36, ease: [0.22, 1, 0.36, 1] }}
        className="mt-4 sm:mt-6"
      >
        <CurvedScannerShowcase photos={photos} onSelectPhoto={onSelectPhoto} />
      </motion.div>

      {/* 3-Column Bottom Feature Pillars (matching reference bottom bar) */}
      <div className="relative z-20 max-w-5xl mx-auto px-6 mt-12 sm:mt-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 sm:gap-10 text-center">
          {STUDIO_PILLARS.map((pillar, idx) => (
            <motion.div
              key={pillar.code}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.65, delay: idx * 0.1 }}
              className="group px-2"
            >
              <div className="font-mono-tech text-[10px] tracking-[0.24em] text-[#8CFF1A]/75 mb-2 opacity-80 group-hover:opacity-100 transition-opacity">
                {pillar.code}
              </div>
              <h3 className="font-display text-base sm:text-lg font-medium text-white tracking-tight">
                {pillar.title}
              </h3>
              <p className="mt-2 text-xs sm:text-[13px] text-[#7D828D] leading-relaxed max-w-[270px] mx-auto">
                {pillar.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
