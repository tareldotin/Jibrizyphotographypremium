import React, { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

export const StudioCursor: React.FC = () => {
  const [enabled] = useState(() =>
    typeof window !== 'undefined' &&
    window.matchMedia('(pointer: fine)').matches
  );
  const [cursorLabel, setCursorLabel] = useState<string | null>(null);
  const [isPressed, setIsPressed] = useState(false);

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  const smoothX = useSpring(mouseX, { damping: 28, stiffness: 360, mass: 0.4 });
  const smoothY = useSpring(mouseY, { damping: 28, stiffness: 360, mass: 0.4 });

  useEffect(() => {
    if (!enabled) return;

    const onMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      const target = (e.target as HTMLElement | null)?.closest('[data-cursor]');
      setCursorLabel(target ? target.getAttribute('data-cursor') : null);
    };

    const onDown = () => setIsPressed(true);
    const onUp = () => setIsPressed(false);

    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('mousedown', onDown);
    window.addEventListener('mouseup', onUp);

    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('mouseup', onUp);
    };
  }, [enabled, mouseX, mouseY]);

  if (!enabled) return null;

  return (
    <motion.div
      style={{
        x: smoothX,
        y: smoothY,
      }}
      className="fixed top-0 left-0 z-[90] pointer-events-none -translate-x-1/2 -translate-y-1/2 hidden lg:flex items-center justify-center"
    >
      <motion.div
        animate={{
          width: cursorLabel ? 68 : isPressed ? 18 : 28,
          height: cursorLabel ? 28 : isPressed ? 18 : 28,
          borderColor: cursorLabel ? 'rgba(140, 255, 26, 0.9)' : 'rgba(255, 255, 255, 0.32)',
          backgroundColor: cursorLabel ? 'rgba(10, 14, 10, 0.88)' : 'rgba(140, 255, 26, 0.04)',
        }}
        transition={{ duration: 0.18 }}
        className="rounded-full border backdrop-blur-sm flex items-center justify-center shadow-[0_0_18px_rgba(140,255,26,0.2)]"
      >
        {cursorLabel ? (
          <span className="font-mono-tech text-[9px] font-medium tracking-[0.16em] text-[#D8FF9C]">
            {cursorLabel}
          </span>
        ) : (
          <span className="w-1 h-1 rounded-full bg-[#8CFF1A] shadow-[0_0_8px_#8CFF1A]" />
        )}
      </motion.div>
    </motion.div>
  );
};
