-- Phase 4: orders and verified payment.
--
-- Stock is held when an order is created (taken off the shelf) and put back
-- if the order expires unpaid after 24 hours or is cancelled. Only the
-- server (service role) can call these functions; the browser never can.

-- Store checkout adds this flat delivery fee (Phase 4 decision).
alter table public.stores
  add column delivery_fee_kobo bigint not null default 0
  check (delivery_fee_kobo between 0 and 100000000);

-- A short number sellers and buyers can say out loud: "order 1004".
alter table public.orders
  add column number bigint generated always as identity (start with 1001) unique,
  add column buyer_email text check (buyer_email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  add column shipped_at timestamptz,
  add column completed_at timestamptz,
  add column cancelled_at timestamptz;

create index orders_seller_created_idx on public.orders (seller_id, created_at desc);
create index payments_reference_idx on public.payments (reference);

-- Put an order's items back on the shelf. Products or options deleted since
-- are skipped.
create function public.restock_order(p_order uuid)
returns void
language plpgsql
set search_path = ''
as $$
declare
  it record;
begin
  for it in
    select product_id, variant_id, quantity from public.order_items where order_id = p_order
  loop
    if it.variant_id is not null then
      update public.variants set stock = stock + it.quantity where id = it.variant_id;
    elsif it.product_id is not null then
      update public.products set stock = stock + it.quantity where id = it.product_id;
    end if;
  end loop;
end;
$$;

-- Take an order's items off the shelf again (a payment that arrives after
-- the order expired). Never below zero: the seller sees the order as paid
-- and sorts out any shortfall with the buyer.
create function public.retake_order_stock(p_order uuid)
returns void
language plpgsql
set search_path = ''
as $$
declare
  it record;
begin
  for it in
    select product_id, variant_id, quantity from public.order_items where order_id = p_order
  loop
    if it.variant_id is not null then
      update public.variants set stock = greatest(stock - it.quantity, 0) where id = it.variant_id;
    elsif it.product_id is not null then
      update public.products set stock = greatest(stock - it.quantity, 0) where id = it.product_id;
    end if;
  end loop;
end;
$$;

-- Create an order with totals worked out here from the stored prices, and
-- hold its stock. p_items: [{"product_id": "...", "variant_id": null, "quantity": 2}]
-- Errors (message): store_not_found, no_items, bad_quantity,
-- product_unavailable, choose_option, out_of_stock:<product name>.
create function public.create_order(
  p_store_id uuid,
  p_source public.order_source,
  p_buyer_name text,
  p_buyer_phone text,
  p_delivery_fee_kobo bigint,
  p_items jsonb
)
returns table (order_id uuid, order_token text, order_number bigint)
language plpgsql
set search_path = ''
as $$
declare
  v_seller uuid;
  v_order uuid := gen_random_uuid();
  v_customer uuid;
  v_subtotal bigint := 0;
  v_rows jsonb := '[]'::jsonb;
  it jsonb;
  v_qty integer;
  v_pid uuid;
  v_vid uuid;
  p record;
  v record;
begin
  select s.seller_id into v_seller from public.stores s where s.id = p_store_id;
  if v_seller is null then raise exception 'store_not_found'; end if;
  if p_items is null or jsonb_array_length(p_items) = 0 or jsonb_array_length(p_items) > 50 then
    raise exception 'no_items';
  end if;
  if p_delivery_fee_kobo is null or p_delivery_fee_kobo < 0 then
    raise exception 'bad_delivery_fee';
  end if;

  for it in select * from jsonb_array_elements(p_items)
  loop
    v_qty := (it ->> 'quantity')::integer;
    v_pid := (it ->> 'product_id')::uuid;
    v_vid := nullif(it ->> 'variant_id', '')::uuid;
    if v_qty is null or v_qty < 1 or v_qty > 999 then raise exception 'bad_quantity'; end if;

    -- Lock the row so two buyers can't take the last one at the same time.
    select pr.id, pr.name, pr.price_kobo, pr.stock into p
      from public.products pr
      where pr.id = v_pid and pr.store_id = p_store_id and not pr.hidden
      for update;
    if not found then raise exception 'product_unavailable'; end if;

    if v_vid is null then
      if exists (select 1 from public.variants vv where vv.product_id = p.id) then
        raise exception 'choose_option';
      end if;
      if p.stock < v_qty then raise exception 'out_of_stock:%', p.name; end if;
      update public.products set stock = stock - v_qty where id = p.id;
      v_rows := v_rows || jsonb_build_object('product_id', p.id, 'variant_id', null,
        'name', p.name, 'label', null, 'price', p.price_kobo, 'qty', v_qty);
    else
      select va.id, va.label, va.stock into v
        from public.variants va where va.id = v_vid and va.product_id = p.id
        for update;
      if not found then raise exception 'product_unavailable'; end if;
      if v.stock < v_qty then raise exception 'out_of_stock:% (%)', p.name, v.label; end if;
      update public.variants set stock = stock - v_qty where id = v.id;
      v_rows := v_rows || jsonb_build_object('product_id', p.id, 'variant_id', v.id,
        'name', p.name, 'label', v.label, 'price', p.price_kobo, 'qty', v_qty);
    end if;
    v_subtotal := v_subtotal + p.price_kobo * v_qty;
  end loop;

  -- The buyer joins (or is already on) the seller's customer list.
  insert into public.customers (seller_id, name, phone)
    values (v_seller, nullif(trim(p_buyer_name), ''), p_buyer_phone)
    on conflict (seller_id, phone) where phone is not null
    do update set name = coalesce(excluded.name, public.customers.name)
    returning id into v_customer;

  insert into public.orders (
    id, seller_id, store_id, customer_id, source, buyer_name, buyer_phone,
    subtotal_kobo, delivery_fee_kobo, total_kobo, expires_at
  ) values (
    v_order, v_seller, p_store_id, v_customer, p_source, trim(p_buyer_name), p_buyer_phone,
    v_subtotal, p_delivery_fee_kobo, v_subtotal + p_delivery_fee_kobo,
    case when p_source = 'pos' then null else now() + interval '24 hours' end
  );

  insert into public.order_items (order_id, seller_id, product_id, variant_id,
    product_name, variant_label, unit_price_kobo, quantity)
  select v_order, v_seller, (r ->> 'product_id')::uuid, nullif(r ->> 'variant_id', '')::uuid,
    r ->> 'name', r ->> 'label', (r ->> 'price')::bigint, (r ->> 'qty')::integer
  from jsonb_array_elements(v_rows) r;

  return query select o.id, o.token, o.number from public.orders o where o.id = v_order;
end;
$$;

-- Unpaid orders past their 24 hours: mark expired and put stock back.
-- Run on demand (before showing orders) so no scheduler is needed.
create function public.expire_orders(p_seller uuid default null)
returns integer
language plpgsql
set search_path = ''
as $$
declare
  o record;
  n integer := 0;
begin
  for o in
    select id from public.orders
    where state = 'unpaid' and expires_at < now()
      and (p_seller is null or seller_id = p_seller)
    for update skip locked
  loop
    perform public.restock_order(o.id);
    update public.orders set state = 'expired' where id = o.id;
    n := n + 1;
  end loop;
  return n;
end;
$$;

-- The seller cancels an unpaid order: stock goes back on the shelf.
create function public.cancel_order(p_order uuid, p_seller uuid)
returns boolean
language plpgsql
set search_path = ''
as $$
begin
  perform 1 from public.orders
    where id = p_order and seller_id = p_seller and state = 'unpaid'
    for update;
  if not found then return false; end if;
  perform public.restock_order(p_order);
  update public.orders set state = 'cancelled', cancelled_at = now() where id = p_order;
  return true;
end;
$$;

-- The only way an order becomes Paid. Called by the server after Paystack's
-- signed notification (or the server's own check with Paystack). Safe to
-- call any number of times: it pays the order once.
-- Returns: paid, already_paid, duplicate, unknown_reference,
-- amount_mismatch, order_already_paid.
create function public.mark_order_paid(
  p_reference text,
  p_amount_kobo bigint,
  p_notification_id text,
  p_raw jsonb
)
returns text
language plpgsql
set search_path = ''
as $$
declare
  pay record;
  ord record;
begin
  select * into pay from public.payments where reference = p_reference for update;
  if not found then return 'unknown_reference'; end if;
  if pay.state = 'success' then return 'already_paid'; end if;
  if p_notification_id is not null
     and exists (select 1 from public.payments where notification_id = p_notification_id) then
    return 'duplicate';
  end if;

  select * into ord from public.orders where id = pay.order_id for update;

  if p_amount_kobo is distinct from pay.amount_kobo or p_amount_kobo is distinct from ord.total_kobo then
    update public.payments
      set state = 'flagged', notification_id = p_notification_id, raw_event = p_raw
      where id = pay.id;
    return 'amount_mismatch';
  end if;

  if ord.state in ('paid', 'shipped', 'completed') then
    -- Paid twice through two different payments: keep it for the seller to refund.
    update public.payments
      set state = 'flagged', notification_id = p_notification_id, raw_event = p_raw
      where id = pay.id;
    return 'order_already_paid';
  end if;

  if ord.state in ('expired', 'cancelled') then
    perform public.retake_order_stock(ord.id);
  end if;

  update public.orders set state = 'paid', paid_at = now(), expires_at = null where id = ord.id;
  update public.payments
    set state = 'success', notification_id = p_notification_id, raw_event = p_raw
    where id = pay.id;
  return 'paid';
end;
$$;

revoke execute on function public.restock_order(uuid) from public, anon, authenticated;
revoke execute on function public.retake_order_stock(uuid) from public, anon, authenticated;
revoke execute on function public.create_order(uuid, public.order_source, text, text, bigint, jsonb) from public, anon, authenticated;
revoke execute on function public.expire_orders(uuid) from public, anon, authenticated;
revoke execute on function public.cancel_order(uuid, uuid) from public, anon, authenticated;
revoke execute on function public.mark_order_paid(text, bigint, text, jsonb) from public, anon, authenticated;

grant execute on function public.restock_order(uuid) to service_role;
grant execute on function public.retake_order_stock(uuid) to service_role;
grant execute on function public.create_order(uuid, public.order_source, text, text, bigint, jsonb) to service_role;
grant execute on function public.expire_orders(uuid) to service_role;
grant execute on function public.cancel_order(uuid, uuid) to service_role;
grant execute on function public.mark_order_paid(text, bigint, text, jsonb) to service_role;
