import "server-only";
import { randomBytes } from "node:crypto";
import { createAdminClient } from "@/lib/supabase/admin";
import { createSubaccount, initializeTransaction, verifyTransaction } from "@/lib/paystack";
import { mediaUrl } from "@/lib/media";
import { SITE_URL } from "@/lib/seo";

// Orders and payments. Everything that changes money or stock runs here on
// the server with the admin client, through the database functions in
// supabase/migrations/*_orders_and_payments.sql.

export type OrderItemInput = { productId: string; variantId: string | null; quantity: number };
export type OrderState = "unpaid" | "paid" | "shipped" | "completed" | "cancelled" | "expired";

export type CreateOrderResult =
  | { ok: true; id: string; token: string; number: number }
  | { ok: false; error: string };

// Plain words for the database's error codes.
function explain(message: string): string {
  if (message.startsWith("out_of_stock:")) {
    return `Not enough left of ${message.slice("out_of_stock:".length).trim()}. Lower the quantity or remove it.`;
  }
  switch (message) {
    case "choose_option":
      return "Pick an option (like a size) for every item.";
    case "product_unavailable":
      return "One of the items isn't available any more.";
    case "no_items":
      return "Add at least one item.";
    case "bad_quantity":
      return "Quantities must be between 1 and 999.";
    case "phone_required":
      return "Enter the buyer's phone number.";
    case "store_not_found":
      return "This store isn't taking orders right now.";
    default:
      return "We couldn't create the order. Try again.";
  }
}

export async function createOrder(input: {
  storeId: string;
  source: "link" | "store" | "pos";
  buyerName: string;
  buyerPhone: string | null;
  deliveryFeeKobo: number;
  items: OrderItemInput[];
}): Promise<CreateOrderResult> {
  // Same product and option twice becomes one line.
  const merged = new Map<string, OrderItemInput>();
  for (const it of input.items) {
    const key = `${it.productId}:${it.variantId ?? ""}`;
    const prev = merged.get(key);
    merged.set(key, { ...it, quantity: (prev?.quantity ?? 0) + it.quantity });
  }
  const { data, error } = await createAdminClient()
    .rpc("create_order", {
      p_store_id: input.storeId,
      p_source: input.source,
      p_buyer_name: input.buyerName,
      p_buyer_phone: input.buyerPhone,
      p_delivery_fee_kobo: input.deliveryFeeKobo,
      p_items: [...merged.values()].map((i) => ({
        product_id: i.productId,
        variant_id: i.variantId,
        quantity: i.quantity,
      })),
    })
    .single<{ order_id: string; order_token: string; order_number: number }>();
  if (error || !data) return { ok: false, error: explain(error?.message ?? "") };
  return { ok: true, id: data.order_id, token: data.order_token, number: data.order_number };
}

// Unpaid orders past 24 hours expire and their stock goes back. Called before
// orders are shown, so nothing needs to run on a timer.
export async function expireOrders(sellerId?: string) {
  await createAdminClient().rpc("expire_orders", { p_seller: sellerId ?? null });
}

export type OrderView = {
  id: string;
  number: number;
  token: string;
  state: OrderState;
  source: "link" | "store" | "pos";
  buyerName: string;
  buyerPhone: string | null;
  paidWith: "paystack" | "cash" | null;
  subtotalKobo: number;
  deliveryFeeKobo: number;
  totalKobo: number;
  createdAt: string;
  expiresAt: string | null;
  paidAt: string | null;
  shippedAt: string | null;
  completedAt: string | null;
  cancelledAt: string | null;
  items: { name: string; label: string | null; unitPriceKobo: number; quantity: number }[];
  store: {
    name: string;
    slug: string;
    theme: string;
    logoUrl: string | null;
    phone: string | null;
    address: string;
    whatsapp: string | null;
  };
};

const ORDER_COLUMNS =
  "id, number, token, state, source, buyer_name, buyer_phone, paid_with, subtotal_kobo, delivery_fee_kobo, total_kobo, created_at, expires_at, paid_at, shipped_at, completed_at, cancelled_at, seller_id, order_items(product_name, variant_label, unit_price_kobo, quantity, created_at), stores(name, slug, theme, logo_path, phone, address)";

type OrderRow = {
  id: string;
  number: number;
  token: string;
  state: OrderState;
  source: "link" | "store" | "pos";
  buyer_name: string;
  buyer_phone: string | null;
  paid_with: "paystack" | "cash" | null;
  subtotal_kobo: number;
  delivery_fee_kobo: number;
  total_kobo: number;
  created_at: string;
  expires_at: string | null;
  paid_at: string | null;
  shipped_at: string | null;
  completed_at: string | null;
  cancelled_at: string | null;
  seller_id: string;
  order_items: { product_name: string; variant_label: string | null; unit_price_kobo: number; quantity: number; created_at: string }[];
  stores: { name: string; slug: string; theme: string; logo_path: string | null; phone: string | null; address: string | null };
};

function toView(o: OrderRow, whatsapp: string | null): OrderView {
  return {
    id: o.id,
    number: o.number,
    token: o.token,
    state: o.state,
    source: o.source,
    buyerName: o.buyer_name,
    buyerPhone: o.buyer_phone,
    paidWith: o.paid_with,
    subtotalKobo: o.subtotal_kobo,
    deliveryFeeKobo: o.delivery_fee_kobo,
    totalKobo: o.total_kobo,
    createdAt: o.created_at,
    expiresAt: o.expires_at,
    paidAt: o.paid_at,
    shippedAt: o.shipped_at,
    completedAt: o.completed_at,
    cancelledAt: o.cancelled_at,
    items: [...o.order_items]
      .sort((a, b) => a.created_at.localeCompare(b.created_at))
      .map((i) => ({ name: i.product_name, label: i.variant_label, unitPriceKobo: i.unit_price_kobo, quantity: i.quantity })),
    store: {
      name: o.stores.name,
      slug: o.stores.slug,
      theme: o.stores.theme,
      logoUrl: mediaUrl(o.stores.logo_path),
      phone: o.stores.phone,
      address: o.stores.address ?? "",
      whatsapp,
    },
  };
}

const TOKEN = /^[0-9a-f]{64}$/;

// The buyer's order page. The long random token in the link is the only key,
// so it is checked strictly and never cached.
export async function getOrderByToken(token: string): Promise<OrderView | null> {
  if (!TOKEN.test(token)) return null;
  const admin = createAdminClient();
  const { data } = await admin.from("orders").select(ORDER_COLUMNS).eq("token", token).maybeSingle<OrderRow>();
  if (!data) return null;
  if (data.state === "unpaid" && data.expires_at && new Date(data.expires_at) < new Date()) {
    // Reading again in the same render would return the same cached answer,
    // so the expired state is applied here directly.
    await expireOrders(data.seller_id);
    data.state = "expired";
  }
  const { data: seller } = await admin.from("sellers").select("whatsapp_number").eq("id", data.seller_id).maybeSingle();
  return toView(data, seller?.whatsapp_number ?? null);
}

// The seller's own order (the caller has already checked who she is).
export async function getSellerOrder(sellerId: string, id: string): Promise<OrderView | null> {
  if (!/^[0-9a-f-]{36}$/.test(id)) return null;
  const { data } = await createAdminClient()
    .from("orders")
    .select(ORDER_COLUMNS)
    .eq("id", id)
    .eq("seller_id", sellerId)
    .maybeSingle<OrderRow>();
  return data ? toView(data, null) : null;
}

export const orderLink = (token: string) => `${SITE_URL}/o/${token}`;

// The seller's Paystack subaccount, made the first time it's needed.
async function subaccountFor(sellerId: string, storeName: string): Promise<string | null> {
  const admin = createAdminClient();
  const { data: acct } = await admin
    .from("payout_accounts")
    .select("bank_code, account_number, provider_subaccount_code")
    .eq("seller_id", sellerId)
    .maybeSingle();
  if (!acct) return null;
  if (acct.provider_subaccount_code) return acct.provider_subaccount_code;
  const made = await createSubaccount({ businessName: storeName, bankCode: acct.bank_code, accountNumber: acct.account_number });
  if (!made.ok) {
    console.error("[orders] Paystack subaccount failed:", made.message);
    return null;
  }
  await admin.from("payout_accounts").update({ provider_subaccount_code: made.code }).eq("seller_id", sellerId);
  return made.code;
}

// Paystack needs an email. The buyer may give one for their receipt; if not,
// the seller's sign-in email is used, so the receipt copy goes to her.
async function emailFor(sellerId: string, buyerEmail: string | null): Promise<string> {
  if (buyerEmail) return buyerEmail;
  const { data } = await createAdminClient().auth.admin.getUserById(sellerId);
  return data.user?.email ?? `payments@${new URL(SITE_URL).hostname}`;
}

export async function startPayment(
  token: string,
  buyerEmail: string | null,
  origin: string = SITE_URL,
): Promise<{ ok: true; url: string } | { ok: false; error: string }> {
  const order = await getOrderByToken(token);
  if (!order) return { ok: false, error: "This order link doesn't work." };
  if (order.state !== "unpaid") {
    return { ok: false, error: order.state === "expired" ? "This order has expired. Ask the seller for a new link." : "This order can't be paid now." };
  }
  const admin = createAdminClient();
  const { data: row } = await admin.from("orders").select("seller_id").eq("id", order.id).single();
  const sellerId = row!.seller_id as string;

  if (buyerEmail) await admin.from("orders").update({ buyer_email: buyerEmail }).eq("id", order.id);

  // A fresh reference per attempt; the amount is the order's own total.
  const reference = `ord${order.number}_${randomBytes(6).toString("hex")}`;
  const { error } = await admin.from("payments").insert({
    order_id: order.id,
    seller_id: sellerId,
    reference,
    amount_kobo: order.totalKobo,
  });
  if (error) return { ok: false, error: "We couldn't start the payment. Try again." };

  const started = await initializeTransaction({
    email: await emailFor(sellerId, buyerEmail),
    amountKobo: order.totalKobo,
    reference,
    callbackUrl: `${origin}/o/${token}?paid=1`,
    subaccount: await subaccountFor(sellerId, order.store.name),
    metadata: { order_id: order.id, order_number: order.number, store: order.store.slug },
  });
  if (!started.ok) return { ok: false, error: "Payment couldn't start. Try again in a moment." };
  return { ok: true, url: started.authorizationUrl };
}

// Record a successful payment. Used by the signed notification and by the
// server's own check with Paystack; the database pays an order only once.
export async function recordPayment(input: {
  reference: string;
  amountKobo: number;
  notificationId: string | null;
  raw: unknown;
}): Promise<string> {
  const { data, error } = await createAdminClient().rpc("mark_order_paid", {
    p_reference: input.reference,
    p_amount_kobo: input.amountKobo,
    p_notification_id: input.notificationId,
    p_raw: input.raw ?? null,
  });
  if (error) throw new Error(`mark_order_paid failed: ${error.message}`);
  return data as string;
}

// When the buyer comes back from Paystack: ask Paystack (server to server)
// about this order's latest pending payment, in case the notification is slow.
export async function confirmLatestPayment(orderId: string): Promise<boolean> {
  const admin = createAdminClient();
  const { data: pay } = await admin
    .from("payments")
    .select("reference")
    .eq("order_id", orderId)
    .eq("state", "pending")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (!pay) return false;
  const tx = await verifyTransaction(pay.reference);
  if (tx && tx.status === "success" && tx.currency === "NGN") {
    const result = await recordPayment({ reference: tx.reference, amountKobo: tx.amount, notificationId: null, raw: { source: "verify", id: tx.id } });
    return result === "paid" || result === "already_paid";
  }
  return false;
}

// The seller took cash for her own in-person sale.
export async function recordCash(orderId: string, sellerId: string): Promise<boolean> {
  const { data } = await createAdminClient().rpc("record_cash_payment", { p_order: orderId, p_seller: sellerId });
  return data === true;
}
