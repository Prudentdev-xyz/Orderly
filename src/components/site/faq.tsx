import { ChevronDown } from "lucide-react";

export type QA = { q: string; a: string };

export const HOME_FAQ: QA[] = [
  {
    q: "How is Orderly different from a transfer screenshot?",
    a: "A screenshot can be edited. With Orderly the buyer pays through Paystack on your order link, and the order only turns Paid when Paystack confirms the money. A screenshot can never mark an order Paid.",
  },
  {
    q: "How do I get my money?",
    a: "Paystack sends it straight to the bank account you add when you set up your shop. Orderly never holds your money.",
  },
  {
    q: "What does it cost?",
    a: "It's free to open your shop. When an order is paid through Orderly, 1.5% goes to Orderly. Cash sales you record in person are free.",
  },
  {
    q: "Do my buyers need to download anything?",
    a: "No. They open the link in their browser and pay by card, bank transfer or USSD.",
  },
  {
    q: "What happens if a buyer doesn't pay?",
    a: "The items are held for 24 hours. If the order isn't paid by then, it expires and the items go back on sale by themselves.",
  },
  {
    q: "Can I sell in person too?",
    a: "Yes. Use Sell in person to record a cash sale, or show the buyer a QR code to pay on their phone. Stock updates either way.",
  },
];

export function Faq({ items }: { items: QA[] }) {
  return (
    <ul className="divide-y divide-ink/8 rounded-2xl border border-ink/8 bg-white">
      {items.map((f) => (
        <li key={f.q}>
          <details className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-5 text-left text-[17px] font-semibold text-ink [&::-webkit-details-marker]:hidden">
              {f.q}
              <ChevronDown className="size-5 shrink-0 text-ink/50 transition-transform duration-300 group-open:rotate-180" aria-hidden />
            </summary>
            <p className="px-5 pb-5 leading-relaxed text-ink/70">{f.a}</p>
          </details>
        </li>
      ))}
    </ul>
  );
}

export const faqJsonLd = (items: QA[]) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
});
