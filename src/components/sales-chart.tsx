import { cn } from "cn";
import { formatNaira } from "@/lib/format";

// Validated pair (dataviz validator, light surface): all checks pass.
export const ONLINE = "#1d6fa5";
export const IN_PERSON = "#20a39e";

// Seven days of paid sales as bars. One series: one hue, no legend. Hover or
// focus a bar for its value; today's and the best day's values are labelled.
// A table with the same numbers is there for screen readers.
export function WeekBars({ days }: { days: { key: string; label: string; kobo: number }[] }) {
  const max = Math.max(...days.map((d) => d.kobo), 1);
  const best = days.reduce((b, d) => (d.kobo > b.kobo ? d : b), days[0]);
  return (
    <figure className="flex flex-col gap-2">
      <div className="flex h-44 items-end gap-[2px] border-b border-border" aria-hidden>
        {days.map((d, i) => {
          const isToday = i === days.length - 1;
          const label = d.kobo > 0 && (isToday || d.key === best.key);
          return (
            <div key={d.key} className="group relative flex h-full flex-1 flex-col justify-end">
              {label && (
                <span className="tabular mb-1 truncate text-center font-mono text-[11px] font-semibold text-foreground">
                  {formatNaira(d.kobo)}
                </span>
              )}
              <div
                className={cn("mx-auto w-full max-w-10 rounded-t-[4px] transition-opacity", d.kobo === 0 && "bg-border")}
                style={{ height: d.kobo ? `${Math.max((d.kobo / max) * 100, 3)}%` : "2px", backgroundColor: d.kobo ? ONLINE : undefined }}
              />
              <span className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 hidden -translate-x-1/2 rounded-lg bg-ink px-2.5 py-1.5 text-xs whitespace-nowrap text-white shadow-md group-hover:block">
                {d.label}: <span className="tabular font-mono font-semibold">{formatNaira(d.kobo)}</span>
              </span>
            </div>
          );
        })}
      </div>
      <div className="flex gap-[2px]" aria-hidden>
        {days.map((d) => (
          <span key={d.key} className="flex-1 text-center text-xs text-muted-foreground">
            {d.label}
          </span>
        ))}
      </div>
      <table className="sr-only">
        <caption>Paid sales, last 7 days</caption>
        <tbody>
          {days.map((d) => (
            <tr key={d.key}>
              <th scope="row">{d.label}</th>
              <td>{formatNaira(d.kobo)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}

// Online vs in person as one split bar with a labelled legend.
export function SourceSplit({ online, inPerson }: { online: number; inPerson: number }) {
  const total = online + inPerson;
  const pct = (n: number) => (total ? Math.round((n / total) * 100) : 0);
  const parts = [
    { label: "Online (links and store)", kobo: online, color: ONLINE },
    { label: "In person", kobo: inPerson, color: IN_PERSON },
  ];
  return (
    <div className="flex flex-col gap-3">
      <div className="flex h-3 gap-[2px] overflow-hidden rounded-full bg-muted" aria-hidden>
        {total > 0 &&
          parts.map((p) =>
            p.kobo > 0 ? <div key={p.label} style={{ width: `${pct(p.kobo)}%`, backgroundColor: p.color }} /> : null,
          )}
      </div>
      <ul className="flex flex-col gap-2 text-sm">
        {parts.map((p) => (
          <li key={p.label} className="flex items-center gap-2">
            <span className="size-3 shrink-0 rounded-[3px]" style={{ backgroundColor: p.color }} aria-hidden />
            <span className="flex-1 text-muted-foreground">{p.label}</span>
            <span className="tabular font-mono font-semibold">{formatNaira(p.kobo)}</span>
            <span className="tabular w-10 text-right text-muted-foreground">{pct(p.kobo)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
