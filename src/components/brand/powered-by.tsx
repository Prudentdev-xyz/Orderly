import { cn } from "cn";
import { OrderlyMark } from "./orderly-logo";

// "Powered by Orderly" storefront footer badge (Docs/Brand.md section 10).
// A 28px pill with its own background, so it reads on any store theme:
// light badge by default, dark badge on white or very light stores.
export function PoweredBy({
  tone = "light",
  href = "/",
  className,
}: {
  tone?: "light" | "dark";
  href?: string;
  className?: string;
}) {
  const dark = tone === "dark";
  return (
    <a
      href={href}
      className={cn(
        "inline-flex h-7 items-center gap-1.5 rounded-full pr-[11px] pl-2 text-xs whitespace-nowrap",
        dark
          ? "bg-ink text-paper outline outline-1 outline-paper/16"
          : "bg-paper text-ink outline outline-1 outline-ink/12",
        className,
      )}
    >
      <OrderlyMark size={14} variant={dark ? "color-dark" : "color-light"} />
      <span>
        Powered by <strong className="font-semibold">Orderly</strong>
      </span>
    </a>
  );
}
