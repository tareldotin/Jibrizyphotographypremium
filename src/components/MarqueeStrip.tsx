import React from 'react';

const MARQUEE_ITEMS = [
  'HASSELBLAD X2D 100C',
  'PHASE ONE IQ4 150MP',
  'EDITORIAL PORTRAITURE',
  'AUTOMOTIVE MOTION',
  'BRUTALIST ARCHITECTURE',
  '16-BIT PROPHOTO COLOR',
  'TETHERED CLIENT REVIEW',
  'ARCHIVAL GALLERY PRINTS',
];

export const MarqueeStrip: React.FC = () => {
  return (
    <div className="relative w-full border-y border-white/8 bg-[#07080a] py-4 overflow-hidden select-none">
      <div className="animate-marquee flex items-center gap-10">
        {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, i) => (
          <div key={i} className="flex items-center gap-10 whitespace-nowrap">
            <span className="font-mono-tech text-[11px] tracking-[0.26em] text-white/55 hover:text-white transition-colors">
              {item}
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-[#8CFF1A]/75 shadow-[0_0_8px_#8CFF1A]" />
          </div>
        ))}
      </div>
    </div>
  );
};
