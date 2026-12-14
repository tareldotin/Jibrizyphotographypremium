import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { STUDIO_PROCESS } from '../data/photos';
import { HybridText } from './HybridText';

export const StudioProcess: React.FC = () => {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 75%', 'end 60%'],
  });

  const lineScaleY = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section
      id="process"
      ref={sectionRef}
      className="relative py-24 sm:py-32 px-4 sm:px-8 bg-[#060709] border-t border-white/8"
    >
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-16 sm:mb-20">
          <div className="inline-flex items-center gap-2 font-mono-tech text-[11px] tracking-[0.22em] text-[#8CFF1A] uppercase mb-3">
            <span className="w-2 h-[1px] bg-[#8CFF1A]" />
            <span>Production Pipeline</span>
            <span className="w-2 h-[1px] bg-[#8CFF1A]" />
          </div>
          <h2 className="font-display text-3xl sm:text-5xl font-medium tracking-tight text-white">
            <HybridText text="Engineered for *Seamless* Execution" />
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#8B909A] max-w-lg mx-auto">
            From pre-light schematic diagrams to encrypted 16-bit master delivery, every phase runs with cinema-grade precision.
          </p>
        </div>

        <div className="relative">
          {/* Background vertical rail */}
          <div className="hidden md:block absolute left-1/2 top-0 bottom-0 -translate-x-1/2 w-[1px] bg-white/10" />

          {/* Animated Scroll-Linked Acid Green Laser Progress Beam */}
          <motion.div
            style={{ scaleY: lineScaleY, originY: 0 }}
            className="hidden md:block absolute left-1/2 top-0 bottom-0 -translate-x-1/2 w-[2px] bg-gradient-to-b from-[#8CFF1A] via-[#DCFFB0] to-[#8CFF1A] shadow-[0_0_16px_#8CFF1A]"
          />

          <div className="space-y-10 md:space-y-16">
            {STUDIO_PROCESS.map((item, idx) => {
              const isLeft = idx % 2 === 0;
              return (
                <motion.div
                  key={item.step}
                  initial={{ opacity: 0, y: 28 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.35 }}
                  transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                  className={`relative grid grid-cols-1 md:grid-cols-2 gap-6 items-center ${
                    isLeft ? '' : 'md:text-left'
                  }`}
                >
                  {/* Node indicator dot on timeline */}
                  <div className="hidden md:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#060709] border border-[#8CFF1A]/55 items-center justify-center z-10 shadow-[0_0_20px_rgba(140,255,26,0.28)]">
                    <span className="font-mono-tech text-xs font-medium text-[#D8FF9C]">
                      {item.step}
                    </span>
                  </div>

                  {/* Card Slot */}
                  <div
                    className={`${
                      isLeft ? 'md:pr-14' : 'md:col-start-2 md:pl-14'
                    }`}
                  >
                    <div className="group p-6 sm:p-7 rounded-2xl bg-[#0b0d11] border border-white/10 hover:border-[#8CFF1A]/45 transition-all duration-300 shadow-[0_18px_50px_rgba(0,0,0,0.6)]">
                      <div className="flex items-center justify-between gap-3 mb-3">
                        <span className="font-mono-tech text-[10px] tracking-[0.2em] text-[#8CFF1A]">
                          {item.step} // {item.tag}
                        </span>
                        <span className="font-mono-tech text-[10px] px-2.5 py-0.5 rounded-full bg-white/[0.04] border border-white/10 text-white/60">
                          {item.duration}
                        </span>
                      </div>
                      <h3 className="font-display text-xl font-medium text-white tracking-tight">
                        {item.title}
                      </h3>
                      <p className="mt-2.5 text-sm text-[#8B909A] leading-relaxed">
                        {item.detail}
                      </p>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
