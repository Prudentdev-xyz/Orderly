#!/bin/bash
# Access-rule (RLS) tests for the Orderly schema.
# Starts a throwaway local Postgres, loads Supabase stand-ins plus every
# migration, runs the checks, then stops and deletes the database.
# Needs initdb, pg_ctl and psql (PostgreSQL 15+) on PATH.
# Usage: bash supabase/tests/rls-test.sh
set -u
HERE="$(cd "$(dirname "$0")" && pwd)"; ROOT="$HERE/../.."
S="$(mktemp -d)"; PORT=54329
trap 'pg_ctl -D "$S/data" stop -m fast >/dev/null 2>&1; rm -rf "$S"' EXIT
initdb -D "$S/data" -U postgres -A trust >/dev/null || exit 1
pg_ctl -D "$S/data" -o "-p $PORT -k $S -c listen_addresses=''" -l "$S/log" -w start >/dev/null || exit 1
P="psql -h $S -p $PORT -U postgres"
$P -q -c "drop database if exists t" -c "create database t" 2>&1 | grep -v NOTICE
for r in anon authenticated service_role; do $P -q -c "do \$\$begin if not exists (select from pg_roles where rolname='$r') then execute 'create role $r nologin'; end if; end\$\$" ; done
$P -q -c "alter role service_role bypassrls"
P="$P -d t"
grep -v "^create role" "$HERE/supabase-stub.sql" | $P -q -v ON_ERROR_STOP=1 -f - && $P -q -v ON_ERROR_STOP=1 -f <(cat "$ROOT"/supabase/migrations/*.sql) && echo MIGRATION_OK || exit 1
A=aaaaaaaa-0000-0000-0000-000000000001; B=bbbbbbbb-0000-0000-0000-000000000002
pass=0; fail=0
t(){ # expect role uid label sql ; expect = substring that must appear in output
  out=$($P -tA -q -v ON_ERROR_STOP=1 2>&1 <<SQL
begin; set local role $2; select set_config('request.jwt.claim.sub','$3',true) \g /dev/null
$5
commit;
SQL
); out=$(echo "$out" | tr '\n' ' ')
  if [[ "$out" == *"$1"* ]]; then pass=$((pass+1)); s=PASS; else fail=$((fail+1)); s=FAIL; fi
  printf '%s  %-58s -> %s\n' $s "$4" "$(echo "$out" | cut -c1-95)"; }
$P -q -c "insert into auth.users values ('$A'),('$B')"
for X in "$A:tola-kicks:Tola" "$B:bisi-fabrics:Bisi"; do id=${X%%:*}; r=${X#*:}; slug=${r%%:*}; nm=${r#*:}
t ok authenticated $id "$nm sets up seller, store, category, products, variant, customer" "
insert into sellers(id,name,whatsapp_number) values ('$id','$nm','+2348012345678');
insert into stores(seller_id,name,slug) values ('$id','$nm store','$slug');
insert into categories(store_id,seller_id,name) select id,'$id','Shoes' from stores where seller_id='$id';
insert into products(store_id,seller_id,category_id,name,price_kobo,stock) select s.id,'$id',c.id,'$nm item',1500000,5 from stores s join categories c on c.store_id=s.id where s.seller_id='$id';
insert into products(store_id,seller_id,name,price_kobo,stock,hidden) select id,'$id','$nm hidden item',100,1,true from stores where seller_id='$id';
insert into variants(product_id,seller_id,label,stock) select id,'$id','Size 43',2 from products where seller_id='$id' and not hidden;
insert into customers(seller_id,name,phone) values ('$id','Femi','+2348099999999');
select 'ok';"; done
TS=$($P -tA -c "select id from stores where slug='tola-kicks'"); TP=$($P -tA -c "select id from products where seller_id='$A' and not hidden")
echo "== isolation between sellers"
t "1/1/2/1/1" authenticated $B "Bisi sees only her own sellers/stores/products/customers/cats" "select (select count(*) from sellers)||'/'||(select count(*) from stores)||'/'||(select count(*) from products)||'/'||(select count(*) from customers)||'/'||(select count(*) from categories);"
t "0 changed" authenticated $B "Bisi updates Tola's product price" "with u as (update products set price_kobo=1 where id='$TP' returning 1) select count(*)||' changed' from u;"
t "0 deleted" authenticated $B "Bisi deletes Tola's store" "with d as (delete from stores where id='$TS' returning 1) select count(*)||' deleted' from d;"
t "row-level security" authenticated $B "Bisi inserts a product owned by Tola" "insert into products(store_id,seller_id,name,price_kobo) values ('$TS','$A','x',1);"
t "foreign key" authenticated $B "Bisi adds her product to Tola's store" "insert into products(store_id,seller_id,name,price_kobo) values ('$TS','$B','x',1);"
t "foreign key" authenticated $B "Bisi adds variant to Tola's product" "insert into variants(product_id,seller_id,label) values ('$TP','$B','x');"
t "row-level security" authenticated $B "Bisi hands her product to Tola" "update products set seller_id='$A' where seller_id='$B';"
t "row-level security" authenticated $B "Bisi creates a seller row with Tola's id" "insert into sellers(id,name,whatsapp_number) values ('$A','fake','+2348000000000');"
echo "== public visitor"
t "|0|" anon "" "anon sees unpublished stores" "select '|'||count(*)||'|' from stores;"
t "published" authenticated $A "Tola publishes her store" "update stores set published=true where seller_id='$A'; select 'published';"
t "|tola-kicks|" anon "" "anon sees only published store" "select '|'||string_agg(slug,',')||'|' from stores;"
t "|Tola item|" anon "" "anon products: hidden and unpublished excluded" "select '|'||string_agg(name,',')||'|' from products;"
t "|1/1|" anon "" "anon categories / variants" "select '|'||(select count(*) from categories)||'/'||(select count(*) from variants)||'|';"
t "permission denied" anon "" "anon reads customers" "select count(*) from customers;"
t "permission denied" anon "" "anon reads orders" "select count(*) from orders;"
t "permission denied" anon "" "anon reads payout accounts" "select count(*) from payout_accounts;"
t "permission denied" anon "" "anon edits a product" "update products set price_kobo=1;"
t "|0|" authenticated $B "Bisi sees Tola's hidden product" "select '|'||count(*)||'|' from products where seller_id='$A' and hidden;"
echo "== money tables are server-write-only"
t "permission denied" authenticated $A "Tola inserts an order herself" "insert into orders(seller_id,store_id,source,buyer_name,buyer_phone,subtotal_kobo,total_kobo) values ('$A','$TS','link','Femi','+2348099999999',100,100);"
t "64 char token" service_role "" "server creates Tola's order" "insert into orders(seller_id,store_id,source,buyer_name,buyer_phone,subtotal_kobo,delivery_fee_kobo,total_kobo) values ('$A','$TS','link','Femi','+2348099999999',1500000,200000,1700000) returning length(token)||' char token';"
t "orders_check" service_role "" "server: total that doesn't add up" "insert into orders(seller_id,store_id,source,buyer_name,buyer_phone,subtotal_kobo,total_kobo) values ('$A','$TS','link','Femi','+2348099999999',100,5);"
t "orders_check" service_role "" "server: paid without paid_at" "update orders set state='paid';"
OID=$($P -tA -c "select id from orders limit 1")
t "|1|" authenticated $A "Tola reads her order" "select '|'||count(*)||'|' from orders;"
t "|0|" authenticated $B "Bisi reads orders" "select '|'||count(*)||'|' from orders;"
t "permission denied" authenticated $A "Tola marks her order paid" "update orders set state='paid', paid_at=now();"
t "ok" service_role "" "server records payment notification evt-1" "insert into payments(order_id,seller_id,reference,amount_kobo,notification_id) values ('$OID','$A','ref-1',1700000,'evt-1'); select 'ok';"
t "payments_notification_id_key" service_role "" "server gets evt-1 AGAIN (duplicate)" "insert into payments(order_id,seller_id,reference,amount_kobo,notification_id) values ('$OID','$A','ref-2',1700000,'evt-1');"
t "foreign key" service_role "" "server: payment seller mismatch" "insert into payments(order_id,seller_id,reference,amount_kobo) values ('$OID','$B','ref-3',1);"
t "permission denied" authenticated $A "Tola edits her payment" "update payments set state='success';"
t "permission denied" authenticated $A "Tola writes her payout account directly" "insert into payout_accounts(seller_id,bank_code,bank_name,account_number) values ('$A','058','GTBank','0123456789');"
echo "== storage"
t "ok" authenticated $A "Tola uploads into her own folder" "insert into storage.objects(bucket_id,name) values ('media','$A/logo.webp'); select 'ok';"
t "row-level security" authenticated $A "Tola uploads into Bisi's folder" "insert into storage.objects(bucket_id,name) values ('media','$B/logo.webp');"
t "0 deleted" authenticated $B "Bisi deletes Tola's file" "with d as (delete from storage.objects where name like '$A/%' returning 1) select count(*)||' deleted' from d;"
echo "== helpers and validation"
t "permission denied" anon "" "anon calls new_order_token()" "select public.new_order_token();"
t "permission denied" authenticated $A "seller calls new_order_token()" "select public.new_order_token();"
t "stores_slug_check" authenticated $A "store slug 'admin'" "update stores set slug='admin' where seller_id='$A';"
t "stores_slug_check" authenticated $A "store slug with capitals" "update stores set slug='Tola' where seller_id='$A';"
t "products_stock_check" authenticated $A "negative stock" "update products set stock=-1 where seller_id='$A';"
t "products_price_kobo_check" authenticated $A "negative price" "update products set price_kobo=-1 where seller_id='$A';"
t "invalid input value" authenticated $A "unknown theme" "update stores set theme='purple' where seller_id='$A';"
t "updated" authenticated $A "theme cream-brown + updated_at moves" "update stores set theme='cream-brown' where seller_id='$A' and updated_at <= now(); select case when updated_at > created_at then 'updated' end from stores where seller_id='$A';"
t "sellers_whatsapp_number_check" authenticated $A "bad WhatsApp number" "update sellers set whatsapp_number='call me';"
echo "== orders and payment (Phase 4)"
TV=$($P -tA -c "select id from variants where seller_id='$A'")
TH=$($P -tA -c "select id from products where seller_id='$A' and hidden")
BP=$($P -tA -c "select id from products where seller_id='$B' and not hidden")
ITEMS="[{\"product_id\":\"$TP\",\"variant_id\":\"$TV\",\"quantity\":2}]"
t "permission denied" anon "" "anon calls create_order" "select * from create_order('$TS','store','Femi','+2348099999999',0,'$ITEMS');"
t "permission denied" authenticated $A "seller calls create_order directly" "select * from create_order('$TS','store','Femi','+2348099999999',0,'$ITEMS');"
t "permission denied" authenticated $A "seller calls mark_order_paid" "select mark_order_paid('x',1,null,null);"
t "choose_option" service_role "" "order without picking an option" "select * from create_order('$TS','store','Femi','+2348099999999',0,'[{\"product_id\":\"$TP\",\"quantity\":1}]');"
t "product_unavailable" service_role "" "order a hidden product" "select * from create_order('$TS','store','Femi','+2348099999999',0,'[{\"product_id\":\"$TH\",\"quantity\":1}]');"
t "product_unavailable" service_role "" "order Bisi's product from Tola's store" "select * from create_order('$TS','store','Femi','+2348099999999',0,'[{\"product_id\":\"$BP\",\"quantity\":1}]');"
t "bad_quantity" service_role "" "quantity 0" "select * from create_order('$TS','store','Femi','+2348099999999',0,'[{\"product_id\":\"$TP\",\"variant_id\":\"$TV\",\"quantity\":0}]');"
C0=$($P -tA -c "select count(*) from customers where seller_id='$A'")
N1=$($P -tA -c "select order_number from create_order('$TS','store','Femi','+2348099999999',50000,'$ITEMS')")
t "|3050000|0|$C0|" service_role "" "order 2 x Size 43 + N500 delivery: total from DB price, stock held, customer reused" "select '|'||total_kobo||'|'||(select stock from variants where id='$TV')||'|'||(select count(*) from customers where seller_id='$A')||'|' from orders where number=$N1;"
O1=$($P -tA -c "select id from orders where number=$N1")
$P -q -c "insert into payments(order_id,seller_id,reference,amount_kobo) values ('$O1','$A','p4-1',3050000),('$O1','$A','p4-2',3050000),('$O1','$A','p4-low',100)"
t "amount_mismatch" service_role "" "notification with the wrong amount" "select mark_order_paid('p4-low',100,'p4n-low','{}');"
t "unpaid" service_role "" "order still unpaid after wrong amount" "select state from orders where id='$O1';"
t "unknown_reference" service_role "" "notification for a reference we never made" "select mark_order_paid('forged',3050000,'p4n-x','{}');"
t "paid" service_role "" "genuine notification pays the order" "select mark_order_paid('p4-1',3050000,'p4n-1','{}');"
t "already_paid" service_role "" "same notification again changes nothing" "select mark_order_paid('p4-1',3050000,'p4n-1','{}');"
t "duplicate" service_role "" "repeated notification id on another reference" "select mark_order_paid('p4-2',3050000,'p4n-1','{}');"
t "order_already_paid" service_role "" "second payment for a paid order is flagged" "select mark_order_paid('p4-2',3050000,'p4n-2','{}');"
t "|paid|0|" service_role "" "order paid once, stock taken once" "select '|'||state||'|'||(select stock from variants where id='$TV')||'|' from orders where id='$O1';"
$P -q -c "update variants set stock=3 where id='$TV'"
O2=$($P -tA -c "select order_id from create_order('$TS','link','Ada','+2348011111111',0,'$ITEMS')")
t "|1|" service_role "" "new order holds 2 of 3" "select '|'||stock||'|' from variants where id='$TV';"
$P -q -c "update orders set expires_at=now()-interval '1 minute' where id='$O2'"
t "1" service_role "" "24h passed: expire_orders expires one order" "select expire_orders();"
t "|expired|3|" service_role "" "expired order's stock is back on the shelf" "select '|'||state||'|'||(select stock from variants where id='$TV')||'|' from orders where id='$O2';"
$P -q -c "insert into payments(order_id,seller_id,reference,amount_kobo) values ('$O2','$A','p4-late',3000000)"
t "paid" service_role "" "late payment on an expired order is still accepted" "select mark_order_paid('p4-late',3000000,'p4n-late','{}');"
t "|paid|1|" service_role "" "late-paid order: paid, stock taken again" "select '|'||state||'|'||(select stock from variants where id='$TV')||'|' from orders where id='$O2';"
O3=$($P -tA -c "select order_id from create_order('$TS','link','Ada','+2348011111111',0,'[{\"product_id\":\"$TP\",\"variant_id\":\"$TV\",\"quantity\":1}]')")
t "f" service_role "" "Bisi cannot cancel Tola's order" "select cancel_order('$O3','$B');"
t "t" service_role "" "Tola cancels her unpaid order" "select cancel_order('$O3','$A');"
t "|cancelled|1|" service_role "" "cancelled order's stock is back" "select '|'||state||'|'||(select stock from variants where id='$TV')||'|' from orders where id='$O3';"
t "|1|" authenticated $B "Bisi sees none of Tola's orders" "select '|'||(select count(*) from orders)+1||'|';"
t "permission denied" authenticated $A "seller edits her order total directly" "update orders set total_kobo=1;"
echo "== in-person sales (Phase 5)"
$P -q -c "update variants set stock=5 where id='$TV'"
POS=$($P -tA -c "select order_id from create_order('$TS','pos','',null,0,'[{\"product_id\":\"$TP\",\"variant_id\":\"$TV\",\"quantity\":2}]')")
t "|Walk-in customer|||3|" service_role "" "walk-in sale without phone: no customer, stock held" "select '|'||buyer_name||'|'||coalesce(buyer_phone,'')||'|'||coalesce(customer_id::text,'')||'|'||(select stock from variants where id='$TV')||'|' from orders where id='$POS';"
t "phone_required" service_role "" "chat-link order without phone is refused" "select * from create_order('$TS','link','Ada',null,0,'$ITEMS');"
t "permission denied" authenticated $A "seller calls record_cash_payment directly" "select record_cash_payment('$POS','$A');"
t "f" service_role "" "Bisi records cash on Tola's sale" "select record_cash_payment('$POS','$B');"
t "f" service_role "" "cash refused for a chat-link order" "select record_cash_payment('$O3','$A');"
t "t" service_role "" "Tola records cash on her sale" "select record_cash_payment('$POS','$A');"
t "|completed|cash|true|" service_role "" "cash sale: completed, paid with cash, payment row" "select '|'||state||'|'||paid_with||'|'||(select count(*)=1 from payments where order_id='$POS' and provider='cash' and state='success')||'|' from orders where id='$POS';"
t "f" service_role "" "cash cannot be recorded twice" "select record_cash_payment('$POS','$A');"
t "|paystack|" service_role "" "earlier Paystack orders say paid_with paystack" "select '|'||paid_with||'|' from orders where id='$O1';"
echo; echo "RESULT: $pass passed, $fail failed"; [ "$fail" -eq 0 ]
