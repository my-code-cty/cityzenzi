# CiTyZenZi – Hướng dẫn cài đặt & cấu hình Supabase hoàn chỉnh (Dành cho người mới)

Tài liệu này bám sát source code **CiTyZenZi Digital Store V2.0** (`config/supabase-config.js`, `supabase/schema.sql`, `supabase/migration_v2.sql`, `supabase/rls.sql`). Bạn chỉ cần làm lần lượt từng bước từ trên xuống dưới.

> **Lưu ý an toàn:** Không bao giờ gửi mật khẩu Database, `service_role` key hoặc Secret Key cho bất kỳ ai và **không** dán chúng vào file JavaScript phía trình duyệt.

---

## 1. Giới thiệu nhanh về Supabase

- **Supabase là gì?** Là nền tảng Backend-as-a-Service (mã nguồn mở) giúp bạn có sẵn cơ sở dữ liệu, đăng nhập, lưu trữ file và phân quyền bảo mật mà không cần tự thuê server hay viết backend từ đầu.
- **Cách hoạt động & kết nối với HTML/CSS/JS:** Trình duyệt tải `index.html`, `style.css`, `script.js` và thư viện `@supabase/supabase-js@2`. Khi người dùng thao tác (đăng nhập, xem sản phẩm, nhận sản phẩm), `script.js` gửi yêu cầu HTTPS kèm **Project URL** và **Anon / Publishable Key** đến Supabase.
- **Database (PostgreSQL):** Lưu dữ liệu dạng bảng (người dùng, sản phẩm, danh mục, đơn hàng, yêu thích, lượt tải, cài đặt).
- **Authentication:** Quản lý đăng ký, đăng nhập, đăng xuất, xác minh email và quên/đổi mật khẩu.
- **Storage:** Lưu trữ tệp đa phương tiện (ảnh xem trước, video, file gốc sản phẩm).
- **Row Level Security (RLS):** Hệ thống "ổ khóa từng dòng dữ liệu" ở ngay trong PostgreSQL. Dù ai có mở DevTools chỉnh sửa JavaScript thì cũng không thể đọc/sửa dữ liệu trái phép vì Database tự chặn.

---

## 2. Tạo Supabase Project mới

1. Truy cập [https://supabase.com](https://supabase.com) và nhấn **Start your project** để đăng ký hoặc đăng nhập (có thể dùng GitHub).
2. Nếu chưa có tổ chức, tạo **Organization** mới (nhập tên tùy ý, chọn gói **Free**).
3. Nhấn nút **New project**.
4. Tại ô **Project Name**, nhập: `CiTyZenZi`.
5. Tại ô **Database Password**, tạo mật khẩu mạnh (hoặc nhấn *Generate a password*) và **lưu ngay vào nơi an toàn** (Password Manager/ghi chú riêng).
6. Tại mục **Region**, chọn khu vực gần Việt Nam nhất (ví dụ: **Southeast Asia (Singapore)**) để tải trang nhanh.
7. Nhấn **Create new project** và chờ khoảng 1–2 phút cho đến khi trạng thái chuyển sang **Healthy / Active** (chấm xanh).

---

## 3. Kết nối Supabase với website CiTyZenZi

1. Trong giao diện Project `CiTyZenZi`, nhìn menu bên trái → nhấn **Project Settings** (biểu tượng bánh răng) → chọn **API**.
2. Sao chép 2 thông tin sau:
   - **Project URL** (dạng `https://xxxxxxxxxxxx.supabase.co`).
   - **anon / public key** (hoặc **Publishable Key**).
   - *(Bỏ qua `service_role` / `secret` key — tuyệt đối KHÔNG copy vào website).*
3. Mở file `config/supabase-config.js` trong source code và điền vào:

```javascript
window.CITYZENZI_CONFIG = {
  SUPABASE_URL: "https://xxxxxxxxxxxx.supabase.co",
  SUPABASE_ANON_KEY: "eyJ...KEY_ANON_CUA_BAN...",
  // Giữ nguyên các dòng còn lại
};
```

4. **Kiểm tra kết nối thành công:** Mở website qua local server (`npx serve .` hoặc `python3 -m http.server 8080`). Nếu banner cảnh báo màu xanh *"Chưa cấu hình Supabase"* biến mất và không có lỗi đỏ trong Console (phím `F12`) nghĩa là đã kết nối thành công.

---

## 4. Thiết lập Database (8 bảng + bảng bảo mật V2.0)

### Vai trò & mối quan hệ giữa các bảng
- `profiles`: Hồ sơ người dùng (khóa chính `id` liên kết 1-1 với `auth.users`). Chứa `role` (`OWNER` hoặc `USER`) và `avatar_url`.
- `categories`: Danh mục (`image`, `video`, `file`, `link`).
- `products`: Thông tin **công khai** của sản phẩm (`title_vi/en`, `pricing_status`, `price`, `thumbnail_path`...).
- `product_access_secrets` *(V2.0)*: Bảng **riêng tư** tách biệt `external_link` và `asset_path`, khóa ngoại `product_id → products.id`.
- `orders`: Đơn nhận/mua sản phẩm (`user_id → profiles.id`), mặc định `status = 'pending'`.
- `order_items`: Chi tiết sản phẩm trong đơn (`order_id → orders.id`, `product_id → products.id`).
- `favorites`: Sản phẩm yêu thích (`user_id`, `product_id` unique).
- `downloads`: Nhật ký tải xuống (`user_id`, `product_id`, `order_id`).
- `site_settings`: Cấu hình chung của cửa hàng.

### Cách chạy SQL (không mất dữ liệu, không tạo trùng)
1. Trong menu trái Supabase → nhấn **SQL Editor** → **New query**.
2. Mở file `supabase/schema.sql` trong dự án → copy toàn bộ → dán vào ô SQL → nhấn **Run**.
   *(Tất cả câu lệnh đều dùng `if not exists` / `on conflict do nothing` nên an toàn).*
3. Mở tiếp file `supabase/migration_v2.sql` → copy toàn bộ → dán vào query mới → nhấn **Run**.
   *(Tạo bảng `product_access_secrets`, trigger và các hàm RPC bảo mật).*
4. Mở tiếp file `supabase/rls.sql` → copy toàn bộ → dán vào query mới → nhấn **Run**.
   *(Bật RLS và áp dụng chính sách bảo mật cho tất cả bảng & Storage).*

> **Mẹo kiểm tra:** Vào **Table Editor** bên menu trái, bạn sẽ thấy đầy đủ 9 bảng trên và cột `role` trong `profiles` luôn mặc định là `USER`.

---

## 5. Cấu hình Authentication & tạo tài khoản OWNER an toàn

### Bật Email Authentication & URL
1. Vào **Authentication → Providers → Email** → đảm bảo **Enable Email provider** đang bật.
   - Khi đang thử nghiệm trên máy cá nhân, bạn có thể tạm tắt **Confirm email** nếu muốn đăng ký xong đăng nhập được ngay; khi chạy thật nên **bật Confirm email** để xác minh email.
2. Vào **Authentication → URL Configuration**:
   - **Site URL**: điền địa chỉ website của bạn (ví dụ `http://localhost:8080` khi test, hoặc `https://ten-mien-cua-ban.vercel.app` khi deploy).
   - **Redirect URLs**: nhấn **Add URL** và thêm:
     - `http://localhost:8080/pages/login.html`
     - `https://ten-mien-cua-ban.vercel.app/pages/login.html`

### Quy trình tạo duy nhất 1 tài khoản OWNER an toàn
Website không có nút đăng ký quyền OWNER và đã có trigger `prevent_role_escalation` chặn người dùng tự đổi quyền. Để cấp quyền cho **duy nhất tài khoản của bạn**:
1. Mở trang `pages/login.html` trên website và đăng ký một tài khoản bằng email chính của bạn.
2. Quay lại **Supabase → SQL Editor**, chạy câu lệnh sau đúng **1 lần**:

```sql
update public.profiles
set role = 'OWNER',
    username = 'kzsimulator'
where email = 'EMAIL_CUA_BAN@example.com';
```

3. Đăng xuất và đăng nhập lại trên website → bạn sẽ thấy nút **Quản trị** xuất hiện và **OWNER Orbital Avatar** hiển thị ở trang hồ sơ của bạn.

---

## 6. Cấu hình Storage (2 Bucket bắt buộc)

Vào menu trái **Storage → New bucket**:

1. **Bucket 1: `product-previews`**
   - **Name**: `product-previews`
   - **Public bucket**: **BẬT (ON)** — chỉ dùng lưu ảnh đại diện, ảnh/video xem trước có watermark và avatar OWNER.
   - Không bao giờ upload file gốc cần bảo vệ vào bucket này.

2. **Bucket 2: `product-assets`**
   - **Name**: `product-assets`
   - **Public bucket**: **TẮT (OFF — Private Bucket)**.
   - Nơi lưu file sản phẩm gốc (ảnh chất lượng cao, video, ZIP, PDF...).
   - **Cơ chế bảo vệ:** File không có Public URL. Khi người dùng đã nhận sản phẩm hợp lệ qua RPC `claim_free_product`, frontend mới gọi `createSignedUrl(..., 300)` để lấy liên kết tạm thời có hiệu lực **5 phút** (`SIGNED_URL_EXPIRES_IN: 300` trong `config/supabase-config.js`).

> Các Storage Policies (`previews_read_all`, `previews_owner_manage`, `assets_owner_all`, `assets_user_read_owned`) đã được tạo sẵn khi bạn chạy `supabase/rls.sql`.

---

## 7. Giải thích Row Level Security (RLS) đã áp dụng

- **`profiles`:** `USER` chỉ đọc và sửa hồ sơ của chính mình; trigger `prevent_role_escalation` chặn mọi hành vi đổi `role`.
- **`products`:** Ai cũng đọc được sản phẩm `is_published = true`; chỉ `OWNER` được thêm/sửa/xóa.
- **`product_access_secrets`:** Chỉ `OWNER` truy cập trực tiếp. `USER` chỉ lấy `external_link` / `asset_path` thông qua RPC `get_product_access` sau khi hệ thống kiểm tra quyền sở hữu.
- **`orders` & `order_items`:** `USER` **bị chặn INSERT/UPDATE/DELETE trực tiếp**. Không thể tự tạo đơn hàng `completed` hay tự đặt giá.
- **`downloads`:** Chỉ hệ thống (RPC) hoặc `OWNER` ghi nhận.
- **`storage.objects` (`product-assets`):** Chỉ `OWNER` hoặc `USER` đã có đơn hàng `completed` khớp `product_id` (`user_owns_product`) mới lấy được Signed URL.

---

## 8. Backend RPC Functions (thay cho server riêng)

CiTyZenZi V2.0 sử dụng **PostgreSQL RPC (`SECURITY DEFINER`)** chạy trực tiếp bên trong Supabase Database (đã có trong `supabase/migration_v2.sql`):
- `claim_free_product(p_product_id)`: Kiểm tra đăng nhập → khóa & đọc giá thực tế từ Database → kiểm tra chống trùng lặp → tạo `orders` + `order_items` + `downloads` trong cùng 1 transaction.
- `get_product_access(p_product_id)`: Xác thực quyền sở hữu trước khi trả về `external_link` hoặc `asset_path`.
- `get_owner_public_profile()`: Trả về thông tin nhận diện công khai (`CiTyZenZi`, `@kzsimulator`, `avatar_url`) mà không làm lộ email chủ sở hữu.

*(Trong tương lai khi bán sản phẩm trả phí **Paid**, bạn có thể triển khai thêm **Supabase Edge Function** để xác thực webhook thanh toán từ cổng thanh toán bằng secret key phía server rồi mới cập nhật `orders.status = 'completed'`.)*

---

## 9. Checklist kiểm tra hoạt động

- [ ] Website kết nối Supabase thành công (không hiện banner cảnh báo cấu hình).
- [ ] Đăng ký tài khoản `USER` mới thành công.
- [ ] Đăng nhập `OWNER` thành công và thấy menu **Quản trị**.
- [ ] `USER` vào `/admin/dashboard.html` bị từ chối quyền.
- [ ] `OWNER` đăng sản phẩm mới kèm file trong `product-assets` thành công.
- [ ] `USER` xem được sản phẩm công khai và **không** thấy `external_link` trong Network tab.
- [ ] `USER` bấm **Nhận miễn phí** thành công và tải được file qua Signed URL.
- [ ] Bấm **Nhận miễn phí** nhiều lần không tạo đơn trùng lặp.
- [ ] Không có `service_role` key trong bất kỳ file nào của frontend.

### Các lỗi thường gặp & cách sửa nhanh
- **`permission denied for table ...` hoặc `new row violates row-level security policy`:** Kiểm tra bạn đã chạy đủ `migration_v2.sql` và `rls.sql` chưa, và tài khoản đã đăng nhập đúng chưa.
- **`Bucket not found`:** Kiểm tra tên 2 bucket phải viết đúng chính tả `product-previews` và `product-assets` (chữ thường, có dấu gạch ngang).
- **Đăng nhập xong không thấy menu Quản trị:** Chạy `select email, role from public.profiles;` trong SQL Editor để kiểm tra cột `role` đã là `'OWNER'` chưa, sau đó đăng xuất/đăng nhập lại.

---

## 10. Quản lý, bảo trì & lưu ý chi phí

- **Table Editor:** Xem/sửa nhanh dữ liệu các bảng.
- **Authentication → Users:** Xem danh sách thành viên, khóa hoặc xóa tài khoản.
- **Logs → Postgres / Auth / Storage:** Kiểm tra lỗi thực tế khi website gặp sự cố.
- **Gói Free vs trả phí:** Gói **Free** phù hợp cho website cá nhân mới khởi chạy (giới hạn dung lượng Database, Storage và băng thông theo hạn mức hiện hành của Supabase; project có thể tự tạm dừng nếu không có hoạt động trong thời gian dài). Khi cần sao lưu tự động hằng ngày, tăng dung lượng lưu trữ lớn hoặc không bị tạm dừng, bạn mới cân nhắc nâng cấp gói Pro. Không tự ý bật add-on trả phí nếu chưa kiểm tra bảng giá.
