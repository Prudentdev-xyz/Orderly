// Title row for seller app pages.
export function PageHeader({
  eyebrow,
  title,
  action,
}: {
  eyebrow?: string;
  title: string;
  action?: React.ReactNode;
}) {
  return (
    <header className="mb-6 flex items-end justify-between gap-4">
      <div className="min-w-0">
        {eyebrow && (
          <p className="truncate text-sm font-semibold text-muted-foreground">
            {eyebrow}
          </p>
        )}
        <h1 className="text-[28px] leading-[34px] font-semibold tracking-[-0.02em] text-balance">
          {title}
        </h1>
      </div>
      {action}
    </header>
  );
}
