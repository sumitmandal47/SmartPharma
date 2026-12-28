"use client";

import Link from "next/link";
import { motion } from "framer-motion";

export default function TrustedBrands() {
  return (
    <section id="trusted" className="bg-white py-14 sm:py-16">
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

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.45, delay: 0.08, ease: "easeOut" }}
          className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7"
        >
          {/* Cipla */}
          <div className="flex h-[74px] items-center justify-center rounded-xl border border-[#E2ECFA] bg-white px-4 shadow-[0_4px_16px_-10px_rgba(10,36,83,0.14)] transition hover:-translate-y-0.5 hover:border-[#B6D2F7]">
            <span className="text-[24px] font-black tracking-[-0.04em] text-[#005EB8]">
              Cipla
            </span>
          </div>

          {/* Sun Pharma */}
          <div className="flex h-[74px] flex-col items-center justify-center rounded-xl border border-[#E2ECFA] bg-white px-3 shadow-[0_4px_16px_-10px_rgba(10,36,83,0.14)] transition hover:-translate-y-0.5 hover:border-[#B6D2F7]">
            <svg width="28" height="28" viewBox="0 0 32 32" fill="none" aria-hidden="true">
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

          {/* Dr. Reddy's */}
          <div className="flex h-[74px] items-center justify-center gap-1.5 rounded-xl border border-[#E2ECFA] bg-white px-3 shadow-[0_4px_16px_-10px_rgba(10,36,83,0.14)] transition hover:-translate-y-0.5 hover:border-[#B6D2F7]">
            <span className="text-[16px] font-extrabold tracking-[-0.03em] text-[#4C2C92]">
              Dr.Reddy&apos;s
            </span>
            <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <circle cx="6" cy="6" r="2.2" fill="#4C2C92" />
              <circle cx="12" cy="4.5" r="2" fill="#6D45C7" />
              <circle cx="14.5" cy="10" r="2" fill="#4C2C92" />
              <circle cx="9.5" cy="14" r="2.4" fill="#6D45C7" />
            </svg>
          </div>

          {/* Mankind */}
          <div className="flex h-[74px] flex-col items-center justify-center rounded-xl border border-[#E2ECFA] bg-white px-3 shadow-[0_4px_16px_-10px_rgba(10,36,83,0.14)] transition hover:-translate-y-0.5 hover:border-[#B6D2F7]">
            <span className="rounded-full border border-[#1E4FA1] px-2 py-0.5 text-[8px] font-bold tracking-[0.06em] text-[#1E4FA1]">
              CARE
            </span>
            <span className="mt-0.5 text-[15px] font-black italic tracking-[-0.02em] text-[#114293]">
              Mankind
            </span>
            <span className="text-[8.5px] font-semibold italic text-[#315DA8]">
              Serving Life
            </span>
          </div>

          {/* Alkem */}
          <div className="flex h-[74px] flex-col items-center justify-center rounded-xl border border-[#E2ECFA] bg-white px-3 shadow-[0_4px_16px_-10px_rgba(10,36,83,0.14)] transition hover:-translate-y-0.5 hover:border-[#B6D2F7]">
            <svg width="48" height="24" viewBox="0 0 56 28" fill="none" aria-hidden="true">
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

          {/* Torrent Pharma */}
          <div className="flex h-[74px] items-center justify-center gap-1.5 rounded-xl border border-[#E2ECFA] bg-white px-3 shadow-[0_4px_16px_-10px_rgba(10,36,83,0.14)] transition hover:-translate-y-0.5 hover:border-[#B6D2F7]">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <rect x="2" y="2" width="20" height="20" rx="3.5" fill="#462C85" />
              <path
                d="M12 5L14 10L19 12L14 14L12 19L10 14L5 12L10 10L12 5Z"
                fill="#FFFFFF"
              />
            </svg>
            <div className="leading-[1.05]">
              <p className="text-[14px] font-extrabold tracking-[-0.02em] text-[#35206A]">
                torrent
              </p>
              <p className="text-[8.5px] font-bold tracking-[0.14em] text-[#5B4593]">
                PHARMA
              </p>
            </div>
          </div>

          {/* & Many More */}
          <Link
            href="#cta"
            className="col-span-2 flex h-[74px] items-center justify-center rounded-xl border border-[#CFE2FA] bg-[#F5F9FF] px-4 text-[13.5px] font-bold text-[#1565D8] shadow-[0_4px_16px_-10px_rgba(21,101,216,0.2)] transition hover:-translate-y-0.5 hover:border-[#1565D8] hover:bg-[#EAF3FF] sm:col-span-1"
          >
            &amp; Many More...
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
