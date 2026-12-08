// Shown while a seller page loads her data. Same shape as the page header,
// so nothing jumps when the content arrives.
export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Loading" className="flex flex-col gap-4">
      <div className="h-4 w-24 animate-pulse rounded-full bg-muted" />
      <div className="h-8 w-48 animate-pulse rounded-full bg-muted" />
      <div className="mt-4 h-36 animate-pulse rounded-2xl bg-muted" />
      <div className="h-20 animate-pulse rounded-2xl bg-muted" />
      <div className="h-20 animate-pulse rounded-2xl bg-muted" />
    </div>
  );
}
