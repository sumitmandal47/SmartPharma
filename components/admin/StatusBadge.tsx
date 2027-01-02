const TONE_MAP: Record<string, string> = {
  ACTIVE: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  SUCCESS: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  ACCEPTED: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  TRIALING: "bg-sky-50 text-sky-700 ring-sky-200",
  PENDING: "bg-amber-50 text-amber-700 ring-amber-200",
  PENDING_INVITATION: "bg-amber-50 text-amber-700 ring-amber-200",
  INVITED: "bg-amber-50 text-amber-700 ring-amber-200",
  PENDING_SETUP: "bg-amber-50 text-amber-700 ring-amber-200",
  INACTIVE: "bg-slate-100 text-slate-600 ring-slate-200",
  PAST_DUE: "bg-orange-50 text-orange-700 ring-orange-200",
  BLOCKED: "bg-rose-50 text-rose-700 ring-rose-200",
  SUSPENDED: "bg-red-50 text-red-700 ring-red-200",
  DISCONTINUED: "bg-amber-50 text-amber-700 ring-amber-200",
  ARCHIVED: "bg-slate-100 text-slate-600 ring-slate-200",
  CANCELLED: "bg-slate-100 text-slate-600 ring-slate-200",
  EXPIRED: "bg-slate-100 text-slate-600 ring-slate-200",
  REVOKED: "bg-slate-100 text-slate-600 ring-slate-200",
  FAILURE: "bg-red-50 text-red-700 ring-red-200",
  DENIED: "bg-red-50 text-red-700 ring-red-200",
  SUPER_ADMIN: "bg-indigo-50 text-indigo-700 ring-indigo-200",
  ADMIN: "bg-blue-50 text-blue-700 ring-blue-200",
  ORGANIZATION_ADMIN: "bg-cyan-50 text-cyan-700 ring-cyan-200",
  BRANCH_MANAGER: "bg-indigo-50 text-indigo-700 ring-indigo-200",
  PHARMACIST: "bg-teal-50 text-teal-700 ring-teal-200",
  SALES_STAFF: "bg-sky-50 text-sky-700 ring-sky-200",
  STAFF: "bg-slate-100 text-slate-700 ring-slate-200",
};

const LABEL_MAP: Record<string, string> = {
  PENDING_INVITATION: "Pending",
  INVITED: "Invited",
  PENDING_SETUP: "Pending Setup",
  ACTIVE: "Active",
  INACTIVE: "Inactive",
  BLOCKED: "Blocked",
  SUSPENDED: "Suspended",
  DISCONTINUED: "Discontinued",
  ARCHIVED: "Archived",
  BRANCH_MANAGER: "Branch Manager",
  PHARMACIST: "Pharmacist",
  SALES_STAFF: "Sales Staff",
  STAFF: "General Staff",
  ORGANIZATION_ADMIN: "Organisation Admin",
};

export function StatusBadge({
  value,
  label,
}: {
  value: string;
  label?: string;
}) {
  const classes =
    TONE_MAP[value] ?? "bg-slate-100 text-slate-700 ring-slate-200";
  const text = label ?? LABEL_MAP[value] ?? value.replaceAll("_", " ");
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-bold tracking-wide ring-1 ring-inset ${classes}`}
    >
      {text}
    </span>
  );
}
