import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Camera } from 'lucide-react';
import type { PhotoCategory, PhotoWork } from '../data/photos';
import { HybridText } from './HybridText';

interface PortfolioGalleryProps {
  photos: PhotoWork[];
  onSelectPhoto: (photo: PhotoWork) => void;
}

const CATEGORIES: ('All' | PhotoCategory)[] = [
  'All',
  'Editorial',
  'Portrait',
  'Automotive',
  'Architecture',
];

export const PortfolioGallery: React.FC<PortfolioGalleryProps> = ({
  photos,
  onSelectPhoto,
}) => {
  const [activeCategory, setActiveCategory] = useState<'All' | PhotoCategory>('All');

  const filteredPhotos = useMemo(() => {
    if (activeCategory === 'All') return photos;
    return photos.filter((p) => p.category === activeCategory);
  }, [photos, activeCategory]);

  return (
    <section id="portfolio" className="relative py-24 sm:py-32 px-4 sm:px-8 bg-[#050507]">
      <div className="max-w-7xl mx-auto">
        {/* Header & Interactive Filter Tabs */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-14">
          <div>
            <div className="flex items-center gap-2 font-mono-tech text-[11px] tracking-[0.22em] text-[#8CFF1A] uppercase mb-3">
              <span className="w-2 h-[1px] bg-[#8CFF1A]" />
              <span>Selected Archive // 2026</span>
            </div>
            <h2 className="font-display text-3xl sm:text-5xl font-medium tracking-tight text-white">
              <HybridText text="Curated *Editorial* Works" />
            </h2>
          </div>

          {/* Animated Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-full bg-white/[0.03] border border-white/10 self-start lg:self-auto">
            {CATEGORIES.map((category) => {
              const isActive = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setActiveCategory(category)}
                  className={`relative px-4 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                    isActive ? 'text-[#050507]' : 'text-white/65 hover:text-white'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="activePortfolioTab"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-[#8CFF1A] shadow-[0_0_20px_rgba(140,255,26,0.45)]"
                    />
                  )}
                  <span className="relative z-10">{category}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Animated Responsive Gallery Grid */}
        <motion.div
          layout
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6"
        >
          <AnimatePresence mode="popLayout">
            {filteredPhotos.map((photo, index) => (
              <motion.article
                layout
                key={photo.id}
                initial={{ opacity: 0, y: 24, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{
                  duration: 0.45,
                  delay: Math.min(index * 0.05, 0.25),
                  ease: [0.22, 1, 0.36, 1],
                }}
                onClick={() => onSelectPhoto(photo)}
                data-cursor="VIEW RAW"
                className={`group relative rounded-2xl overflow-hidden bg-[#0c0e12] border border-white/10 hover:border-[#8CFF1A]/50 transition-colors cursor-pointer ${
                  index === 0 || index === 5 ? 'sm:row-span-1' : ''
                }`}
              >
                <div className="relative aspect-[3/4] overflow-hidden">
                  <img
                    src={photo.image}
                    alt={photo.title}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />

                  {/* Subtle laser sweep line across image on hover */}
                  <div className="pointer-events-none absolute inset-y-0 -left-full w-1/2 bg-gradient-to-r from-transparent via-[#8CFF1A]/20 to-transparent skew-x-[-20deg] group-hover:left-[130%] transition-all duration-1000 ease-out" />

                  {/* Dark gradient legibility vignette */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#050507] via-[#050507]/20 to-transparent opacity-80 group-hover:opacity-90 transition-opacity" />

                  {/* Top EXIF badge */}
                  <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between">
                    <span className="font-mono-tech text-[10px] tracking-[0.16em] px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/12 text-white/80">
                      {photo.category.toUpperCase()}
                    </span>
                    <span className="w-8 h-8 rounded-full bg-black/60 backdrop-blur-md border border-white/12 flex items-center justify-center text-white/75 group-hover:bg-[#8CFF1A] group-hover:text-black group-hover:border-[#8CFF1A] transition-all duration-300">
                      <ArrowUpRight className="w-4 h-4" />
                    </span>
                  </div>

                  {/* Bottom Title + Camera Metadata */}
                  <div className="absolute bottom-4 left-4 right-4">
                    <div className="font-mono-tech text-[10px] text-[#8CFF1A] tracking-[0.16em] mb-1">
                      {photo.code} // {photo.year}
                    </div>
                    <h3 className="font-display text-lg font-medium text-white tracking-tight">
                      {photo.title}
                    </h3>
                    <p className="text-xs text-white/60 mt-0.5 line-clamp-1">
                      {photo.subtitle}
                    </p>

                    <div className="mt-3 pt-2.5 border-t border-white/10 flex items-center justify-between font-mono-tech text-[10px] text-white/50">
                      <span className="flex items-center gap-1.5 truncate">
                        <Camera className="w-3 h-3 text-[#8CFF1A]" />
                        {photo.lens}
                      </span>
                      <span>
                        {photo.aperture} · {photo.iso}
                      </span>
                    </div>
                  </div>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
};
