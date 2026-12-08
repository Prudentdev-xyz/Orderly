-- Covering indexes for the composite (parent_id, seller_id) foreign keys
-- (Supabase advisor 0001: unindexed foreign keys). Without them, deleting a
-- parent row has to scan the child table. Single-column indexes that the
-- composite ones now cover are dropped.

drop index public.order_items_order_id_idx;
drop index public.order_items_product_id_idx;
drop index public.order_items_variant_id_idx;
drop index public.orders_customer_id_idx;
drop index public.orders_store_id_idx;
drop index public.payments_order_id_idx;
drop index public.products_category_id_idx;
drop index public.products_store_id_idx;

create index categories_store_seller_idx on public.categories (store_id, seller_id);
create index order_items_order_seller_idx on public.order_items (order_id, seller_id);
create index order_items_product_seller_idx on public.order_items (product_id, seller_id);
create index order_items_variant_seller_idx on public.order_items (variant_id, seller_id);
create index orders_customer_seller_idx on public.orders (customer_id, seller_id);
create index orders_store_seller_idx on public.orders (store_id, seller_id);
create index payments_order_seller_idx on public.payments (order_id, seller_id);
create index products_category_seller_idx on public.products (category_id, seller_id);
create index products_store_seller_idx on public.products (store_id, seller_id);
create index variants_product_seller_idx on public.variants (product_id, seller_id);
