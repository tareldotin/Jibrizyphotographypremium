import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Aperture,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Heart,
  Layers,
  MapPin,
  Sliders,
  X,
} from 'lucide-react';
import type { PhotoWork } from '../data/photos';
import { useStudio } from '../context/useStudio';
import { generateHalftoneDataUrl } from '../utils/halftone';

interface PhotoLightboxProps {
  photo: PhotoWork | null;
  photos: PhotoWork[];
  onClose: () => void;
  onSelectPhoto: (photo: PhotoWork) => void;
  onCommissionSimilar: (photo: PhotoWork) => void;
}

export const PhotoLightbox: React.FC<PhotoLightboxProps> = ({
  photo,
  photos,
  onClose,
  onSelectPhoto,
  onCommissionSimilar,
}) => {
  const { likePhoto } = useStudio();
  const [viewMode, setViewMode] = useState<'color' | 'split' | 'halftone'>('color');
  const [halftoneCache, setHalftoneCache] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!photo) return;
    let active = true;
    generateHalftoneDataUrl(photo.image).then((url) => {
      if (active) {
        setHalftoneCache((prev) => ({ ...prev, [photo.id]: url }));
      }
    });
    return () => {
      active = false;
    };
  }, [photo]);

  const halftoneUrl = photo ? halftoneCache[photo.id] ?? null : null;

  useEffect(() => {
    if (!photo) return;
    const idx = photos.findIndex((p) => p.id === photo.id);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && idx >= 0) {
        onSelectPhoto(photos[(idx + 1) % photos.length]);
      }
      if (e.key === 'ArrowLeft' && idx >= 0) {
        onSelectPhoto(photos[(idx - 1 + photos.length) % photos.length]);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [photo, photos, onClose, onSelectPhoto]);

  if (!photo) return null;

  const currentIdx = Math.max(
    0,
    photos.findIndex((p) => p.id === photo.id)
  );
  const goPrev = () =>
    onSelectPhoto(photos[(currentIdx - 1 + photos.length) % photos.length]);
  const goNext = () => onSelectPhoto(photos[(currentIdx + 1) % photos.length]);

  // Reflect latest likes count from studio store
  const livePhoto = photos.find((p) => p.id === photo.id) || photo;

  return (
    <AnimatePresence>
      <motion.div
        key={livePhoto.id}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-[80] bg-black/90 backdrop-blur-xl flex items-center justify-center p-4 sm:p-8"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 12 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-5xl bg-[#0a0c10] border border-white/12 rounded-3xl overflow-hidden shadow-[0_32px_100px_rgba(0,0,0,0.95)] grid grid-cols-1 lg:grid-cols-12 max-h-[92vh]"
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Close lightbox"
            className="absolute top-4 right-4 z-30 w-10 h-10 rounded-full bg-black/70 border border-white/15 text-white/80 hover:text-white hover:border-[#8CFF1A]/60 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="lg:col-span-7 relative bg-[#050507] flex items-center justify-center min-h-[340px] sm:min-h-[480px] overflow-hidden p-4 sm:p-6">
            <div className="relative w-full max-w-[440px] aspect-[3/4] rounded-2xl overflow-hidden border border-white/10 shadow-2xl">
              {(viewMode === 'halftone' || viewMode === 'split') && (
                <img
                  src={halftoneUrl || livePhoto.image}
                  alt={`${livePhoto.title} halftone`}
                  className={`absolute inset-0 w-full h-full object-cover ${
                    !halftoneUrl ? 'grayscale contrast-150' : ''
                  }`}
                />
              )}

              {viewMode !== 'halftone' && (
                <img
                  src={livePhoto.image}
                  alt={livePhoto.title}
                  style={{
                    clipPath:
                      viewMode === 'split' ? 'inset(0 0 0 50%)' : 'inset(0 0 0 0)',
                  }}
                  className="absolute inset-0 w-full h-full object-cover"
                />
              )}

              {viewMode === 'split' && (
                <div className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-[2px] bg-[#8CFF1A] shadow-[0_0_16px_#8CFF1A]" />
              )}
            </div>

            {photos.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous photo"
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/65 border border-white/15 hover:border-[#8CFF1A]/70 text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next photo"
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/65 border border-white/15 hover:border-[#8CFF1A]/70 text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}

            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-1 p-1 rounded-full bg-black/80 backdrop-blur-md border border-white/15">
              {(['color', 'split', 'halftone'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setViewMode(mode)}
                  className={`px-3 py-1 rounded-full font-mono-tech text-[10px] uppercase tracking-wider transition-colors cursor-pointer ${
                    viewMode === mode
                      ? 'bg-[#8CFF1A] text-black font-medium'
                      : 'text-white/65 hover:text-white'
                  }`}
                >
                  {mode === 'color'
                    ? 'Color Master'
                    : mode === 'split'
                    ? 'Laser 50/50'
                    : 'Raw Halftone'}
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between overflow-y-auto">
            <div>
              <div className="flex items-center justify-between pr-10">
                <div className="flex items-center gap-2 font-mono-tech text-[11px] tracking-[0.2em] text-[#8CFF1A]">
                  <Aperture className="w-3.5 h-3.5" />
                  <span>{livePhoto.code} // EXIF</span>
                </div>
                <button
                  type="button"
                  onClick={() => void likePhoto(livePhoto.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.04] border border-white/12 hover:border-[#8CFF1A]/60 text-xs text-white/85 hover:text-[#8CFF1A] transition-colors cursor-pointer"
                >
                  <Heart className="w-3.5 h-3.5 text-[#8CFF1A]" />
                  <span className="font-mono-tech text-[11px]">{livePhoto.likes}</span>
                </button>
              </div>

              <h3 className="mt-3 font-display text-2xl sm:text-3xl font-medium text-white tracking-tight">
                {livePhoto.title}
              </h3>
              <p className="mt-2 text-sm text-[#8B909A] leading-relaxed">
                {livePhoto.subtitle}
              </p>

              <div className="mt-5 flex flex-wrap gap-2.5 text-xs text-white/70">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.04] border border-white/10">
                  <MapPin className="w-3 h-3 text-[#8CFF1A]" />
                  {livePhoto.location}
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.04] border border-white/10">
                  <Layers className="w-3 h-3 text-[#8CFF1A]" />
                  {livePhoto.client}
                </span>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3">
                {[
                  { label: 'CAMERA BODY', value: livePhoto.camera },
                  { label: 'OPTICS', value: livePhoto.lens },
                  { label: 'EXPOSURE', value: `${livePhoto.aperture} · ${livePhoto.shutter}` },
                  { label: 'SENSITIVITY', value: `ISO ${livePhoto.iso}` },
                ].map((spec) => (
                  <div
                    key={spec.label}
                    className="p-3 rounded-xl bg-white/[0.03] border border-white/8"
                  >
                    <div className="font-mono-tech text-[9px] tracking-[0.18em] text-white/45">
                      {spec.label}
                    </div>
                    <div className="mt-1 text-xs font-medium text-white">
                      {spec.value}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-5 p-4 rounded-2xl bg-white/[0.02] border border-white/8 space-y-3">
                <div>
                  <div className="font-mono-tech text-[10px] tracking-[0.18em] text-[#8CFF1A]/90 flex items-center gap-1.5">
                    <Sliders className="w-3 h-3" />
                    LIGHTING RIG
                  </div>
                  <p className="mt-1 text-xs text-white/75 leading-relaxed">
                    {livePhoto.lighting}
                  </p>
                </div>
                <div className="border-t border-white/8 pt-3">
                  <div className="font-mono-tech text-[10px] tracking-[0.18em] text-white/55">
                    COLOR SCIENCE
                  </div>
                  <p className="mt-1 text-xs text-white/75 leading-relaxed">
                    {livePhoto.colorStory}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-white/10 flex items-center justify-between gap-3">
              <span className="font-mono-tech text-[11px] text-white/45">
                {currentIdx + 1} / {photos.length}
              </span>
              <button
                type="button"
                onClick={() => onCommissionSimilar(livePhoto)}
                className="laser-pill-btn px-5 py-2.5 rounded-full text-xs font-medium text-white inline-flex items-center gap-2 cursor-pointer"
              >
                <span>Book Similar Shoot</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#8CFF1A]" />
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
