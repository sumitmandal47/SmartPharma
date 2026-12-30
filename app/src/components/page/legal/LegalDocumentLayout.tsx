"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  Calendar,
  ChevronDown,
  Clock,
  FileText,
  Info,
  Mail,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import { LEGAL_ENTITY, type LegalSection } from "./legalData";

interface LegalDocumentLayoutProps {
  badge: string;
  title: string;
  subtitle: string;
  sections: readonly LegalSection[];
  siblingDoc: {
    label: string;
    href: string;
    description: string;
  };
  icon: "privacy" | "terms";
}

export default function LegalDocumentLayout({
  badge,
  title,
  subtitle,
  sections,
  siblingDoc,
  icon,
}: LegalDocumentLayoutProps) {
  const [activeId, setActiveId] = useState<string>(sections[0]?.id ?? "");
  const [mobileTocOpen, setMobileTocOpen] = useState(false);

  useEffect(() => {
    if (sections.length === 0) return;

    const handleIntersect: IntersectionObserverCallback = (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (visible[0]?.target.id) {
        setActiveId(visible[0].target.id);
      }
    };

    const observer = new IntersectionObserver(handleIntersect, {
      rootMargin: "-96px 0px -65% 0px",
      threshold: 0,
    });

    sections.forEach((section) => {
      const el = document.getElementById(section.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [sections]);

  const HeroIcon = icon === "privacy" ? ShieldCheck : FileText;

  return (
    <main className="overflow-x-clip bg-[#F8FBFF]">
      {/* Hero Banner */}
      <section className="relative overflow-hidden border-b border-[#DCE8F8] bg-gradient-to-br from-[#EEF5FF] via-[#F8FBFF] to-[#E7F1FD] py-14 sm:py-18 lg:py-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-45"
          style={{
            backgroundImage:
              "radial-gradient(rgba(21,101,216,0.16) 1px, transparent 1px)",
            backgroundSize: "28px 28px",
            maskImage:
              "radial-gradient(ellipse 75% 70% at 50% 45%, #000 20%, transparent 100%)",
          }}
        />
        <div className="relative z-10 mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div className="max-w-[740px]">
              <span className="inline-flex items-center gap-2 rounded-full bg-[#C6F1D6] px-4 py-1.5 text-[12.5px] font-bold text-[#0F5F35]">
                <HeroIcon size={14} strokeWidth={2.4} aria-hidden="true" />
                {badge}
              </span>
              <h1 className="mt-4 text-[2.15rem] font-extrabold leading-[1.12] tracking-[-0.03em] text-[#0A2453] sm:text-[2.85rem] lg:text-[3.15rem]">
                {title}
              </h1>
              <p className="mt-3.5 text-[15.5px] leading-[1.65] text-[#455A79] sm:text-[16.5px]">
                {subtitle}
              </p>

              {/* Document Metadata Pills */}
              <div className="mt-6 flex flex-wrap items-center gap-3 text-[13px] font-semibold text-[#1E3354]">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4E4F8] bg-white px-3.5 py-1.5 shadow-[0_4px_12px_-8px_rgba(10,36,83,0.18)]">
                  <Calendar size={14} className="text-[#1565D8]" aria-hidden="true" />
                  Effective: {LEGAL_ENTITY.effectiveDate}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4E4F8] bg-white px-3.5 py-1.5 shadow-[0_4px_12px_-8px_rgba(10,36,83,0.18)]">
                  <Clock size={14} className="text-[#1565D8]" aria-hidden="true" />
                  Updated: {LEGAL_ENTITY.lastUpdated}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4E4F8] bg-white px-3.5 py-1.5 shadow-[0_4px_12px_-8px_rgba(10,36,83,0.18)]">
                  <Building2 size={14} className="text-[#1565D8]" aria-hidden="true" />
                  {LEGAL_ENTITY.companyName}
                </span>
              </div>
            </div>

            {/* Sibling Legal Doc Switch Card */}
            <Link
              href={siblingDoc.href}
              className="group inline-flex w-full items-center justify-between gap-4 rounded-2xl border border-[#D4E4F8] bg-white p-4 shadow-[0_10px_28px_-16px_rgba(10,36,83,0.2)] transition-all hover:border-[#1565D8]/50 hover:shadow-[0_14px_32px_-16px_rgba(21,101,216,0.25)] lg:max-w-[300px]"
            >
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#526582]">
                  Related Document
                </p>
                <p className="mt-1 text-[15px] font-extrabold text-[#0A2453] transition-colors group-hover:text-[#1565D8]">
                  {siblingDoc.label}
                </p>
                <p className="mt-0.5 text-[12.5px] text-[#526582]">
                  {siblingDoc.description}
                </p>
              </div>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#EEF5FF] text-[#1565D8] transition-all group-hover:translate-x-0.5 group-hover:bg-[#1565D8] group-hover:text-white">
                <ArrowRight size={16} aria-hidden="true" />
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* Main Content Grid */}
      <section className="py-10 sm:py-14 lg:py-16">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          {/* Mobile Collapsible TOC */}
          <div className="mb-6 lg:hidden">
            <button
              type="button"
              onClick={() => setMobileTocOpen((prev) => !prev)}
              aria-expanded={mobileTocOpen}
              className="flex w-full items-center justify-between rounded-2xl border border-[#DCE8F8] bg-white px-4 py-3.5 text-left text-[14px] font-bold text-[#0A2453] shadow-sm cursor-pointer"
            >
              <span>Jump to Section</span>
              <ChevronDown
                size={18}
                className={`text-[#1565D8] transition-transform duration-200 ${
                  mobileTocOpen ? "rotate-180" : ""
                }`}
              />
            </button>
            {mobileTocOpen && (
              <nav
                aria-label="Mobile table of contents"
                className="mt-2 rounded-2xl border border-[#DCE8F8] bg-white p-3 shadow-sm"
              >
                <ul className="space-y-1">
                  {sections.map((section) => {
                    const isActive = activeId === section.id;
                    return (
                      <li key={section.id}>
                        <a
                          href={`#${section.id}`}
                          onClick={() => {
                            setActiveId(section.id);
                            setMobileTocOpen(false);
                          }}
                          className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13.5px] font-semibold transition-colors ${
                            isActive
                              ? "bg-[#EEF5FF] text-[#1565D8]"
                              : "text-[#455A79] hover:bg-[#F5F9FF] hover:text-[#0A2453]"
                          }`}
                        >
                          <span className="text-[11.5px] font-extrabold opacity-70">
                            {section.number}
                          </span>
                          <span>{section.title}</span>
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            )}
          </div>

          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[290px_1fr] lg:gap-10">
            {/* Desktop Sticky Table of Contents */}
            <aside className="hidden lg:sticky lg:top-[96px] lg:block">
              <div className="rounded-2xl border border-[#DCE8F8] bg-white p-5 shadow-[0_12px_32px_-20px_rgba(10,36,83,0.16)]">
                <p className="text-[11.5px] font-extrabold uppercase tracking-[0.08em] text-[#526582]">
                  On This Page
                </p>
                <nav aria-label="Table of contents" className="mt-3.5">
                  <ul className="space-y-1">
                    {sections.map((section) => {
                      const isActive = activeId === section.id;
                      return (
                        <li key={section.id}>
                          <a
                            href={`#${section.id}`}
                            onClick={() => setActiveId(section.id)}
                            className={`flex items-start gap-2.5 rounded-xl px-3 py-2 text-[13px] leading-[1.35] font-semibold transition-colors ${
                              isActive
                                ? "bg-[#EEF5FF] text-[#1565D8]"
                                : "text-[#455A79] hover:bg-[#F5F9FF] hover:text-[#0A2453]"
                            }`}
                          >
                            <span
                              className={`mt-px shrink-0 text-[11px] font-extrabold ${
                                isActive ? "text-[#1565D8]" : "text-[#7A90B0]"
                              }`}
                            >
                              {section.number}
                            </span>
                            <span>{section.title}</span>
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                </nav>
              </div>
            </aside>

            {/* Legal Document Body */}
            <div className="space-y-8">
              <article className="rounded-3xl border border-[#DCE8F8] bg-white p-6 shadow-[0_18px_48px_-26px_rgba(10,36,83,0.14)] sm:p-10">
                <div className="divide-y divide-[#E7F0FA]">
                  {sections.map((section, index) => (
                    <section
                      key={section.id}
                      id={section.id}
                      className={`scroll-mt-24 ${
                        index === 0 ? "pb-8" : "py-8"
                      } ${index === sections.length - 1 ? "pb-0" : ""}`}
                    >
                      <div className="flex items-start gap-3.5">
                        <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#EEF5FF] text-[12px] font-extrabold text-[#1565D8]">
                          {section.number}
                        </span>
                        <div className="min-w-0 flex-1">
                          <h2 className="text-[1.25rem] font-extrabold leading-[1.3] tracking-[-0.015em] text-[#0A2453] sm:text-[1.4rem]">
                            {section.title}
                          </h2>

                          {section.body?.map((paragraph, pIdx) => (
                            <p
                              key={pIdx}
                              className="mt-3.5 text-[15px] leading-[1.72] text-[#3F5370]"
                            >
                              {paragraph}
                            </p>
                          ))}

                          {section.callout && (
                            <div
                              role="note"
                              className={`mt-5 flex items-start gap-3 rounded-2xl border p-4 sm:p-5 ${
                                section.callout.tone === "warning"
                                  ? "border-[#FDE68A] bg-[#FFFBEB] text-[#78350F]"
                                  : "border-[#CFE2FA] bg-[#F2F7FF] text-[#1E3A6E]"
                              }`}
                            >
                              {section.callout.tone === "warning" ? (
                                <AlertTriangle
                                  size={19}
                                  className="mt-0.5 shrink-0 text-[#D97706]"
                                  aria-hidden="true"
                                />
                              ) : (
                                <Info
                                  size={19}
                                  className="mt-0.5 shrink-0 text-[#1565D8]"
                                  aria-hidden="true"
                                />
                              )}
                              <div>
                                <p className="text-[13.5px] font-extrabold">
                                  {section.callout.title}
                                </p>
                                <p className="mt-1 text-[13.5px] leading-[1.62] opacity-90">
                                  {section.callout.text}
                                </p>
                              </div>
                            </div>
                          )}

                          {section.bullets && (
                            <ul className="mt-4 space-y-2.5">
                              {section.bullets.map((bullet, bIdx) => (
                                <li
                                  key={bIdx}
                                  className="flex items-start gap-2.5 text-[14.75px] leading-[1.65] text-[#3F5370]"
                                >
                                  <span
                                    aria-hidden="true"
                                    className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#1565D8]"
                                  />
                                  <span>{bullet}</span>
                                </li>
                              ))}
                            </ul>
                          )}

                          {section.subSections && (
                            <div className="mt-5 space-y-5">
                              {section.subSections.map((sub, sIdx) => (
                                <div
                                  key={sIdx}
                                  className="rounded-2xl border border-[#E6EFFA] bg-[#F9FCFF] p-4 sm:p-5"
                                >
                                  <h3 className="text-[15px] font-bold text-[#0A2453]">
                                    {sub.title}
                                  </h3>
                                  {sub.body?.map((p, pIdx) => (
                                    <p
                                      key={pIdx}
                                      className="mt-2 text-[14.25px] leading-[1.65] text-[#455A79]"
                                    >
                                      {p}
                                    </p>
                                  ))}
                                  {sub.bullets && (
                                    <ul className="mt-3 space-y-2">
                                      {sub.bullets.map((bullet, bIdx) => (
                                        <li
                                          key={bIdx}
                                          className="flex items-start gap-2.5 text-[14.25px] leading-[1.62] text-[#455A79]"
                                        >
                                          <span
                                            aria-hidden="true"
                                            className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#1565D8]/80"
                                          />
                                          <span>{bullet}</span>
                                        </li>
                                      ))}
                                    </ul>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </section>
                  ))}
                </div>
              </article>

              {/* Official Legal Contact Card */}
              <div className="rounded-3xl border border-[#DCE8F8] bg-gradient-to-br from-[#0A2453] via-[#0F3372] to-[#1565D8] p-7 text-white shadow-[0_20px_50px_-24px_rgba(10,36,83,0.35)] sm:p-9">
                <p className="text-[11.5px] font-extrabold uppercase tracking-[0.08em] text-[#93C5FD]">
                  Official Legal &amp; Support Contact
                </p>
                <h2 className="mt-2 text-[1.45rem] font-extrabold leading-tight sm:text-[1.65rem]">
                  {LEGAL_ENTITY.companyName}
                </h2>
                <p className="mt-1.5 text-[14px] text-sky-100/85">
                  Operator of {LEGAL_ENTITY.brandName} · Business Hours:{" "}
                  {LEGAL_ENTITY.businessHours}
                </p>

                <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="rounded-2xl bg-white/10 p-4 backdrop-blur-sm">
                    <div className="flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.06em] text-[#BAE6FD]">
                      <MapPin size={14} aria-hidden="true" />
                      Registered Office
                    </div>
                    <p className="mt-1.5 text-[13.5px] leading-[1.55] text-white/90">
                      {LEGAL_ENTITY.registeredOffice}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-white/10 p-4 backdrop-blur-sm">
                    <div className="flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.06em] text-[#BAE6FD]">
                      <MapPin size={14} aria-hidden="true" />
                      Operator Office
                    </div>
                    <p className="mt-1.5 text-[13.5px] leading-[1.55] text-white/90">
                      {LEGAL_ENTITY.operatorOffice}
                    </p>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <a
                    href={`mailto:${LEGAL_ENTITY.supportEmail}`}
                    className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-[14px] font-bold text-[#0A2453] shadow-sm transition hover:bg-[#EEF5FF]"
                  >
                    <Mail size={15} className="text-[#1565D8]" aria-hidden="true" />
                    {LEGAL_ENTITY.supportEmail}
                  </a>
                  <Link
                    href="/contact"
                    className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-2.5 text-[14px] font-bold text-white transition hover:bg-white/20"
                  >
                    Contact Form
                    <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
