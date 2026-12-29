# CiTyZenZi – Bảng tóm tắt thông tin cấu hình cần lưu giữ an toàn

Lưu file bản sao này ở nơi riêng tư (Password Manager / ghi chú cá nhân). **Không** đăng lên GitHub công khai và **không** gửi cho người khác.

| Hạng mục | Vị trí lấy trong Supabase | Mức độ bảo mật | Nơi điền |
| :--- | :--- | :--- | :--- |
| **Project URL** | Project Settings → API → Project URL | Công khai (an toàn cho frontend) | `config/supabase-config.js` (`SUPABASE_URL`) |
| **Anon / Publishable Key** | Project Settings → API → `anon` / `publishable` | Công khai (được bảo vệ bởi RLS) | `config/supabase-config.js` (`SUPABASE_ANON_KEY`) |
| **Service Role / Secret Key** | Project Settings → API → `service_role` | **TUYỆT MẬT** (chỉ dùng phía Server / Edge Function) | **KHÔNG** điền vào frontend |
| **Database Password** | Tạo lúc khởi tạo Project | **TUYỆT MẬT** | Lưu trong Password Manager |
| **OWNER Email** | Tài khoản đăng ký đầu tiên của bạn | Riêng tư | Chạy SQL cấp quyền `role = 'OWNER'` |
| **Bucket 1 (Preview)** | Storage → `product-previews` | Public (chỉ ảnh xem trước có watermark) | Đã khai báo trong `config/supabase-config.js` |
| **Bucket 2 (Assets)** | Storage → `product-assets` | **PRIVATE** (Signed URL 300s) | Đã khai báo trong `config/supabase-config.js` |
| **Site URL & Redirect URLs** | Authentication → URL Configuration | Quan trọng cho reset mật khẩu & đăng nhập | Điền domain localhost hoặc Vercel/Netlify |
