/**
 * Deterministic seeded PRNG + SVG hand-drawn path builders.
 * Produces identical paths for the same seed so borders never flicker on re-renders.
 */

export function hashSeed(seed: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < seed.length; i += 1) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function createSeededRng(seed: string): () => number {
  let state = hashSeed(seed) || 1;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function round(n: number): number {
  return Math.round(n * 100) / 100;
}

/**
 * Generates a closed hand-drawn rectangular outline in normalized viewBox coordinates.
 */
export function buildSeededSketchRectPath(
  seed: string,
  width = 400,
  height = 280,
  padding = 5,
  roughness = 2.2
): string {
  const rand = createSeededRng(seed);
  const jitter = () => (rand() - 0.5) * roughness * 2;

  const x0 = padding + jitter() * 0.4;
  const y0 = padding + jitter() * 0.4;
  const x1 = width - padding + jitter() * 0.4;
  const y1 = height - padding + jitter() * 0.4;

  const topMidX = (x0 + x1) / 2 + jitter() * 1.4;
  const topMidY = y0 + jitter() * 0.9;

  const rightMidX = x1 + jitter() * 0.9;
  const rightMidY = (y0 + y1) / 2 + jitter() * 1.4;

  const bottomMidX = (x0 + x1) / 2 + jitter() * 1.4;
  const bottomMidY = y1 + jitter() * 0.9;

  const leftMidX = x0 + jitter() * 0.9;
  const leftMidY = (y0 + y1) / 2 + jitter() * 1.4;

  return [
    `M ${round(x0)} ${round(y0)}`,
    `Q ${round(topMidX)} ${round(topMidY)} ${round(x1)} ${round(y0 + jitter() * 0.5)}`,
    `Q ${round(rightMidX)} ${round(rightMidY)} ${round(x1 + jitter() * 0.5)} ${round(y1)}`,
    `Q ${round(bottomMidX)} ${round(bottomMidY)} ${round(x0)} ${round(y1 + jitter() * 0.5)}`,
    `Q ${round(leftMidX)} ${round(leftMidY)} ${round(x0)} ${round(y0)}`,
    'Z',
  ].join(' ');
}

/**
 * Generates a second subtle double-stroke pass for authentic pen sketch texture.
 */
export function buildSeededSecondaryStroke(
  seed: string,
  width = 400,
  height = 280,
  padding = 6.5
): string {
  return buildSeededSketchRectPath(`${seed}-pass2`, width, height, padding, 1.8);
}

/**
 * Generates a seeded hand-drawn horizontal underline or highlight sweep path.
 */
export function buildSeededUnderlinePath(
  seed: string,
  width = 240,
  y = 14,
  variance = 3.2
): string {
  const rand = createSeededRng(seed);
  const j = () => (rand() - 0.5) * variance * 2;
  const xStart = 3 + rand() * 3;
  const xEnd = width - 3 - rand() * 3;
  const mid1X = width * 0.33;
  const mid2X = width * 0.68;

  return `M ${round(xStart)} ${round(y + j() * 0.5)} C ${round(mid1X)} ${round(y + j())}, ${round(mid2X)} ${round(y + j())}, ${round(xEnd)} ${round(y + j() * 0.5)}`;
}

/**
 * Generates a seeded hand-drawn oval loop around a phrase.
 */
export function buildSeededCircleLoopPath(
  seed: string,
  width = 200,
  height = 56
): string {
  const rand = createSeededRng(seed);
  const j = (amp: number) => (rand() - 0.5) * amp * 2;
  const cx = width / 2;
  const cy = height / 2;
  const rx = width / 2 - 5;
  const ry = height / 2 - 5;

  return [
    `M ${round(cx - rx * 0.85)} ${round(cy - ry * 0.35 + j(2))}`,
    `C ${round(cx - rx * 0.4)} ${round(cy - ry * 1.12 + j(2))}, ${round(cx + rx * 0.65)} ${round(cy - ry * 1.05 + j(2))}, ${round(cx + rx * 0.96)} ${round(cy - ry * 0.1 + j(2))}`,
    `C ${round(cx + rx * 1.04)} ${round(cy + ry * 0.85 + j(2))}, ${round(cx - rx * 0.2)} ${round(cy + ry * 1.08 + j(2))}, ${round(cx - rx * 0.92)} ${round(cy + ry * 0.25 + j(2))}`,
    `C ${round(cx - rx * 1.02)} ${round(cy - ry * 0.3 + j(2))}, ${round(cx - rx * 0.65)} ${round(cy - ry * 0.72 + j(2))}, ${round(cx - rx * 0.35)} ${round(cy - ry * 0.76 + j(2))}`,
  ].join(' ');
}

export type MarginaliaDoodleKind =
  | 'pulse-wave'
  | 'gamepad'
  | 'calc-grid'
  | 'pen-nib'
  | 'code-brackets'
  | 'starburst'
  | 'bar-chart'
  | 'coin-stack'
  | 'pixel-heart'
  | 'ink-bottle'
  | 'sparkles';

/**
 * Generates deterministic hand-drawn SVG path strokes for small margin doodles
 * in a 44x44 normalized viewBox, aligned with portfolio projects.
 */
export function buildSeededMarginaliaDoodle(
  seed: string,
  kind: MarginaliaDoodleKind
): string[] {
  const rand = createSeededRng(seed);
  const j = (amp = 1.2) => round((rand() - 0.5) * amp * 2);

  switch (kind) {
    case 'pulse-wave': {
      // EKG / visitor pulse curve inside a loose badge outline (Profile Pulse)
      return [
        `M ${round(5 + j(0.7))} ${round(24 + j(0.8))} L ${round(13 + j(0.6))} ${round(24 + j(0.6))} L ${round(17 + j(0.6))} ${round(12 + j(0.8))} L ${round(23 + j(0.6))} ${round(33 + j(0.8))} L ${round(28 + j(0.6))} ${round(19 + j(0.7))} L ${round(32 + j(0.6))} ${round(24 + j(0.6))} L ${round(39 + j(0.7))} ${round(24 + j(0.8))}`,
        `M ${round(7 + j(0.6))} ${round(9 + j(0.6))} Q ${round(22 + j(1))} ${round(6 + j(0.6))} ${round(37 + j(0.6))} ${round(9 + j(0.6))}`,
      ];
    }

    case 'bar-chart': {
      // Rising analytics bar chart (Profile Pulse / Data Analytics)
      return [
        `M ${round(7 + j(0.6))} ${round(35 + j(0.6))} L ${round(37 + j(0.6))} ${round(35 + j(0.6))}`,
        `M ${round(11 + j(0.5))} ${round(35 + j(0.5))} L ${round(11 + j(0.5))} ${round(24 + j(0.6))} L ${round(16 + j(0.5))} ${round(24 + j(0.6))} L ${round(16 + j(0.5))} ${round(35 + j(0.5))}`,
        `M ${round(20 + j(0.5))} ${round(35 + j(0.5))} L ${round(20 + j(0.5))} ${round(17 + j(0.6))} L ${round(25 + j(0.5))} ${round(17 + j(0.6))} L ${round(25 + j(0.5))} ${round(35 + j(0.5))}`,
        `M ${round(29 + j(0.5))} ${round(35 + j(0.5))} L ${round(29 + j(0.5))} ${round(10 + j(0.6))} L ${round(34 + j(0.5))} ${round(10 + j(0.6))} L ${round(34 + j(0.5))} ${round(35 + j(0.5))}`,
      ];
    }

    case 'gamepad': {
      // Retro arcade controller / D-pad + buttons (Retro Arcade Board)
      return [
        `M ${round(8 + j(0.8))} ${round(15 + j(0.8))} Q ${round(22 + j(1))} ${round(12 + j(0.8))} ${round(36 + j(0.8))} ${round(15 + j(0.8))} Q ${round(39 + j(0.7))} ${round(23 + j(0.8))} ${round(36 + j(0.8))} ${round(30 + j(0.8))} Q ${round(22 + j(1))} ${round(32 + j(0.8))} ${round(8 + j(0.8))} ${round(30 + j(0.8))} Q ${round(5 + j(0.7))} ${round(23 + j(0.8))} ${round(8 + j(0.8))} ${round(15 + j(0.8))} Z`,
        `M ${round(14 + j(0.5))} ${round(19 + j(0.5))} L ${round(14 + j(0.5))} ${round(26 + j(0.5))} M ${round(11 + j(0.5))} ${round(22.5 + j(0.5))} L ${round(17 + j(0.5))} ${round(22.5 + j(0.5))}`,
        `M ${round(27 + j(0.5))} ${round(24 + j(0.5))} L ${round(29 + j(0.5))} ${round(24 + j(0.5))} M ${round(31 + j(0.5))} ${round(20.5 + j(0.5))} L ${round(33 + j(0.5))} ${round(20.5 + j(0.5))}`,
      ];
    }

    case 'pixel-heart': {
      // Stepped retro arcade heart (Retro Arcade Board)
      return [
        `M ${round(22 + j(0.5))} ${round(34 + j(0.6))} L ${round(10 + j(0.6))} ${round(22 + j(0.6))} L ${round(10 + j(0.6))} ${round(14 + j(0.6))} L ${round(16 + j(0.5))} ${round(10 + j(0.6))} L ${round(22 + j(0.5))} ${round(15 + j(0.6))} L ${round(28 + j(0.5))} ${round(10 + j(0.6))} L ${round(34 + j(0.6))} ${round(14 + j(0.6))} L ${round(34 + j(0.6))} ${round(22 + j(0.6))} Z`,
        `M ${round(15 + j(0.4))} ${round(15 + j(0.4))} L ${round(15 + j(0.4))} ${round(18 + j(0.4))}`,
      ];
    }

    case 'calc-grid': {
      // Multiplier x2 / pocket calculator card (SSC Companion)
      return [
        `M ${round(11 + j(0.8))} ${round(8 + j(0.8))} L ${round(33 + j(0.8))} ${round(8 + j(0.8))} L ${round(33 + j(0.8))} ${round(36 + j(0.8))} L ${round(11 + j(0.8))} ${round(36 + j(0.8))} Z`,
        `M ${round(15 + j(0.5))} ${round(14 + j(0.5))} L ${round(29 + j(0.5))} ${round(14 + j(0.5))}`,
        `M ${round(15 + j(0.5))} ${round(21 + j(0.5))} L ${round(21 + j(0.5))} ${round(27 + j(0.5))} M ${round(21 + j(0.5))} ${round(21 + j(0.5))} L ${round(15 + j(0.5))} ${round(27 + j(0.5))}`,
        `M ${round(25 + j(0.5))} ${round(22 + j(0.5))} L ${round(29 + j(0.5))} ${round(22 + j(0.5))} M ${round(25 + j(0.5))} ${round(26 + j(0.5))} L ${round(29 + j(0.5))} ${round(26 + j(0.5))}`,
      ];
    }

    case 'coin-stack': {
      // Stacked game coin + shine mark (SSC Companion)
      return [
        `M ${round(12 + j(0.5))} ${round(22 + j(0.6))} C ${round(12 + j(0.5))} ${round(12 + j(0.5))}, ${round(32 + j(0.5))} ${round(12 + j(0.5))}, ${round(32 + j(0.5))} ${round(22 + j(0.6))} C ${round(32 + j(0.5))} ${round(32 + j(0.5))}, ${round(12 + j(0.5))} ${round(32 + j(0.5))}, ${round(12 + j(0.5))} ${round(22 + j(0.6))} Z`,
        `M ${round(22 + j(0.4))} ${round(17 + j(0.4))} L ${round(22 + j(0.4))} ${round(27 + j(0.4))}`,
        `M ${round(10 + j(0.5))} ${round(31 + j(0.5))} Q ${round(22 + j(0.6))} ${round(36 + j(0.5))} ${round(34 + j(0.5))} ${round(31 + j(0.5))}`,
      ];
    }

    case 'pen-nib': {
      // Fountain pen nib + ink stroke (Sketchbook Portfolio)
      return [
        `M ${round(22 + j(0.6))} ${round(7 + j(0.6))} L ${round(12 + j(0.8))} ${round(24 + j(0.8))} L ${round(17 + j(0.6))} ${round(35 + j(0.8))} L ${round(27 + j(0.6))} ${round(35 + j(0.8))} L ${round(32 + j(0.8))} ${round(24 + j(0.8))} Z`,
        `M ${round(22 + j(0.5))} ${round(7 + j(0.5))} L ${round(22 + j(0.5))} ${round(22 + j(0.5))}`,
        `M ${round(19.5 + j(0.4))} ${round(23 + j(0.4))} Q ${round(22 + j(0.4))} ${round(25.5 + j(0.4))} ${round(24.5 + j(0.4))} ${round(23 + j(0.4))}`,
      ];
    }

    case 'ink-bottle': {
      // Sketchbook inkwell bottle (Sketchbook Portfolio)
      return [
        `M ${round(17 + j(0.5))} ${round(9 + j(0.5))} L ${round(27 + j(0.5))} ${round(9 + j(0.5))} L ${round(27 + j(0.5))} ${round(15 + j(0.5))} L ${round(34 + j(0.7))} ${round(21 + j(0.7))} L ${round(32 + j(0.6))} ${round(35 + j(0.6))} L ${round(12 + j(0.6))} ${round(35 + j(0.6))} L ${round(10 + j(0.7))} ${round(21 + j(0.7))} L ${round(17 + j(0.5))} ${round(15 + j(0.5))} Z`,
        `M ${round(13 + j(0.4))} ${round(26 + j(0.5))} Q ${round(22 + j(0.5))} ${round(28 + j(0.5))} ${round(31 + j(0.4))} ${round(26 + j(0.5))}`,
      ];
    }

    case 'sparkles': {
      // Three hand-drawn 4-point sparkles
      return [
        `M 20 8 Q 20 17 29 17 Q 20 17 20 26 Q 20 17 11 17 Q 20 17 20 8 Z`,
        `M 33 25 Q 33 30 38 30 Q 33 30 33 35 Q 33 30 28 30 Q 33 30 33 25 Z`,
        `M 11 29 L 11 35 M 8 32 L 14 32`,
      ];
    }

    case 'code-brackets': {
      return [
        `M ${round(17 + j(1))} ${round(11 + j(1))} Q ${round(9 + j(1))} ${round(22 + j(1))} ${round(17 + j(1))} ${round(33 + j(1))}`,
        `M ${round(27 + j(1))} ${round(11 + j(1))} Q ${round(35 + j(1))} ${round(22 + j(1))} ${round(27 + j(1))} ${round(33 + j(1))}`,
        `M ${round(24 + j(0.8))} ${round(14 + j(0.8))} L ${round(20 + j(0.8))} ${round(30 + j(0.8))}`,
      ];
    }

    case 'starburst':
    default: {
      const cx = 22 + j(1);
      const cy = 22 + j(1);
      const rays: string[] = [];
      for (let i = 0; i < 6; i += 1) {
        const angle = (i / 6) * Math.PI * 2 + (rand() - 0.5) * 0.2;
        const r = 11 + rand() * 5;
        const x1 = round(cx + Math.cos(angle) * 3);
        const y1 = round(cy + Math.sin(angle) * 3);
        const x2 = round(cx + Math.cos(angle) * r);
        const y2 = round(cy + Math.sin(angle) * r);
        rays.push(
          `M ${x1} ${y1} Q ${round((x1 + x2) / 2 + j(1.2))} ${round((y1 + y2) / 2 + j(1.2))} ${x2} ${y2}`
        );
      }
      return rays;
    }
  }
}

