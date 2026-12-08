-- One SELECT policy per role per table (Supabase advisor 0006: multiple
-- permissive policies). Same access as before:
--   * anon: published stores, and their categories, visible products, variants.
--   * authenticated: her own rows, plus anything the public can see.
-- Owner write policies are split out of "for all" so they no longer add a
-- second SELECT policy.

-- stores ---------------------------------------------------------------------
drop policy "stores: owner read" on public.stores;
drop policy "stores: public read published" on public.stores;

create policy "stores: public read published" on public.stores for select
  to anon using (published);
create policy "stores: owner or published read" on public.stores for select
  to authenticated using ((select auth.uid()) = seller_id or published);

-- categories -----------------------------------------------------------------
drop policy "categories: owner all" on public.categories;
drop policy "categories: public read" on public.categories;

create policy "categories: public read" on public.categories for select
  to anon using (
    exists (select 1 from public.stores s where s.id = store_id and s.published)
  );
create policy "categories: owner or public read" on public.categories for select
  to authenticated using (
    (select auth.uid()) = seller_id
    or exists (select 1 from public.stores s where s.id = store_id and s.published)
  );
create policy "categories: owner insert" on public.categories for insert
  to authenticated with check ((select auth.uid()) = seller_id);
create policy "categories: owner update" on public.categories for update
  to authenticated using ((select auth.uid()) = seller_id) with check ((select auth.uid()) = seller_id);
create policy "categories: owner delete" on public.categories for delete
  to authenticated using ((select auth.uid()) = seller_id);

-- products -------------------------------------------------------------------
drop policy "products: owner all" on public.products;
drop policy "products: public read" on public.products;

create policy "products: public read" on public.products for select
  to anon using (
    not hidden
    and exists (select 1 from public.stores s where s.id = store_id and s.published)
  );
create policy "products: owner or public read" on public.products for select
  to authenticated using (
    (select auth.uid()) = seller_id
    or (
      not hidden
      and exists (select 1 from public.stores s where s.id = store_id and s.published)
    )
  );
create policy "products: owner insert" on public.products for insert
  to authenticated with check ((select auth.uid()) = seller_id);
create policy "products: owner update" on public.products for update
  to authenticated using ((select auth.uid()) = seller_id) with check ((select auth.uid()) = seller_id);
create policy "products: owner delete" on public.products for delete
  to authenticated using ((select auth.uid()) = seller_id);

-- variants -------------------------------------------------------------------
drop policy "variants: owner all" on public.variants;
drop policy "variants: public read" on public.variants;

create policy "variants: public read" on public.variants for select
  to anon using (
    exists (
      select 1 from public.products p
      join public.stores s on s.id = p.store_id
      where p.id = product_id and not p.hidden and s.published
    )
  );
create policy "variants: owner or public read" on public.variants for select
  to authenticated using (
    (select auth.uid()) = seller_id
    or exists (
      select 1 from public.products p
      join public.stores s on s.id = p.store_id
      where p.id = product_id and not p.hidden and s.published
    )
  );
create policy "variants: owner insert" on public.variants for insert
  to authenticated with check ((select auth.uid()) = seller_id);
create policy "variants: owner update" on public.variants for update
  to authenticated using ((select auth.uid()) = seller_id) with check ((select auth.uid()) = seller_id);
create policy "variants: owner delete" on public.variants for delete
  to authenticated using ((select auth.uid()) = seller_id);
