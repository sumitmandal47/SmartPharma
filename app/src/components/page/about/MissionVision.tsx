import { Eye, Target } from "lucide-react";

export default function MissionVision() {
  return (
    <section className="py-6 sm:py-10">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-3xl bg-[#0A2453] p-8 text-white sm:p-10">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/12 text-[#93C5FD]">
              <Target size={24} />
            </span>
            <p className="mt-5 text-xs font-extrabold uppercase tracking-[0.08em] text-[#93C5FD]">Our Mission</p>
            <h2 className="mt-2 text-[1.7rem] font-extrabold leading-tight">
              Make modern pharma operations effortless for every business
            </h2>
            <p className="mt-3.5 text-[15px] leading-[1.65] text-sky-100/82">
              Equip retail pharmacies, wholesale distributors, and multi-branch teams with one reliable cloud platform that eliminates manual guesswork, protects margins, and speeds up medicine access for patients.
            </p>
          </div>

          <div className="rounded-3xl border border-[#CFE2FA] bg-gradient-to-br from-[#EEF5FF] to-[#E2EEFF] p-8 text-[#0A2453] sm:p-10">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#1565D8] text-white">
              <Eye size={24} />
            </span>
            <p className="mt-5 text-xs font-extrabold uppercase tracking-[0.08em] text-[#1565D8]">Our Vision</p>
            <h2 className="mt-2 text-[1.7rem] font-extrabold leading-tight">
              Build a connected, transparent pharmaceutical network
            </h2>
            <p className="mt-3.5 text-[15px] leading-[1.65] text-[#354B6B]">
              Envision an ecosystem where every medical store, stockist, and dealer works with live composition intelligence, seamless availability discovery, and trustworthy digital workflows across regions.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
