import { cn } from "cn";

export type OrderStateName = "unpaid" | "paid" | "shipped" | "completed" | "cancelled" | "expired";

export const STATE_LABEL: Record<OrderStateName, string> = {
  unpaid: "Unpaid",
  paid: "Paid",
  shipped: "Sent",
  completed: "Delivered",
  cancelled: "Cancelled",
  expired: "Expired",
};

const TONE: Record<OrderStateName, string> = {
  unpaid: "bg-unpaid/12 text-unpaid",
  paid: "bg-paid/12 text-paid",
  shipped: "bg-mist text-deep-sea",
  completed: "bg-paid/12 text-paid",
  cancelled: "bg-muted text-muted-foreground",
  expired: "bg-muted text-muted-foreground",
};

// Order state as a small pill. Words, not only colour.
export function OrderBadge({ state, className }: { state: OrderStateName; className?: string }) {
  return (
    <span className={cn("inline-flex h-7 items-center rounded-full px-2.5 text-xs font-semibold", TONE[state], className)}>
      {STATE_LABEL[state]}
    </span>
  );
}
