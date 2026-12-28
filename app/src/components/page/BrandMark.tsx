import Image from "next/image";

interface BrandMarkProps {
  variant?: "light" | "dark";
  className?: string;
}

/**
 * Renders the horizontal Smart Pharma logo (/public/logo.png).
 * The source PNG (1536x1024, transparent background) contains outer padding
 * around the actual lockup (bbox: x=80..1490, y=201..733), so we frame the
 * padded content area cleanly without modifying the original asset.
 */
export function LogoFrame({
  className = "",
  priority = false,
}: {
  className?: string;
  priority?: boolean;
}) {
  return (
    <span
      className={`relative block aspect-[1442/564] shrink-0 overflow-hidden ${className}`}
    >
      <Image
        src="/logo.png"
        alt="Smart Pharma — Smarter Medicine. Stronger Business."
        width={1536}
        height={1024}
        priority={priority}
        className="pointer-events-none absolute max-w-none select-none"
        style={{
          width: "106.52%",
          height: "181.56%",
          left: "-4.44%",
          top: "-32.80%",
        }}
      />
    </span>
  );
}

export default function BrandMark({
  variant = "light",
  className = "",
}: BrandMarkProps) {
  const isDark = variant === "dark";

  if (isDark) {
    return (
      <span
        className={`inline-flex items-center rounded-xl bg-white px-4 py-2.5 shadow-[0_8px_24px_-10px_rgba(0,0,0,0.45)] select-none ${className}`}
      >
        <LogoFrame className="h-[60px] sm:h-[64px]" />
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center select-none ${className}`}>
      <LogoFrame className="h-[52px] sm:h-[58px]" priority />
    </span>
  );
}
