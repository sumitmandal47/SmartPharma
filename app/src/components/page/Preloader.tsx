"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check } from "lucide-react";
import { LogoFrame } from "./BrandMark";

const LOADING_DURATION_MS = 1800;
const EXIT_HOLD_MS = 350;

function getStatusMessage(progress: number): string {
  if (progress < 35) return "Initializing Smart Pharma Network";
  if (progress < 70) return "Syncing medicine intelligence";
  if (progress < 100) return "Preparing your workspace";
  return "Ready to launch";
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

const RING_SIZE = 74;
const RING_STROKE = 4;
const RING_RADIUS = (RING_SIZE - RING_STROKE) / 2;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export default function Preloader() {
  const prefersReducedMotion = useReducedMotion();
  const [progress, setProgress] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!loading) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [loading]);

  useEffect(() => {
    let rafId = 0;
    let holdTimer: ReturnType<typeof setTimeout> | undefined;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const ratio = Math.min(elapsed / LOADING_DURATION_MS, 1);
      const nextProgress = Math.round(easeOutCubic(ratio) * 100);

      setProgress(nextProgress);

      if (ratio < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        holdTimer = setTimeout(() => {
          setLoading(false);
        }, EXIT_HOLD_MS);
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      if (holdTimer) clearTimeout(holdTimer);
    };
  }, []);

  const isComplete = progress >= 100;
  const statusMessage = getStatusMessage(progress);
  const strokeDashoffset = RING_CIRCUMFERENCE * (1 - progress / 100);

  return (
    <AnimatePresence>
      {loading && (
        <motion.div
          role="status"
          aria-live="polite"
          aria-label="Loading Smart Pharma Network"
          initial={{ opacity: 1 }}
          exit={
            prefersReducedMotion
              ? { opacity: 0 }
              : { opacity: 0, scale: 1.03, filter: "blur(8px)" }
          }
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-center overflow-hidden bg-[#F7FAFF] px-6 text-[#0A2453]"
        >
          {/* Soft mesh gradient backdrop */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(60% 55% at 20% 15%, rgba(21,101,216,0.10), transparent 70%), radial-gradient(55% 50% at 82% 85%, rgba(14,165,164,0.12), transparent 70%), radial-gradient(50% 40% at 50% 50%, rgba(255,255,255,0.9), transparent 80%)",
            }}
          />

          {/* Subtle masked dot grid */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-45"
            style={{
              backgroundImage:
                "radial-gradient(rgba(21,101,216,0.18) 1px, transparent 1px)",
              backgroundSize: "30px 30px",
              maskImage:
                "radial-gradient(ellipse 65% 60% at 50% 50%, #000 10%, transparent 100%)",
              WebkitMaskImage:
                "radial-gradient(ellipse 65% 60% at 50% 50%, #000 10%, transparent 100%)",
            }}
          />

          {/* Expanding ambient pulse rings */}
          {!prefersReducedMotion && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute flex items-center justify-center"
            >
              {[0, 1].map((idx) => (
                <motion.span
                  key={idx}
                  initial={{ scale: 0.6, opacity: 0.4 }}
                  animate={{ scale: 1.55, opacity: 0 }}
                  transition={{
                    duration: 3.2,
                    delay: idx * 1.6,
                    repeat: Infinity,
                    ease: "easeOut",
                  }}
                  className="absolute h-[360px] w-[360px] rounded-full border border-[#1565D8]/15"
                />
              ))}
            </div>
          )}

          {/* Main floating centerpiece */}
          <motion.div
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex w-full max-w-[460px] flex-col items-center"
          >
            {/* Brand logo with soft shimmer */}
            <div className="relative overflow-hidden rounded-2xl px-2 py-1">
              <LogoFrame className="h-[78px] sm:h-[96px]" priority />

              {!prefersReducedMotion && (
                <motion.span
                  aria-hidden="true"
                  initial={{ x: "-130%" }}
                  animate={{ x: "190%" }}
                  transition={{
                    duration: 1.5,
                    delay: 0.3,
                    repeat: Infinity,
                    repeatDelay: 1.4,
                    ease: [0.4, 0, 0.2, 1],
                  }}
                  className="pointer-events-none absolute inset-y-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/65 to-transparent"
                />
              )}
            </div>

            {/* Dual-ring animated circular loader with live percentage */}
            <div className="relative mt-10 flex h-[92px] w-[92px] items-center justify-center">
              {/* Outer spinning comet arc */}
              {!isComplete && (
                <motion.svg
                  aria-hidden="true"
                  width={92}
                  height={92}
                  viewBox="0 0 92 92"
                  className="absolute inset-0"
                  animate={prefersReducedMotion ? undefined : { rotate: 360 }}
                  transition={{ duration: 1.35, repeat: Infinity, ease: "linear" }}
                >
                  <defs>
                    <linearGradient id="spn-orbit-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#1565D8" stopOpacity="0" />
                      <stop offset="55%" stopColor="#1565D8" stopOpacity="0.45" />
                      <stop offset="100%" stopColor="#0EA5A4" stopOpacity="1" />
                    </linearGradient>
                  </defs>
                  <circle
                    cx="46"
                    cy="46"
                    r="43"
                    fill="none"
                    stroke="url(#spn-orbit-grad)"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeDasharray="110 165"
                  />
                </motion.svg>
              )}

              {/* Subtle white glass core */}
              <div
                className="relative flex items-center justify-center rounded-full bg-white/85 shadow-[0_12px_32px_-10px_rgba(10,36,83,0.18)] backdrop-blur-md"
                style={{ width: RING_SIZE, height: RING_SIZE }}
              >
                <svg
                  width={RING_SIZE}
                  height={RING_SIZE}
                  viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`}
                  className="-rotate-90"
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={progress}
                >
                  <defs>
                    <linearGradient id="spn-progress-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#0A2453" />
                      <stop offset="50%" stopColor="#1565D8" />
                      <stop offset="100%" stopColor="#0EA5A4" />
                    </linearGradient>
                  </defs>
                  <circle
                    cx={RING_SIZE / 2}
                    cy={RING_SIZE / 2}
                    r={RING_RADIUS}
                    fill="none"
                    stroke="#E3ECF8"
                    strokeWidth={RING_STROKE}
                  />
                  <circle
                    cx={RING_SIZE / 2}
                    cy={RING_SIZE / 2}
                    r={RING_RADIUS}
                    fill="none"
                    stroke="url(#spn-progress-grad)"
                    strokeWidth={RING_STROKE}
                    strokeLinecap="round"
                    strokeDasharray={RING_CIRCUMFERENCE}
                    strokeDashoffset={strokeDashoffset}
                    className="transition-[stroke-dashoffset] duration-100 ease-out"
                  />
                </svg>

                {/* Center readout: percentage morphing to checkmark */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <AnimatePresence mode="wait">
                    {isComplete ? (
                      <motion.span
                        key="done"
                        initial={{ scale: 0.5, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ type: "spring", stiffness: 360, damping: 20 }}
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-[#1565D8] to-[#0EA5A4] text-white shadow-sm"
                      >
                        <Check size={17} strokeWidth={3} />
                      </motion.span>
                    ) : (
                      <motion.span
                        key="percent"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        transition={{ duration: 0.15 }}
                        className="text-[14px] font-extrabold tracking-tight text-[#0A2453] tabular-nums"
                      >
                        {progress}%
                      </motion.span>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>

            {/* Sleek horizontal shimmer progress bar */}
            <div className="relative mt-7 h-[5px] w-60 overflow-hidden rounded-full bg-[#DCE8F8]/90 sm:w-64">
              <div
                className="relative h-full origin-left overflow-hidden rounded-full bg-gradient-to-r from-[#0A2453] via-[#1565D8] to-[#0EA5A4] transition-transform duration-100 ease-out"
                style={{ transform: `scaleX(${progress / 100})` }}
              >
                {!prefersReducedMotion && (
                  <motion.span
                    aria-hidden="true"
                    animate={{ x: ["-100%", "200%"] }}
                    transition={{ duration: 1.1, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/55 to-transparent"
                  />
                )}
              </div>
            </div>

            {/* Dynamic status label with 3-dot loader */}
            <div className="mt-4 flex h-6 items-center gap-2 text-[13.5px] font-medium text-[#4B5D7A]">
              <AnimatePresence mode="wait">
                <motion.span
                  key={statusMessage}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.2 }}
                >
                  {statusMessage}
                </motion.span>
              </AnimatePresence>

              {!isComplete && !prefersReducedMotion && (
                <span className="inline-flex items-center gap-1" aria-hidden="true">
                  {[0, 1, 2].map((dot) => (
                    <motion.span
                      key={dot}
                      animate={{ opacity: [0.25, 1, 0.25], y: [0, -2, 0] }}
                      transition={{
                        duration: 1,
                        delay: dot * 0.16,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }}
                      className="h-1 w-1 rounded-full bg-[#1565D8]"
                    />
                  ))}
                </span>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
