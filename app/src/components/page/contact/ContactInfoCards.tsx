import { Clock, Mail, MapPin, type LucideIcon } from "lucide-react";

interface ContactInfoItem {
  icon: LucideIcon;
  label: string;
  value: string;
  href?: string;
  hint: string;
}

const CONTACT_INFO: readonly ContactInfoItem[] = [
  {
    icon: Mail,
    label: "Email Support",
    value: "support@smartpharmanetwork.com",
    href: "mailto:support@smartpharmanetwork.com",
    hint: "Best for quotes, onboarding & general queries",
  },
  {
    icon: Clock,
    label: "Working Hours",
    value: "Mon – Sat · 9 AM – 7 PM IST",
    hint: "Scheduled demos available in morning & afternoon slots",
  },
  {
    icon: MapPin,
    label: "Coverage & Onboarding",
    value: "Infozy SMS · Remote-First",
    hint: "Guided cloud setup across cities & multi-branch groups",
  },
];

export default function ContactInfoCards() {
  return (
    <section className="py-12 sm:py-14">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {CONTACT_INFO.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="rounded-2xl border border-[#DCE8F8] bg-[#F8FBFF] p-6">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-[#1565D8] ring-1 ring-[#DCE8F8]">
                  <Icon size={21} />
                </span>
                <p className="mt-4 text-xs font-extrabold uppercase tracking-[0.06em] text-[#526582]">{item.label}</p>
                {item.href ? (
                  <a href={item.href} className="mt-1 block break-all text-[15px] font-extrabold text-[#0A2453] hover:text-[#1565D8]">
                    {item.value}
                  </a>
                ) : (
                  <p className="mt-1 text-[15px] font-extrabold text-[#0A2453]">{item.value}</p>
                )}
                <p className="mt-1.5 text-[13px] text-[#526582]">{item.hint}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
