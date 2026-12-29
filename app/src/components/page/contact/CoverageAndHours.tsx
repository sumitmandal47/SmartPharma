"use client";

import { motion } from "framer-motion";
import { Clock, MapPin, ShieldCheck } from "lucide-react";

const BUSINESS_HOURS = [
  { day: "Monday – Friday", time: "9:00 AM – 7:00 PM IST", status: "Full Support" },
  { day: "Saturday", time: "10:00 AM – 5:00 PM IST", status: "Sales & Support" },
  { day: "Sunday", time: "Closed (Emergency Email Monitored)", status: "Limited" },
] as const;

export default function CoverageAndHours() {
  return (
    <section className="py-16 sm:py-20">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-stretch">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            className="relative flex min-h-[280px] flex-col justify-between overflow-hidden rounded-3xl border border-[#CFE2FA] bg-gradient-to-br from-[#E7F2FF] via-[#F2F8FF] to-[#E2F3EA] p-7"
          >
            <div className="relative z-10 max-w-[420px]">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[11.5px] font-bold text-[#1565D8] ring-1 ring-[#DCE8F8]">
                <MapPin size={13} /> Remote-First Cloud Coverage
              </span>
              <h2 className="mt-3 text-[1.5rem] font-extrabold text-[#0A2453]">
                Infozy SMS · Pan-India Support Network
              </h2>
              <p className="mt-2 text-[13.5px] leading-[1.6] text-[#354B6B]">
                All onboarding, demos, and technical assistance are delivered online so retail stores and wholesale hubs can connect quickly from any city.
              </p>
            </div>
            <div className="relative z-10 mt-6 flex flex-wrap gap-2">
              {["West Zone", "North Zone", "South Zone", "East Zone", "Central Hubs"].map((z) => (
                <span key={z} className="rounded-full bg-white/90 px-3 py-1 text-[11.5px] font-bold text-[#0A2453] ring-1 ring-[#DCE8F8]">
                  ● {z}
                </span>
              ))}
            </div>
            <svg viewBox="0 0 400 220" aria-hidden="true" className="pointer-events-none absolute right-0 bottom-0 h-[210px] w-[280px] opacity-35">
              <circle cx="230" cy="120" r="95" stroke="#1565D8" strokeWidth="1.5" strokeDasharray="6 6" fill="none" />
              <circle cx="230" cy="120" r="60" stroke="#1565D8" strokeWidth="1.5" fill="none" />
              <circle cx="230" cy="120" r="9" fill="#1565D8" />
              <circle cx="170" cy="95" r="5" fill="#13A65E" />
              <circle cx="290" cy="145" r="5" fill="#13A65E" />
              <circle cx="255" cy="70" r="5" fill="#13A65E" />
              <circle cx="185" cy="160" r="5" fill="#13A65E" />
            </svg>
          </motion.div>

          <div className="flex flex-col justify-between rounded-3xl border border-[#DCE8F8] bg-white p-7">
            <div>
              <div className="flex items-center gap-2 text-[#1565D8]">
                <Clock size={19} />
                <p className="text-xs font-extrabold uppercase tracking-[0.08em]">Business Hours</p>
              </div>
              <h2 className="mt-2 text-[1.45rem] font-extrabold text-[#0A2453]">When Our Team Is Online</h2>
              <div className="mt-6 divide-y divide-[#E7F0FA]">
                {BUSINESS_HOURS.map((row) => (
                  <div key={row.day} className="flex items-center justify-between gap-3 py-3.5 text-[13.5px]">
                    <div>
                      <p className="font-extrabold text-[#0A2453]">{row.day}</p>
                      <p className="text-[12.5px] text-[#526582]">{row.time}</p>
                    </div>
                    <span className="rounded-full bg-[#EEF5FF] px-3 py-1 text-[11px] font-bold text-[#1565D8]">
                      {row.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-5 flex items-center gap-2 rounded-xl bg-[#F4F9FF] px-4 py-3 text-[12.5px] font-semibold text-[#304769]">
              <ShieldCheck size={16} className="shrink-0 text-[#13A65E]" />
              Priority desks for Enterprise plans include extended SLA options.
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
