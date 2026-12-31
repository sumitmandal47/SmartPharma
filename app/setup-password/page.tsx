import { Suspense } from "react";
import type { Metadata } from "next";
import SetupPasswordClient from "@/components/auth/SetupPasswordClient";

export const metadata: Metadata = {
  title: "Set Up Password | Smart Pharma Network",
  description: "Complete your invited Smart Pharma Network account setup.",
};

export default function SetupPasswordPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#F4F9FF] text-sm font-semibold text-[#526582]">
          Loading setup page...
        </main>
      }
    >
      <SetupPasswordClient />
    </Suspense>
  );
}
