"use client";

import Link from "next/link";
import { useEffect, useRef, type ReactNode, type RefObject } from "react";

export interface MarqueeLogoItem {
  /** Unique identifier within the row */
  id: string;
  /** Accessible name for the logo card */
  label: string;
  /** Exact logo JSX rendered inside the card */
  content: ReactNode;
  /** Optional navigation target (e.g. "#cta") */
  href?: string;
  /** Optional per-card visual override classes */
  cardClassName?: string;
}

export interface ScrollMotionState {
  /** +1 when scrolling down (default), -1 when scrolling up */
  direction: 1 | -1;
  /** Raw scroll speed impulse (px/s) recorded at lastScrollTime */
  impulse: number;
  /** High-resolution timestamp (performance.now()) of last meaningful scroll */
  lastScrollTime: number;
}

export interface UseScrollMotionOptions {
  /** Multiplier converting page scroll speed (px/s) into marquee boost (px/s) */
  sensitivity?: number;
  /** Maximum extra speed added to the marquee during fast scrolling (px/s) */
  maxBoost?: number;
  /** Exponential decay rate applied after scrolling stops */
  decayRate?: number;
  /** Whether to attach the passive window scroll listener (default true) */
  enabled?: boolean;
}

export interface LogoMarqueeRowProps {
  /** Ordered list of logo items to loop seamlessly */
  items: readonly MarqueeLogoItem[];
  /** Base auto-scroll direction when scrolling down or idle (before scroll up) */
  direction: "right" | "left";
  /** Shared scroll state ref from useScrollMotion (optional for standalone use) */
  scrollStateRef?: RefObject<ScrollMotionState>;
  /** Steady auto-scroll speed in px/s */
  baseSpeed?: number;
  /** Exponential decay rate matching useScrollMotion */
  decayRate?: number;
  /** Number of rendered copies of the item set for gapless looping */
  copies?: number;
  /** Pause row motion smoothly on pointer hover */
  pauseOnHover?: boolean;
  /** Accessible label for the marquee row */
  ariaLabel?: string;
  /** Additional classes on the outer row container */
  className?: string;
}

const DEFAULT_DECAY_RATE = 3.8;
const DEFAULT_SENSITIVITY = 0.22;
const DEFAULT_MAX_BOOST = 320;
const DEFAULT_BASE_SPEED = 42;
const DEFAULT_COPIES = 4;

/** Keeps offset strictly inside (-period, 0] for seamless infinite looping. */
function wrapOffset(value: number, period: number): number {
  if (period <= 0) return 0;
  const mod = value % period;
  return mod > 0 ? mod - period : mod;
}

export function useScrollMotion(
  options: UseScrollMotionOptions = {}
): RefObject<ScrollMotionState> {
  const {
    sensitivity = DEFAULT_SENSITIVITY,
    maxBoost = DEFAULT_MAX_BOOST,
    decayRate = DEFAULT_DECAY_RATE,
    enabled = true,
  } = options;

  const stateRef = useRef<ScrollMotionState>({
    direction: 1,
    impulse: 0,
    lastScrollTime: 0,
  });

  useEffect(() => {
    if (!enabled) return;

    const getMaxScroll = () =>
      Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight
      );

    let prevScrollY = Math.min(Math.max(0, window.scrollY), getMaxScroll());
    let prevTime = performance.now();

    const handleScroll = () => {
      const now = performance.now();
      const clampedY = Math.min(Math.max(0, window.scrollY), getMaxScroll());
      const deltaY = clampedY - prevScrollY;

      // Ignore non-movement / clamped overscroll bounce events
      if (Math.abs(deltaY) < 0.5) {
        prevTime = now;
        return;
      }

      const dtMs = Math.max(now - prevTime, 12);
      const scrollSpeedPxPerSec = (Math.abs(deltaY) / dtMs) * 1000;
      const newImpulse = Math.min(maxBoost, scrollSpeedPxPerSec * sensitivity);

      const state = stateRef.current;
      const prevElapsed = Math.max(0, (now - state.lastScrollTime) / 1000);
      const decayedPrev = state.impulse * Math.exp(-prevElapsed * decayRate);

      state.direction = deltaY > 0 ? 1 : -1;
      state.impulse = Math.max(decayedPrev, newImpulse);
      state.lastScrollTime = now;

      prevScrollY = clampedY;
      prevTime = now;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [decayRate, enabled, maxBoost, sensitivity]);

  return stateRef;
}

const CARD_LAYOUT_CLASSES =
  "group/card flex h-[76px] w-[164px] shrink-0 items-center justify-center rounded-2xl border px-4 transition-[transform,border-color,box-shadow,background-color] duration-200 hover:-translate-y-0.5 sm:h-[82px] sm:w-[192px] lg:w-[214px]";

const DEFAULT_CARD_SURFACE_CLASSES =
  "border-[#E3ECF8] bg-white shadow-[0_6px_20px_-10px_rgba(10,36,83,0.12),0_1px_3px_rgba(10,36,83,0.04)] hover:border-[#B6D2F7] hover:shadow-[0_12px_28px_-12px_rgba(21,101,216,0.22),0_2px_6px_rgba(10,36,83,0.06)]";


export function LogoMarqueeRow({
  items,
  direction,
  scrollStateRef,
  baseSpeed = DEFAULT_BASE_SPEED,
  decayRate = DEFAULT_DECAY_RATE,
  copies = DEFAULT_COPIES,
  pauseOnHover = true,
  ariaLabel,
  className = "",
}: LogoMarqueeRowProps) {
  const internalScrollRef = useScrollMotion({
    decayRate,
    enabled: !scrollStateRef,
  });
  const activeScrollRef = scrollStateRef ?? internalScrollRef;

  const trackRef = useRef<HTMLDivElement | null>(null);
  const primarySetRef = useRef<HTMLDivElement | null>(null);
  const isHoveredRef = useRef(false);

  useEffect(() => {
    const track = trackRef.current;
    const primarySet = primarySetRef.current;
    if (!track || !primarySet) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let prefersReducedMotion = motionQuery.matches;

    const baseDir = direction === "right" ? 1 : -1;
    let setWidth = primarySet.getBoundingClientRect().width;
    let offset = baseDir === 1 ? -setWidth * 0.5 : 0;
    let currentVelocity = baseDir * baseSpeed;
    let lastFrameTime = performance.now();
    let rafId: number | null = null;

    const applyStaticReset = () => {
      track.style.transform = "";
    };

    const startLoop = () => {
      if (rafId !== null || prefersReducedMotion) return;
      lastFrameTime = performance.now();
      rafId = window.requestAnimationFrame(tick);
    };

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const measure = () => {
      const nextWidth = primarySet.getBoundingClientRect().width;
      if (nextWidth > 0) {
        setWidth = nextWidth;
        offset = wrapOffset(offset, setWidth);
      }
    };

    const tick = (now: number) => {
      // Clamp frame delta to keep motion stable after tab switching
      const dt = Math.min(Math.max((now - lastFrameTime) / 1000, 0), 0.05);
      lastFrameTime = now;

      if (setWidth > 0) {
        const scrollState = activeScrollRef.current;
        const elapsedSinceScroll = Math.max(
          0,
          (now - scrollState.lastScrollTime) / 1000
        );
        const liveBoost =
          scrollState.lastScrollTime > 0
            ? scrollState.impulse * Math.exp(-elapsedSinceScroll * decayRate)
            : 0;
        const clampedBoost = liveBoost < 0.25 ? 0 : liveBoost;

        const targetSpeed = baseSpeed + clampedBoost;
        const effectiveDir = baseDir * scrollState.direction;
        const targetVelocity =
          pauseOnHover && isHoveredRef.current ? 0 : effectiveDir * targetSpeed;

        // Frame-rate-independent inertial smoothing for reversals, boost & hover pause
        const smoothingRate = pauseOnHover && isHoveredRef.current ? 10 : 8;
        const blend = 1 - Math.exp(-dt * smoothingRate);
        currentVelocity += (targetVelocity - currentVelocity) * blend;

        if (
          pauseOnHover &&
          isHoveredRef.current &&
          Math.abs(currentVelocity) < 0.2
        ) {
          currentVelocity = 0;
        }

        offset = wrapOffset(offset + currentVelocity * dt, setWidth);
        track.style.transform = `translate3d(${offset.toFixed(2)}px, 0, 0)`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const handleReducedMotionChange = (event: MediaQueryListEvent) => {
      prefersReducedMotion = event.matches;
      if (prefersReducedMotion) {
        stopLoop();
        applyStaticReset();
      } else {
        measure();
        currentVelocity = baseDir * baseSpeed;
        startLoop();
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      } else if (!prefersReducedMotion) {
        startLoop();
      }
    };

    const resizeObserver =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
    resizeObserver?.observe(primarySet);

    if (typeof motionQuery.addEventListener === "function") {
      motionQuery.addEventListener("change", handleReducedMotionChange);
    }
    document.addEventListener("visibilitychange", handleVisibilityChange);

    if (prefersReducedMotion) {
      applyStaticReset();
    } else {
      measure();
      track.style.transform = `translate3d(${offset.toFixed(2)}px, 0, 0)`;
      startLoop();
    }

    return () => {
      stopLoop();
      resizeObserver?.disconnect();
      if (typeof motionQuery.removeEventListener === "function") {
        motionQuery.removeEventListener("change", handleReducedMotionChange);
      }
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [activeScrollRef, baseSpeed, decayRate, direction, pauseOnHover]);

  const handleMouseEnter = () => {
    if (pauseOnHover) isHoveredRef.current = true;
  };

  const handleMouseLeave = () => {
    if (pauseOnHover) isHoveredRef.current = false;
  };

  const safeCopies = Math.max(2, copies);

  return (
    <div
      className={`relative w-full overflow-hidden py-2.5 motion-reduce:overflow-visible ${className}`}
      aria-label={ariaLabel}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Left & Right Soft White Fade Masks */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-white via-white/85 to-transparent sm:w-20 lg:w-28 motion-reduce:hidden"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-white via-white/85 to-transparent sm:w-20 lg:w-28 motion-reduce:hidden"
      />

      <div
        ref={trackRef}
        className="flex w-max will-change-transform motion-reduce:w-full motion-reduce:justify-center motion-reduce:will-change-auto"
      >
        {Array.from({ length: safeCopies }, (_, copyIndex) => {
          const isClone = copyIndex > 0;
          return (
            <div
              key={copyIndex}
              ref={copyIndex === 0 ? primarySetRef : undefined}
              aria-hidden={isClone || undefined}
              className={`flex shrink-0 items-center gap-3.5 pr-3.5 sm:gap-4 sm:pr-4 lg:gap-5 lg:pr-5 ${
                isClone
                  ? "motion-reduce:hidden"
                  : "motion-reduce:shrink motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:pr-0"
              }`}
            >
              {items.map((item) => {
                const surfaceClasses =
                  item.cardClassName ?? DEFAULT_CARD_SURFACE_CLASSES;
                const classes = `${CARD_LAYOUT_CLASSES} ${surfaceClasses}`;

                if (item.href) {
                  return (
                    <Link
                      key={`${copyIndex}-${item.id}`}
                      href={item.href}
                      tabIndex={isClone ? -1 : undefined}
                      aria-label={isClone ? undefined : item.label}
                      className={classes}
                    >
                      {item.content}
                    </Link>
                  );
                }

                return (
                  <div
                    key={`${copyIndex}-${item.id}`}
                    className={classes}
                    aria-label={isClone ? undefined : item.label}
                  >
                    {item.content}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}
