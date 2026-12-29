-- ============================================================
-- CiTyZenZi – DIGITAL STORE V2.0 (PRE-SUPABASE FIX)
-- Safe Migration SQL — Chạy THỨ 2 (SAU schema.sql, TRƯỚC rls.sql)
-- ============================================================

-- 1. Bảo đảm TUYỆT ĐỐI chỉ có DUY NHẤT MỘT tài khoản OWNER trong toàn database
-- (Không dựa vào username để phân quyền)
create unique index if not exists idx_profiles_single_owner
  on public.profiles (role)
  where role = 'OWNER';

-- 2. Bảng tách biệt thông tin truy cập tài nguyên riêng tư (external_link, asset_path)
create table if not exists public.product_access_secrets (
  product_id uuid primary key references public.products(id) on delete cascade,
  external_link text,
  asset_path text,
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_product_access_secrets_updated_at on public.product_access_secrets;
create trigger trg_product_access_secrets_updated_at
  before update on public.product_access_secrets
  for each row execute function public.handle_updated_at();

insert into public.product_access_secrets (product_id, external_link, asset_path)
select id, external_link, asset_path
from public.products
where external_link is not null or asset_path is not null
on conflict (product_id) do update
  set external_link = coalesce(excluded.external_link, public.product_access_secrets.external_link),
      asset_path    = coalesce(excluded.asset_path, public.product_access_secrets.asset_path);

-- 3. Bảng quyền sở hữu sản phẩm chống trùng lặp tuyệt đối ở cấp Database
-- Đảm bảo dù người dùng bấm đồng thời nhiều lần (race condition), mỗi USER chỉ có 1 quyền sở hữu / 1 sản phẩm
create table if not exists public.user_product_entitlements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  order_id uuid references public.orders(id) on delete set null,
  created_at timestamptz not null default now(),
  constraint uq_user_product_entitlement unique (user_id, product_id)
);

create index if not exists idx_entitlements_user on public.user_product_entitlements(user_id);
create index if not exists idx_entitlements_product on public.user_product_entitlements(product_id);

-- Đồng bộ dữ liệu sở hữu cũ (nếu có)
insert into public.user_product_entitlements (user_id, product_id, order_id)
select distinct on (o.user_id, oi.product_id)
  o.user_id, oi.product_id, o.id
from public.orders o
join public.order_items oi on oi.order_id = o.id
where o.status = 'completed'
on conflict (user_id, product_id) do nothing;

-- 4. Khóa mặc định trạng thái orders là 'pending'
alter table public.orders
  alter column status set default 'pending';

create index if not exists idx_orders_user_status on public.orders(user_id, status);

-- 5. RPC an toàn: Nhận sản phẩm Free (chống race condition bằng transaction lock + UNIQUE constraint)
create or replace function public.claim_free_product(p_product_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_user_id uuid := auth.uid();
  v_product record;
  v_existing_order_id uuid;
  v_order_id uuid;
  v_order_code text;
begin
  if v_user_id is null then
    raise exception 'AUTH_REQUIRED';
  end if;

  -- Khóa theo cặp (user_id, product_id) trong phạm vi transaction hiện tại
  perform pg_advisory_xact_lock(hashtextextended(v_user_id::text || ':' || p_product_id::text, 0));

  -- Đọc trực tiếp giá & trạng thái xuất bản từ Database
  select id, pricing_status, price, currency, is_published, product_type
    into v_product
    from public.products
   where id = p_product_id
   for share;

  if not found or v_product.is_published is not true then
    raise exception 'PRODUCT_NOT_AVAILABLE';
  end if;

  if v_product.pricing_status <> 'free' or coalesce(v_product.price, 0) > 0 then
    raise exception 'PRODUCT_NOT_FREE';
  end if;

  -- Kiểm tra bảng quyền sở hữu duy nhất
  select order_id
    into v_existing_order_id
    from public.user_product_entitlements
   where user_id = v_user_id
     and product_id = p_product_id;

  if found then
    return jsonb_build_object(
      'order_id', v_existing_order_id,
      'already_claimed', true,
      'status', 'completed'
    );
  end if;

  v_order_code := 'CZ-' || upper(substr(md5(random()::text || clock_timestamp()::text), 1, 8));

  insert into public.orders (order_code, user_id, status, total_amount, currency, payment_method)
  values (v_order_code, v_user_id, 'completed', 0, coalesce(v_product.currency, 'VND'), 'free_claim')
  returning id into v_order_id;

  insert into public.order_items (order_id, product_id, unit_price)
  values (v_order_id, p_product_id, 0);

  insert into public.user_product_entitlements (user_id, product_id, order_id)
  values (v_user_id, p_product_id, v_order_id)
  on conflict (user_id, product_id) do nothing;

  insert into public.downloads (user_id, product_id, order_id)
  values (v_user_id, p_product_id, v_order_id);

  update public.products
     set download_count = download_count + 1
   where id = p_product_id;

  return jsonb_build_object(
    'order_id', v_order_id,
    'order_code', v_order_code,
    'already_claimed', false,
    'status', 'completed'
  );
end;
$$;

-- 6. RPC an toàn: Lấy external_link / asset_path (chỉ authenticated đã sở hữu hoặc OWNER)
create or replace function public.get_product_access(p_product_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_user_id uuid := auth.uid();
  v_product record;
  v_secret record;
  v_is_owner boolean;
  v_owns boolean;
begin
  if v_user_id is null then
    raise exception 'AUTH_REQUIRED';
  end if;

  select id, product_type, is_published
    into v_product
    from public.products
   where id = p_product_id;

  if not found then
    raise exception 'PRODUCT_NOT_FOUND';
  end if;

  select exists (
    select 1 from public.profiles where id = v_user_id and role = 'OWNER'
  ) into v_is_owner;

  if not v_is_owner then
    if v_product.is_published is not true then
      raise exception 'PRODUCT_NOT_AVAILABLE';
    end if;

    select exists (
      select 1 from public.user_product_entitlements
       where user_id = v_user_id and product_id = p_product_id
    ) into v_owns;

    if not v_owns then
      raise exception 'ACCESS_DENIED';
    end if;
  end if;

  select external_link, asset_path
    into v_secret
    from public.product_access_secrets
   where product_id = p_product_id;

  return jsonb_build_object(
    'product_id', v_product.id,
    'product_type', v_product.product_type,
    'external_link', v_secret.external_link,
    'asset_path', v_secret.asset_path
  );
end;
$$;

-- 7. RPC công khai: Chỉ trả về thông tin nhận diện an toàn của OWNER (KHÔNG lộ email)
create or replace function public.get_owner_public_profile()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select jsonb_build_object(
    'username', coalesce(username, 'kzsimulator'),
    'full_name', coalesce(full_name, 'CiTyZenZi'),
    'avatar_url', avatar_url,
    'bio', bio,
    'role', 'OWNER'
  )
  from public.profiles
  where role = 'OWNER'
  limit 1;
$$;

-- 8. PHÂN QUYỀN EXECUTE CHO TẤT CẢ HÀM SECURITY DEFINER (Thu hồi khỏi PUBLIC)
revoke all on function public.claim_free_product(uuid) from public, anon;
grant execute on function public.claim_free_product(uuid) to authenticated;

revoke all on function public.get_product_access(uuid) from public, anon;
grant execute on function public.get_product_access(uuid) to authenticated;

revoke all on function public.get_owner_public_profile() from public;
grant execute on function public.get_owner_public_profile() to anon, authenticated;
