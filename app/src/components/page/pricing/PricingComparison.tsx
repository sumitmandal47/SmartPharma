import { Fragment } from "react";
import { Check, Minus } from "lucide-react";
import { COMPARISON_GROUPS } from "./pricingData";

function renderCell(val: boolean | string) {
  if (val === true) {
    return (
      <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#E6F9EE] text-[#0F5F35]">
        <Check size={14} strokeWidth={3} />
      </span>
    );
  }
  if (val === false) return <Minus size={16} className="mx-auto text-[#B5C6DC]" />;
  return <span className="text-[13px] font-bold text-[#0A2453]">{val}</span>;
}

export default function PricingComparison() {
  return (
    <section className="border-t border-[#E3EEFB] bg-[#F8FBFF] py-16 sm:py-20">
      <div className="mx-auto max-w-[1160px] px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[640px] text-center">
          <p className="section-rule text-[14px] font-bold text-[#0A2453]">Detailed Comparison</p>
          <h2 className="mt-2.5 text-[1.75rem] font-extrabold text-[#0A2453] sm:text-[2.2rem]">
            Compare Capabilities Side by Side
          </h2>
        </div>

        <div className="mt-10 overflow-x-auto rounded-3xl border border-[#DCE8F8] bg-white shadow-sm">
          <table className="w-full min-w-[640px] border-collapse text-left">
            <thead className="bg-[#0A2453] text-xs font-extrabold uppercase tracking-[0.06em] text-white">
              <tr>
                <th className="px-6 py-4">Capability</th>
                <th className="px-5 py-4 text-center">Starter</th>
                <th className="bg-[#1565D8] px-5 py-4 text-center">Professional</th>
                <th className="px-5 py-4 text-center">Enterprise</th>
              </tr>
            </thead>
            <tbody>
              {COMPARISON_GROUPS.map((group) => (
                <Fragment key={group.group}>
                  <tr className="bg-[#F1F6FD]">
                    <td colSpan={4} className="px-6 py-2.5 text-[12px] font-extrabold uppercase tracking-[0.05em] text-[#1565D8]">
                      {group.group}
                    </td>
                  </tr>
                  {group.rows.map((row) => (
                    <tr key={row.label} className="border-t border-[#E7F0FA] text-[14px]">
                      <td className="px-6 py-3.5 font-semibold text-[#1E3354]">{row.label}</td>
                      <td className="px-5 py-3.5 text-center">{renderCell(row.starter)}</td>
                      <td className="bg-[#F7FAFF] px-5 py-3.5 text-center">{renderCell(row.pro)}</td>
                      <td className="px-5 py-3.5 text-center">{renderCell(row.ent)}</td>
                    </tr>
                  ))}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
