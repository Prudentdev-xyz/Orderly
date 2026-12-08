import { BadgeCheck, Bell, Boxes, ChartColumn, Link2, QrCode, ReceiptText, Store, Truck, Users } from "lucide-react";

const CHIPS = [
  { label: "Store page", icon: Store },
  { label: "Order links", icon: Link2 },
  { label: "Verified payment", icon: BadgeCheck },
  { label: "Scan to pay", icon: QrCode },
  { label: "Stock that counts itself", icon: Boxes },
  { label: "Receipts", icon: ReceiptText },
  { label: "Customers", icon: Users },
  { label: "Sales summary", icon: ChartColumn },
  { label: "Sent and delivered", icon: Truck },
  { label: "WhatsApp reminders", icon: Bell },
];

// Feature chips sliding left forever (pauses on hover, still for reduced motion).
export function Marquee() {
  const row = [...CHIPS, ...CHIPS];
  return (
    <div className="group/marquee relative overflow-hidden border-y border-ink/8 bg-white py-5 [mask-image:linear-gradient(90deg,transparent,black_8%,black_92%,transparent)]">
      <ul className="animate-marquee flex w-max gap-3" aria-label="What Orderly does">
        {row.map(({ label, icon: Icon }, i) => (
          <li key={i} aria-hidden={i >= CHIPS.length || undefined} className="flex items-center gap-2 rounded-full border border-ink/8 bg-paper px-4 py-2 text-sm font-semibold whitespace-nowrap text-ink">
            <Icon className="size-4 text-deep-sea" aria-hidden />
            {label}
          </li>
        ))}
      </ul>
    </div>
  );
}
