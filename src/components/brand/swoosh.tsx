import { cn } from "cn";

// The swoosh pattern (Docs/Brand.md section 8): four curved bands fanning out
// from the bottom-right corner, flat brand fills. Anchor it to a corner, let
// it bleed off the frame, keep text on the plain side. Orderly surfaces only:
// never inside a seller's store page.

const TONES = {
  // Neutral Black, Deep Blue, Sky Blue, Cyan on Navy Black
  dark: ["#161718", "#003657", "#8DDCFF", "#00C7FF"],
  // Pale Cyan, Sky Blue, Deep Blue, Cyan on Off-white
  light: ["#D3F5FF", "#8DDCFF", "#003657", "#00C7FF"],
} as const;

export function Swoosh({
  tone = "dark",
  className,
}: {
  tone?: keyof typeof TONES;
  className?: string;
}) {
  const [a, b, c, d] = TONES[tone];
  return (
    <svg
      viewBox="0 0 1200 400"
      preserveAspectRatio="xMaxYMax slice"
      aria-hidden
      className={cn("pointer-events-none absolute inset-0 size-full", className)}
    >
      <path d="M480 400 C640 200 900 80 1200 60 L1200 140 C960 150 720 260 600 400 Z" fill={a} />
      <path d="M600 400 C760 230 980 150 1200 140 L1200 240 C1020 240 840 300 740 400 Z" fill={b} />
      <path d="M740 400 C860 300 1040 250 1200 240 L1200 330 C1080 330 960 360 880 400 Z" fill={c} />
      <path d="M880 400 C980 350 1100 330 1200 330 L1200 400 Z" fill={d} />
    </svg>
  );
}
