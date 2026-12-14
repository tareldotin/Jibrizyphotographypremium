import React from 'react';
import { motion } from 'framer-motion';
import { Aperture, ArrowRight, FolderOpen } from 'lucide-react';
import { useStudio } from '../context/useStudio';
import { HybridText } from './HybridText';

interface CollectionsSectionProps {
  onSelectCollection: (collectionName: string) => void;
}

export const CollectionsSection: React.FC<CollectionsSectionProps> = ({
  onSelectCollection,
}) => {
  const { collections, photos } = useStudio();

  return (
    <section
      id="collections"
      className="relative py-20 sm:py-28 px-4 sm:px-8 bg-[#06070a] border-t border-white/[0.06]"
    >
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
          <div>
            <div className="inline-flex items-center gap-2 font-mono-tech text-[11px] tracking-[0.22em] text-[#8CFF1A] uppercase mb-3">
              <FolderOpen className="w-3.5 h-3.5" />
              <span>Curated Series // Collections</span>
            </div>
            <h2 className="font-display text-3xl sm:text-5xl font-medium tracking-tight text-white">
              <HybridText text="Signature *Collections*" />
            </h2>
          </div>

          <p className="text-xs sm:text-sm text-[#8B909A] max-w-sm">
            Explore dedicated bodies of work across editorial portraiture, fashion lookbooks, weddings, automotive, and architecture.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {collections.map((col, idx) => {
            const colPhotos = photos.filter(
              (p) => p.collectionId === col.id || p.category === col.name
            );
            const cover = colPhotos[0];

            return (
              <motion.button
                key={col.id}
                type="button"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: idx * 0.05 }}
                onClick={() => onSelectCollection(col.name)}
                data-cursor="OPEN"
                className="group relative text-left rounded-3xl overflow-hidden border border-white/10 hover:border-[#8CFF1A]/55 bg-[#0b0d11] transition-all cursor-pointer"
              >
                <div className="relative h-56 overflow-hidden bg-[#0e1116]">
                  {cover ? (
                    <img
                      src={cover.image}
                      alt={col.name}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <div
                      className="w-full h-full flex flex-col items-center justify-center"
                      style={{
                        backgroundImage:
                          'radial-gradient(rgba(140,255,26,0.12) 1px, transparent 0)',
                        backgroundSize: '18px 18px',
                      }}
                    >
                      <div className="w-12 h-12 rounded-full border border-white/12 bg-white/[0.03] flex items-center justify-center text-white/35 group-hover:border-[#8CFF1A]/50 group-hover:text-[#8CFF1A] transition-colors">
                        <Aperture className="w-5 h-5" />
                      </div>
                      <span className="mt-2.5 font-mono-tech text-[10px] tracking-[0.2em] text-white/35">
                        READY FOR UPLOAD
                      </span>
                    </div>
                  )}

                  <div className="absolute inset-0 bg-gradient-to-t from-[#0b0d11] via-[#0b0d11]/40 to-transparent" />

                  <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
                    <span className="font-mono-tech text-[10px] tracking-[0.18em] px-2.5 py-1 rounded-full bg-black/70 backdrop-blur-md border border-white/12 text-[#8CFF1A]">
                      {col.accentCode}
                    </span>
                    <span className="font-mono-tech text-[10px] tracking-[0.14em] px-2.5 py-1 rounded-full bg-black/70 backdrop-blur-md border border-white/12 text-white/75">
                      {colPhotos.length} {colPhotos.length === 1 ? 'FRAME' : 'FRAMES'}
                    </span>
                  </div>
                </div>

                <div className="p-6 pt-3 flex items-end justify-between gap-4">
                  <div>
                    <h3 className="font-display text-xl font-medium text-white group-hover:text-[#D8FF9C] transition-colors">
                      {col.name}
                    </h3>
                    <p className="mt-1 text-xs text-[#8B909A] line-clamp-2 leading-relaxed">
                      {col.tagline}
                    </p>
                  </div>
                  <span className="w-9 h-9 rounded-full border border-white/12 bg-white/[0.04] flex items-center justify-center text-white/75 group-hover:bg-[#8CFF1A] group-hover:text-black group-hover:border-[#8CFF1A] transition-all shrink-0">
                    <ArrowRight className="w-4 h-4" />
                  </span>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
