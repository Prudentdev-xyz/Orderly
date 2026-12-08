import { OrderlyMark } from "./orderly-logo";

// Empty state in the brand style (Docs/Brand.md section 8): a small 160 x 120
// scene built only from swoosh bands and the mark, flat fills, two or three
// colours. Title says what is empty, one sentence says what to do, one button.
export function EmptyState({
  title,
  children,
  action,
}: {
  title: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl border border-border bg-card px-6 py-10 text-center">
      <div className="relative h-[120px] w-[160px] overflow-hidden rounded-2xl bg-mist">
        <svg viewBox="0 0 160 120" aria-hidden className="absolute inset-0 size-full">
          <path d="M40 120 C70 70 120 50 160 46 L160 72 C126 76 96 92 80 120 Z" fill="#8DDCFF" />
          <path d="M80 120 C100 96 130 84 160 82 L160 120 Z" fill="#003657" />
        </svg>
        <OrderlyMark size={44} className="absolute top-5 left-5" />
      </div>
      <h3 className="mt-2 text-[22px] leading-7 font-semibold tracking-[-0.015em]">{title}</h3>
      <p className="max-w-[300px] text-[15px] leading-relaxed text-graphite">{children}</p>
      {action && <div className="mt-2 w-full max-w-[300px]">{action}</div>}
    </div>
  );
}
