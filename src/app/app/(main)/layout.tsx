import { BottomNav, SideNav } from "@/components/app-nav";

// The seller app shell. Phones: content above a fixed bottom menu.
// Tablets and laptops: a sidebar on the left and a wider page.
export default function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-1 flex-col md:pl-20 lg:pl-64">
      <SideNav />
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col px-5 pt-6 pb-[calc(6rem+env(safe-area-inset-bottom))] md:max-w-5xl md:px-10 md:pt-10 md:pb-12">
        {children}
      </div>
      <BottomNav />
    </div>
  );
}
