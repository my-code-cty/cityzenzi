-- ============================================================
-- CiTyZenZi – DIGITAL STORE (username: kzsimulator)
-- Database Schema (PostgreSQL / Supabase)
-- Chạy file này trong Supabase SQL Editor TRƯỚC khi chạy rls.sql
-- ============================================================

-- 1. Enable UUID extension
create extension if not exists "pgcrypto";

-- 2. Enum types
do $$ begin
  create type public.user_role as enum ('OWNER', 'USER');
exception
  when duplicate_object then null;
end $$;

do $$ begin
  create type public.product_type as enum ('image', 'video', 'file', 'link');
exception
  when duplicate_object then null;
end $$;

do $$ begin
  create type public.pricing_status as enum ('free', 'paid');
exception
  when duplicate_object then null;
end $$;

do $$ begin
  create type public.order_status as enum ('pending', 'completed', 'cancelled', 'refunded');
exception
  when duplicate_object then null;
end $$;

-- ============================================================
-- 3. Table: profiles
-- Liên kết 1-1 với auth.users
-- ============================================================
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  username text unique,
  full_name text,
  avatar_url text,
  bio text,
  role public.user_role not null default 'USER',
  preferred_lang text not null default 'vi' check (preferred_lang in ('vi', 'en')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============================================================
-- 4. Table: categories
-- Danh mục sản phẩm (Image, Video, File, Link, ...)
-- ============================================================
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name_vi text not null,
  name_en text not null,
  description_vi text,
  description_en text,
  icon text default 'folder',
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- ============================================================
-- 5. Table: products
-- Sản phẩm kỹ thuật số do OWNER sáng tạo
-- Hỗ trợ Free & Paid sẵn cho tương lai
-- ============================================================
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title_vi text not null,
  title_en text not null,
  description_vi text not null,
  description_en text not null,
  details_vi text,
  details_en text,
  product_type public.product_type not null,
  category_id uuid references public.categories(id) on delete set null,
  pricing_status public.pricing_status not null default 'free',
  price numeric(12, 2) not null default 0.00 check (price >= 0),
  currency text not null default 'VND',
  thumbnail_path text,       -- Đường dẫn trong bucket product-previews (hoặc URL ảnh)
  preview_path text,         -- Đường dẫn ảnh/video xem trước có watermark
  asset_path text,           -- Đường dẫn PRIVATE trong bucket product-assets
  external_link text,        -- Dùng khi product_type = 'link' (ẩn với người chưa nhận/mua)
  file_format text,          -- Ví dụ: PNG, MP4, PDF, ZIP, FIG
  file_size_label text,      -- Ví dụ: 24 MB
  is_featured boolean not null default false,
  is_published boolean not null default true,
  download_count int not null default 0,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============================================================
-- 6. Table: orders
-- Đơn hàng (Free claim hoặc Paid order trong tương lai)
-- ============================================================
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_code text not null unique,
  user_id uuid not null references public.profiles(id) on delete cascade,
  status public.order_status not null default 'completed',
  total_amount numeric(12, 2) not null default 0.00 check (total_amount >= 0),
  currency text not null default 'VND',
  payment_method text default 'free_claim',
  payment_ref text,
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============================================================
-- 7. Table: order_items
-- Chi tiết từng sản phẩm trong đơn hàng
-- ============================================================
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  unit_price numeric(12, 2) not null default 0.00 check (unit_price >= 0),
  created_at timestamptz not null default now(),
  unique(order_id, product_id)
);

-- ============================================================
-- 8. Table: favorites
-- Sản phẩm yêu thích của người dùng
-- ============================================================
create table if not exists public.favorites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(user_id, product_id)
);

-- ============================================================
-- 9. Table: downloads
-- Nhật ký nhận/tải xuống sản phẩm để thống kê & kiểm soát
-- ============================================================
create table if not exists public.downloads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  order_id uuid references public.orders(id) on delete set null,
  ip_hint text,
  user_agent text,
  downloaded_at timestamptz not null default now()
);

-- ============================================================
-- 10. Table: site_settings
-- Cấu hình chung của cửa hàng (chỉ OWNER chỉnh sửa)
-- ============================================================
create table if not exists public.site_settings (
  key text primary key,
  value_vi text,
  value_en text,
  value_json jsonb,
  updated_at timestamptz not null default now(),
  updated_by uuid references public.profiles(id) on delete set null
);

-- ============================================================
-- 11. Indexes tối ưu hiệu suất
-- ============================================================
create index if not exists idx_products_category on public.products(category_id);
create index if not exists idx_products_published_created on public.products(is_published, created_at desc);
create index if not exists idx_products_pricing on public.products(pricing_status);
create index if not exists idx_orders_user on public.orders(user_id, created_at desc);
create index if not exists idx_order_items_product on public.order_items(product_id);
create index if not exists idx_favorites_user on public.favorites(user_id);
create index if not exists idx_downloads_product on public.downloads(product_id, downloaded_at desc);

-- ============================================================
-- 12. Triggers: updated_at & auto-create profile
-- ============================================================
create or replace function public.handle_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.handle_updated_at();

drop trigger if exists trg_products_updated_at on public.products;
create trigger trg_products_updated_at
  before update on public.products
  for each row execute function public.handle_updated_at();

drop trigger if exists trg_orders_updated_at on public.orders;
create trigger trg_orders_updated_at
  before update on public.orders
  for each row execute function public.handle_updated_at();

-- Tự động tạo profile với quyền USER khi có người đăng ký mới
-- (KHÔNG BAO GIỜ cho phép user tự chọn role OWNER khi signup)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role, preferred_lang)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    'USER',
    case
      when new.raw_user_meta_data->>'preferred_lang' in ('vi', 'en')
      then new.raw_user_meta_data->>'preferred_lang'
      else 'vi'
    end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Ngăn chặn tuyệt đối USER tự nâng cấp quyền lên OWNER
create or replace function public.prevent_role_escalation()
returns trigger
language plpgsql
as $$
begin
  if new.role is distinct from old.role then
    if not exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'OWNER'
    ) then
      raise exception 'Forbidden: Only OWNER can change user roles.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_prevent_role_escalation on public.profiles;
create trigger trg_prevent_role_escalation
  before update on public.profiles
  for each row execute function public.prevent_role_escalation();

-- ============================================================
-- 13. Seed danh mục mặc định & cấu hình website
-- ============================================================
insert into public.categories (slug, name_vi, name_en, description_vi, description_en, icon, sort_order)
values
  ('image', 'Hình ảnh', 'Image', 'Ảnh, tranh, thiết kế, artwork gốc', 'Original photos, art, designs and artworks', 'image', 1),
  ('video', 'Video', 'Video', 'Video sáng tạo, motion graphics, chỉnh sửa', 'Creative videos, motion graphics, edits', 'video', 2),
  ('file', 'Tệp tin', 'File', 'Tài liệu, template, tài nguyên số, tệp thiết kế', 'Documents, templates, digital resources, design files', 'file', 3),
  ('link', 'Liên kết', 'Link', 'Liên kết tải xuống hoặc truy cập tài nguyên đặc biệt', 'Download or access links to exclusive resources', 'link', 4)
on conflict (slug) do nothing;

insert into public.site_settings (key, value_vi, value_en)
values
  ('site_name', 'CiTyZenZi', 'CiTyZenZi'),
  ('owner_username', 'kzsimulator', 'kzsimulator'),
  ('hero_title', 'Không gian sản phẩm kỹ thuật số nguyên bản', 'Original Digital Creations Store'),
  ('hero_subtitle', 'Hình ảnh, video, tệp thiết kế và liên kết tài nguyên do kzsimulator sáng tạo — hiện đang miễn phí cho thành viên.', 'Curated images, videos, design files and resource links crafted by kzsimulator — currently free for members.')
on conflict (key) do nothing;
