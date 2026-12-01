import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import { createSeededRng } from '../../utils/sketchPath';

export type CursorVariant = 'default' | 'pointer' | 'text' | 'disabled';

interface InkSplatter {
  id: number;
  x: number;
  y: number;
  isPointer: boolean;
  isDry: boolean;
  blotPath: string;
  droplets: Array<{ dx: number; dy: number; r: number }>;
}

function buildOrganicSplatter(seed: string, radius: number) {
  const rand = createSeededRng(seed);
  const numPts = 18;
  const pts: Array<{ x: number; y: number }> = [];

  for (let i = 0; i < numPts; i += 1) {
    const angle = (i / numPts) * Math.PI * 2;
    const lobe = 0.62 + rand() * 0.68;
    const r = radius * lobe;
    pts.push({
      x: Math.round(Math.cos(angle) * r * 10) / 10,
      y: Math.round(Math.sin(angle) * r * 10) / 10,
    });
  }

  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 0; i < numPts; i += 1) {
    const p1 = pts[i];
    const p2 = pts[(i + 1) % numPts];
    const midX = (p1.x + p2.x) / 2;
    const midY = (p1.y + p2.y) / 2;
    d += ` Q ${p1.x} ${p1.y} ${midX} ${midY}`;
  }
  d += ' Z';

  const droplets = Array.from({ length: 5 }, () => {
    const angle = rand() * Math.PI * 2;
    const dist = radius * (1.25 + rand() * 1.15);
    return {
      dx: Math.round(Math.cos(angle) * dist * 10) / 10,
      dy: Math.round(Math.sin(angle) * dist * 10) / 10,
      r: Math.round((1.1 + rand() * 1.6) * 10) / 10,
    };
  });

  return { blotPath: d, droplets };
}

export function detectCursorVariant(target: EventTarget | null): CursorVariant {
  if (!(target instanceof Element)) {
    return 'default';
  }

  const disabledEl = target.closest(
    ':disabled, [aria-disabled="true"], [data-cursor="disabled"]'
  );
  if (disabledEl) {
    return 'disabled';
  }

  const textEl = target.closest(
    'input:not([type="button"]):not([type="submit"]):not([type="reset"]):not([type="checkbox"]):not([type="radio"]), textarea, [contenteditable="true"], [data-cursor="text"]'
  );
  if (textEl) {
    return 'text';
  }

  const interactiveEl = target.closest(
    'a[href], button, [role="button"], [role="tab"], [role="switch"], label[for], select, summary, [data-cursor="pointer"]'
  );
  if (interactiveEl) {
    return 'pointer';
  }

  return 'default';
}

export function CustomInkCursor() {
  const {
    features,
    isDrawing,
    isRefilling,
    holdProgress,
    inkPercent,
    isInkEmpty,
  } = useSiteSettings();
  const prefersReducedMotion = useReducedMotion();

  const cursorRef = useRef<HTMLDivElement>(null);
  const posRef = useRef({ x: -120, y: -120 });
  const rafRef = useRef<number | null>(null);
  const splatterIdRef = useRef(0);
  const isInkEmptyRef = useRef(isInkEmpty);

  useEffect(() => {
    isInkEmptyRef.current = isInkEmpty;
  }, [isInkEmpty]);

  const [visible, setVisible] = useState(false);
  const [variant, setVariant] = useState<CursorVariant>('default');
  const [pressed, setPressed] = useState(false);
  const [splatters, setSplatters] = useState<InkSplatter[]>([]);

  const enabled = features.enableCustomCursor && !prefersReducedMotion;

  useEffect(() => {
    if (!enabled) {
      document.documentElement.classList.remove('has-custom-cursor');
      setVisible(false);
      return;
    }

    const isDesktopPointer = window.matchMedia(
      '(hover: hover) and (pointer: fine)'
    ).matches;
    if (!isDesktopPointer) {
      document.documentElement.classList.remove('has-custom-cursor');
      setVisible(false);
      return;
    }

    document.documentElement.classList.add('has-custom-cursor');

    const updatePosition = () => {
      rafRef.current = null;
      if (cursorRef.current) {
        const { x, y } = posRef.current;
        cursorRef.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') {
        setVisible(false);
        return;
      }
      posRef.current = { x: event.clientX, y: event.clientY };
      if (!rafRef.current) {
        rafRef.current = window.requestAnimationFrame(updatePosition);
      }

      setVisible(true);
      const nextVariant = detectCursorVariant(event.target);
      setVariant((prev) => (prev === nextVariant ? prev : nextVariant));
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || event.button !== 0) {
        if (event.pointerType === 'touch') setVisible(false);
        return;
      }
      setPressed(true);
      const currentVariant = detectCursorVariant(event.target);
      if (currentVariant === 'disabled') {
        return;
      }

      splatterIdRef.current += 1;
      const id = splatterIdRef.current;
      const isPointer = currentVariant === 'pointer';
      const baseRadius = isPointer ? 17 : 12;
      const { blotPath, droplets } = buildOrganicSplatter(
        `splatter-${id}-${event.clientX}-${event.clientY}`,
        baseRadius
      );

      setSplatters((prev) => [
        ...prev.slice(-4),
        {
          id,
          x: event.clientX,
          y: event.clientY,
          isPointer,
          isDry: !isPointer && isInkEmptyRef.current,
          blotPath,
          droplets,
        },
      ]);

      window.setTimeout(() => {
        setSplatters((prev) => prev.filter((item) => item.id !== id));
      }, 560);
    };

    const onPointerUp = () => {
      setPressed(false);
    };

    const onMouseLeave = () => {
      setVisible(false);
      setPressed(false);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);

    return () => {
      document.documentElement.classList.remove('has-custom-cursor');
      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current);
      }
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      document.removeEventListener('mouseleave', onMouseLeave);
    };
  }, [enabled]);

  if (!enabled) {
    return null;
  }

  return (
    <>
      {/* Opaque Organic On-Click Ink Spread & Satellite Droplets */}
      {splatters.map((splatter) => (
        <div
          key={splatter.id}
          aria-hidden="true"
          className="pointer-events-none fixed left-0 top-0 z-50"
          style={{
            transform: `translate3d(${splatter.x}px, ${splatter.y}px, 0)`,
          }}
        >
          <svg
            width="96"
            height="96"
            viewBox="-48 -48 96 96"
            className="-translate-x-1/2 -translate-y-1/2 overflow-visible"
          >
            {/* Solid opaque ink blot puddle */}
            {!splatter.isDry && (
              <motion.path
                d={splatter.blotPath}
                fill={
                  splatter.isPointer
                    ? 'var(--accent-marker)'
                    : 'var(--ink-primary)'
                }
                initial={{ scale: 0.15 }}
                animate={{ scale: [0.15, 1.22, 0] }}
                transition={{
                  duration: 0.44,
                  times: [0, 0.45, 1],
                  ease: [0.16, 1, 0.3, 1],
                }}
              />
            )}

            {/* Solid opaque satellite micro-droplets */}
            {!splatter.isDry &&
              splatter.droplets.map((drop, index) => (
                <motion.circle
                  key={index}
                  cx="0"
                  cy="0"
                  r={drop.r}
                  fill={
                    splatter.isPointer
                      ? 'var(--accent-marker)'
                      : 'var(--ink-primary)'
                  }
                  initial={{ x: 0, y: 0, scale: 1 }}
                  animate={{
                    x: drop.dx,
                    y: drop.dy,
                    scale: [1, 0.9, 0],
                  }}
                  transition={{
                    duration: 0.4,
                    times: [0, 0.55, 1],
                    ease: [0.16, 1, 0.3, 1],
                  }}
                />
              ))}
          </svg>
        </div>
      ))}

      {/* Cursor Container */}
      <div
        ref={cursorRef}
        aria-hidden="true"
        className={`pointer-events-none fixed left-0 top-0 z-50 transition-opacity duration-100 ${
          visible ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          willChange: 'transform',
        }}
      >
        {variant === 'text' && (
          <div className="-translate-x-1/2 -translate-y-1/2">
            <svg width="24" height="28" viewBox="0 0 24 28" fill="none">
              <path
                d="M7 4 Q12 6 17 4"
                stroke="var(--border-ink)"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <path
                d="M12 5 L12 23"
                stroke="var(--ink-primary)"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <path
                d="M7 24 Q12 22 17 24"
                stroke="var(--border-ink)"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <circle cx="12" cy="14" r="2" fill="var(--accent-marker)" />
            </svg>
          </div>
        )}

        {variant === 'disabled' && (
          <div className="-translate-x-1/2 -translate-y-1/2">
            <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
              <circle
                cx="13"
                cy="13"
                r="9"
                fill="var(--bg-card)"
                fillOpacity="0.88"
                stroke="var(--ink-secondary)"
                strokeWidth="1.8"
                strokeDasharray="3 2"
              />
              <path
                d="M7.5 18.5 L18.5 7.5"
                stroke="var(--accent-marker)"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </div>
        )}

        {(variant === 'default' || variant === 'pointer') && (
          <div
            className="relative transition-transform duration-150 ease-out"
            style={{
              transform: `translate(-2px, -2px) scale(${
                isRefilling
                  ? 1.06
                  : isDrawing
                    ? 0.94
                    : pressed
                      ? 0.88
                      : variant === 'pointer'
                        ? 1.08
                        : 1
              }) rotate(${
                isRefilling
                  ? 14
                  : isDrawing
                    ? -14
                    : pressed
                      ? -6
                      : variant === 'pointer'
                        ? -10
                        : 0
              }deg)`,
              transformOrigin: '2px 2px',
            }}
          >
            {/* Siphon vortex ring at nib tip while refilling */}
            {isRefilling && (
              <svg
                width="36"
                height="36"
                viewBox="-18 -18 36 36"
                className="pointer-events-none absolute -left-4 -top-4 overflow-visible"
              >
                <motion.circle
                  cx="0"
                  cy="0"
                  r="13"
                  fill="none"
                  stroke="var(--accent-marker)"
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                  animate={{ rotate: -360, scale: [1.15, 0.72, 1.15] }}
                  transition={{
                    repeat: Infinity,
                    duration: 0.9,
                    ease: 'linear',
                  }}
                />
                <motion.circle
                  cx="0"
                  cy="0"
                  r="7"
                  fill="var(--accent-marker)"
                  fillOpacity="0.22"
                  animate={{ scale: [0.8, 1.25, 0.8] }}
                  transition={{
                    repeat: Infinity,
                    duration: 0.5,
                    ease: 'easeInOut',
                  }}
                />
              </svg>
            )}

            <svg
              width="36"
              height="36"
              viewBox="0 0 36 36"
              fill="none"
              className="drop-shadow-[1px_2px_0px_rgba(0,0,0,0.18)]"
            >
              {/* 1-second hold suction charge arc around nib tip */}
              {holdProgress > 0 && !isRefilling && variant === 'default' && (
                <g transform="translate(3, 3) rotate(-90)">
                  <circle
                    cx="0"
                    cy="0"
                    r="7.5"
                    fill="none"
                    stroke="var(--border-ink)"
                    strokeOpacity="0.22"
                    strokeWidth="1.6"
                  />
                  <circle
                    cx="0"
                    cy="0"
                    r="7.5"
                    fill="none"
                    stroke="var(--accent-marker)"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeDasharray={2 * Math.PI * 7.5}
                    strokeDashoffset={
                      2 * Math.PI * 7.5 * (1 - holdProgress)
                    }
                  />
                </g>
              )}

              {/* Clickable pointer ink halo */}
              {variant === 'pointer' && (
                <circle
                  cx="3"
                  cy="3"
                  r="5.5"
                  fill="var(--accent-secondary)"
                  fillOpacity="0.28"
                  stroke="var(--accent-marker)"
                  strokeWidth="1.4"
                  strokeDasharray="2.5 2"
                />
              )}

              {/* Fountain pen nib body */}
              <path
                d="M2.5 2.5 L18.5 8.5 L21.5 14.5 L14.5 21.5 L8.5 18.5 Z"
                fill="var(--bg-card)"
                stroke="var(--border-ink)"
                strokeWidth="1.7"
                strokeLinejoin="round"
              />

              {/* Right tine shading */}
              <path
                d="M2.5 2.5 L14.5 21.5 L21.5 14.5 L13.5 13.5 Z"
                fill="var(--surface-muted)"
                fillOpacity="0.85"
              />

              {/* Outer contour */}
              <path
                d="M2.5 2.5 L18.5 8.5 L21.5 14.5 L14.5 21.5 L8.5 18.5 Z"
                fill="none"
                stroke="var(--border-ink)"
                strokeWidth="1.7"
                strokeLinejoin="round"
              />

              {/* Collar ferrule with live ink fill level */}
              <clipPath id="nib-ferrule-clip">
                <path d="M15.5 22.5 L22.5 15.5 L29.5 22.5 L22.5 29.5 Z" />
              </clipPath>
              <path
                d="M15.5 22.5 L22.5 15.5 L29.5 22.5 L22.5 29.5 Z"
                fill="var(--surface-muted)"
                stroke="var(--border-ink)"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              <g clipPath="url(#nib-ferrule-clip)">
                <rect
                  x="14"
                  y={29.5 - (inkPercent / 100) * 15}
                  width="17"
                  height="16"
                  fill="var(--accent-marker)"
                />
              </g>
              <path
                d="M15.5 22.5 L22.5 15.5 L29.5 22.5 L22.5 29.5 Z"
                fill="none"
                stroke="var(--border-ink)"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />

              {/* Central Ink Slit */}
              <path
                d="M3.2 3.2 L12.2 12.2"
                stroke={isInkEmpty ? 'var(--ink-secondary)' : 'var(--border-ink)'}
                strokeWidth="1.4"
                strokeLinecap="round"
              />

              {/* Breather Hole */}
              <circle
                cx="13.2"
                cy="13.2"
                r="2"
                fill={isInkEmpty ? 'var(--bg-card)' : 'var(--accent-marker)'}
                stroke="var(--border-ink)"
                strokeWidth="1.2"
              />

              {/* Nib tip wet ink bead (hollow when dry) */}
              <circle
                cx="2.6"
                cy="2.6"
                r={isDrawing ? 2.3 : variant === 'pointer' || pressed ? 2 : 1.5}
                fill={
                  isInkEmpty && variant === 'default'
                    ? 'var(--bg-card)'
                    : isDrawing
                      ? 'var(--ink-primary)'
                      : 'var(--accent-marker)'
                }
                stroke={
                  isInkEmpty && variant === 'default'
                    ? 'var(--ink-secondary)'
                    : 'none'
                }
                strokeWidth="1"
              />
            </svg>

            {/* Compact tabular % indicator only while refilling or when empty */}
            {(isRefilling || (isInkEmpty && variant === 'default')) && (
              <span
                className="font-mono-tech pointer-events-none absolute left-7 top-6 rounded-xs px-1.5 py-0.5 text-[10px] font-bold leading-none"
                style={{
                  backgroundColor: 'var(--bg-card)',
                  color: isRefilling
                    ? 'var(--accent-marker)'
                    : 'var(--ink-secondary)',
                  border: '1px solid var(--border-ink)',
                }}
              >
                {inkPercent}%
              </span>
            )}
          </div>
        )}
      </div>
    </>
  );
}
