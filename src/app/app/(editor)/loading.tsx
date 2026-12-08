export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Loading" className="flex flex-col gap-4 px-5 pt-4">
      <div className="h-11 w-40 animate-pulse rounded-full bg-muted" />
      <div className="mt-4 grid grid-cols-3 gap-2">
        <div className="aspect-square animate-pulse rounded-xl bg-muted" />
        <div className="aspect-square animate-pulse rounded-xl bg-muted" />
      </div>
      <div className="h-12 animate-pulse rounded-xl bg-muted" />
      <div className="h-12 animate-pulse rounded-xl bg-muted" />
      <div className="h-12 animate-pulse rounded-xl bg-muted" />
    </div>
  );
}
