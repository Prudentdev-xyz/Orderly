import { BadgeCheck, Boxes, Link2, ShoppingBag, Store, Users } from "lucide-react";

// The feature pages, shared by the menu, footer and features page.
export const FEATURES = [
  { href: "/features#store", label: "Store page", detail: "Your products on one link", icon: Store },
  { href: "/features#order-links", label: "Order links", detail: "Send an order in the chat", icon: Link2 },
  { href: "/features#verified", label: "Verified payment", detail: "Paid means the money landed", icon: BadgeCheck },
  { href: "/features#in-person", label: "Sell in person", detail: "Cash or scan-to-pay", icon: ShoppingBag },
  { href: "/features#stock", label: "Stock", detail: "Counts itself as you sell", icon: Boxes },
  { href: "/features#customers", label: "Customers and sales", detail: "Who buys, what sells", icon: Users },
] as const;
