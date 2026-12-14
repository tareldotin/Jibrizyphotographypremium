import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Sparkles, Upload } from 'lucide-react';
import type { PhotoWork } from '../data/photos';
import { useStudio } from '../context/useStudio';
import { HybridText } from './HybridText';

interface NewArrivalsSectionProps {
  onSelectPhoto: (photo: PhotoWork) => void;
  onOpenAdmin: () => void;
}

export const NewArrivalsSection: React.FC<NewArrivalsSectionProps> = ({
  onSelectPhoto,
  onOpenAdmin,
}) => {
  const { photos } = useStudio();

  const newDrops = photos
    .filter((p) => p.isNewArrival)
    .sort((a, b) => b.createdAt - a.createdAt);

  return (
    <section
      id="new-arrivals"
      className="relative py-20 sm:py-28 px-4 sm:px-8 bg-[#050507] border-t border-white/[0.06]"
    >
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
          <div>
            <div className="inline-flex items-center gap-2 font-mono-tech text-[11px] tracking-[0.22em] text-[#8CFF1A] uppercase mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Fresh From the Darkroom // Latest Drops</span>
            </div>
            <h2 className="font-display text-3xl sm:text-5xl font-medium tracking-tight text-white">
              <HybridText text="New *Arrivals*" />
            </h2>
          </div>

          <p className="text-xs sm:text-sm text-[#8B909A] max-w-sm">
            Recently color-graded plates and fresh studio sessions published directly from our Jibrizy editing suite.
          </p>
        </div>

        {newDrops.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {newDrops.map((photo, idx) => (
              <motion.article
                key={photo.id}
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.5, delay: idx * 0.06 }}
                onClick={() => onSelectPhoto(photo)}
                data-cursor="NEW DROP"
                className="group relative rounded-2xl overflow-hidden border border-white/10 hover:border-[#8CFF1A]/55 bg-[#0b0d11] transition-all cursor-pointer"
              >
                <div className="relative aspect-[3/4] overflow-hidden">
                  <img
                    src={photo.image}
                    alt={photo.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#050507] via-[#050507]/20 to-transparent" />

                  <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between">
                    <span className="px-2.5 py-1 rounded-full bg-[#8CFF1A] text-black font-mono-tech text-[9px] font-bold tracking-[0.18em] shadow-[0_0_16px_rgba(140,255,26,0.45)]">
                      NEW ARRIVAL
                    </span>
                    <span className="w-8 h-8 rounded-full bg-black/65 backdrop-blur-md border border-white/12 flex items-center justify-center text-white group-hover:bg-[#8CFF1A] group-hover:text-black transition-all">
                      <ArrowUpRight className="w-4 h-4" />
                    </span>
                  </div>

                  <div className="absolute bottom-4 left-4 right-4">
                    <div className="font-mono-tech text-[10px] text-[#8CFF1A] tracking-widest">
                      {photo.category.toUpperCase()} · {new Date(photo.createdAt).toLocaleDateString()}
                    </div>
                    <h3 className="mt-1 font-display text-lg font-medium text-white truncate">
                      {photo.title}
                    </h3>
                    <p className="text-xs text-white/60 line-clamp-1">{photo.subtitle}</p>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed border-white/15 bg-[#090b0f]/70 p-10 sm:p-14 text-center">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-[#8CFF1A]/10 border border-[#8CFF1A]/35 flex items-center justify-center text-[#8CFF1A] mb-4">
              <Sparkles className="w-5 h-5" />
            </div>
            <h3 className="font-display text-xl font-medium text-white">
              Ready for Your New Arrivals
            </h3>
            <p className="mt-2 text-sm text-[#8B909A] max-w-md mx-auto">
              Every newly uploaded shoot tagged as <strong>New Arrival</strong> in the $0 Admin Panel automatically appears in this showcase.
            </p>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="mt-6 laser-pill-btn px-5 py-2.5 rounded-full text-xs font-medium text-white inline-flex items-center gap-2 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5 text-[#8CFF1A]" />
              <span>Add New Arrivals in Admin</span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
