// Shown on the seller app and buyer order page while payments are in test
// mode (Docs/Brand.md, section 4.6). Amber, never cyan, so it is never
// mistaken for a brand element.
export function TestModeBar() {
  return (
    <div
      role="status"
      className="w-full bg-[#fff7ed] px-4 py-2 text-center text-sm font-semibold text-[#b45309] dark:bg-ink dark:text-[#fbbf24]"
    >
      Test mode: no real money moves
    </div>
  );
}
