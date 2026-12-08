// Live access-rule check against the hosted Supabase project.
// Creates two throwaway sellers through real Supabase Auth, checks that each
// sees only her own rows and that the public sees only published stores, then
// deletes both users (their data goes with them).
//
// Usage: node --env-file=.env.local supabase/tests/rls-live.mjs
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const publishable = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const secret = process.env.SUPABASE_SECRET_KEY;
if (!url || !publishable || !secret) {
  console.error("Missing Supabase env vars. Run with --env-file=.env.local");
  process.exit(1);
}

const noSession = { auth: { persistSession: false, autoRefreshToken: false } };
const admin = createClient(url, secret, noSession);
const anon = createClient(url, publishable, noSession);

let pass = 0;
let fail = 0;
function check(label, ok, detail = "") {
  if (ok) pass++;
  else fail++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? `  (${detail})` : ""}`);
}

const run = Date.now().toString(36);
const password = `T3st-${crypto.randomUUID()}`;
const users = [];

async function makeSeller(name, slug) {
  const email = `rls-${name.toLowerCase()}-${run}@example.com`;
  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });
  if (error) throw new Error(`createUser ${name}: ${error.message}`);
  users.push(data.user.id);

  const client = createClient(url, publishable, noSession);
  const { error: signInError } = await client.auth.signInWithPassword({ email, password });
  if (signInError) throw new Error(`sign in ${name}: ${signInError.message}`);

  const id = data.user.id;
  const must = (r, what) => {
    if (r.error) throw new Error(`${name} ${what}: ${r.error.message}`);
    return r.data;
  };
  must(await client.from("sellers").insert({ id, name, whatsapp_number: "+2348012345678" }), "seller");
  const store = must(
    await client.from("stores").insert({ seller_id: id, name: `${name} store`, slug: `${slug}-${run}` }).select().single(),
    "store",
  );
  const product = must(
    await client
      .from("products")
      .insert({ store_id: store.id, seller_id: id, name: `${name} item`, price_kobo: 1500000, stock: 5 })
      .select()
      .single(),
    "product",
  );
  must(await client.from("customers").insert({ seller_id: id, name: "Femi", phone: "+2348099999999" }), "customer");
  return { id, client, store, product };
}

try {
  const tola = await makeSeller("Tola", "rls-tola");
  const bisi = await makeSeller("Bisi", "rls-bisi");
  check("two sellers created and signed in through real Supabase Auth", true);

  const count = async (c, table) => (await c.from(table).select("id", { count: "exact", head: true })).count;
  // Other published stores in the database are public by design, so the
  // store and product checks only look at this run's two test stores.
  const mine = [tola.store.id, bisi.store.id];
  const countIn = async (c, table, col) =>
    (await c.from(table).select("id", { count: "exact", head: true }).in(col, mine)).count;

  check("Bisi sees only her own store", (await countIn(bisi.client, "stores", "id")) === 1);
  check("Bisi sees only her own product", (await countIn(bisi.client, "products", "store_id")) === 1);
  check("Bisi sees only her own customer", (await count(bisi.client, "customers")) === 1);
  check("Bisi sees only her own seller row", (await count(bisi.client, "sellers")) === 1);

  const upd = await bisi.client.from("products").update({ price_kobo: 1 }).eq("id", tola.product.id).select();
  check("Bisi cannot change Tola's product price", !upd.error && upd.data.length === 0);

  const steal = await bisi.client
    .from("products")
    .insert({ store_id: tola.store.id, seller_id: bisi.id, name: "x", price_kobo: 1 });
  check("Bisi cannot add a product to Tola's store", Boolean(steal.error), steal.error?.code);

  const order = await tola.client.from("orders").insert({
    seller_id: tola.id, store_id: tola.store.id, source: "link",
    buyer_name: "Femi", buyer_phone: "+2348099999999", subtotal_kobo: 100, total_kobo: 100,
  });
  check("Tola cannot create an order from the browser", Boolean(order.error), order.error?.code);

  check("public sees no stores while both are unpublished", (await countIn(anon, "stores", "id")) === 0);
  await tola.client.from("stores").update({ published: true }).eq("id", tola.store.id);
  const pub = await anon.from("stores").select("slug").like("slug", `rls-%-${run}`);
  check(
    "public sees Tola's store once published, and not Bisi's",
    pub.data?.length === 1 && pub.data[0].slug === tola.store.slug,
  );
  const pubProducts = await anon.from("products").select("name").in("store_id", [tola.store.id, bisi.store.id]);
  check("public sees only the published store's products", pubProducts.data?.length === 1);

  const cust = await anon.from("customers").select("id");
  check("public cannot read customers", Boolean(cust.error) || cust.data.length === 0, cust.error?.code);
  const ord = await anon.from("orders").select("id");
  check("public cannot read orders", Boolean(ord.error) || ord.data.length === 0, ord.error?.code);

  const server = await admin.from("orders").insert({
    seller_id: tola.id, store_id: tola.store.id, source: "link",
    buyer_name: "Femi", buyer_phone: "+2348099999999",
    subtotal_kobo: 1500000, delivery_fee_kobo: 200000, total_kobo: 1700000,
  }).select("token").single();
  check("server creates an order with a 64-character link token", server.data?.token?.length === 64, server.error?.message);
  check("Tola reads her order", (await count(tola.client, "orders")) === 1);
  check("Bisi cannot read Tola's order", (await count(bisi.client, "orders")) === 0);

  const file = new Blob([new Uint8Array([0xff, 0xd8, 0xff])], { type: "image/jpeg" });
  const own = await tola.client.storage.from("media").upload(`${tola.id}/rls-${run}.jpg`, file);
  check("Tola uploads a photo into her own folder", !own.error, own.error?.message);
  const other = await tola.client.storage.from("media").upload(`${bisi.id}/rls-${run}.jpg`, file);
  check("Tola cannot upload into Bisi's folder", Boolean(other.error), other.error?.message);
  if (!own.error) await admin.storage.from("media").remove([`${tola.id}/rls-${run}.jpg`]);
} catch (e) {
  fail++;
  console.log(`FAIL  ${e.message}`);
} finally {
  for (const id of users) await admin.auth.admin.deleteUser(id);
  console.log(`\ncleaned up ${users.length} test users`);
  console.log(`RESULT: ${pass} passed, ${fail} failed`);
  process.exitCode = fail ? 1 : 0;
}
