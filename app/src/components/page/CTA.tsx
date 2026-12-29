"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

export default function CTA() {
  return (
    <section id="cta" className="bg-white pb-12 pt-2 sm:pb-14">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="relative flex min-h-[118px] flex-col items-center justify-between gap-6 overflow-hidden rounded-[22px] bg-[#061A3D] px-6 py-7 text-center shadow-[0_22px_48px_-22px_rgba(6,26,61,0.65)] sm:px-10 md:flex-row md:text-left lg:py-6"
        >
          {/* Left Blended Product Photography */}
          <div className="pointer-events-none absolute inset-y-0 left-0 hidden w-[360px] md:block lg:w-[420px]">
            <Image
              src="/images/cta-medicines.jpg"
              alt="Pharmaceutical medicine bottles and blister packs"
              fill
              sizes="420px"
              className="object-cover object-left"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(90deg, rgba(6,26,61,0) 0%, rgba(6,26,61,0.18) 45%, rgba(6,26,61,0.92) 84%, rgba(6,26,61,1) 100%)",
              }}
            />
          </div>

          {/* Right subtle royal blue glow */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(90deg, transparent 35%, rgba(13,52,118,0.55) 75%, rgba(10,39,88,0.95) 100%)",
            }}
          />

          {/* Spacer matching left product photo width on desktop */}
          <div className="hidden shrink-0 md:block md:w-[190px] lg:w-[240px]" />

          {/* Center Copy */}
          <div className="relative z-10 flex-1">
            <h2 className="text-[1.55rem] font-extrabold tracking-[-0.025em] text-white sm:text-[1.9rem]">
              Ready to Grow Your Pharma Business?
            </h2>
            <p className="mt-1.5 text-[14.5px] font-medium text-sky-100/85">
              Join thousands of pharma professionals using Smart Pharma Network.
            </p>
          </div>
          {/* Right White Pill CTA */}
          <div className="relative z-10 shrink-0">
            <Link
              href="/pricing"
              className="group inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-[15px] font-extrabold text-[#0A2453] shadow-[0_10px_24px_-8px_rgba(0,0,0,0.45)] transition-all hover:-translate-y-0.5 hover:bg-[#EFF6FF]"
            >
              Start Free Trial
              <ArrowRight
                size={17}
                className="transition-transform group-hover:translate-x-0.5"
              />
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
