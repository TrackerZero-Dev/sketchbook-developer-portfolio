import { useEffect, useState } from 'react';

let cachedGrainDataUrl: string | null = null;

function getOrCreateGrainTile(): string | null {
  if (cachedGrainDataUrl) return cachedGrainDataUrl;
  if (typeof document === 'undefined') return null;

  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const imageData = ctx.createImageData(size, size);
  const data = imageData.data;

  // Deterministic LCG noise so grain tile is crisp and fast
  let seed = 1337;
  for (let i = 0; i < data.length; i += 4) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const val = (seed >>> 24) & 0xff;
    data[i] = val;
    data[i + 1] = val;
    data[i + 2] = val;
    data[i + 3] = 26;
  }

  ctx.putImageData(imageData, 0, 0);
  cachedGrainDataUrl = canvas.toDataURL('image/png');
  return cachedGrainDataUrl;
}

export function PaperGrainOverlay() {
  const [tileUrl, setTileUrl] = useState<string | null>(() => cachedGrainDataUrl);

  useEffect(() => {
    if (!tileUrl) {
      setTileUrl(getOrCreateGrainTile());
    }
  }, [tileUrl]);

  if (!tileUrl) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40 opacity-35"
      style={{
        backgroundImage: `url(${tileUrl})`,
        backgroundRepeat: 'repeat',
        backgroundSize: '128px 128px',
      }}
    />
  );
}
