import Link from "next/link";
import { ArrowLeft } from "lucide-react";

// Top bar for full-screen editors.
export function EditorHeader({
  title,
  back,
  action,
}: {
  title: string;
  back: string;
  action?: React.ReactNode;
}) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b border-border bg-background/95 px-2 backdrop-blur md:h-20 md:px-0">
      <Link
        href={back}
        aria-label="Back"
        className="grid size-11 place-items-center rounded-full transition-colors hover:bg-muted active:bg-muted"
      >
        <ArrowLeft className="size-5" aria-hidden />
      </Link>
      <h1 className="min-w-0 flex-1 truncate text-xl font-semibold tracking-[-0.01em]">{title}</h1>
      {action}
    </header>
  );
}
