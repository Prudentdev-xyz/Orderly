import type { Metadata } from "next";
import { requireSeller } from "@/lib/auth";
import { salesSummary } from "@/lib/sales";
import { formatNaira } from "@/lib/format";
import { PageHeader } from "@/components/page-header";
import { SourceSplit, WeekBars } from "@/components/sales-chart";

export const metadata: Metadata = { title: "Sales" };

export default async function SalesPage() {
  const { userId } = await requireSeller();
  const s = await salesSummary(userId);
  const avg = s.allTime.count ? Math.round(s.allTime.kobo / s.allTime.count) : 0;

  return (
    <>
      <PageHeader eyebrow="Paid orders only" title="Sales" />

      <dl className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Today" value={formatNaira(s.today.kobo)} note={`${s.today.count} paid`} />
        <Stat label="This week" value={formatNaira(s.week.kobo)} note={`${s.week.count} paid · since Monday`} />
        <Stat label="This month" value={formatNaira(s.month.kobo)} note={`${s.month.count} paid`} />
        <Stat label="All time" value={formatNaira(s.allTime.kobo)} note={`${s.allTime.count} paid · ${formatNaira(avg)} average`} />
      </dl>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <section aria-labelledby="week" className="rounded-2xl border border-border bg-card p-4 md:p-6">
          <h2 id="week" className="mb-4 font-semibold">
            Last 7 days
          </h2>
          <WeekBars days={s.days} />
        </section>

        <div className="flex flex-col gap-6">
          <section aria-labelledby="where" className="rounded-2xl border border-border bg-card p-4 md:p-6">
            <h2 id="where" className="mb-4 font-semibold">
              Where you sell
            </h2>
            <SourceSplit online={s.bySource.online} inPerson={s.bySource.inPerson} />
          </section>

          <section aria-labelledby="top" className="rounded-2xl border border-border bg-card p-4 md:p-6">
            <h2 id="top" className="mb-3 font-semibold">
              Top products
            </h2>
            {s.topProducts.length === 0 ? (
              <p className="text-sm text-muted-foreground">Your best sellers show here after your first paid order.</p>
            ) : (
              <ol className="flex flex-col divide-y divide-border">
                {s.topProducts.map((p, i) => (
                  <li key={p.name} className="flex items-center gap-3 py-2.5">
                    <span className="tabular w-5 text-sm font-semibold text-muted-foreground">{i + 1}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold">{p.name}</span>
                      <span className="text-sm text-muted-foreground">{p.quantity} sold</span>
                    </span>
                    <span className="tabular font-mono font-semibold">{formatNaira(p.kobo)}</span>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>
      </div>
    </>
  );
}

function Stat({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <div className="flex flex-col gap-1 rounded-2xl border border-border bg-card p-4">
      <dt className="text-sm font-semibold text-muted-foreground">{label}</dt>
      <dd className="tabular truncate font-mono text-xl font-semibold md:text-2xl">{value}</dd>
      <dd className="text-sm text-muted-foreground">{note}</dd>
    </div>
  );
}
