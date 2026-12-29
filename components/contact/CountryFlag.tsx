import type { CountryCode } from "@/data/branches";

interface CountryFlagProps {
  code: CountryCode;
  country: string;
  size?: "md" | "lg";
}

function FivePointStar({
  cx,
  cy,
  r,
  fill,
}: {
  cx: number;
  cy: number;
  r: number;
  fill: string;
}) {
  const points: string[] = [];
  for (let i = 0; i < 10; i++) {
    const angle = (-90 + i * 36) * (Math.PI / 180);
    const radius = i % 2 === 0 ? r : r * 0.382;
    const x = cx + radius * Math.cos(angle);
    const y = cy + radius * Math.sin(angle);
    points.push(`${x.toFixed(2)},${y.toFixed(2)}`);
  }
  return <polygon points={points.join(" ")} fill={fill} />;
}

function FourteenPointStar({
  cx,
  cy,
  outerR,
  innerR,
  fill,
}: {
  cx: number;
  cy: number;
  outerR: number;
  innerR: number;
  fill: string;
}) {
  const points: string[] = [];
  for (let i = 0; i < 28; i++) {
    const angle = (-90 + i * (360 / 28)) * (Math.PI / 180);
    const radius = i % 2 === 0 ? outerR : innerR;
    const x = cx + radius * Math.cos(angle);
    const y = cy + radius * Math.sin(angle);
    points.push(`${x.toFixed(2)},${y.toFixed(2)}`);
  }
  return <polygon points={points.join(" ")} fill={fill} />;
}

export default function CountryFlag({
  code,
  country,
  size = "md",
}: CountryFlagProps) {
  const dimensions =
    size === "lg" ? "h-11 w-[62px] rounded-xl" : "h-9 w-[52px] rounded-lg";

  return (
    <span
      className={`inline-flex shrink-0 overflow-hidden bg-white shadow-[0_2px_8px_rgba(15,23,42,0.12)] ring-1 ring-slate-900/10 ${dimensions}`}
      role="img"
      aria-label={`${country} flag`}
    >
      {code === "IN" && (
        <svg viewBox="0 0 60 40" className="h-full w-full" aria-hidden="true">
          <rect width="60" height="13.34" y="0" fill="#FF9933" />
          <rect width="60" height="13.33" y="13.34" fill="#FFFFFF" />
          <rect width="60" height="13.34" y="26.67" fill="#138808" />
          <circle
            cx="30"
            cy="20"
            r="4.7"
            fill="none"
            stroke="#000080"
            strokeWidth="0.9"
          />
          <circle cx="30" cy="20" r="0.9" fill="#000080" />
          {Array.from({ length: 12 }).map((_, i) => {
            const angle = (i * 30 * Math.PI) / 180;
            const x1 = 30 - 4.4 * Math.cos(angle);
            const y1 = 20 - 4.4 * Math.sin(angle);
            const x2 = 30 + 4.4 * Math.cos(angle);
            const y2 = 20 + 4.4 * Math.sin(angle);
            return (
              <line
                key={i}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="#000080"
                strokeWidth="0.45"
              />
            );
          })}
        </svg>
      )}

      {code === "SG" && (
        <svg viewBox="0 0 60 40" className="h-full w-full" aria-hidden="true">
          <rect width="60" height="20" y="0" fill="#EF3340" />
          <rect width="60" height="20" y="20" fill="#FFFFFF" />
          <circle cx="14.2" cy="10" r="6.4" fill="#FFFFFF" />
          <circle cx="16.8" cy="10" r="5.6" fill="#EF3340" />
          {[0, 72, 144, 216, 288].map((deg) => {
            const rad = ((deg - 90) * Math.PI) / 180;
            return (
              <FivePointStar
                key={deg}
                cx={18.2 + 3.0 * Math.cos(rad)}
                cy={10 + 3.0 * Math.sin(rad)}
                r={1.15}
                fill="#FFFFFF"
              />
            );
          })}
        </svg>
      )}

      {code === "MY" && (
        <svg viewBox="0 0 60 40" className="h-full w-full" aria-hidden="true">
          {Array.from({ length: 14 }).map((_, i) => (
            <rect
              key={i}
              x="0"
              y={(i * 40) / 14}
              width="60"
              height={40 / 14 + 0.1}
              fill={i % 2 === 0 ? "#CC0001" : "#FFFFFF"}
            />
          ))}
          <rect x="0" y="0" width="30" height={(8 * 40) / 14} fill="#010066" />
          <circle cx="12.2" cy="11.4" r="6.8" fill="#FFCC00" />
          <circle cx="14.2" cy="11.4" r="5.7" fill="#010066" />
          <FourteenPointStar
            cx={18.8}
            cy={11.4}
            outerR={4.3}
            innerR={2}
            fill="#FFCC00"
          />
        </svg>
      )}

      {code === "VN" && (
        <svg viewBox="0 0 60 40" className="h-full w-full" aria-hidden="true">
          <rect width="60" height="40" fill="#DA251D" />
          <FivePointStar cx={30} cy={20.5} r={10.5} fill="#FFCD00" />
        </svg>
      )}

      {code === "GB" && (
        <svg viewBox="0 0 60 40" className="h-full w-full" aria-hidden="true">
          <rect width="60" height="40" fill="#012169" />
          <path d="M0,0 L60,40 M60,0 L0,40" stroke="#FFFFFF" strokeWidth="8" />
          <path
            d="M0,0 L60,40 M60,0 L0,40"
            stroke="#C8102E"
            strokeWidth="3.6"
          />
          <path d="M30,0 V40 M0,20 H60" stroke="#FFFFFF" strokeWidth="12" />
          <path d="M30,0 V40 M0,20 H60" stroke="#C8102E" strokeWidth="7" />
        </svg>
      )}

      {code === "HU" && (
        <svg viewBox="0 0 60 40" className="h-full w-full" aria-hidden="true">
          <rect width="60" height="13.34" y="0" fill="#CE2939" />
          <rect width="60" height="13.33" y="13.34" fill="#FFFFFF" />
          <rect width="60" height="13.34" y="26.67" fill="#477050" />
        </svg>
      )}
    </span>
  );
}
