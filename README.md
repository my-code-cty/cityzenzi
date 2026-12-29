# CiTyZenZi – Digital Store V2.0 (`@kzsimulator`)

Website thương mại điện tử chuyên bán sản phẩm kỹ thuật số (Image, Video, File, Link) do chính chủ sở hữu sáng tạo. Xây dựng bằng **HTML5 + CSS3 + Vanilla JavaScript + Supabase**.

## Thứ tự triển khai SQL BẮT BUỘC (trên Supabase SQL Editor)

Chạy lần lượt đúng thứ tự 3 file sau trong **Supabase → SQL Editor**:

1. **`supabase/schema.sql`**
   - *Điều kiện trước khi chạy:* Đã tạo Supabase Project mới.
   - *Chức năng:* Tạo các enum, 8 bảng nền (`profiles`, `categories`, `products`, `orders`, `order_items`, `favorites`, `downloads`, `site_settings`), trigger tự tạo profile `USER` và trigger `prevent_role_escalation` chặn người dùng tự nâng cấp quyền.
2. **`supabase/migration_v2.sql`**
   - *Điều kiện trước khi chạy:* `schema.sql` đã chạy thành công.
   - *Chức năng:* Khóa duy nhất **1 tài khoản OWNER** (`idx_profiles_single_owner`), tạo bảng `product_access_secrets` tách biệt `external_link`/`asset_path`, tạo bảng `user_product_entitlements` với `UNIQUE (user_id, product_id)` chống nhận trùng đồng thời, cài đặt transaction lock + RPC bảo mật (`claim_free_product`, `get_product_access`, `get_owner_public_profile`) và thu hồi quyền `EXECUTE` khỏi `PUBLIC`.
3. **`supabase/rls.sql`**
   - *Điều kiện trước khi chạy:* Cả `schema.sql` và `migration_v2.sql` đã chạy thành công.
   - *Chức năng:* Bật Row Level Security trên toàn bộ 10 bảng, khóa quyền `INSERT/UPDATE/DELETE` trực tiếp của `USER` trên `orders`/`order_items`/`downloads`/`user_product_entitlements`, và thiết lập Storage Policies cho `product-previews` (Public) và `product-assets` (Private).

## Cấu hình kết nối Frontend

Mở `config/supabase-config.js` và điền:
- `SUPABASE_URL`: **Settings → API → Project URL**
- `SUPABASE_ANON_KEY`: **Settings → API → `anon` / `publishable` key**
- *Tuyệt đối không đưa `service_role` key vào frontend.*

## Tạo duy nhất 1 tài khoản OWNER an toàn

1. Đăng ký tài khoản bình thường qua `pages/login.html`.
2. Chạy đúng 1 lần trong **Supabase → SQL Editor**:
   ```sql
   update public.profiles
   set role = 'OWNER', username = 'kzsimulator'
   where email = 'EMAIL_CUA_BAN@example.com';
   ```
3. Đăng xuất và đăng nhập lại để thấy mục **Quản trị** (`/admin/dashboard.html`) và hiệu ứng **OWNER Orbital Avatar**.
