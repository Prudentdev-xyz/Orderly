-- Phase 5: in-person sales (POS).
--
-- A walk-in buyer may not give a phone number, and a cash sale is paid on
-- the spot. Only the seller can record cash, and only for her own in-person
-- sales; orders sent as links still turn Paid only through Paystack.

alter table public.orders alter column buyer_phone drop not null;

-- How the money came in, so the receipt can say so.
alter table public.orders
  add column paid_with text check (paid_with in ('paystack', 'cash'));
update public.orders set paid_with = 'paystack' where paid_at is not null and paid_with is null;

-- Same as before, but the phone is optional (walk-in sales) and every unpaid
-- order, in-person ones included, gives its stock back after 24 hours.
create or replace function public.create_order(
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
  if p_buyer_phone is null and p_source <> 'pos' then
    raise exception 'phone_required';
  end if;

  for it in select * from jsonb_array_elements(p_items)
  loop
    v_qty := (it ->> 'quantity')::integer;
    v_pid := (it ->> 'product_id')::uuid;
    v_vid := nullif(it ->> 'variant_id', '')::uuid;
    if v_qty is null or v_qty < 1 or v_qty > 999 then raise exception 'bad_quantity'; end if;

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

  if p_buyer_phone is not null then
    insert into public.customers (seller_id, name, phone)
      values (v_seller, nullif(trim(p_buyer_name), ''), p_buyer_phone)
      on conflict (seller_id, phone) where phone is not null
      do update set name = coalesce(excluded.name, public.customers.name)
      returning id into v_customer;
  end if;

  insert into public.orders (
    id, seller_id, store_id, customer_id, source, buyer_name, buyer_phone,
    subtotal_kobo, delivery_fee_kobo, total_kobo, expires_at
  ) values (
    v_order, v_seller, p_store_id, v_customer, p_source,
    coalesce(nullif(trim(p_buyer_name), ''), 'Walk-in customer'), p_buyer_phone,
    v_subtotal, p_delivery_fee_kobo, v_subtotal + p_delivery_fee_kobo,
    now() + interval '24 hours'
  );

  insert into public.order_items (order_id, seller_id, product_id, variant_id,
    product_name, variant_label, unit_price_kobo, quantity)
  select v_order, v_seller, (r ->> 'product_id')::uuid, nullif(r ->> 'variant_id', '')::uuid,
    r ->> 'name', r ->> 'label', (r ->> 'price')::bigint, (r ->> 'qty')::integer
  from jsonb_array_elements(v_rows) r;

  return query select o.id, o.token, o.number from public.orders o where o.id = v_order;
end;
$$;

-- Paystack payments also record how the order was paid.
create or replace function public.mark_order_paid(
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
    update public.payments
      set state = 'flagged', notification_id = p_notification_id, raw_event = p_raw
      where id = pay.id;
    return 'order_already_paid';
  end if;

  if ord.state in ('expired', 'cancelled') then
    perform public.retake_order_stock(ord.id);
  end if;

  update public.orders
    set state = 'paid', paid_at = now(), expires_at = null, paid_with = 'paystack'
    where id = ord.id;
  update public.payments
    set state = 'success', notification_id = p_notification_id, raw_event = p_raw
    where id = pay.id;
  return 'paid';
end;
$$;

-- The seller took cash for her own unpaid in-person sale. The in-person sale
-- is complete on the spot (the buyer leaves with the items).
create function public.record_cash_payment(p_order uuid, p_seller uuid)
returns boolean
language plpgsql
set search_path = ''
as $$
declare
  ord record;
begin
  select * into ord from public.orders
    where id = p_order and seller_id = p_seller and source = 'pos' and state = 'unpaid'
    for update;
  if not found then return false; end if;
  insert into public.payments (order_id, seller_id, provider, reference, amount_kobo, state)
    values (ord.id, p_seller, 'cash', 'cash_' || ord.id, ord.total_kobo, 'success');
  update public.orders
    set state = 'completed', paid_at = now(), completed_at = now(), expires_at = null, paid_with = 'cash'
    where id = ord.id;
  return true;
end;
$$;

revoke execute on function public.create_order(uuid, public.order_source, text, text, bigint, jsonb) from public, anon, authenticated;
revoke execute on function public.mark_order_paid(text, bigint, text, jsonb) from public, anon, authenticated;
revoke execute on function public.record_cash_payment(uuid, uuid) from public, anon, authenticated;
grant execute on function public.record_cash_payment(uuid, uuid) to service_role;
