import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Flame, Heart, Upload } from 'lucide-react';
import type { PhotoWork } from '../data/photos';
import { useStudio } from '../context/useStudio';
import { HybridText } from './HybridText';

interface TrendingSectionProps {
  onSelectPhoto: (photo: PhotoWork) => void;
  onOpenAdmin: () => void;
}

export const TrendingSection: React.FC<TrendingSectionProps> = ({
  onSelectPhoto,
  onOpenAdmin,
}) => {
  const { photos, likePhoto } = useStudio();

  const trendingPhotos = photos
    .filter((p) => p.isTrending)
    .sort((a, b) => b.likes - a.likes);

  return (
    <section
      id="trending"
      className="relative py-20 sm:py-28 px-4 sm:px-8 bg-[#050507] border-t border-white/[0.06]"
    >
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
          <div>
            <div className="inline-flex items-center gap-2 font-mono-tech text-[11px] tracking-[0.22em] text-[#8CFF1A] uppercase mb-3">
              <Flame className="w-3.5 h-3.5" />
              <span>Most Viewed // Trending</span>
            </div>
            <h2 className="font-display text-3xl sm:text-5xl font-medium tracking-tight text-white">
              <HybridText text="Trending *Highlights*" />
            </h2>
          </div>

          <p className="text-xs sm:text-sm text-[#8B909A] max-w-sm">
            Our highest-engagement frames selected from recent editorial, portrait, and commercial shoots.
          </p>
        </div>

        {trendingPhotos.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {trendingPhotos.map((photo, idx) => (
              <motion.article
                key={photo.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.55, delay: idx * 0.07 }}
                onClick={() => onSelectPhoto(photo)}
                data-cursor="TRENDING"
                className="group relative rounded-3xl overflow-hidden border border-white/10 hover:border-[#8CFF1A]/55 bg-[#0b0d11] transition-all cursor-pointer"
              >
                <div className="relative aspect-[4/5] overflow-hidden">
                  <img
                    src={photo.image}
                    alt={photo.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#050507] via-[#050507]/25 to-transparent" />

                  {/* Rank Badge */}
                  <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/70 backdrop-blur-md border border-[#8CFF1A]/45 font-mono-tech text-[10px] tracking-wider text-[#D8FF9C]">
                      <Flame className="w-3 h-3 text-[#8CFF1A]" />
                      TRENDING #{String(idx + 1).padStart(2, '0')}
                    </span>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        void likePhoto(photo.id);
                      }}
                      aria-label="Like photo"
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/70 backdrop-blur-md border border-white/15 hover:border-[#8CFF1A]/60 text-xs text-white/85 hover:text-[#8CFF1A] transition-colors cursor-pointer"
                    >
                      <Heart className="w-3 h-3 text-[#8CFF1A]" />
                      <span className="font-mono-tech text-[10px]">{photo.likes}</span>
                    </button>
                  </div>

                  <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4">
                    <div>
                      <div className="font-mono-tech text-[10px] tracking-[0.18em] text-[#8CFF1A]">
                        {photo.category.toUpperCase()} // {photo.code}
                      </div>
                      <h3 className="mt-1 font-display text-xl font-medium text-white">
                        {photo.title}
                      </h3>
                      <p className="text-xs text-white/60 mt-0.5 line-clamp-1">
                        {photo.subtitle}
                      </p>
                    </div>
                    <span className="w-9 h-9 rounded-full bg-white/10 border border-white/15 flex items-center justify-center text-white group-hover:bg-[#8CFF1A] group-hover:text-black group-hover:border-[#8CFF1A] transition-all shrink-0">
                      <ArrowUpRight className="w-4 h-4" />
                    </span>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed border-white/15 bg-[#090b0f]/70 p-10 sm:p-14 text-center">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-[#8CFF1A]/10 border border-[#8CFF1A]/35 flex items-center justify-center text-[#8CFF1A] mb-4">
              <Flame className="w-5 h-5" />
            </div>
            <h3 className="font-display text-xl font-medium text-white">
              No Trending Frames Highlighted Yet
            </h3>
            <p className="mt-2 text-sm text-[#8B909A] max-w-md mx-auto">
              Upload your studio shots in the $0 Pro Admin Panel and toggle <strong>Trending</strong> on your best frames to showcase them here.
            </p>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="mt-6 laser-pill-btn px-5 py-2.5 rounded-full text-xs font-medium text-white inline-flex items-center gap-2 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5 text-[#8CFF1A]" />
              <span>Upload &amp; Tag Trending Shots</span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
