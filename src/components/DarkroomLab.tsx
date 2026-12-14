import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { MoveHorizontal, Sparkles } from 'lucide-react';
import { generateHalftoneDataUrl } from '../utils/halftone';
import { HybridText } from './HybridText';

interface DarkroomPlate {
  id: string;
  label: string;
  image: string;
  specs: string;
}

interface DarkroomLabProps {
  plates: DarkroomPlate[];
}

export const DarkroomLab: React.FC<DarkroomLabProps> = ({ plates }) => {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [sliderPct, setSliderPct] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const [halftones, setHalftones] = useState<Record<string, string>>({});
  const containerRef = useRef<HTMLDivElement | null>(null);

  const activePlate = plates[selectedIdx] || plates[0];

  useEffect(() => {
    let active = true;
    plates.forEach((plate) => {
      generateHalftoneDataUrl(plate.image).then((url) => {
        if (active) {
          setHalftones((prev) => ({ ...prev, [plate.id]: url }));
        }
      });
    });
    return () => {
      active = false;
    };
  }, [plates]);

  const updatePosition = (clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSliderPct(Math.min(94, Math.max(6, pct)));
  };

  if (!activePlate) return null;

  const halftoneUrl = halftones[activePlate.id];

  return (
    <section id="darkroom" className="relative py-24 sm:py-32 px-4 sm:px-8 bg-[#050507] overflow-hidden">
      {/* Subtle background glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 w-[520px] h-[520px] rounded-full blur-[140px] opacity-20"
        style={{ background: 'radial-gradient(circle, #8CFF1A 0%, transparent 70%)' }}
      />

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left Copy & Telemetry */}
        <motion.div
          initial={{ opacity: 0, x: -24 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7 }}
          className="lg:col-span-5"
        >
          <div className="flex items-center gap-2 font-mono-tech text-[11px] tracking-[0.22em] text-[#8CFF1A] uppercase mb-3">
            <span className="w-2 h-[1px] bg-[#8CFF1A]" />
            <span>Interactive Darkroom // Grade Lab</span>
          </div>

          <h2 className="font-display text-3xl sm:text-5xl font-medium tracking-tight text-white leading-[1.1]">
            <HybridText text="From *Raw* Halftone" />
            <br />
            <HybridText text="to *Living* Color" />
          </h2>

          <p className="mt-4 text-sm sm:text-base text-[#8B909A] leading-relaxed">
            Drag the optical laser divider across the frame to inspect how raw studio contact negatives evolve through our custom 16-bit cinema color pipeline.
          </p>

          {/* Plate Switcher */}
          <div className="mt-8 space-y-2.5">
            <div className="font-mono-tech text-[10px] tracking-[0.2em] text-white/45 uppercase">
              Select Calibration Plate
            </div>
            <div className="flex flex-wrap gap-2">
              {plates.map((plate, i) => (
                <button
                  key={plate.id}
                  type="button"
                  onClick={() => setSelectedIdx(i)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-medium border transition-all cursor-pointer ${
                    i === selectedIdx
                      ? 'border-[#8CFF1A]/70 bg-[#8CFF1A]/12 text-[#D8FF9C] shadow-[0_0_20px_rgba(140,255,26,0.18)]'
                      : 'border-white/10 bg-white/[0.03] text-white/65 hover:text-white hover:border-white/25'
                  }`}
                >
                  {plate.label}
                </button>
              ))}
            </div>
          </div>

          {/* Live Readout Telemetry */}
          <div className="mt-8 p-4 rounded-2xl bg-[#0a0c10] border border-white/10 grid grid-cols-3 gap-3">
            <div>
              <div className="font-mono-tech text-[9px] text-white/45 tracking-widest">HALFTONE</div>
              <div className="mt-1 font-mono-tech text-sm text-white">
                {Math.round(sliderPct)}%
              </div>
            </div>
            <div>
              <div className="font-mono-tech text-[9px] text-[#8CFF1A] tracking-widest">GRADED</div>
              <div className="mt-1 font-mono-tech text-sm text-[#D8FF9C]">
                {Math.round(100 - sliderPct)}%
              </div>
            </div>
            <div>
              <div className="font-mono-tech text-[9px] text-white/45 tracking-widest">DEPTH</div>
              <div className="mt-1 font-mono-tech text-sm text-white">16-BIT</div>
            </div>
          </div>
        </motion.div>

        {/* Right Interactive Draggable Laser Comparator */}
        <motion.div
          initial={{ opacity: 0, x: 24 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.75 }}
          className="lg:col-span-7"
        >
          <div
            ref={containerRef}
            data-cursor="DRAG LASER"
            onPointerDown={(e) => {
              setIsDragging(true);
              updatePosition(e.clientX);
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              if (isDragging) updatePosition(e.clientX);
            }}
            onPointerUp={() => setIsDragging(false)}
            onPointerCancel={() => setIsDragging(false)}
            className="relative aspect-[16/10] sm:aspect-[16/10] w-full rounded-3xl overflow-hidden border border-white/12 bg-[#0b0d11] shadow-[0_30px_90px_rgba(0,0,0,0.85)] select-none cursor-ew-resize touch-none"
          >
            {/* Bottom Layer: Halftone Monochrome Contact Sheet */}
            <img
              src={halftoneUrl || activePlate.image}
              alt={`${activePlate.label} raw halftone`}
              draggable={false}
              className={`absolute inset-0 w-full h-full object-cover ${
                !halftoneUrl ? 'grayscale contrast-150 brightness-110' : ''
              }`}
            />

            {/* Top Layer: Graded Color Master Clipped at Slider */}
            <img
              src={activePlate.image}
              alt={`${activePlate.label} color graded`}
              draggable={false}
              style={{ clipPath: `inset(0 0 0 ${sliderPct}%)` }}
              className="absolute inset-0 w-full h-full object-cover"
            />

            {/* Labels */}
            <div className="pointer-events-none absolute top-4 left-4 px-3 py-1 rounded-full bg-black/70 backdrop-blur-md border border-white/15 font-mono-tech text-[10px] tracking-[0.16em] text-white/85">
              HALFTONE RAW
            </div>
            <div className="pointer-events-none absolute top-4 right-4 px-3 py-1 rounded-full bg-black/70 backdrop-blur-md border border-[#8CFF1A]/40 font-mono-tech text-[10px] tracking-[0.16em] text-[#D8FF9C] flex items-center gap-1.5">
              <Sparkles className="w-3 h-3 text-[#8CFF1A]" />
              GRADED MASTER
            </div>

            {/* Bottom EXIF Strip */}
            <div className="pointer-events-none absolute bottom-4 left-4 right-4 flex items-center justify-between">
              <span className="px-3 py-1 rounded-full bg-black/70 backdrop-blur-md border border-white/10 font-mono-tech text-[10px] text-white/65">
                {activePlate.specs}
              </span>
            </div>

            {/* Vertical Glowing Laser Divider */}
            <div
              style={{ left: `${sliderPct}%` }}
              className="pointer-events-none absolute inset-y-0 -translate-x-1/2 w-10 flex items-center justify-center"
            >
              {/* Aura */}
              <div className="absolute inset-y-0 w-6 bg-[#8CFF1A]/35 blur-md" />
              {/* Razor Beam */}
              <div className="relative h-full w-[2px] bg-gradient-to-b from-[#8CFF1A]/30 via-[#DCFFB0] to-[#8CFF1A]/30 shadow-[0_0_16px_#8CFF1A]" />
              {/* Circular Grab Knob */}
              <div className="absolute w-10 h-10 rounded-full bg-[#090b0d]/95 border border-[#8CFF1A] shadow-[0_0_24px_rgba(140,255,26,0.65)] flex items-center justify-center text-[#D8FF9C]">
                <MoveHorizontal className="w-4 h-4" />
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
