import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Aperture,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Sparkles,
  Upload,
} from 'lucide-react';
import type { PhotoWork } from '../data/photos';
import { generateHalftoneDataUrl } from '../utils/halftone';

interface CurvedScannerShowcaseProps {
  photos: PhotoWork[];
  onSelectPhoto: (photo: PhotoWork) => void;
  onOpenAdminUpload: () => void;
}

const SPARKLES = Array.from({ length: 24 }, (_, idx) => ({
  id: idx,
  left: 42 + ((idx * 17) % 16),
  top: 12 + ((idx * 23) % 76),
  size: (idx % 3) + 1.5,
  dur: `${2.2 + (idx % 5) * 0.55}s`,
  delay: `${(idx % 6) * 0.35}s`,
}));

interface OpticalSlotItem {
  key: string;
  slotCode: string;
  label: string;
  photo: PhotoWork | null;
}

const EMPTY_OPTICAL_SLOTS: OpticalSlotItem[] = [
  { key: 'empty-1', slotCode: 'PLATE // 01', label: 'Awaiting Editorial Frame', photo: null },
  { key: 'empty-2', slotCode: 'PLATE // 02', label: 'Awaiting Portrait Frame', photo: null },
  { key: 'empty-3', slotCode: 'PLATE // 03', label: 'Awaiting Fashion Frame', photo: null },
  { key: 'empty-4', slotCode: 'PLATE // 04', label: 'Upload Your Master Shot', photo: null },
  { key: 'empty-5', slotCode: 'PLATE // 05', label: 'Awaiting Wedding Frame', photo: null },
  { key: 'empty-6', slotCode: 'PLATE // 06', label: 'Awaiting Automotive Frame', photo: null },
  { key: 'empty-7', slotCode: 'PLATE // 07', label: 'Awaiting Studio Frame', photo: null },
];

export const CurvedScannerShowcase: React.FC<CurvedScannerShowcaseProps> = ({
  photos,
  onSelectPhoto,
  onOpenAdminUpload,
}) => {
  const [halftones, setHalftones] = useState<Record<string, string>>({});
  const [isPaused, setIsPaused] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [viewportWidth, setViewportWidth] = useState<number>(
    typeof window !== 'undefined' ? window.innerWidth : 1280
  );

  // Build 7 optical slots from uploaded photos (or clean studio optical plates when empty)
  const slots: OpticalSlotItem[] = useMemo(() => {
    if (photos.length === 0) return EMPTY_OPTICAL_SLOTS;
    const minSlots = 7;
    const list: OpticalSlotItem[] = [];
    const totalNeeded = Math.max(minSlots, photos.length);
    for (let i = 0; i < totalNeeded; i++) {
      const p = photos[i % photos.length];
      list.push({
        key: `${p.id}-slot-${i}`,
        slotCode: p.code,
        label: p.title,
        photo: p,
      });
    }
    return list;
  }, [photos]);

  const phaseRef = useRef<number>(3);
  const targetOffsetRef = useRef<number | null>(null);
  const velocityRef = useRef<number>(0);
  const dragStartXRef = useRef<number>(0);
  const dragStartPhaseRef = useRef<number>(0);
  const didDragMoveRef = useRef<boolean>(false);

  const [renderPhase, setRenderPhase] = useState<number>(3);

  // Pre-compute halftone dot-matrix textures for uploaded photos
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

  const count = slots.length;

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

  const cards = slots.map((slot, index) => {
    let raw = (index - renderPhase) % count;
    if (raw < -count / 2) raw += count;
    if (raw > count / 2) raw -= count;
    if (raw < -count / 2) raw += count;
    if (raw > count / 2) raw -= count;

    const u = raw;
    const absU = Math.abs(u);

    const angleDeg = -u * 12;
    const translateZ = -180 + u * u * 34;
    const perspFactor = perspectivePx / (perspectivePx - translateZ);
    const translateX = (u * slotSpacing) / perspFactor;
    const opacity = absU > 2.95 ? Math.max(0, 1 - (absU - 2.95) / 0.5) : 1;

    const halfSpan = 0.54;
    let colorLeftClipPct = 0;
    if (u <= -halfSpan) {
      colorLeftClipPct = 100;
    } else if (u >= halfSpan) {
      colorLeftClipPct = 0;
    } else {
      colorLeftClipPct = ((halfSpan - u) / (halfSpan * 2)) * 100;
    }

    const zIndex = Math.round(50 + absU * 10);
    const isNearCenter = absU < 0.65;

    return {
      slot,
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

  const centerCard = cards.reduce((best, curr) =>
    curr.absU < best.absU ? curr : best
  );

  return (
    <div className="relative w-full select-none mt-4 sm:mt-6">
      {/* Ambient Radial Neon Green Mist */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[540px] sm:w-[760px] h-[340px] sm:h-[420px] rounded-full blur-[95px] opacity-60"
        style={{
          background:
            'radial-gradient(circle at center, rgba(132,255,26,0.38) 0%, rgba(90,210,15,0.14) 42%, rgba(5,5,7,0) 75%)',
        }}
      />

      {/* Side vignettes */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-16 sm:w-36 z-40 bg-gradient-to-r from-[#050507] via-[#050507]/70 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-16 sm:w-36 z-40 bg-gradient-to-l from-[#050507] via-[#050507]/70 to-transparent"
      />

      {/* 3D Curved Stage */}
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
        {/* Floating micro-sparkles */}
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

        {/* 3D Track */}
        <div
          className="relative w-full h-full flex items-center justify-center"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {cards.map(
            ({
              slot,
              angleDeg,
              translateZ,
              translateX,
              opacity,
              colorLeftClipPct,
              zIndex,
              isNearCenter,
            }) => {
              const photo = slot.photo;
              const halftoneUrl = photo ? halftones[photo.id] : undefined;

              return (
                <div
                  key={slot.key}
                  onClick={() => {
                    if (didDragMoveRef.current) return;
                    if (photo) {
                      onSelectPhoto(photo);
                    } else {
                      onOpenAdminUpload();
                    }
                  }}
                  data-cursor={photo ? 'INSPECT' : 'UPLOAD'}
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
                  {photo ? (
                    <>
                      {/* Uploaded Photo: Left Halftone -> Right Graded Studio Color */}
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

                      <img
                        src={photo.image}
                        alt={photo.title}
                        draggable={false}
                        style={{
                          clipPath: `inset(0 0 0 ${colorLeftClipPct.toFixed(2)}%)`,
                        }}
                        className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                      />

                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-white/[0.06] opacity-70 group-hover:opacity-95 transition-opacity pointer-events-none" />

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
                    </>
                  ) : (
                    /* Clean Optical Darkroom Film Plate when 0 demo images exist */
                    <>
                      {/* Monochrome halftone matrix plate (left of laser) */}
                      <div
                        className="absolute inset-0 flex flex-col justify-between p-4"
                        style={{
                          backgroundImage:
                            'radial-gradient(rgba(255,255,255,0.14) 1px, transparent 0)',
                          backgroundSize: '6px 6px',
                          backgroundColor: '#111317',
                        }}
                      >
                        <div className="flex items-center justify-between font-mono-tech text-[9px] text-white/45 tracking-widest">
                          <span>{slot.slotCode}</span>
                          <span>RAW</span>
                        </div>
                        <div className="flex flex-col items-center justify-center text-center my-auto">
                          <div className="w-11 h-11 rounded-full border border-white/15 flex items-center justify-center mb-2.5 text-white/40">
                            <Aperture className="w-5 h-5" />
                          </div>
                          <span className="font-mono-tech text-[10px] text-white/55 tracking-wider">
                            {slot.label}
                          </span>
                        </div>
                        <div className="font-mono-tech text-[9px] text-white/30 tracking-widest text-center">
                          JIBRIZY STUDIO
                        </div>
                      </div>

                      {/* Illuminated Emerald Optical Prism layer (right of laser) */}
                      <div
                        style={{
                          clipPath: `inset(0 0 0 ${colorLeftClipPct.toFixed(2)}%)`,
                          background:
                            'radial-gradient(circle at 60% 35%, rgba(140,255,26,0.22), rgba(14,22,18,0.96) 68%)',
                        }}
                        className="absolute inset-0 flex flex-col justify-between p-4"
                      >
                        <div className="flex items-center justify-between font-mono-tech text-[9px] text-[#8CFF1A] tracking-widest">
                          <span>{slot.slotCode}</span>
                          <span>COLOR</span>
                        </div>
                        <div className="flex flex-col items-center justify-center text-center my-auto">
                          <div className="w-11 h-11 rounded-full border border-[#8CFF1A]/50 bg-[#8CFF1A]/10 flex items-center justify-center mb-2.5 text-[#8CFF1A] shadow-[0_0_20px_rgba(140,255,26,0.25)] group-hover:scale-110 transition-transform">
                            <Upload className="w-4 h-4" />
                          </div>
                          <span className="font-mono-tech text-[10px] text-[#D8FF9C] tracking-wider">
                            {slot.label}
                          </span>
                          <span className="mt-1 text-[10px] text-white/45">
                            Click to upload
                          </span>
                        </div>
                        <div className="font-mono-tech text-[9px] text-[#8CFF1A]/65 tracking-widest text-center">
                          OPEN STUDIO ADMIN
                        </div>
                      </div>
                    </>
                  )}

                  {isNearCenter && (
                    <div className="absolute inset-0 rounded-2xl ring-1 ring-[#8CFF1A]/30 pointer-events-none" />
                  )}
                </div>
              );
            }
          )}
        </div>

        {/* Center Vertical Neon Green Laser Beam */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50 h-[78%] flex items-center justify-center"
        >
          <div
            className="absolute w-16 h-[112%] rounded-full blur-2xl opacity-75"
            style={{
              background:
                'linear-gradient(180deg, transparent 0%, rgba(132,255,26,0.55) 22%, rgba(168,255,66,0.8) 50%, rgba(132,255,26,0.55) 78%, transparent 100%)',
            }}
          />
          <div
            className="absolute w-5 h-[104%] rounded-full blur-md opacity-90"
            style={{
              background:
                'linear-gradient(180deg, transparent 0%, #8CFF1A 18%, #D8FF9C 50%, #8CFF1A 82%, transparent 100%)',
            }}
          />
          <div
            className="relative w-[2.5px] h-full rounded-full shadow-[0_0_16px_#8CFF1A,0_0_32px_#8CFF1A]"
            style={{
              background:
                'linear-gradient(180deg, rgba(140,255,26,0) 0%, #9FFF38 14%, #FFFFFF 50%, #9FFF38 86%, rgba(140,255,26,0) 100%)',
            }}
          />
        </div>
      </div>

      {/* Scanner Telemetry & Controls */}
      <div className="relative z-40 max-w-4xl mx-auto px-4 mt-1 flex flex-wrap items-center justify-between gap-3 text-[11px] font-mono-tech text-white/55">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.04] border border-white/10">
            <span className="w-1.5 h-1.5 rounded-full bg-[#8CFF1A] animate-pulse" />
            <span className="text-white/80">RAW HALFTONE</span>
            <span className="text-white/35">→</span>
            <span className="text-[#8CFF1A]">COLOR GRADE</span>
          </span>
          <span className="hidden sm:inline text-white/40">
            {centerCard.slot.photo ? (
              <>
                SCANNING:{' '}
                <strong className="text-white/85 font-normal">
                  {centerCard.slot.photo.title}
                </strong>
              </>
            ) : (
              'NO DEMO IMAGES — UPLOAD YOUR OWN VIA ADMIN ($0)'
            )}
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
          {centerCard.slot.photo ? (
            <button
              type="button"
              onClick={() =>
                centerCard.slot.photo && onSelectPhoto(centerCard.slot.photo)
              }
              className="hidden sm:inline-flex items-center gap-1.5 px-3 h-8 rounded-full border border-[#8CFF1A]/35 bg-[#8CFF1A]/10 text-[#D8FF9C] hover:bg-[#8CFF1A]/20 transition-colors cursor-pointer"
            >
              <Sparkles className="w-3 h-3" />
              <span>INSPECT FRAME</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAdminUpload}
              className="inline-flex items-center gap-1.5 px-3 h-8 rounded-full border border-[#8CFF1A]/40 bg-[#8CFF1A]/12 text-[#D8FF9C] hover:bg-[#8CFF1A]/20 transition-colors cursor-pointer"
            >
              <Upload className="w-3 h-3" />
              <span>UPLOAD SHOTS</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
