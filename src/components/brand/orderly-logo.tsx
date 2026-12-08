import { useId } from "react";
import { cn } from "cn";

// The Awning Check logo (Docs/Brand.md section 3, Docs/brand-identity/).
// A cyan tile that is also a small shopfront: four scallops of awning on top,
// the check in the middle, a curved Navy and Deep Blue floor. 64-unit grid,
// corner radius 22.5%, check stroke 8 units. Never stretch, rotate or
// recolour it outside these variants.

// [tile, ink, band, word]
const VARIANTS = {
  "color-light": ["#00C7FF", "#05131C", "#003657", "#05131C"], // on light grounds
  "color-dark": ["#00C7FF", "#05131C", "#003657", "#FAFAFA"], // on dark grounds
  dark: ["#05131C", "#FAFAFA", "#FAFAFA", "#05131C"], // all-dark, light grounds only
  white: ["#FAFAFA", "#05131C", "#05131C", "#FAFAFA"], // all-white, dark grounds only
  cyan: ["#00C7FF", "#05131C", "#05131C", "#00C7FF"], // single-cyan on dark
  "cyan-light": ["#00C7FF", "#FAFAFA", "#FAFAFA", "#00C7FF"], // single-cyan on light
  navy: ["#05131C", "#00C7FF", "#8DDCFF", "#05131C"], // social avatar alternate
} as const;

export type LogoVariant = keyof typeof VARIANTS;

export function OrderlyMark({
  size = 48,
  variant = "color-light",
  shape = "tile",
  className,
  title,
}: {
  size?: number;
  variant?: LogoVariant;
  shape?: "tile" | "circle";
  className?: string;
  /** Give a title when the mark stands alone; leave it out next to the word. */
  title?: string;
}) {
  const clip = useId();
  const [tile, ink, band] = VARIANTS[variant];
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={cn("block flex-none", className)}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <defs>
        <clipPath id={clip}>
          <rect width="64" height="64" rx={shape === "circle" ? 32 : 14.4} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clip})`}>
        <rect width="64" height="64" fill={tile} />
        <path
          d="M0 0 H64 V10 A8 8 0 0 1 48 10 A8 8 0 0 1 32 10 A8 8 0 0 1 16 10 A8 8 0 0 1 0 10 Z"
          fill={ink}
        />
        <path d="M0 50 C18 45 38 54 64 38 V64 H0 Z" fill={ink} />
        <path d="M0 50 C18 45 38 54 64 38 V45 C40 59 20 51 0 57 Z" fill={band} />
        <path
          d="M19 32 L27 40 L45 23"
          fill="none"
          stroke={ink}
          strokeWidth="8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}

// Mark plus wordmark. Lowercase "orderly" is the primary wordmark; the
// capitalised form is for legal lines and running text. Geist 600, -3.5%.
export function OrderlyLogo({
  size = 32,
  variant = "color-light",
  layout = "horizontal",
  wordCase = "lower",
  className,
}: {
  size?: number;
  variant?: LogoVariant;
  layout?: "horizontal" | "stacked";
  wordCase?: "lower" | "cap";
  className?: string;
}) {
  const stacked = layout === "stacked";
  const word = VARIANTS[variant][3];
  return (
    <span
      className={cn(
        "inline-flex items-center leading-none",
        stacked && "flex-col",
        className,
      )}
      style={{ gap: Math.round(size * (stacked ? 0.18 : 0.24)) }}
      role="img"
      aria-label="Orderly"
    >
      <OrderlyMark size={size} variant={variant} />
      <span
        aria-hidden
        className="font-semibold whitespace-nowrap"
        style={{
          fontSize: Math.round(size * (stacked ? 0.5 : 0.78)),
          letterSpacing: "-0.035em",
          color: word,
          paddingBottom: stacked ? 0 : Math.round(size * 0.06),
        }}
      >
        {wordCase === "cap" ? "Orderly" : "orderly"}
      </span>
    </span>
  );
}
