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
echo; echo "RESULT: $pass passed, $fail failed"; [ "$fail" -eq 0 ]
