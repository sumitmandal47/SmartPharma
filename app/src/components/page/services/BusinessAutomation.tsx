import { Settings2 } from "lucide-react";

const AUTOMATION_ROWS = [
  { task: "Expiry Checking", manual: "Walk shelves & check packs monthly", auto: "Instant 30/60/90-day alerts inside dashboard" },
  { task: "Low-Stock Reordering", manual: "Guess quantities from memory", auto: "Reorder triggers based on live thresholds" },
  { task: "GST Invoice Math", manual: "Manual rate & tax entry errors", auto: "Auto CGST/SGST/IGST & HSN breakup" },
  { task: "Substitute Lookup", manual: "Flip catalogs or call peers", auto: "One-click salt-equivalent alternatives" },
  { task: "Branch Reporting", manual: "Collect Excel files from outlets", auto: "Real-time consolidated owner view" },
] as const;

export default function BusinessAutomation() {
  return (
    <section className="py-16 sm:py-20">
      <div className="mx-auto max-w-[1160px] px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2.5">
          <Settings2 size={20} className="text-[#1565D8]" />
          <p className="text-[13px] font-extrabold uppercase tracking-[0.08em] text-[#1565D8]">
            Business Automation
          </p>
        </div>
        <h2 className="mt-2 text-[1.75rem] font-extrabold text-[#0A2453] sm:text-[2.2rem]">
          Eliminate Repetitive Manual Pharma Tasks
        </h2>

        <div className="mt-8 overflow-x-auto rounded-3xl border border-[#DCE8F8]">
          <table className="w-full min-w-[600px] border-collapse text-left text-[14px]">
            <thead className="bg-[#F4F9FF] text-xs font-extrabold uppercase tracking-[0.06em] text-[#0A2453]">
              <tr>
                <th className="px-6 py-4">Workflow Area</th>
                <th className="px-6 py-4">Manual Process</th>
                <th className="px-6 py-4 text-[#1565D8]">Automated With SPN</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7F0FA] bg-white">
              {AUTOMATION_ROWS.map((row) => (
                <tr key={row.task}>
                  <td className="px-6 py-4 font-extrabold text-[#0A2453]">{row.task}</td>
                  <td className="px-6 py-4 text-[#526582]">{row.manual}</td>
                  <td className="px-6 py-4 font-semibold text-[#0F5F35]">{row.auto}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
