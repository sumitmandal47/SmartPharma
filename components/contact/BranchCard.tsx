import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import type { CountryCode } from "@/data/branches";
import CountryFlag from "./CountryFlag";

interface BranchCardProps {
  country: string;
  countryCode: CountryCode;
  badgeText?: string;
  mapHref?: string;
  mapAriaLabel?: string;
  featured?: boolean;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
}

export default function BranchCard({
  country,
  countryCode,
  badgeText,
  mapHref,
  mapAriaLabel,
  featured = false,
  children,
  footer,
  className = "",
}: BranchCardProps) {
  return (
    <article
      className={`group relative flex h-full flex-col overflow-hidden rounded-[24px] border bg-white transition-all duration-300 ease-out hover:-translate-y-1 ${
        featured
          ? "border-[#E3DDF8] p-6 shadow-[0_14px_40px_-16px_rgba(91,33,182,0.12)] hover:border-[#C4B5FD] hover:shadow-[0_24px_54px_-18px_rgba(91,33,182,0.2)] sm:p-8 lg:p-10"
          : "border-[#E7EAF3] p-6 shadow-[0_10px_30px_-14px_rgba(10,36,83,0.09)] hover:border-[#CFC4F7] hover:shadow-[0_20px_44px_-16px_rgba(91,33,182,0.16)] sm:p-7"
      } ${className}`}
    >
      {/* Subtle purple top accent bar */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 top-0 h-[3px] transition-opacity duration-300 ${
          featured
            ? "bg-gradient-to-r from-[#5B21B6] via-[#7C3AED] to-[#A78BFA] opacity-100"
            : "bg-gradient-to-r from-[#6D28D9] via-[#8B5CF6] to-[#C4B5FD] opacity-0 group-hover:opacity-100"
        }`}
      />

      {/* Card Header: Flag + Code Badge (top-left), Arrow Icon (top-right) */}
      <div className="flex items-start justify-between gap-4">
        <div
          className={
            featured
              ? "flex flex-wrap items-center gap-3.5"
              : "flex flex-col items-start gap-2.5"
          }
        >
          <CountryFlag
            code={countryCode}
            country={country}
            size={featured ? "lg" : "md"}
          />
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-full border border-[#E5DDFB] bg-[#F5F3FF] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[#5B21B6]">
              {countryCode}
            </span>
            {badgeText && (
              <span className="inline-flex items-center rounded-full bg-[#EDE9FE] px-3 py-0.5 text-[11.5px] font-semibold text-[#5B21B6]">
                {badgeText}
              </span>
            )}
          </div>
        </div>

        {mapHref && (
          <a
            href={mapHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={mapAriaLabel ?? `Open directions to ${country} office on Google Maps`}
            title="Get directions on Google Maps"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#E6E8F2] bg-[#F8F7FC] text-[#5B21B6] transition-all duration-200 hover:border-[#6D28D9] hover:bg-[#6D28D9] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9] focus-visible:ring-offset-2"
          >
            <ArrowUpRight
              size={17}
              strokeWidth={2.2}
              className="transition-transform duration-200 group-hover:translate-x-[1px] group-hover:-translate-y-[1px]"
            />
          </a>
        )}
      </div>

      {/* Main Content */}
      <div className={`flex flex-1 flex-col ${featured ? "mt-6" : "mt-5"}`}>
        {children}
      </div>

      {/* Optional Footer */}
      {footer && <div className="mt-6 pt-4 border-t border-[#F0F1F7]">{footer}</div>}
    </article>
  );
}
