import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, Sparkles } from 'lucide-react';
import type { PhotoWork } from '../data/photos';
import { generateHalftoneDataUrl } from '../utils/halftone';

interface CurvedScannerShowcaseProps {
  photos: PhotoWork[];
  onSelectPhoto: (photo: PhotoWork) => void;
}

const SPARKLES = Array.from({ length: 24 }, (_, idx) => ({
  id: idx,
  left: 42 + ((idx * 17) % 16),
  top: 12 + ((idx * 23) % 76),
  size: (idx % 3) + 1.5,
  dur: `${2.2 + (idx % 5) * 0.55}s`,
  delay: `${(idx % 6) * 0.35}s`,
}));

export const CurvedScannerShowcase: React.FC<CurvedScannerShowcaseProps> = ({
  photos,
  onSelectPhoto,
}) => {
  const [halftones, setHalftones] = useState<Record<string, string>>({});
  const [isPaused, setIsPaused] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [viewportWidth, setViewportWidth] = useState<number>(
    typeof window !== 'undefined' ? window.innerWidth : 1280
  );

  // Continuous unwrapped scroll offset in "card slot" units
  const phaseRef = useRef<number>(3); // Starts centered nicely on card index 3 (Acid Horizon Split)
  const targetOffsetRef = useRef<number | null>(null);
  const velocityRef = useRef<number>(0);
  const dragStartXRef = useRef<number>(0);
  const dragStartPhaseRef = useRef<number>(0);
  const didDragMoveRef = useRef<boolean>(false);

  const [renderPhase, setRenderPhase] = useState<number>(3);

  // Pre-compute authentic halftone dot-matrix textures for every hero photo
  useEffect(() => {
    let active = true;
    photos.forEach((p) => {
      generateHalftoneDataUrl(p.image).then((dataUrl) => {
        if (active) {
          setHalftones((prev) => ({ ...prev, [p.id]: dataUrl }));
        }
      });
    });
    return () => {
      active = false;
    };
  }, [photos]);

  useEffect(() => {
    const onResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Smooth 60fps optical conveyor animation loop
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (targetOffsetRef.current !== null) {
        const diff = targetOffsetRef.current - phaseRef.current;
        if (Math.abs(diff) < 0.002) {
          phaseRef.current = targetOffsetRef.current;
          targetOffsetRef.current = null;
        } else {
          phaseRef.current += diff * Math.min(1, dt * 8.5);
        }
      } else if (!isDragging) {
        if (!isPaused) {
          // Gentle editorial conveyor glide from left (-u halftone) across center laser into color (+u)
          phaseRef.current -= dt * 0.24;
        }
        if (Math.abs(velocityRef.current) > 0.001) {
          phaseRef.current += velocityRef.current * dt;
          velocityRef.current *= Math.pow(0.06, dt);
        }
      }

      setRenderPhase(phaseRef.current);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPaused, isDragging]);

  const count = photos.length;

  // Responsive optical screen spacing & card dimensions
  const cardWidth = useMemo(() => {
    if (viewportWidth < 640) return 152;
    if (viewportWidth < 1024) return 188;
    return 216;
  }, [viewportWidth]);

  const cardHeight = Math.round(cardWidth * 1.34);

  const slotSpacing = useMemo(() => {
    if (viewportWidth < 640) return 150;
    if (viewportWidth < 1024) return 184;
    return 206;
  }, [viewportWidth]);

  const perspectivePx = 1200;

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    targetOffsetRef.current = null;
    setIsDragging(true);
    didDragMoveRef.current = false;
    dragStartXRef.current = e.clientX;
    dragStartPhaseRef.current = phaseRef.current;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    const dx = e.clientX - dragStartXRef.current;
    if (Math.abs(dx) > 5) didDragMoveRef.current = true;
    phaseRef.current = dragStartPhaseRef.current - dx / slotSpacing;
  };

  const handlePointerUp = () => {
    setIsDragging(false);
  };

  const stepCarousel = (delta: number) => {
    const base = targetOffsetRef.current ?? phaseRef.current;
    targetOffsetRef.current = Math.round(base + delta);
  };

  // Compute wrapped shortest offset u in [-count/2, +count/2]
  const cards = photos.map((photo, index) => {
    let raw = (index - renderPhase) % count;
    if (raw < -count / 2) raw += count;
    if (raw > count / 2) raw -= count;
    // Wrap again defensively if count is even/small
    if (raw < -count / 2) raw += count;
    if (raw > count / 2) raw -= count;

    const u = raw;
    const absU = Math.abs(u);

    // True concave panoramic lens geometry:
    // Center card sits recessed (-180px Z); outer cards sweep forward (+Z) and tilt inward!
    const angleDeg = -u * 12;
    const translateZ = -180 + u * u * 34;
    const perspFactor = perspectivePx / (perspectivePx - translateZ);
    // Dividing screen step by perspFactor preserves uniform ~16px visual gaps across the entire curve
    const translateX = (u * slotSpacing) / perspFactor;
    const opacity = absU > 2.95 ? Math.max(0, 1 - (absU - 2.95) / 0.5) : 1;

    // Live Laser Split Calculation:
    // Cards on the LEFT (u < -0.54) -> 100% Halftone monochrome
    // Cards on the RIGHT (u > +0.54) -> 100% Graded Studio Color
    // Center crossing (-0.54 <= u <= +0.54) -> Split right on the laser line!
    const halfSpan = 0.54;
    let colorLeftClipPct = 0;
    if (u <= -halfSpan) {
      colorLeftClipPct = 100;
    } else if (u >= halfSpan) {
      colorLeftClipPct = 0;
    } else {
      // u = -halfSpan -> 100% clipped (all halftone); u = 0 -> 50%; u = +halfSpan -> 0% clipped (all color)
      colorLeftClipPct = ((halfSpan - u) / (halfSpan * 2)) * 100;
    }

    const zIndex = Math.round(50 + absU * 10);
    const isNearCenter = absU < 0.65;

    return {
      photo,
      u,
      absU,
      angleDeg,
      translateZ,
      translateX,
      opacity,
      colorLeftClipPct,
      zIndex,
      isNearCenter,
    };
  });

  // Determine which photo is currently passing through the laser beam
  const centerCard = cards.reduce((best, curr) =>
    curr.absU < best.absU ? curr : best
  );

  return (
    <div className="relative w-full select-none mt-4 sm:mt-6">
      {/* Ambient Radial Neon Green Darkroom Mist behind the scanner */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[540px] sm:w-[760px] h-[340px] sm:h-[420px] rounded-full blur-[95px] opacity-60"
        style={{
          background:
            'radial-gradient(circle at center, rgba(132,255,26,0.38) 0%, rgba(90,210,15,0.14) 42%, rgba(5,5,7,0) 75%)',
        }}
      />

      {/* Side edge vignettes blending outer curved cards cleanly into #050507 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-16 sm:w-36 z-40 bg-gradient-to-r from-[#050507] via-[#050507]/70 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-16 sm:w-36 z-40 bg-gradient-to-l from-[#050507] via-[#050507]/70 to-transparent"
      />

      {/* Interactive 3D Curved Stage */}
      <div
        data-cursor={isDragging ? 'SCANNING' : 'DRAG / SCAN'}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        className="relative w-full h-[350px] sm:h-[420px] md:h-[450px] flex items-center justify-center overflow-hidden cursor-grab active:cursor-grabbing"
        style={{
          perspective: `${perspectivePx}px`,
          perspectiveOrigin: '50% 50%',
        }}
      >
        {/* Subtle Sparkle Particles drifting around the center laser beam */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-30">
          {SPARKLES.map((s) => (
            <span
              key={s.id}
              className="sparkle-dot absolute rounded-full bg-[#D8FF9C] shadow-[0_0_8px_#8CFF1A]"
              style={
                {
                  left: `${s.left}%`,
                  top: `${s.top}%`,
                  width: `${s.size}px`,
                  height: `${s.size}px`,
                  '--dur': s.dur,
                  '--delay': s.delay,
                } as React.CSSProperties
              }
            />
          ))}
        </div>

        {/* 3D Track Container */}
        <div
          className="relative w-full h-full flex items-center justify-center"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {cards.map(
            ({
              photo,
              angleDeg,
              translateZ,
              translateX,
              opacity,
              colorLeftClipPct,
              zIndex,
              isNearCenter,
            }) => {
              const halftoneUrl = halftones[photo.id];
              return (
                <div
                  key={photo.id}
                  onClick={() => {
                    if (!didDragMoveRef.current) {
                      onSelectPhoto(photo);
                    }
                  }}
                  data-cursor="INSPECT"
                  style={{
                    width: `${cardWidth}px`,
                    height: `${cardHeight}px`,
                    transform: `translate3d(${translateX}px, 0px, ${translateZ}px) rotateY(${angleDeg}deg)`,
                    opacity,
                    zIndex,
                    transformStyle: 'preserve-3d',
                    willChange: 'transform',
                  }}
                  className="absolute rounded-2xl overflow-hidden border border-white/15 bg-[#0e1014] shadow-[0_24px_70px_rgba(0,0,0,0.88)] group cursor-pointer transition-[border-color] duration-300 hover:border-[#8CFF1A]/60"
                >
                  {/* Layer 1: Raw Monochrome Halftone Dot-Matrix Print (Left of laser) */}
                  {halftoneUrl ? (
                    <img
                      src={halftoneUrl}
                      alt={`${photo.title} halftone contact print`}
                      draggable={false}
                      className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                    />
                  ) : (
                    <img
                      src={photo.image}
                      alt={`${photo.title} monochrome`}
                      draggable={false}
                      className="absolute inset-0 w-full h-full object-cover grayscale contrast-150 brightness-110 pointer-events-none"
                    />
                  )}

                  {/* Layer 2: Graded Studio Color Master (Right of laser, dynamically clipped) */}
                  <img
                    src={photo.image}
                    alt={photo.title}
                    draggable={false}
                    style={{
                      clipPath: `inset(0 0 0 ${colorLeftClipPct.toFixed(2)}%)`,
                    }}
                    className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                  />

                  {/* Subtle glass sheen & EXIF tag on hover */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-white/[0.06] opacity-70 group-hover:opacity-95 transition-opacity pointer-events-none" />

                  <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                    <div className="text-left">
                      <div className="font-mono-tech text-[9px] tracking-[0.18em] text-[#8CFF1A]">
                        {photo.code}
                      </div>
                      <div className="text-xs font-medium text-white truncate max-w-[140px]">
                        {photo.title}
                      </div>
                    </div>
                    <span className="font-mono-tech text-[9px] px-1.5 py-0.5 rounded bg-black/70 border border-white/15 text-white/80">
                      {photo.aperture}
                    </span>
                  </div>

                  {/* Subtle green inner border flare when slicing through laser */}
                  {isNearCenter && (
                    <div className="absolute inset-0 rounded-2xl ring-1 ring-[#8CFF1A]/30 pointer-events-none" />
                  )}
                </div>
              );
            }
          )}
        </div>

        {/* SIGNATURE CENTER VERTICAL NEON-GREEN LASER SCANNER BEAM */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50 h-[78%] flex items-center justify-center"
        >
          {/* Wide green outer bloom */}
          <div
            className="absolute w-16 h-[112%] rounded-full blur-2xl opacity-75"
            style={{
              background:
                'linear-gradient(180deg, transparent 0%, rgba(132,255,26,0.55) 22%, rgba(168,255,66,0.8) 50%, rgba(132,255,26,0.55) 78%, transparent 100%)',
            }}
          />
          {/* Medium tight emerald aura */}
          <div
            className="absolute w-5 h-[104%] rounded-full blur-md opacity-90"
            style={{
              background:
                'linear-gradient(180deg, transparent 0%, #8CFF1A 18%, #D8FF9C 50%, #8CFF1A 82%, transparent 100%)',
            }}
          />
          {/* Razor-sharp white-lime optical laser core */}
          <div
            className="relative w-[2.5px] h-full rounded-full shadow-[0_0_16px_#8CFF1A,0_0_32px_#8CFF1A]"
            style={{
              background:
                'linear-gradient(180deg, rgba(140,255,26,0) 0%, #9FFF38 14%, #FFFFFF 50%, #9FFF38 86%, rgba(140,255,26,0) 100%)',
            }}
          />
        </div>
      </div>

      {/* Subtle Scanner Telemetry & Interactive Controls Bar */}
      <div className="relative z-40 max-w-4xl mx-auto px-4 mt-1 flex flex-wrap items-center justify-between gap-3 text-[11px] font-mono-tech text-white/55">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.04] border border-white/10">
            <span className="w-1.5 h-1.5 rounded-full bg-[#8CFF1A] animate-pulse" />
            <span className="text-white/80">RAW HALFTONE</span>
            <span className="text-white/35">→</span>
            <span className="text-[#8CFF1A]">COLOR GRADE</span>
          </span>
          <span className="hidden sm:inline text-white/40">
            NOW SCANNING: <strong className="text-white/85 font-normal">{centerCard.photo.title}</strong>
          </span>
        </div>

        <div className="flex items-center gap-2 ml-auto">
          <button
            type="button"
            onClick={() => stepCarousel(-1)}
            aria-label="Previous frame"
            className="w-8 h-8 rounded-full border border-white/12 bg-white/[0.03] hover:border-[#8CFF1A]/60 hover:text-[#8CFF1A] flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setIsPaused((p) => !p)}
            aria-label={isPaused ? 'Resume scan' : 'Pause scan'}
            className="px-3 h-8 rounded-full border border-white/12 bg-white/[0.03] hover:border-[#8CFF1A]/60 hover:text-[#8CFF1A] flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            {isPaused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
            <span>{isPaused ? 'RESUME' : 'LIVE'}</span>
          </button>
          <button
            type="button"
            onClick={() => stepCarousel(1)}
            aria-label="Next frame"
            className="w-8 h-8 rounded-full border border-white/12 bg-white/[0.03] hover:border-[#8CFF1A]/60 hover:text-[#8CFF1A] flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onSelectPhoto(centerCard.photo)}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 h-8 rounded-full border border-[#8CFF1A]/35 bg-[#8CFF1A]/10 text-[#D8FF9C] hover:bg-[#8CFF1A]/20 transition-colors cursor-pointer"
          >
            <Sparkles className="w-3 h-3" />
            <span>INSPECT FRAME</span>
          </button>
        </div>
      </div>
    </div>
  );
};
