import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

export const ApertureIntro: React.FC = () => {
  const [visible, setVisible] = useState(true);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const start = performance.now();
    const duration = 850;
    let raf = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(100, Math.round((elapsed / duration) * 100));
      setProgress(pct);
      if (elapsed < duration) {
        raf = requestAnimationFrame(tick);
      } else {
        setTimeout(() => setVisible(false), 180);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } }}
          className="fixed inset-0 z-[100] bg-[#050507] flex flex-col items-center justify-center pointer-events-none"
        >
          {/* Central optical laser crosshair */}
          <div className="relative flex flex-col items-center">
            <motion.div
              initial={{ scaleY: 0 }}
              animate={{ scaleY: 1 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="w-[2px] h-28 bg-gradient-to-b from-transparent via-[#8CFF1A] to-transparent shadow-[0_0_24px_#8CFF1A]"
            />

            <div className="mt-5 font-mono-tech text-[11px] tracking-[0.28em] text-white/75 flex items-center gap-3">
              <span>CALIBRATING OPTICS</span>
              <span className="text-[#8CFF1A] w-9 text-right">{progress}%</span>
            </div>

            <div className="mt-3 w-44 h-[1px] bg-white/10 overflow-hidden rounded-full">
              <div
                style={{ width: `${progress}%` }}
                className="h-full bg-[#8CFF1A] shadow-[0_0_12px_#8CFF1A]"
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
