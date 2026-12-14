// Generates a crisp 45-degree editorial halftone dot-matrix monochrome texture
// matching darkroom/contact-sheet film prints using HTML5 Canvas.

const halftoneCache = new Map<string, string>();
const pendingPromises = new Map<string, Promise<string>>();

export function generateHalftoneDataUrl(imageSrc: string): Promise<string> {
  const cached = halftoneCache.get(imageSrc);
  if (cached) return Promise.resolve(cached);

  const pending = pendingPromises.get(imageSrc);
  if (pending) return pending;

  const promise = new Promise<string>((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const targetWidth = 420;
        const aspect = img.naturalHeight && img.naturalWidth
          ? img.naturalHeight / img.naturalWidth
          : 4 / 3;
        const targetHeight = Math.round(targetWidth * aspect);

        // Source sample canvas
        const sampleCanvas = document.createElement('canvas');
        sampleCanvas.width = targetWidth;
        sampleCanvas.height = targetHeight;
        const sCtx = sampleCanvas.getContext('2d', { willReadFrequently: true });
        if (!sCtx) {
          resolve(imageSrc);
          return;
        }
        sCtx.drawImage(img, 0, 0, targetWidth, targetHeight);
        const pixels = sCtx.getImageData(0, 0, targetWidth, targetHeight).data;

        // Output halftone canvas
        const outCanvas = document.createElement('canvas');
        outCanvas.width = targetWidth;
        outCanvas.height = targetHeight;
        const oCtx = outCanvas.getContext('2d');
        if (!oCtx) {
          resolve(imageSrc);
          return;
        }

        // Cool metallic darkroom contact-sheet paper base
        oCtx.fillStyle = '#dadde2';
        oCtx.fillRect(0, 0, targetWidth, targetHeight);
        oCtx.fillStyle = '#090a0d';

        // 45-degree rotated halftone dot grid
        const spacing = 4.6;
        const angle = Math.PI / 4;
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);
        const maxRadius = spacing * 0.68;

        const diag = Math.hypot(targetWidth, targetHeight);
        const cx = targetWidth / 2;
        const cy = targetHeight / 2;

        for (let gy = -diag / 2; gy < diag / 2; gy += spacing) {
          for (let gx = -diag / 2; gx < diag / 2; gx += spacing) {
            const px = Math.round(cx + gx * cos - gy * sin);
            const py = Math.round(cy + gx * sin + gy * cos);

            if (px < 0 || px >= targetWidth || py < 0 || py >= targetHeight) {
              continue;
            }

            const idx = (py * targetWidth + px) * 4;
            const r = pixels[idx];
            const g = pixels[idx + 1];
            const b = pixels[idx + 2];

            // Perceptual luminance 0..1
            let luma = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
            // Subtle S-curve contrast punch for crisp graphic halftone dots
            luma = Math.min(1, Math.max(0, (luma - 0.5) * 1.28 + 0.5));

            const darkness = 1 - luma;
            const radius = darkness * maxRadius;

            if (radius > 0.35) {
              oCtx.beginPath();
              oCtx.arc(px, py, radius, 0, Math.PI * 2);
              oCtx.fill();
            }
          }
        }

        const dataUrl = outCanvas.toDataURL('image/jpeg', 0.88);
        halftoneCache.set(imageSrc, dataUrl);
        resolve(dataUrl);
      } catch {
        resolve(imageSrc);
      }
    };
    img.onerror = () => resolve(imageSrc);
    img.src = imageSrc;
  });

  pendingPromises.set(imageSrc, promise);
  return promise;
}
