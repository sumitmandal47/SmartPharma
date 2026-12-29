import { ArrowUpRight, Building2, FileText, MapPin } from "lucide-react";
import {
  getGoogleMapsDirectionsUrl,
  type InternationalBranch,
} from "@/data/branches";
import BranchCard from "./BranchCard";

interface InternationalBranchCardProps {
  branch: InternationalBranch;
}

export default function InternationalBranchCard({
  branch,
}: InternationalBranchCardProps) {
  const mapUrl = getGoogleMapsDirectionsUrl(branch.address);

  return (
    <BranchCard
      country={branch.country}
      countryCode={branch.countryCode}
      mapHref={mapUrl}
      mapAriaLabel={`Open directions to ${branch.branchName} branch on Google Maps`}
      footer={
        <a
          href={mapUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#6D28D9] transition-colors hover:text-[#4C1D95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9] focus-visible:ring-offset-2 rounded-md"
        >
          View on Google Maps
          <ArrowUpRight size={15} strokeWidth={2.2} aria-hidden="true" />
        </a>
      }
    >
      {/* Branch / City Name */}
      <div className="min-w-0">
        <h4 className="text-[1.35rem] font-extrabold leading-snug tracking-[-0.02em] text-[#0A2453]">
          {branch.branchName}
        </h4>
        <p className="mt-0.5 text-[12.5px] font-medium text-[#64748B]">
          {branch.regionLabel}
        </p>
      </div>

      {/* Structured Corporate Details */}
      <dl className="mt-5 flex flex-1 flex-col gap-4">
        {/* Company Name */}
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F5F3FF] text-[#6D28D9]">
            <Building2 size={16} strokeWidth={2.1} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <dt className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#64748B]">
              Company Name
            </dt>
            <dd className="mt-0.5 select-text break-words text-[13.5px] font-bold leading-[1.45] text-[#0A2453]">
              {branch.companyName}
            </dd>
          </div>
        </div>

        {/* Registration / Licence Number */}
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F5F3FF] text-[#6D28D9]">
            <FileText size={16} strokeWidth={2.1} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <dt className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#64748B]">
              Licence No
            </dt>
            <dd className="mt-0.5 select-text break-words font-mono text-[13px] font-semibold tracking-[0.02em] text-[#334155]">
              {branch.licenceNo}
            </dd>
          </div>
        </div>

        {/* Full Office Address */}
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F5F3FF] text-[#6D28D9]">
            <MapPin size={16} strokeWidth={2.1} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <dt className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#64748B]">
              Address
            </dt>
            <dd className="mt-0.5">
              <address className="select-text break-words text-[13.5px] not-italic font-medium leading-[1.6] text-[#475569]">
                {branch.address}
              </address>
            </dd>
          </div>
        </div>
      </dl>
    </BranchCard>
  );
}
