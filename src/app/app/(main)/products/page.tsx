import type { Metadata } from "next";
import { requireSeller } from "@/lib/auth";
import { PageHeader } from "@/components/page-header";

export const metadata: Metadata = { title: "Products" };

// Placeholder until Part B of Phase 2 lands.
export default async function Page() {
  await requireSeller();
  return (
    <>
      <PageHeader title="Products" />
      <p className="text-muted-foreground">Coming in the next part of Phase 2.</p>
    </>
  );
}
