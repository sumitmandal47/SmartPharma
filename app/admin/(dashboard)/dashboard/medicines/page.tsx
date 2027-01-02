import { Suspense } from "react";
import type { Metadata } from "next";
import { Loader2 } from "lucide-react";
import { checkPageOrgAdminSession } from "@/lib/auth/guards";
import OrgMedicinesClient from "@/components/org/OrgMedicinesClient";

export const instant = false;

export const metadata: Metadata = {
  title: "Medicines | Smart Pharma Network",
  description:
    "Browse the medicine inventory and add medicines for your organisation.",
};

async function OrgMedicinesLoader() {
  const access = await checkPageOrgAdminSession();
  if (!access.allowed) return null;
  return <OrgMedicinesClient />;
}

export default function AdminMedicinesPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center rounded-2xl border border-slate-200/80 bg-white p-12 text-sm text-slate-500 shadow-sm">
          <Loader2 size={18} className="mr-2 animate-spin text-[#1D6BFF]" />
          Loading medicines...
        </div>
      }
    >
      <OrgMedicinesLoader />
    </Suspense>
  );
}
