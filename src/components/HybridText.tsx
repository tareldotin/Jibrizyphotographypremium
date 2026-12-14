import React, { useState } from 'react';

interface HybridTextProps {
  text: string;
  /**
   * Wrap specific characters or substrings in *asterisks* to render them in pixel-bitmap glyph font,
   * matching the signature hybrid display typography (e.g. "Capture *I*conic Fr*ames*").
   * Hovering a character subtly toggles its bitmap state!
   */
  className?: string;
  interactive?: boolean;
}

interface CharToken {
  char: string;
  isPixel: boolean;
}

function parseHybridTokens(input: string): CharToken[] {
  const tokens: CharToken[] = [];
  let inPixelMode = false;

  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (ch === '*') {
      inPixelMode = !inPixelMode;
      continue;
    }
    tokens.push({ char: ch, isPixel: inPixelMode });
  }
  return tokens;
}

export const HybridText: React.FC<HybridTextProps> = ({
  text,
  className = '',
  interactive = true,
}) => {
  const tokens = parseHybridTokens(text);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  return (
    <span className={`font-display inline-block ${className}`}>
      {tokens.map((token, idx) => {
        if (token.char === ' ') {
          return <span key={idx}> </span>;
        }
        const activePixel =
          interactive && hoveredIdx === idx ? !token.isPixel : token.isPixel;

        return (
          <span
            key={idx}
            onMouseEnter={interactive ? () => setHoveredIdx(idx) : undefined}
            onMouseLeave={interactive ? () => setHoveredIdx(null) : undefined}
            className={`inline-block transition-all duration-200 ${
              activePixel
                ? 'font-pixel text-[1.06em] leading-none text-white drop-shadow-[0_0_14px_rgba(140,255,26,0.22)]'
                : 'font-display'
            }`}
          >
            {token.char}
          </span>
        );
      })}
    </span>
  );
};
