import { BottomNav } from "./bottom-nav";

// The seller app shell: page content above a fixed bottom menu. Each page
// streams its signed-in content behind its own loading state.
export default function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-1 flex-col">
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col px-5 pt-6 pb-[calc(6rem+env(safe-area-inset-bottom))]">
        {children}
      </div>
      <BottomNav />
    </div>
  );
}
