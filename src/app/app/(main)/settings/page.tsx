import type { Metadata } from "next";
import { LogOut } from "lucide-react";
import { requireSeller } from "@/lib/auth";
import { displayPhone } from "@/lib/format";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const { supabase, seller, email } = await requireSeller();
  // Sellers may read (never write) their own payout account.
  const { data: payout } = await supabase
    .from("payout_accounts")
    .select("bank_name, account_number, account_name")
    .eq("seller_id", seller.id)
    .maybeSingle();

  return (
    <>
      <PageHeader title="Settings" />

      <div className="lg:grid lg:grid-cols-2 lg:gap-6">
      <Card title="You">
        <Row label="Name" value={seller.name} />
        {email && <Row label="Signed in as" value={email} />}
        <Row label="WhatsApp" value={displayPhone(seller.whatsapp_number)} />
      </Card>

      <Card title="Payouts">
        {payout ? (
          <>
            <Row label="Account name" value={payout.account_name ?? ""} />
            <Row label="Bank" value={payout.bank_name} />
            <Row
              label="Account number"
              value={`•••• ${payout.account_number.slice(-4)}`}
            />
          </>
        ) : (
          <p className="text-sm text-muted-foreground">No payout account yet.</p>
        )}
      </Card>

      </div>

      <form action="/auth/signout" method="post" className="mt-2 md:hidden">
        <Button type="submit" variant="outline" size="touch" className="w-full bg-card">
          <LogOut aria-hidden />
          Sign out
        </Button>
      </form>
    </>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-6">
      <h2 className="mb-2 text-sm font-semibold text-muted-foreground">{title}</h2>
      <dl className="divide-y divide-border rounded-2xl border border-border bg-card px-4">
        {children}
      </dl>
    </section>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex min-h-13 items-center justify-between gap-4 py-3">
      <dt className="shrink-0 text-sm whitespace-nowrap text-muted-foreground">{label}</dt>
      <dd className="min-w-0 text-right font-semibold [overflow-wrap:anywhere]">{value}</dd>
    </div>
  );
}
