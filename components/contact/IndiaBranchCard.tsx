import { ArrowUpRight, Building2, MapPin } from "lucide-react";
import { getGoogleMapsDirectionsUrl, type IndiaBranch } from "@/data/branches";
import BranchCard from "./BranchCard";

interface IndiaBranchCardProps {
  branch: IndiaBranch;
}

export default function IndiaBranchCard({ branch }: IndiaBranchCardProps) {
  const primaryMapUrl = getGoogleMapsDirectionsUrl(branch.offices[0].address);

  return (
    <BranchCard
      country={branch.country}
      countryCode={branch.countryCode}
      badgeText="Headquarters & Operations"
      mapHref={primaryMapUrl}
      mapAriaLabel="Open directions to India Registration Office on Google Maps"
      featured
      className="bg-gradient-to-br from-white via-white to-[#F9F7FF]"
    >
      {/* Country & Company Header */}
      <div className="flex flex-col gap-3 border-b border-[#EFECF8] pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <h4 className="text-[1.75rem] font-extrabold leading-tight tracking-[-0.025em] text-[#0A2453] sm:text-[2.1rem]">
            {branch.branchName}
          </h4>
          <div className="mt-2.5 flex items-start gap-2.5">
            <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F3EFFF] text-[#6D28D9]">
              <Building2 size={17} strokeWidth={2.1} aria-hidden="true" />
            </span>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.07em] text-[#6B7280]">
                Company Name
              </p>
              <p className="select-text break-words text-[15px] font-bold text-[#0A2453] sm:text-[16px]">
                {branch.companyName}
              </p>
            </div>
          </div>
        </div>

        <p className="text-[13px] font-medium text-[#5B6478] lg:text-right">
          2 Verified Office Locations
          <span className="mx-2 text-[#CBD5E1]" aria-hidden="true">
            •
          </span>
          Indore &amp; Mumbai
        </p>
      </div>

      {/* Registration & Operator Offices */}
      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5">
        {branch.offices.map((office) => {
          const mapUrl = getGoogleMapsDirectionsUrl(office.address);
          return (
            <div
              key={office.label}
              className="flex flex-col justify-between rounded-2xl border border-[#ECE8F8] bg-[#FBFAFF] p-5 transition-colors duration-200 hover:border-[#D6CBF7] hover:bg-[#F6F3FF]/60 sm:p-6"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#6D28D9] shadow-[0_2px_8px_rgba(91,33,182,0.08)] ring-1 ring-[#E7E0FA]">
                      <MapPin size={18} strokeWidth={2.1} aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-[12px] font-extrabold uppercase tracking-[0.06em] text-[#5B21B6]">
                        {office.label}
                      </p>
                      {office.cityTag && (
                        <p className="text-[12px] font-medium text-[#64748B]">
                          {office.cityTag}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <address className="mt-4 select-text break-words text-[14.5px] not-italic font-medium leading-[1.65] text-[#1E293B]">
                  {office.address}
                </address>
              </div>

              <div className="mt-5">
                <a
                  href={mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#6D28D9] transition-colors hover:text-[#4C1D95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9] focus-visible:ring-offset-2 rounded-md"
                >
                  Get Directions
                  <ArrowUpRight size={15} strokeWidth={2.2} aria-hidden="true" />
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </BranchCard>
  );
}
