-- ============================================================
-- CiTyZenZi – DIGITAL STORE V2.0 (PRE-SUPABASE FIX)
-- Hardened Row Level Security (RLS) & Storage Policies
-- Chạy THỨ 3 (SAU schema.sql và migration_v2.sql)
-- ============================================================

-- Helper functions với search_path an toàn & giới hạn EXECUTE
create or replace function public.is_owner()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'OWNER'
  );
$$;

create or replace function public.user_owns_product(p_product_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1
    from public.user_product_entitlements e
    where e.user_id = auth.uid()
      and e.product_id = p_product_id
  );
$$;

revoke all on function public.is_owner() from public, anon;
grant execute on function public.is_owner() to authenticated;

revoke all on function public.user_owns_product(uuid) from public, anon;
grant execute on function public.user_owns_product(uuid) to authenticated;

-- Enable RLS on ALL tables
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_access_secrets enable row level security;
alter table public.user_product_entitlements enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.favorites enable row level security;
alter table public.downloads enable row level security;
alter table public.site_settings enable row level security;

-- 1. profiles
drop policy if exists "profiles_select_own_or_owner" on public.profiles;
create policy "profiles_select_own_or_owner"
  on public.profiles for select
  using (id = auth.uid() or public.is_owner());

drop policy if exists "profiles_update_own_or_owner" on public.profiles;
create policy "profiles_update_own_or_owner"
  on public.profiles for update
  using (id = auth.uid() or public.is_owner())
  with check (id = auth.uid() or public.is_owner());

drop policy if exists "profiles_delete_owner_only" on public.profiles;
create policy "profiles_delete_owner_only"
  on public.profiles for delete
  using (public.is_owner());

-- 2. categories
drop policy if exists "categories_select_public" on public.categories;
create policy "categories_select_public"
  on public.categories for select
  using (is_active = true or public.is_owner());

drop policy if exists "categories_manage_owner" on public.categories;
create policy "categories_manage_owner"
  on public.categories for all
  using (public.is_owner())
  with check (public.is_owner());

-- 3. products
drop policy if exists "products_select_published" on public.products;
create policy "products_select_published"
  on public.products for select
  using (is_published = true or public.is_owner());

drop policy if exists "products_insert_owner" on public.products;
create policy "products_insert_owner"
  on public.products for insert
  with check (public.is_owner());

drop policy if exists "products_update_owner" on public.products;
create policy "products_update_owner"
  on public.products for update
  using (public.is_owner())
  with check (public.is_owner());

drop policy if exists "products_delete_owner" on public.products;
create policy "products_delete_owner"
  on public.products for delete
  using (public.is_owner());

-- 4. product_access_secrets (OWNER only)
drop policy if exists "product_access_secrets_owner_only" on public.product_access_secrets;
create policy "product_access_secrets_owner_only"
  on public.product_access_secrets for all
  using (public.is_owner())
  with check (public.is_owner());

-- 5. user_product_entitlements (USER chỉ xem quyền sở hữu của mình; chỉ RPC/OWNER tạo)
drop policy if exists "entitlements_select_own_or_owner" on public.user_product_entitlements;
create policy "entitlements_select_own_or_owner"
  on public.user_product_entitlements for select
  using (user_id = auth.uid() or public.is_owner());

drop policy if exists "entitlements_manage_owner_only" on public.user_product_entitlements;
create policy "entitlements_manage_owner_only"
  on public.user_product_entitlements for all
  using (public.is_owner())
  with check (public.is_owner());

-- 6. orders (USER bị chặn INSERT/UPDATE/DELETE trực tiếp)
drop policy if exists "orders_select_own_or_owner" on public.orders;
create policy "orders_select_own_or_owner"
  on public.orders for select
  using (user_id = auth.uid() or public.is_owner());

drop policy if exists "orders_insert_own" on public.orders;
drop policy if exists "orders_insert_owner_only" on public.orders;
create policy "orders_insert_owner_only"
  on public.orders for insert
  with check (public.is_owner());

drop policy if exists "orders_update_owner" on public.orders;
create policy "orders_update_owner"
  on public.orders for update
  using (public.is_owner())
  with check (public.is_owner());

drop policy if exists "orders_delete_owner" on public.orders;
create policy "orders_delete_owner"
  on public.orders for delete
  using (public.is_owner());

-- 7. order_items (USER bị chặn INSERT/UPDATE/DELETE trực tiếp)
drop policy if exists "order_items_select_own_or_owner" on public.order_items;
create policy "order_items_select_own_or_owner"
  on public.order_items for select
  using (
    public.is_owner() or exists (
      select 1 from public.orders o
      where o.id = order_id and o.user_id = auth.uid()
    )
  );

drop policy if exists "order_items_insert_own" on public.order_items;
drop policy if exists "order_items_manage_owner_only" on public.order_items;
create policy "order_items_manage_owner_only"
  on public.order_items for all
  using (public.is_owner())
  with check (public.is_owner());

-- 8. favorites
drop policy if exists "favorites_select_own" on public.favorites;
create policy "favorites_select_own"
  on public.favorites for select
  using (user_id = auth.uid() or public.is_owner());

drop policy if exists "favorites_insert_own" on public.favorites;
create policy "favorites_insert_own"
  on public.favorites for insert
  with check (user_id = auth.uid());

drop policy if exists "favorites_delete_own" on public.favorites;
create policy "favorites_delete_own"
  on public.favorites for delete
  using (user_id = auth.uid() or public.is_owner());

-- 9. downloads
drop policy if exists "downloads_select_own_or_owner" on public.downloads;
create policy "downloads_select_own_or_owner"
  on public.downloads for select
  using (user_id = auth.uid() or public.is_owner());

drop policy if exists "downloads_insert_own" on public.downloads;
create policy "downloads_insert_own"
  on public.downloads for insert
  with check (public.is_owner());

-- 10. site_settings
drop policy if exists "site_settings_select_public" on public.site_settings;
create policy "site_settings_select_public"
  on public.site_settings for select
  using (true);

drop policy if exists "site_settings_manage_owner" on public.site_settings;
create policy "site_settings_manage_owner"
  on public.site_settings for all
  using (public.is_owner())
  with check (public.is_owner());

-- 11. STORAGE POLICIES
drop policy if exists "previews_read_all" on storage.objects;
create policy "previews_read_all"
  on storage.objects for select
  using (bucket_id = 'product-previews');

drop policy if exists "previews_owner_manage" on storage.objects;
create policy "previews_owner_manage"
  on storage.objects for all
  using (bucket_id = 'product-previews' and public.is_owner())
  with check (bucket_id = 'product-previews' and public.is_owner());

drop policy if exists "assets_owner_all" on storage.objects;
create policy "assets_owner_all"
  on storage.objects for all
  using (bucket_id = 'product-assets' and public.is_owner())
  with check (bucket_id = 'product-assets' and public.is_owner());

drop policy if exists "assets_user_read_owned" on storage.objects;
create policy "assets_user_read_owned"
  on storage.objects for select
  using (
    bucket_id = 'product-assets'
    and auth.uid() is not null
    and (
      public.is_owner()
      or exists (
        select 1
        from public.product_access_secrets s
        where s.asset_path = name
          and public.user_owns_product(s.product_id)
      )
    )
  );
