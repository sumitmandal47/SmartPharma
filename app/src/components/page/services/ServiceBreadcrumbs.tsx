import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface ServiceBreadcrumbsProps {
  items: BreadcrumbItem[];
  variant?: "light" | "dark";
}

export default function ServiceBreadcrumbs({
  items,
  variant = "light",
}: ServiceBreadcrumbsProps) {
  const isDark = variant === "dark";

  return (
    <nav
      aria-label="Breadcrumb"
      className="flex flex-wrap items-center gap-1.5 text-[13px] font-semibold"
    >
      <Link
        href="/home"
        className={`inline-flex items-center gap-1.5 transition-colors ${
          isDark
            ? "text-sky-200/80 hover:text-white"
            : "text-[#526582] hover:text-[#1565D8]"
        }`}
      >
        <Home size={13.5} />
        <span>Home</span>
      </Link>

      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <span key={item.label} className="inline-flex items-center gap-1.5">
            <ChevronRight
              size={14}
              className={isDark ? "text-sky-300/50" : "text-[#9DBCE6]"}
              aria-hidden="true"
            />
            {item.href && !isLast ? (
              <Link
                href={item.href}
                className={`transition-colors ${
                  isDark
                    ? "text-sky-200/80 hover:text-white"
                    : "text-[#526582] hover:text-[#1565D8]"
                }`}
              >
                {item.label}
              </Link>
            ) : (
              <span
                aria-current={isLast ? "page" : undefined}
                className={isDark ? "font-bold text-white" : "font-bold text-[#1565D8]"}
              >
                {item.label}
              </span>
            )}
          </span>
        );
      })}
    </nav>
  );
}
