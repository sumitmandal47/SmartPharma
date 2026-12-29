"use client";

import { motion } from "framer-motion";
import {
  LogoMarqueeRow,
  useScrollMotion,
  type MarqueeLogoItem,
} from "./LogoMarquee";

const PHARMA_BRAND_LOGOS: readonly MarqueeLogoItem[] = [
  {
    id: "cipla",
    label: "Cipla",
    content: (
      <span className="text-[24px] font-black tracking-[-0.04em] text-[#005EB8] sm:text-[26px]">
        Cipla
      </span>
    ),
  },
  {
    id: "sun-pharma",
    label: "Sun Pharma",
    content: (
      <div className="flex flex-col items-center justify-center">
        <svg
          width="30"
          height="30"
          viewBox="0 0 32 32"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="16" cy="16" r="12" fill="#F58220" />
          <circle cx="16" cy="16" r="7.5" fill="#FFFFFF" />
          <circle cx="16" cy="16" r="5" fill="#F58220" fillOpacity="0.3" />
          <path
            d="M16 4V8M16 24V28M4 16H8M24 16H28M7.5 7.5L10.3 10.3M21.7 21.7L24.5 24.5M24.5 7.5L21.7 10.3M10.3 21.7L7.5 24.5"
            stroke="#F58220"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
        <span className="mt-0.5 text-[10px] font-black tracking-[0.08em] text-[#242D3C]">
          SUN PHARMA
        </span>
      </div>
    ),
  },
  {
    id: "dr-reddys",
    label: "Dr. Reddy's",
    content: (
      <div className="flex items-center justify-center gap-1.5">
        <span className="text-[16px] font-extrabold tracking-[-0.03em] text-[#4C2C92] sm:text-[17px]">
          Dr.Reddy&apos;s
        </span>
        <svg
          width="16"
          height="16"
          viewBox="0 0 20 20"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="6" cy="6" r="2.2" fill="#4C2C92" />
          <circle cx="12" cy="4.5" r="2" fill="#6D45C7" />
          <circle cx="14.5" cy="10" r="2" fill="#4C2C92" />
          <circle cx="9.5" cy="14" r="2.4" fill="#6D45C7" />
        </svg>
      </div>
    ),
  },
  {
    id: "mankind",
    label: "Mankind Serving Life",
    content: (
      <div className="flex flex-col items-center justify-center">
        <span className="rounded-full border border-[#1E4FA1] px-2 py-0.5 text-[8px] font-bold tracking-[0.06em] text-[#1E4FA1]">
          CARE
        </span>
        <span className="mt-0.5 text-[15px] font-black italic tracking-[-0.02em] text-[#114293] sm:text-[16px]">
          Mankind
        </span>
        <span className="text-[8.5px] font-semibold italic text-[#315DA8]">
          Serving Life
        </span>
      </div>
    ),
  },
  {
    id: "alkem",
    label: "Alkem",
    content: (
      <div className="flex flex-col items-center justify-center">
        <svg
          width="48"
          height="24"
          viewBox="0 0 56 28"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M28 2L52 14L28 26L4 14L28 2Z"
            stroke="#0F4C97"
            strokeWidth="2.4"
            fill="#EEF5FF"
          />
          <text
            x="28"
            y="18"
            textAnchor="middle"
            fill="#0F4C97"
            fontSize="13"
            fontWeight="900"
          >
            a
          </text>
        </svg>
        <span className="mt-0.5 text-[11px] font-extrabold tracking-[0.14em] text-[#0F4C97]">
          ALKEM
        </span>
      </div>
    ),
  },
  {
    id: "torrent-pharma",
    label: "Torrent Pharma",
    content: (
      <div className="flex items-center justify-center gap-1.5">
        <svg
          width="21"
          height="21"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <rect x="2" y="2" width="20" height="20" rx="3.5" fill="#462C85" />
          <path
            d="M12 5L14 10L19 12L14 14L12 19L10 14L5 12L10 10L12 5Z"
            fill="#FFFFFF"
          />
        </svg>
        <div className="leading-[1.05]">
          <p className="text-[14px] font-extrabold tracking-[-0.02em] text-[#35206A] sm:text-[15px]">
            torrent
          </p>
          <p className="text-[8.5px] font-bold tracking-[0.14em] text-[#5B4593]">
            PHARMA
          </p>
        </div>
      </div>
    ),
  },
  // {
  //   id: "many-more",
  //   label: "And many more pharma businesses",
  //   href: "#cta",
  //   cardClassName:
  //     "border-[#CFE2FA] bg-[#F5F9FF] text-[13.5px] font-bold text-[#1565D8] shadow-[0_6px_20px_-10px_rgba(21,101,216,0.22),0_1px_3px_rgba(21,101,216,0.06)] hover:border-[#1565D8] hover:bg-[#EAF3FF] hover:shadow-[0_12px_28px_-12px_rgba(21,101,216,0.28)] sm:text-[14px]",
  //   content: <span>&amp; Many More...</span>,
  // },
];

// Staggered order of the exact same existing logos for visual balance across rows
const SECOND_ROW_ORDER = [
  "mankind",
  "torrent-pharma",
  "cipla",
  "alkem",
  "many-more",
  "sun-pharma",
  "dr-reddys",
] as const;

const SECOND_ROW_LOGOS: readonly MarqueeLogoItem[] = SECOND_ROW_ORDER.map(
  (id) => PHARMA_BRAND_LOGOS.find((item) => item.id === id)!
);

export default function TrustedBrands() {
  const scrollStateRef = useScrollMotion({
    sensitivity: 0.24,
    maxBoost: 340,
    decayRate: 3.8,
  });

  return (
    <section
      id="trusted"
      className="overflow-x-clip bg-white py-14 sm:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="text-center"
        >
          <p className="section-rule text-[14px] font-bold tracking-[0.01em] text-[#0A2453]">
            Trusted by Leading Pharma Businesses
          </p>
          <p className="mt-2 text-[14.5px] font-medium text-[#455A79]">
            From manufacturers to retailers — everyone trusts Smart Pharma Network
          </p>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: "some" }}
        transition={{ duration: 0.5, delay: 0.08, ease: "easeOut" }}
        className="mt-9 flex flex-col gap-2 sm:mt-10 sm:gap-3 motion-reduce:mx-auto motion-reduce:max-w-[1280px] motion-reduce:px-4 sm:motion-reduce:px-6 lg:motion-reduce:px-8"
      >
        {/* Row 1: Auto-scrolls LEFT → RIGHT (faster RIGHT on scroll down, reverses LEFT on scroll up) */}
        <LogoMarqueeRow
          items={PHARMA_BRAND_LOGOS}
          direction="right"
          scrollStateRef={scrollStateRef}
          baseSpeed={42}
          decayRate={3.8}
          ariaLabel="Trusted pharma partner logos row 1"
        />

        {/* Row 2: Auto-scrolls RIGHT → LEFT (faster LEFT on scroll down, reverses RIGHT on scroll up) */}
        {/* <LogoMarqueeRow
          items={SECOND_ROW_LOGOS}
          direction="left"
          scrollStateRef={scrollStateRef}
          baseSpeed={38}
          decayRate={3.8}
          ariaLabel="Trusted pharma partner logos row 2"
          className="motion-reduce:hidden"
        /> */}
      </motion.div>
    </section>
  );
}
