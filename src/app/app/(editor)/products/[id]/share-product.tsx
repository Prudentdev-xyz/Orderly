import { EyeOff, MessageCircle } from "lucide-react";
import { CopyLink } from "@/components/copy-link";

// Share one product in a chat: the buyer opens its page, picks a size and
// checks out. Only for products buyers can see.
export function ShareProduct({
  url,
  name,
  price,
  storeName,
  visible,
}: {
  url: string;
  name: string;
  price: string;
  storeName: string;
  visible: boolean;
}) {
  if (!visible) {
    return (
      <p className="mx-5 mt-5 flex items-center gap-2 rounded-2xl bg-muted px-4 py-3 text-sm text-muted-foreground md:mx-0">
        <EyeOff className="size-4 shrink-0" aria-hidden />
        Buyers can&apos;t see this product yet, so there&apos;s no link to share. Show it and publish your store first.
      </p>
    );
  }
  const text = `${name}, ${price} from ${storeName}. See photos and order here: ${url}`;
  return (
    <section aria-label="Share this product" className="mx-5 mt-5 flex flex-col gap-2 rounded-2xl border border-border bg-card p-4 md:mx-0 md:flex-row md:items-center md:gap-4">
      <p className="text-sm font-semibold md:flex-1">Share in a chat. The buyer sees it and orders it.</p>
      <div className="flex flex-col gap-2 sm:flex-row md:w-auto">
        <a
          href={`https://wa.me/?text=${encodeURIComponent(text)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-12 items-center justify-center gap-2 rounded-xl bg-[#1FA855] px-5 text-base font-semibold text-white transition-opacity hover:opacity-90"
        >
          <MessageCircle className="size-5" aria-hidden />
          Send on WhatsApp
        </a>
        <div className="sm:min-w-44">
          <CopyLink url={url} title={name} />
        </div>
      </div>
    </section>
  );
}
