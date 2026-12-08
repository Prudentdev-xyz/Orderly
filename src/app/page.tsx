import { TestModeBar } from "@/components/test-mode-bar";

export default function Home() {
  return (
    <>
      <TestModeBar />
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-6 px-6 py-16">
        <p className="text-sm font-semibold tracking-wide text-muted-foreground">
          Orderly
        </p>
        <h1 className="text-[32px] leading-[38px] font-bold">
          Take the order in the chat, get paid safely, and let stock keep
          itself.
        </h1>
        <p className="text-base text-muted-foreground">
          Orderly is being built. The store pages, order links and seller app
          arrive here soon.
        </p>
        <div className="h-1.5 w-16 rounded-full bg-signal" aria-hidden />
      </main>
    </>
  );
}
