import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Check } from 'lucide-react';
import type { StudioPackage } from '../data/photos';
import { useStudio } from '../context/useStudio';
import { HybridText } from './HybridText';

interface PricingTiersProps {
  onSelectPackage: (packageName: string) => void;
}

export const PricingTiers: React.FC<PricingTiersProps> = ({ onSelectPackage }) => {
  const { packages } = useStudio();

  return (
    <section id="pricing" className="relative py-24 sm:py-32 px-4 sm:px-8 bg-[#050507]">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-14 sm:mb-18">
          <div className="inline-flex items-center gap-2 font-mono-tech text-[11px] tracking-[0.22em] text-[#8CFF1A] uppercase mb-3">
            <span className="w-2 h-[1px] bg-[#8CFF1A]" />
            <span>Book Shoot // Packages</span>
            <span className="w-2 h-[1px] bg-[#8CFF1A]" />
          </div>
          <h2 className="font-display text-3xl sm:text-5xl font-medium tracking-tight text-white">
            <HybridText text="Tailored *Session* Tiers" />
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#8B909A] max-w-lg mx-auto">
            Transparent production packages with medium-format optics, creative direction, and gallery-grade retouching.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {packages.map((pkg, idx) => (
            <SpotlightCard
              key={pkg.id}
              pkg={pkg}
              delay={idx * 0.1}
              onSelect={() => onSelectPackage(pkg.name)}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

interface SpotlightCardProps {
  pkg: StudioPackage;
  delay: number;
  onSelect: () => void;
}

const SpotlightCard: React.FC<SpotlightCardProps> = ({ pkg, delay, onSelect }) => {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [hovered, setHovered] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.65, delay }}
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        setMousePos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`relative rounded-3xl p-7 sm:p-8 flex flex-col justify-between overflow-hidden transition-colors duration-300 ${
        pkg.featured
          ? 'bg-gradient-to-b from-[#10150e] via-[#0b0e0b] to-[#080a08] border border-[#8CFF1A]/40 shadow-[0_24px_80px_rgba(140,255,26,0.08)]'
          : 'bg-[#0a0c10] border border-white/10 hover:border-white/25'
      }`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-px rounded-3xl transition-opacity duration-300"
        style={{
          opacity: hovered ? 1 : 0,
          background: `radial-gradient(360px circle at ${mousePos.x}px ${mousePos.y}px, rgba(140,255,26,0.14), transparent 65%)`,
        }}
      />

      <div className="relative z-10">
        <div className="flex items-center justify-between gap-2">
          <span
            className={`font-mono-tech text-[10px] tracking-[0.2em] px-2.5 py-1 rounded-full border ${
              pkg.featured
                ? 'border-[#8CFF1A]/45 bg-[#8CFF1A]/12 text-[#D8FF9C]'
                : 'border-white/12 bg-white/[0.03] text-white/60'
            }`}
          >
            {pkg.badge}
          </span>
          <span className="font-mono-tech text-[11px] text-white/45">
            {pkg.turnaround}
          </span>
        </div>

        <h3 className="mt-5 font-display text-2xl font-medium text-white tracking-tight">
          {pkg.name}
        </h3>

        <div className="mt-3 flex items-baseline gap-2">
          <span className="font-display text-4xl font-semibold text-white tracking-tight">
            {pkg.price}
          </span>
          {pkg.price !== 'Custom' && (
            <span className="font-mono-tech text-xs text-white/45">/ session</span>
          )}
        </div>

        <p className="mt-3 text-sm text-[#8B909A] leading-relaxed">
          {pkg.description}
        </p>

        <div className="mt-6 pt-6 border-t border-white/10 space-y-3">
          {pkg.features.map((feat) => (
            <div key={feat} className="flex items-start gap-2.5 text-sm text-white/80">
              <span className="mt-0.5 w-4 h-4 rounded-full bg-[#8CFF1A]/15 border border-[#8CFF1A]/40 flex items-center justify-center shrink-0">
                <Check className="w-2.5 h-2.5 text-[#8CFF1A]" />
              </span>
              <span className="text-[13px] leading-snug">{feat}</span>
            </div>
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={onSelect}
        data-cursor="BOOK"
        className={`relative z-10 mt-8 w-full py-3.5 rounded-full text-xs font-medium flex items-center justify-center gap-2 transition-all cursor-pointer ${
          pkg.featured
            ? 'bg-[#8CFF1A] text-black hover:bg-[#a4ff47] shadow-[0_0_24px_rgba(140,255,26,0.35)]'
            : 'laser-pill-btn text-white'
        }`}
      >
        <span>Book {pkg.name}</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </button>
    </motion.div>
  );
};
