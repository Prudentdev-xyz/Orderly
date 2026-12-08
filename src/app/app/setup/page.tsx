import type { Metadata } from "next";
import { Suspense } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Loader2 } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { listBanks } from "@/lib/paystack";
import { OrderlyLogo } from "@/components/brand/orderly-logo";
import { SetupForm } from "./setup-form";

export const metadata: Metadata = { title: "Set up your shop" };

export default function SetupPage() {
  return (
    <main className="mx-auto w-full max-w-md flex-1 px-6 pt-8 pb-12 md:my-12 md:max-w-xl md:flex-none md:rounded-3xl md:border md:border-border md:bg-card md:p-12">
      <OrderlyLogo size={32} />
      <h1 className="mt-8 text-[28px] leading-[34px] font-semibold tracking-[-0.02em]">
        Set up your shop
      </h1>
      <p className="mt-2 text-base text-muted-foreground">
        Three quick things, then you can add products. You can change them
        later.
      </p>
      <Suspense
        fallback={
          <div className="mt-10 flex justify-center text-muted-foreground">
            <Loader2 className="size-6 animate-spin" aria-label="Loading" />
          </div>
        }
      >
        <Setup />
      </Suspense>
    </main>
  );
}

async function Setup() {
  const { supabase, userId } = await requireUser();
  const [{ data: store }, { data: seller }, banks, h] = await Promise.all([
    supabase.from("stores").select("id").eq("seller_id", userId).maybeSingle(),
    supabase
      .from("sellers")
      .select("whatsapp_number")
      .eq("id", userId)
      .maybeSingle(),
    listBanks(),
    headers(),
  ]);
  // Asked once: a seller with a store goes straight to her app.
  if (store) redirect("/app");

  return (
    <SetupForm
      banks={banks}
      host={h.get("host") ?? "orderly-ecru.vercel.app"}
      defaultWhatsapp={seller?.whatsapp_number ?? ""}
    />
  );
}
