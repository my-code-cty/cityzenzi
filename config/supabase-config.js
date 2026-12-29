/**
 * CiTyZenZi – Digital Store
 * Supabase Configuration File
 *
 * HƯỚNG DẪN / INSTRUCTIONS:
 * 1. Truy cập https://supabase.com -> Project của bạn -> Settings -> API
 * 2. Sao chép "Project URL" vào SUPABASE_URL
 * 3. Sao chép "anon" / "public" key (hoặc Publishable Key) vào SUPABASE_ANON_KEY
 *
 * CẢNH BÁO BẢO MẬT / SECURITY WARNING:
 * - TUYỆT ĐỐI KHÔNG dán "service_role" key vào file này!
 * - File này chạy ở trình duyệt (frontend). Bảo mật dữ liệu được đảm bảo bởi RLS (Row Level Security).
 */

window.CITYZENZI_CONFIG = {
  SUPABASE_URL: "https://cwzwswvgbtbeudpsvkav.supabase.co", // Ví dụ: "https://xxxxxxxxxxxx.supabase.co"
  SUPABASE_ANON_KEY: "sb_publishable_tuJOo2g2gP7scxOE0WNaSw_qCZl4bS0", // Chỉ dùng anon/publishable key

  // Tên bucket private lưu trữ tài nguyên sản phẩm (tạo trong Supabase Storage)
  STORAGE_BUCKETS: {
    PREVIEWS: "product-previews",   // Ảnh/video xem trước (có thể public hoặc signed)
    ASSETS: "product-assets"        // Tài nguyên gốc giao cho người dùng (BẮT BUỘC PRIVATE)
  },

  // Thời gian hiệu lực của Signed URL (tính bằng giây)
  SIGNED_URL_EXPIRES_IN: 300, // 5 phút

  // Thương hiệu
  BRAND: {
    name: "CiTyZenZi",
    username: "kzsimulator",
    defaultLang: "vi",
    defaultTheme: "dark"
  },

  // Phân trang
  PAGE_SIZE: 12
};

// Kiểm tra xem đã cấu hình Supabase thực tế chưa
window.isSupabaseConfigured = function () {
  const cfg = window.CITYZENZI_CONFIG;
  return Boolean(
    cfg &&
    cfg.SUPABASE_URL &&
    cfg.SUPABASE_ANON_KEY &&
    !cfg.SUPABASE_URL.includes("YOUR_SUPABASE_URL") &&
    !cfg.SUPABASE_ANON_KEY.includes("YOUR_SUPABASE_ANON_KEY")
  );
};
