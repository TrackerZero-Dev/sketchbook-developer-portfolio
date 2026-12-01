import { useEffect, useRef, useState } from 'react';
import {
  buildSeededMarginaliaDoodle,
  createSeededRng,
  type MarginaliaDoodleKind,
} from '../utils/sketchPath';

export type MarginaliaPlacement =
  | 'top-whitespace'
  | 'bottom-whitespace'
  | 'outer-start'
  | 'outer-end';

export interface MarginaliaItem {
  id: string;
  slotIndex: number;
  kind: MarginaliaDoodleKind;
  paths: string[];
  thought?: string;
  placement: MarginaliaPlacement;
  horizontalPercent: number;
  verticalPercent: number;
  rotationDeg: number;
  scale: number;
  useMarkerAccent: boolean;
  parallaxDirection: 1 | -1;
}

interface UseScrollMarginaliaOptions {
  sectionId: string;
  containerRef: React.RefObject<HTMLElement | null>;
  thoughts: string[];
  checkpoints?: number[];
}

const DOODLE_KINDS: MarginaliaDoodleKind[] = [
  'pulse-wave',
  'gamepad',
  'calc-grid',
  'pen-nib',
  'code-brackets',
  'starburst',
];

function createSpawnedItem(
  sectionId: string,
  slotIndex: number,
  scrollBucket: number,
  viewportWidth: number,
  thoughts: string[]
): MarginaliaItem {
  const seed = `${sectionId}-marginalia-${slotIndex}-scroll-${scrollBucket}`;
  const rand = createSeededRng(seed);

  const kind = DOODLE_KINDS[Math.floor(rand() * DOODLE_KINDS.length)];
  const paths = buildSeededMarginaliaDoodle(`${seed}-paths`, kind);

  const canUseOuterEnd = viewportWidth >= 1420;
  let placement: MarginaliaPlacement;

  if (canUseOuterEnd && slotIndex === 1 && rand() > 0.35) {
    placement = 'outer-end';
  } else {
    placement = slotIndex % 2 === 0 ? 'top-whitespace' : 'bottom-whitespace';
  }

  // Keep top-whitespace clear of left-aligned section titles & right marginNote
  const horizontalPercent =
    placement === 'top-whitespace'
      ? Math.round(50 + rand() * 24)
      : Math.round(12 + rand() * 56);

  const verticalPercent = Math.round(18 + rand() * 64);
  const rotationDeg = Math.round((rand() - 0.5) * 14 * 10) / 10;
  const scale = Math.round((0.88 + rand() * 0.24) * 100) / 100;
  const useMarkerAccent = rand() > 0.58;
  const parallaxDirection: 1 | -1 = rand() > 0.5 ? 1 : -1;

  const includeThought = thoughts.length > 0 && rand() > 0.28;
  const thought = includeThought
    ? thoughts[Math.floor(rand() * thoughts.length)]
    : undefined;

  return {
    id: `${seed}-item`,
    slotIndex,
    kind,
    paths,
    thought,
    placement,
    horizontalPercent,
    verticalPercent,
    rotationDeg,
    scale,
    useMarkerAccent,
    parallaxDirection,
  };
}

export function useScrollMarginalia({
  sectionId,
  containerRef,
  thoughts,
  checkpoints = [0.06, 0.52],
}: UseScrollMarginaliaOptions) {
  const [items, setItems] = useState<MarginaliaItem[]>([]);
  const [scrollProgress, setScrollProgress] = useState(0);

  const spawnedSlotsRef = useRef<Map<number, MarginaliaItem>>(new Map());
  const thoughtsRef = useRef(thoughts);
  const checkpointsKey = checkpoints.join(',');

  useEffect(() => {
    thoughtsRef.current = thoughts;
  }, [thoughts]);

  useEffect(() => {
    const checkpointList = checkpointsKey
      .split(',')
      .map((n) => Number(n))
      .filter((n) => !Number.isNaN(n));

    let rafId: number | null = null;

    const evaluate = () => {
      rafId = null;
      const el = containerRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const vw = window.innerWidth || 1280;

      // Normalized progress of section moving through viewport
      const rawProgress = (vh * 0.88 - rect.top) / (rect.height + vh * 0.45);
      const clamped = Math.max(0, Math.min(1, rawProgress));
      setScrollProgress(clamped);

      if (rect.top < vh * 0.94 && rect.bottom > vh * 0.06) {
        let added = false;
        const scrollBucket = Math.max(0, Math.round(window.scrollY / 24));

        checkpointList.forEach((threshold, slotIdx) => {
          if (clamped >= threshold && !spawnedSlotsRef.current.has(slotIdx)) {
            const item = createSpawnedItem(
              sectionId,
              slotIdx,
              scrollBucket,
              vw,
              thoughtsRef.current
            );
            spawnedSlotsRef.current.set(slotIdx, item);
            added = true;
          }
        });

        if (added) {
          setItems(
            Array.from(spawnedSlotsRef.current.values()).sort(
              (a, b) => a.slotIndex - b.slotIndex
            )
          );
        }
      }
    };

    const scheduleEval = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(evaluate);
    };

    evaluate();
    window.addEventListener('scroll', scheduleEval, { passive: true });
    window.addEventListener('resize', scheduleEval, { passive: true });

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener('scroll', scheduleEval);
      window.removeEventListener('resize', scheduleEval);
    };
  }, [sectionId, containerRef, checkpointsKey]);

  return { items, scrollProgress };
}
