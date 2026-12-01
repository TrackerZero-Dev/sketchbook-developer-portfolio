import { useEffect, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import {
  type InkPoint,
  type InkStroke,
  MAX_INK_CAPACITY,
  useSiteSettings,
} from '../../context/SiteSettingsContext';
import { useTheme } from '../../context/ThemeContext';
import type { ThemeId } from '../../types/portfolio.types';
import { detectCursorVariant } from './CustomInkCursor';

const REFILL_HOLD_MS = 1000;

function buildSmoothInkPath(points: InkPoint[]): string {
  if (points.length === 0) return '';
  if (points.length === 1) {
    return `M ${points[0].x} ${points[0].y} L ${points[0].x + 0.1} ${points[0].y + 0.1}`;
  }
  if (points.length === 2) {
    return `M ${points[0].x} ${points[0].y} L ${points[1].x} ${points[1].y}`;
  }

  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length - 1; i += 1) {
    const midX = (points[i].x + points[i + 1].x) / 2;
    const midY = (points[i].y + points[i + 1].y) / 2;
    d += ` Q ${points[i].x} ${points[i].y} ${midX} ${midY}`;
  }
  const last = points[points.length - 1];
  d += ` L ${last.x} ${last.y}`;
  return d;
}

function computeArcLength(points: InkPoint[]): number {
  let len = 0;
  for (let i = 1; i < points.length; i += 1) {
    len += Math.hypot(
      points[i].x - points[i - 1].x,
      points[i].y - points[i - 1].y
    );
  }
  return len;
}

function trimFromStart(
  points: InkPoint[],
  trimAmount: number
): { points: InkPoint[]; trimmed: number } {
  if (points.length <= 1 || trimAmount <= 0) {
    return { points, trimmed: 0 };
  }

  let remaining = trimAmount;
  let trimmed = 0;
  let startIdx = 0;
  let newFirstPoint: InkPoint | null = null;

  while (remaining > 0 && startIdx < points.length - 1) {
    const p0 = points[startIdx];
    const p1 = points[startIdx + 1];
    const segLen = Math.hypot(p1.x - p0.x, p1.y - p0.y);

    if (segLen <= remaining) {
      remaining -= segLen;
      trimmed += segLen;
      startIdx += 1;
    } else {
      const ratio = remaining / segLen;
      newFirstPoint = {
        x: Math.round((p0.x + (p1.x - p0.x) * ratio) * 100) / 100,
        y: Math.round((p0.y + (p1.y - p0.y) * ratio) * 100) / 100,
      };
      trimmed += remaining;
      remaining = 0;
    }
  }

  if (newFirstPoint) {
    return {
      points: [newFirstPoint, ...points.slice(startIdx + 1)],
      trimmed,
    };
  }

  return {
    points: points.slice(startIdx),
    trimmed,
  };
}

/**
 * Advances the stroke endpoint along a compact, natural curling path
 * toward the cursor nib.
 */
function advanceHeadWithCurl(
  points: InkPoint[],
  cursor: InkPoint,
  step: number,
  curlSign: number
): InkPoint {
  const len = points.length;
  const head = points[len - 1];
  const prev = points[Math.max(0, len - 3)];

  const dx = cursor.x - head.x;
  const dy = cursor.y - head.y;
  const dist = Math.hypot(dx, dy);

  if (dist <= step) {
    return { x: cursor.x, y: cursor.y };
  }

  const toCursorX = dx / dist;
  const toCursorY = dy / dist;

  let tanX = head.x - prev.x;
  let tanY = head.y - prev.y;
  const tanLen = Math.hypot(tanX, tanY);
  if (tanLen > 0.5) {
    tanX /= tanLen;
    tanY /= tanLen;
  } else {
    tanX = toCursorX;
    tanY = toCursorY;
  }

  const perpX = -toCursorY;
  const perpY = toCursorX;

  const swirlStrength = dist > 55 ? Math.min(0.42, (dist - 55) / 380) : 0;

  const desiredX = toCursorX + perpX * swirlStrength * curlSign;
  const desiredY = toCursorY + perpY * swirlStrength * curlSign;
  const desiredLen = Math.hypot(desiredX, desiredY) || 1;

  const steerRate = dist < 110 ? 0.62 : 0.36;
  let dirX = tanX + (desiredX / desiredLen - tanX) * steerRate;
  let dirY = tanY + (desiredY / desiredLen - tanY) * steerRate;
  const dirLen = Math.hypot(dirX, dirY) || 1;
  dirX /= dirLen;
  dirY /= dirLen;

  return {
    x: Math.round((head.x + dirX * step) * 100) / 100,
    y: Math.round((head.y + dirY * step) * 100) / 100,
  };
}

interface ThemeStrokeVisual {
  strokeWidth: number;
  opacity: number;
  haloWidth?: number;
  haloOpacity?: number;
  haloDasharray?: string;
}

function getThemeStrokeVisual(
  themeId: ThemeId,
  isLowInk: boolean
): ThemeStrokeVisual {
  switch (themeId) {
    case 'chalkboard':
      return {
        strokeWidth: isLowInk ? 2.4 : 3.4,
        opacity: 0.84,
        haloWidth: isLowInk ? 4.8 : 6.4,
        haloOpacity: 0.18,
        haloDasharray: '1.5 5 3 4',
      };
    case 'blueprint':
      return {
        strokeWidth: isLowInk ? 1.5 : 2.15,
        opacity: 0.96,
        haloWidth: isLowInk ? 3.8 : 5.2,
        haloOpacity: 0.22,
      };
    case 'dotgrid':
      return {
        strokeWidth: isLowInk ? 1.3 : 1.85,
        opacity: 0.92,
      };
    case 'sketchbook':
    default:
      return {
        strokeWidth: isLowInk ? 1.7 : 2.5,
        opacity: 0.9,
      };
  }
}

export function InkDrawingLayer() {
  const {
    features,
    inkStrokes,
    setInkStrokes,
    addInkStroke,
    remainingInk,
    setRemainingInk,
    setIsDrawing,
    setIsRefilling,
    setHoldProgress,
  } = useSiteSettings();
  const { themeId } = useTheme();
  const prefersReducedMotion = useReducedMotion();

  const [activePoints, setActivePoints] = useState<InkPoint[] | null>(null);
  const [nibTarget, setNibTarget] = useState<InkPoint | null>(null);

  const drawingActiveRef = useRef(false);
  const refillingActiveRef = useRef(false);
  const pendingPressRef = useRef<{
    startPoint: InkPoint;
    downTime: number;
  } | null>(null);
  const holdRafRef = useRef<number | null>(null);

  const pointsRef = useRef<InkPoint[]>([]);
  const strokeCostRef = useRef<number>(0);
  const strokeCounterRef = useRef(0);
  const cursorPageRef = useRef<InkPoint>({ x: 0, y: 0 });
  const siphonRafRef = useRef<number | null>(null);
  const siphonStateRef = useRef<{
    strokeId: string;
    frame: number;
    curlSign: number;
  } | null>(null);

  const remainingInkRef = useRef(remainingInk);
  const inkStrokesRef = useRef<InkStroke[]>(inkStrokes);

  useEffect(() => {
    remainingInkRef.current = remainingInk;
  }, [remainingInk]);

  useEffect(() => {
    inkStrokesRef.current = inkStrokes;
  }, [inkStrokes]);

  const canDraw = features.enableCustomCursor && !prefersReducedMotion;

  useEffect(() => {
    if (!canDraw) {
      drawingActiveRef.current = false;
      refillingActiveRef.current = false;
      pendingPressRef.current = null;
      if (holdRafRef.current) {
        window.cancelAnimationFrame(holdRafRef.current);
        holdRafRef.current = null;
      }
      pointsRef.current = [];
      strokeCostRef.current = 0;
      setActivePoints(null);
      setNibTarget(null);
      setIsDrawing(false);
      setIsRefilling(false);
      setHoldProgress(0);
      document.body.classList.remove('select-none');
      if (siphonRafRef.current) {
        window.cancelAnimationFrame(siphonRafRef.current);
      }
      return;
    }

    const isDesktopPointer = window.matchMedia(
      '(hover: hover) and (pointer: fine)'
    ).matches;
    if (!isDesktopPointer) {
      return;
    }

    const cancelHoldCharge = () => {
      if (holdRafRef.current) {
        window.cancelAnimationFrame(holdRafRef.current);
        holdRafRef.current = null;
      }
      setHoldProgress(0);
    };

    const stopSiphon = () => {
      if (!refillingActiveRef.current) return;
      refillingActiveRef.current = false;
      siphonStateRef.current = null;
      setIsRefilling(false);
      setNibTarget(null);
      document.body.classList.remove('select-none');
      if (siphonRafRef.current) {
        window.cancelAnimationFrame(siphonRafRef.current);
        siphonRafRef.current = null;
      }
    };

    /**
     * Two-stage one-by-one ink refill:
     * 1) Moves the endpoint smoothly along a curling path toward the cursor nib
     *    while trimming the same distance from the start so the line travels
     *    along its own drawn path.
     * 2) Once the endpoint reaches the cursor nib, keeps it pinned at the nib
     *    and feeds the rest of the stroke in from its tail while conserving
     *    exact `inkCost`.
     */
    const runSiphonStep = () => {
      if (!refillingActiveRef.current) return;

      const strokes = inkStrokesRef.current;
      if (strokes.length === 0) {
        stopSiphon();
        return;
      }

      const target = cursorPageRef.current;
      setNibTarget({ ...target });

      const nextStrokes = strokes.slice();
      const activeIdx = nextStrokes.length - 1;
      const activeStroke = {
        ...nextStrokes[activeIdx],
        points: nextStrokes[activeIdx].points.slice(),
      };

      let state = siphonStateRef.current;
      if (!state || state.strokeId !== activeStroke.id) {
        const pts = activeStroke.points;
        const head = pts[pts.length - 1];
        const prev = pts[Math.max(0, pts.length - 3)];
        const cross =
          (head.x - prev.x) * (target.y - head.y) -
          (head.y - prev.y) * (target.x - head.x);
        const curlSign = cross >= 0 ? 1 : -1;

        state = {
          strokeId: activeStroke.id,
          frame: 0,
          curlSign,
        };
        siphonStateRef.current = state;
      }

      state.frame += 1;

      const speed = Math.min(40, 14 + state.frame * 1.2);
      const pts = activeStroke.points;
      const head = pts[pts.length - 1];
      const distToNib = Math.hypot(target.x - head.x, target.y - head.y);

      let recoveredInk = 0;

      if (distToNib > 14) {
        // Stage 1: Advance endpoint toward cursor nib and pull tail along the drawn path
        const nextHead = advanceHeadWithCurl(pts, target, speed, state.curlSign);
        const advancedStep = Math.hypot(
          nextHead.x - head.x,
          nextHead.y - head.y
        );
        const extendedPts = [...pts, nextHead];
        const { points: slidPts } = trimFromStart(extendedPts, advancedStep);

        activeStroke.points = slidPts;
        nextStrokes[activeIdx] = activeStroke;
      } else {
        // Stage 2: Endpoint has reached the cursor nib — absorb remaining line into nib
        const currentLen = computeArcLength(pts);

        if (currentLen <= speed || pts.length <= 2) {
          recoveredInk = activeStroke.inkCost;
          siphonStateRef.current = null;
          nextStrokes.pop();
        } else {
          const { points: remainingPts, trimmed } = trimFromStart(pts, speed);
          remainingPts[remainingPts.length - 1] = {
            x: target.x,
            y: target.y,
          };

          const fractionAbsorbed = Math.min(1, trimmed / currentLen);
          recoveredInk = activeStroke.inkCost * fractionAbsorbed;
          activeStroke.inkCost = Math.max(
            0,
            activeStroke.inkCost - recoveredInk
          );
          activeStroke.points = remainingPts;
          nextStrokes[activeIdx] = activeStroke;
        }
      }

      inkStrokesRef.current = nextStrokes;
      setInkStrokes(nextStrokes);

      if (recoveredInk > 0) {
        const nextInk = Math.min(
          MAX_INK_CAPACITY,
          remainingInkRef.current + recoveredInk
        );
        remainingInkRef.current = nextInk;
        setRemainingInk(nextInk);
      }

      if (nextStrokes.length === 0) {
        stopSiphon();
        return;
      }

      siphonRafRef.current = window.requestAnimationFrame(runSiphonStep);
    };

    const startSiphon = () => {
      if (inkStrokesRef.current.length === 0 || refillingActiveRef.current) {
        return;
      }
      cancelHoldCharge();
      pendingPressRef.current = null;
      drawingActiveRef.current = false;
      setIsDrawing(false);
      siphonStateRef.current = null;
      refillingActiveRef.current = true;
      setIsRefilling(true);
      document.body.classList.add('select-none');
      window.getSelection()?.removeAllRanges();
      siphonRafRef.current = window.requestAnimationFrame(runSiphonStep);
    };

    const tickHoldCharge = () => {
      if (!pendingPressRef.current || refillingActiveRef.current) {
        cancelHoldCharge();
        return;
      }

      const elapsed = performance.now() - pendingPressRef.current.downTime;
      const progress = Math.min(1, elapsed / REFILL_HOLD_MS);
      setHoldProgress(progress);

      if (progress >= 1) {
        if (inkStrokesRef.current.length > 0) {
          startSiphon();
        } else {
          cancelHoldCharge();
        }
        return;
      }

      holdRafRef.current = window.requestAnimationFrame(tickHoldCharge);
    };

    const finishInteraction = () => {
      cancelHoldCharge();
      pendingPressRef.current = null;

      if (refillingActiveRef.current) {
        stopSiphon();
      }

      if (!drawingActiveRef.current) {
        document.body.classList.remove('select-none');
        return;
      }

      drawingActiveRef.current = false;
      setIsDrawing(false);
      document.body.classList.remove('select-none');

      const captured = pointsRef.current;
      const cost = strokeCostRef.current;
      pointsRef.current = [];
      strokeCostRef.current = 0;
      setActivePoints(null);

      if (captured.length >= 2) {
        const first = captured[0];
        const hasTravel = captured.some(
          (pt) => Math.hypot(pt.x - first.x, pt.y - first.y) >= 4
        );
        if (hasTravel && cost > 0) {
          strokeCounterRef.current += 1;
          addInkStroke({
            id: `ink-stroke-${Date.now()}-${strokeCounterRef.current}`,
            points: captured,
            inkCost: cost,
          });
          return;
        }
      }

      if (cost > 0) {
        const refunded = Math.min(
          MAX_INK_CAPACITY,
          remainingInkRef.current + cost
        );
        remainingInkRef.current = refunded;
        setRemainingInk(refunded);
      }
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0 || event.pointerType === 'touch') {
        return;
      }

      cursorPageRef.current = {
        x: Math.round(event.pageX * 10) / 10,
        y: Math.round(event.pageY * 10) / 10,
      };

      const target = event.target instanceof Element ? event.target : null;
      if (!target) return;

      if (target.closest('header, [role="dialog"]')) {
        return;
      }

      if (detectCursorVariant(target) !== 'default') {
        return;
      }

      const startPoint: InkPoint = {
        x: cursorPageRef.current.x,
        y: cursorPageRef.current.y,
      };

      document.body.classList.add('select-none');
      window.getSelection()?.removeAllRanges();
      pendingPressRef.current = {
        startPoint,
        downTime: performance.now(),
      };

      // Require a 1-second stationary hold to initiate ink refill when strokes exist
      if (inkStrokesRef.current.length > 0) {
        cancelHoldCharge();
        holdRafRef.current = window.requestAnimationFrame(tickHoldCharge);
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') {
        return;
      }

      cursorPageRef.current = {
        x: Math.round(event.pageX * 10) / 10,
        y: Math.round(event.pageY * 10) / 10,
      };

      if (refillingActiveRef.current) {
        return;
      }

      if (pendingPressRef.current && !drawingActiveRef.current) {
        const { startPoint } = pendingPressRef.current;
        const dragDist = Math.hypot(
          cursorPageRef.current.x - startPoint.x,
          cursorPageRef.current.y - startPoint.y
        );

        if (dragDist >= 5) {
          cancelHoldCharge();
          pendingPressRef.current = null;

          if (remainingInkRef.current <= 0.5) {
            return;
          }

          drawingActiveRef.current = true;
          setIsDrawing(true);

          const clampedDist = Math.min(dragDist, remainingInkRef.current);
          const ratio = clampedDist / dragDist;
          const firstEnd: InkPoint =
            dragDist > remainingInkRef.current
              ? {
                  x:
                    Math.round(
                      (startPoint.x +
                        (cursorPageRef.current.x - startPoint.x) * ratio) *
                        10
                    ) / 10,
                  y:
                    Math.round(
                      (startPoint.y +
                        (cursorPageRef.current.y - startPoint.y) * ratio) *
                        10
                    ) / 10,
                }
              : cursorPageRef.current;

          pointsRef.current = [startPoint, firstEnd];
          strokeCostRef.current = clampedDist;
          const nextInk = Math.max(0, remainingInkRef.current - clampedDist);
          remainingInkRef.current = nextInk;
          setRemainingInk(nextInk);
          setActivePoints(pointsRef.current);

          if (nextInk <= 0.5) {
            finishInteraction();
          }
        }
        return;
      }

      if (!drawingActiveRef.current) {
        return;
      }

      if (remainingInkRef.current <= 0.5) {
        finishInteraction();
        return;
      }

      const nextPoint = cursorPageRef.current;
      const prev = pointsRef.current[pointsRef.current.length - 1];
      const dist = prev
        ? Math.hypot(nextPoint.x - prev.x, nextPoint.y - prev.y)
        : 0;

      if (!prev || dist >= 2.5) {
        const clampedDist = Math.min(dist, remainingInkRef.current);
        if (prev && dist > remainingInkRef.current) {
          const ratio = clampedDist / dist;
          const finalPt: InkPoint = {
            x: Math.round((prev.x + (nextPoint.x - prev.x) * ratio) * 10) / 10,
            y: Math.round((prev.y + (nextPoint.y - prev.y) * ratio) * 10) / 10,
          };
          pointsRef.current = [...pointsRef.current, finalPt];
        } else {
          pointsRef.current = [...pointsRef.current, nextPoint];
        }

        strokeCostRef.current += clampedDist;
        const nextInk = Math.max(0, remainingInkRef.current - clampedDist);
        remainingInkRef.current = nextInk;
        setRemainingInk(nextInk);
        setActivePoints(pointsRef.current);

        if (nextInk <= 0.5) {
          finishInteraction();
        }
      }
    };

    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', finishInteraction);
    window.addEventListener('pointercancel', finishInteraction);
    window.addEventListener('blur', finishInteraction);

    return () => {
      cancelHoldCharge();
      document.body.classList.remove('select-none');
      setIsDrawing(false);
      setIsRefilling(false);
      if (siphonRafRef.current) {
        window.cancelAnimationFrame(siphonRafRef.current);
      }
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', finishInteraction);
      window.removeEventListener('pointercancel', finishInteraction);
      window.removeEventListener('blur', finishInteraction);
    };
  }, [
    canDraw,
    addInkStroke,
    setInkStrokes,
    setRemainingInk,
    setIsDrawing,
    setIsRefilling,
    setHoldProgress,
  ]);

  const committedPaths = useMemo(
    () =>
      inkStrokes.map((stroke) => ({
        id: stroke.id,
        d: buildSmoothInkPath(stroke.points),
      })),
    [inkStrokes]
  );

  const activePath = useMemo(
    () => (activePoints ? buildSmoothInkPath(activePoints) : ''),
    [activePoints]
  );

  if (committedPaths.length === 0 && !activePath && !nibTarget) {
    return null;
  }

  const normalVisual = getThemeStrokeVisual(themeId, false);
  const activeVisual = getThemeStrokeVisual(themeId, remainingInk < 880);

  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20 h-full w-full overflow-visible"
    >
      {committedPaths.map((stroke, idx) => {
        const isActiveSiphon =
          Boolean(nibTarget) && idx === committedPaths.length - 1;

        return (
          <g key={stroke.id}>
            {normalVisual.haloWidth && (
              <path
                d={stroke.d}
                fill="none"
                stroke="var(--ink-primary)"
                strokeOpacity={normalVisual.haloOpacity}
                strokeWidth={normalVisual.haloWidth}
                strokeDasharray={normalVisual.haloDasharray}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
            <path
              d={stroke.d}
              fill="none"
              stroke="var(--ink-primary)"
              strokeOpacity={isActiveSiphon ? 0.96 : normalVisual.opacity}
              strokeWidth={
                isActiveSiphon
                  ? normalVisual.strokeWidth + 0.25
                  : normalVisual.strokeWidth
              }
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        );
      })}

      {activePath && (
        <g>
          {activeVisual.haloWidth && (
            <path
              d={activePath}
              fill="none"
              stroke="var(--ink-primary)"
              strokeOpacity={activeVisual.haloOpacity}
              strokeWidth={activeVisual.haloWidth}
              strokeDasharray={activeVisual.haloDasharray}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
          <path
            d={activePath}
            fill="none"
            stroke="var(--ink-primary)"
            strokeOpacity={activeVisual.opacity}
            strokeWidth={activeVisual.strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      )}

      {nibTarget && (
        <circle
          cx={nibTarget.x}
          cy={nibTarget.y}
          r="5"
          fill="var(--accent-marker)"
          fillOpacity="0.45"
        />
      )}
    </svg>
  );
}
