/**
 * CiTyZenZi – Digital Store V2.0 (username: kzsimulator)
 * Hardened Vanilla JS + Supabase v2
 * - Uses secure backend RPCs: claim_free_product, get_product_access, get_owner_public_profile
 * - Never exposes external_link or asset_path on public products queries
 * - Exclusive OWNER Orbital Avatar (never shown as USER badge)
 */

(function () {
  "use strict";

  const CFG = window.CITYZENZI_CONFIG || {};
  const STORAGE_KEYS = { LANG: "cz_lang", THEME: "cz_theme" };
  const PUBLIC_PRODUCT_COLS = "id,slug,title_vi,title_en,description_vi,description_en,details_vi,details_en,product_type,category_id,pricing_status,price,currency,thumbnail_path,preview_path,file_format,file_size_label,is_featured,is_published,download_count,created_at,updated_at";

  const I18N = {
    vi: {
      nav_home: "Trang chủ", nav_store: "Cửa hàng", nav_profile: "Tài khoản", nav_admin: "Quản trị",
      nav_login: "Đăng nhập", nav_logout: "Đăng xuất",
      hero_eyebrow: "Sáng tạo bởi kzsimulator",
      hero_title: "Không gian sản phẩm kỹ thuật số nguyên bản",
      hero_subtitle: "Hình ảnh, video, tệp thiết kế và liên kết tài nguyên do chủ sở hữu tự sáng tạo — hiện đang miễn phí cho thành viên.",
      search_placeholder: "Tìm kiếm hình ảnh, video, tệp thiết kế...",
      btn_search: "Tìm kiếm", btn_explore: "Khám phá cửa hàng", btn_login_free: "Đăng ký miễn phí",
      sec_categories: "Danh mục sản phẩm", sec_featured: "Sản phẩm nổi bật", sec_latest: "Sản phẩm mới nhất",
      view_all: "Xem tất cả →",
      filter_all_categories: "Tất cả danh mục", filter_all_pricing: "Tất cả trạng thái",
      filter_free: "Miễn phí", filter_paid: "Trả phí",
      sort_newest: "Mới nhất", sort_popular: "Tải nhiều nhất",
      badge_free: "Miễn phí", badge_paid: "Trả phí",
      btn_get_free: "Nhận miễn phí", btn_buy_future: "Mua sản phẩm (Sắp ra mắt)",
      btn_download: "Tải xuống an toàn (Signed URL)", btn_open_link: "Mở liên kết tài nguyên",
      btn_favorite: "Yêu thích", btn_favorited: "Đã yêu thích", btn_back_store: "← Quay lại cửa hàng",
      meta_format: "Định dạng", meta_date: "Ngày đăng", meta_downloads: "Lượt nhận", meta_price: "Giá bán",
      empty_title: "Chưa có sản phẩm nào",
      empty_desc: "Khi kết nối Supabase và chủ sở hữu đăng sản phẩm, nội dung sẽ hiển thị tại đây.",
      config_needed_title: "Chưa cấu hình Supabase",
      config_needed_desc: "Vui lòng điền SUPABASE_URL và SUPABASE_ANON_KEY vào config/supabase-config.js, sau đó chạy schema.sql, migration_v2.sql và rls.sql.",
      tab_login: "Đăng nhập", tab_register: "Đăng ký", tab_forgot: "Quên mật khẩu",
      lbl_email: "Email", lbl_password: "Mật khẩu", lbl_fullname: "Họ và tên", lbl_new_password: "Mật khẩu mới",
      btn_submit_login: "Đăng nhập", btn_submit_register: "Tạo tài khoản USER", btn_submit_forgot: "Gửi liên kết đặt lại",
      btn_change_password: "Đổi mật khẩu",
      auth_note_user: "Tài khoản đăng ký mới chỉ có quyền USER (xem, nhận hoặc mua sản phẩm). Không hỗ trợ đăng ký người bán.",
      profile_title: "Hồ sơ cá nhân", profile_role: "Vai trò", profile_favorites: "Sản phẩm yêu thích",
      profile_history: "Lịch sử nhận / mua sản phẩm", profile_empty_history: "Bạn chưa nhận hoặc mua sản phẩm nào.",
      profile_empty_fav: "Chưa có sản phẩm yêu thích nào.",
      admin_denied: "Chỉ tài khoản OWNER (chủ sở hữu) mới được phép truy cập trang quản trị.",
      admin_overview: "Tổng quan", admin_products: "Sản phẩm", admin_add_product: "Thêm sản phẩm",
      admin_categories: "Danh mục", admin_orders: "Đơn hàng", admin_users: "Người dùng",
      admin_storage: "Lưu trữ", admin_analytics: "Thống kê", admin_settings: "Cài đặt",
      stat_products: "Sản phẩm", stat_users: "Người dùng", stat_orders: "Đơn nhận/mua", stat_downloads: "Lượt tải",
      btn_save: "Lưu thay đổi", btn_delete: "Xóa", btn_publish: "Đăng sản phẩm",
      btn_reset_avatar: "Khôi phục avatar mặc định (CZ)",
      owner_badge_note: "Huy hiệu nhận diện chủ sở hữu do CiTyZenZi cấp",
      footer_rights: "© 2026 CiTyZenZi · Sáng tạo bởi kzsimulator. Bảo lưu mọi quyền.",
      msg_login_required: "Vui lòng đăng nhập để thực hiện thao tác này.",
      msg_claimed: "Đã xác nhận quyền sở hữu! Liên kết tải an toàn đã sẵn sàng.",
      msg_already_claimed: "Bạn đã sở hữu sản phẩm này. Đang mở lại liên kết tải an toàn.",
      msg_saved: "Đã lưu thành công.", msg_deleted: "Đã xóa thành công.", msg_error: "Đã xảy ra lỗi: ",
      prev_page: "← Trước", next_page: "Sau →"
    },
    en: {
      nav_home: "Home", nav_store: "Store", nav_profile: "Profile", nav_admin: "Admin",
      nav_login: "Sign In", nav_logout: "Sign Out",
      hero_eyebrow: "Created by kzsimulator",
      hero_title: "Original Digital Creations Store",
      hero_subtitle: "Curated images, videos, design files and resource links crafted by the owner — currently free for members.",
      search_placeholder: "Search images, videos, design files...",
      btn_search: "Search", btn_explore: "Explore Store", btn_login_free: "Sign Up Free",
      sec_categories: "Categories", sec_featured: "Featured Products", sec_latest: "Latest Releases",
      view_all: "View all →",
      filter_all_categories: "All categories", filter_all_pricing: "All pricing",
      filter_free: "Free", filter_paid: "Paid",
      sort_newest: "Newest", sort_popular: "Most downloaded",
      badge_free: "Free", badge_paid: "Paid",
      btn_get_free: "Get for Free", btn_buy_future: "Purchase (Coming Soon)",
      btn_download: "Secure Download (Signed URL)", btn_open_link: "Open Resource Link",
      btn_favorite: "Favorite", btn_favorited: "Favorited", btn_back_store: "← Back to Store",
      meta_format: "Format", meta_date: "Published", meta_downloads: "Claims", meta_price: "Price",
      empty_title: "No products yet",
      empty_desc: "Once Supabase is connected and the owner publishes items, they will appear here.",
      config_needed_title: "Supabase not configured",
      config_needed_desc: "Add SUPABASE_URL and SUPABASE_ANON_KEY in config/supabase-config.js, then run schema.sql, migration_v2.sql and rls.sql.",
      tab_login: "Sign In", tab_register: "Register", tab_forgot: "Forgot Password",
      lbl_email: "Email", lbl_password: "Password", lbl_fullname: "Full Name", lbl_new_password: "New Password",
      btn_submit_login: "Sign In", btn_submit_register: "Create USER Account", btn_submit_forgot: "Send Reset Link",
      btn_change_password: "Change Password",
      auth_note_user: "New accounts are strictly USER role (browse, claim, or buy). Seller registration is disabled.",
      profile_title: "My Profile", profile_role: "Role", profile_favorites: "Saved Favorites",
      profile_history: "Claim / Purchase History", profile_empty_history: "You haven't claimed or purchased any items yet.",
      profile_empty_fav: "No saved favorites yet.",
      admin_denied: "Access denied. Only the OWNER account can access the dashboard.",
      admin_overview: "Overview", admin_products: "Products", admin_add_product: "Add Product",
      admin_categories: "Categories", admin_orders: "Orders", admin_users: "Users",
      admin_storage: "Storage", admin_analytics: "Analytics", admin_settings: "Settings",
      stat_products: "Products", stat_users: "Users", stat_orders: "Orders", stat_downloads: "Downloads",
      btn_save: "Save Changes", btn_delete: "Delete", btn_publish: "Publish Product",
      btn_reset_avatar: "Reset to Default Avatar (CZ)",
      owner_badge_note: "Site-issued owner badge by CiTyZenZi",
      footer_rights: "© 2026 CiTyZenZi · Created by kzsimulator. All rights reserved.",
      msg_login_required: "Please sign in to continue.",
      msg_claimed: "Ownership confirmed! Your secure download link is ready.",
      msg_already_claimed: "You already own this item. Refreshing secure access.",
      msg_saved: "Saved successfully.", msg_deleted: "Deleted successfully.", msg_error: "Error: ",
      prev_page: "← Prev", next_page: "Next →"
    }
  };

  let currentLang = localStorage.getItem(STORAGE_KEYS.LANG) || CFG.BRAND?.defaultLang || "vi";
  let currentTheme = localStorage.getItem(STORAGE_KEYS.THEME) || CFG.BRAND?.defaultTheme || "dark";
  let supabaseClient = null;
  let currentUser = null;
  let currentProfile = null;
  let ownerPublic = { username: "kzsimulator", full_name: "CiTyZenZi", avatar_url: null };

  const pathDepth = (window.location.pathname.includes("/pages/") || window.location.pathname.includes("/admin/")) ? "../" : "./";

  function t(key) { return (I18N[currentLang] && I18N[currentLang][key]) || I18N.vi[key] || key; }
  function escapeHtml(str) {
    return String(str || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function applyTheme(theme) {
    currentTheme = theme === "light" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", currentTheme);
    localStorage.setItem(STORAGE_KEYS.THEME, currentTheme);
    document.querySelectorAll("[data-theme-toggle]").forEach(btn => btn.textContent = currentTheme === "dark" ? "☀️" : "🌙");
  }

  function applyLanguage(lang) {
    currentLang = lang === "en" ? "en" : "vi";
    document.documentElement.setAttribute("lang", currentLang);
    localStorage.setItem(STORAGE_KEYS.LANG, currentLang);
    document.querySelectorAll("[data-i18n]").forEach(el => el.textContent = t(el.getAttribute("data-i18n")));
    document.querySelectorAll("[data-i18n-placeholder]").forEach(el => el.setAttribute("placeholder", t(el.getAttribute("data-i18n-placeholder"))));
    document.querySelectorAll("[data-lang-toggle]").forEach(btn => btn.textContent = currentLang === "vi" ? "EN" : "VI");
  }

  function showToast(msg, type = "info") {
    let el = document.getElementById("cz-toast");
    if (!el) { el = document.createElement("div"); el.id = "cz-toast"; el.className = "toast"; document.body.appendChild(el); }
    el.textContent = msg;
    el.className = `toast show ${type}`;
    clearTimeout(el._timer);
    el._timer = setTimeout(() => el.classList.remove("show"), 3600);
  }

  function formatPrice(p) {
    if (!p || p.pricing_status === "free" || Number(p.price) === 0) return t("badge_free");
    return new Intl.NumberFormat(currentLang === "vi" ? "vi-VN" : "en-US", { style: "currency", currency: p.currency || "VND" }).format(p.price);
  }
  function formatDate(d) {
    return d ? new Date(d).toLocaleDateString(currentLang === "vi" ? "vi-VN" : "en-US", { year: "numeric", month: "short", day: "numeric" }) : "-";
  }
  function typeIcon(type) { return { image: "🖼️", video: "🎬", file: "📦", link: "🔗" }[type] || "📄"; }

  function initMediaProtection() {
    document.addEventListener("contextmenu", e => { if (e.target.closest(".protected-media")) e.preventDefault(); });
    document.addEventListener("dragstart", e => { if (e.target.closest(".protected-media")) e.preventDefault(); });
  }

  // =========================================================================
  // OWNER ORBITAL AVATAR RENDERER (Exclusive to OWNER / @kzsimulator)
  // =========================================================================
  function renderOwnerOrbitalAvatar(container, compact = false) {
    if (!container) return;
    const coreContent = ownerPublic.avatar_url
      ? `<img src="${escapeHtml(ownerPublic.avatar_url)}" alt="CiTyZenZi Owner Avatar" loading="lazy" />`
      : `CZ`;

    container.innerHTML = `
      <div class="owner-orbital-card ${compact ? "compact" : ""}">
        <div class="orbital-stage" aria-hidden="true">
          <div class="orbital-ring orbital-ring-primary"><span class="orbital-particle cyan"></span></div>
          <div class="orbital-ring orbital-ring-secondary"><span class="orbital-particle silver"></span></div>
          <div class="orbital-avatar-core protected-media">${coreContent}</div>
        </div>
        <div class="owner-identity-meta">
          <span class="owner-role-tag">OWNER</span>
          <div class="owner-name">CiTyZenZi</div>
          <div class="owner-handle">@${escapeHtml(ownerPublic.username || "kzsimulator")}</div>
          <span class="verified-owner-badge" title="${escapeHtml(t("owner_badge_note"))}">✓ Verified Owner</span>
        </div>
      </div>
    `;
  }

  function initSupabase() {
    if (window.isSupabaseConfigured && window.isSupabaseConfigured() && window.supabase) {
      supabaseClient = window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY);
      return true;
    }
    return false;
  }

  async function loadOwnerPublic() {
    if (!supabaseClient) return;
    const { data } = await supabaseClient.rpc("get_owner_public_profile");
    if (data && typeof data === "object") {
      ownerPublic = { ...ownerPublic, ...data };
    }
  }

  async function loadSession() {
    if (!supabaseClient) return;
    const { data: { session } } = await supabaseClient.auth.getSession();
    currentUser = session?.user || null;
    if (currentUser) {
      const { data: profile } = await supabaseClient.from("profiles").select("*").eq("id", currentUser.id).single();
      currentProfile = profile || null;
    } else {
      currentProfile = null;
    }
    const isLoggedIn = Boolean(currentUser);
    const isOwner = currentProfile?.role === "OWNER";
    document.querySelectorAll("[data-auth-only]").forEach(el => el.style.display = isLoggedIn ? "" : "none");
    document.querySelectorAll("[data-guest-only]").forEach(el => el.style.display = isLoggedIn ? "none" : "");
    document.querySelectorAll("[data-owner-only]").forEach(el => el.style.display = isOwner ? "" : "none");
  }

  function renderConfigBanner(container) {
    if (!container || supabaseClient) return;
    container.innerHTML = `<div class="notice-banner"><span>⚙️</span><div><strong>${escapeHtml(t("config_needed_title"))}</strong><br><span>${escapeHtml(t("config_needed_desc"))}</span></div></div>`;
  }

  function renderProductCard(product) {
    const title = currentLang === "vi" ? product.title_vi : (product.title_en || product.title_vi);
    const desc = currentLang === "vi" ? product.description_vi : (product.description_en || product.description_vi);
    const isFree = product.pricing_status === "free" || Number(product.price) === 0;
    const thumb = product.thumbnail_path
      ? `<img src="${escapeHtml(product.thumbnail_path)}" alt="${escapeHtml(title)}" loading="lazy" />`
      : `<div class="product-thumb-placeholder">${typeIcon(product.product_type)}</div>`;
    return `
      <a class="product-card" href="${pathDepth}pages/product.html?id=${encodeURIComponent(product.id)}">
        <div class="product-thumb protected-media">
          ${thumb}
          <div class="watermark-overlay"><span class="watermark-text">CiTyZenZi</span></div>
          <div class="product-badges">
            <span class="badge badge-type">${escapeHtml(product.product_type)}</span>
            <span class="badge ${isFree ? "badge-free" : "badge-paid"}">${escapeHtml(isFree ? t("badge_free") : formatPrice(product))}</span>
          </div>
        </div>
        <div class="product-body">
          <h3 class="product-title">${escapeHtml(title)}</h3>
          <p class="product-desc">${escapeHtml(desc)}</p>
          <div class="product-meta"><span>${formatDate(product.created_at)}</span><span class="product-price ${isFree ? "" : "paid"}">${escapeHtml(formatPrice(product))}</span></div>
        </div>
      </a>`;
  }

  async function initHomePage() {
    renderConfigBanner(document.getElementById("config-notice"));
    renderOwnerOrbitalAvatar(document.getElementById("home-owner-orbital"), false);

    const catGrid = document.getElementById("category-grid");
    if (catGrid) {
      const defaults = [
        { slug: "image", name_vi: "Hình ảnh", name_en: "Image", description_vi: "Ảnh, tranh, thiết kế", description_en: "Photos, art, designs", icon: "🖼️" },
        { slug: "video", name_vi: "Video", name_en: "Video", description_vi: "Video sáng tạo, edit", description_en: "Creative videos, edits", icon: "🎬" },
        { slug: "file", name_vi: "Tệp tin", name_en: "File", description_vi: "Tài nguyên, tệp thiết kế", description_en: "Resources & templates", icon: "📦" },
        { slug: "link", name_vi: "Liên kết", name_en: "Link", description_vi: "Liên kết truy cập số", description_en: "Exclusive access links", icon: "🔗" }
      ];
      catGrid.innerHTML = defaults.map(c => `<a class="category-card" href="${pathDepth}pages/store.html?type=${c.slug}"><div class="category-icon">${c.icon}</div><div><div class="category-name">${escapeHtml(currentLang === "vi" ? c.name_vi : c.name_en)}</div><div class="category-desc">${escapeHtml(currentLang === "vi" ? c.description_vi : c.description_en)}</div></div></a>`).join("");
    }

    const featuredEl = document.getElementById("featured-grid");
    const latestEl = document.getElementById("latest-grid");
    if (!supabaseClient) {
      const empty = `<div class="empty-state" style="grid-column:1/-1"><h3>${escapeHtml(t("empty_title"))}</h3><p>${escapeHtml(t("empty_desc"))}</p></div>`;
      if (featuredEl) featuredEl.innerHTML = empty;
      if (latestEl) latestEl.innerHTML = empty;
      return;
    }

    const [{ data: featured }, { data: latest }] = await Promise.all([
      supabaseClient.from("products").select(PUBLIC_PRODUCT_COLS).eq("is_published", true).eq("is_featured", true).order("created_at", { ascending: false }).limit(6),
      supabaseClient.from("products").select(PUBLIC_PRODUCT_COLS).eq("is_published", true).order("created_at", { ascending: false }).limit(6)
    ]);
    if (featuredEl) featuredEl.innerHTML = featured?.length ? featured.map(renderProductCard).join("") : `<div class="empty-state" style="grid-column:1/-1"><h3>${escapeHtml(t("empty_title"))}</h3></div>`;
    if (latestEl) latestEl.innerHTML = latest?.length ? latest.map(renderProductCard).join("") : `<div class="empty-state" style="grid-column:1/-1"><h3>${escapeHtml(t("empty_title"))}</h3></div>`;

    document.getElementById("hero-search-form")?.addEventListener("submit", e => {
      e.preventDefault();
      const q = e.target.querySelector("input").value.trim();
      window.location.href = `${pathDepth}pages/store.html${q ? "?q=" + encodeURIComponent(q) : ""}`;
    });
  }

  async function initStorePage() {
    renderConfigBanner(document.getElementById("config-notice"));
    const grid = document.getElementById("store-grid");
    const qInput = document.getElementById("filter-search");
    const typeSelect = document.getElementById("filter-type");
    const pricingSelect = document.getElementById("filter-pricing");
    const sortSelect = document.getElementById("filter-sort");
    const params = new URLSearchParams(window.location.search);
    if (qInput && params.get("q")) qInput.value = params.get("q");
    if (typeSelect && params.get("type")) typeSelect.value = params.get("type");

    async function load() {
      if (!supabaseClient) {
        grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1"><h3>${escapeHtml(t("empty_title"))}</h3></div>`;
        return;
      }
      let q = supabaseClient.from("products").select(PUBLIC_PRODUCT_COLS).eq("is_published", true);
      const text = (qInput?.value || "").trim();
      if (text) q = q.or(`title_vi.ilike.%${text}%,title_en.ilike.%${text}%,description_vi.ilike.%${text}%`);
      if (typeSelect?.value) q = q.eq("product_type", typeSelect.value);
      if (pricingSelect?.value) q = q.eq("pricing_status", pricingSelect.value);
      q = sortSelect?.value === "popular" ? q.order("download_count", { ascending: false }) : q.order("created_at", { ascending: false });
      const { data, error } = await q.limit(CFG.PAGE_SIZE || 12);
      if (error) return showToast(t("msg_error") + error.message, "error");
      grid.innerHTML = data?.length ? data.map(renderProductCard).join("") : `<div class="empty-state" style="grid-column:1/-1"><h3>${escapeHtml(t("empty_title"))}</h3></div>`;
    }
    [typeSelect, pricingSelect, sortSelect].forEach(el => el?.addEventListener("change", load));
    document.getElementById("store-filter-form")?.addEventListener("submit", e => { e.preventDefault(); load(); });
    await load();
  }

  async function initProductDetailPage() {
    const container = document.getElementById("product-detail-container");
    const id = new URLSearchParams(window.location.search).get("id");
    if (!supabaseClient || !id) {
      renderConfigBanner(document.getElementById("config-notice"));
      container.innerHTML = `<div class="empty-state"><h3>${escapeHtml(t("empty_title"))}</h3></div>`;
      return;
    }

    const { data: product, error } = await supabaseClient.from("products").select(PUBLIC_PRODUCT_COLS).eq("id", id).single();
    if (error || !product) { container.innerHTML = `<div class="empty-state"><h3>${escapeHtml(t("empty_title"))}</h3></div>`; return; }

    const title = currentLang === "vi" ? product.title_vi : (product.title_en || product.title_vi);
    const desc = currentLang === "vi" ? product.description_vi : (product.description_en || product.description_vi);
    const isFree = product.pricing_status === "free" || Number(product.price) === 0;
    const mediaHtml = (product.product_type === "video" && product.preview_path)
      ? `<video src="${escapeHtml(product.preview_path)}" controls controlsList="nodownload" preload="metadata" style="width:100%;height:100%;object-fit:contain"></video>`
      : (product.preview_path || product.thumbnail_path)
        ? `<img src="${escapeHtml(product.preview_path || product.thumbnail_path)}" alt="${escapeHtml(title)}" style="width:100%;height:100%;object-fit:contain" />`
        : `<div class="product-thumb-placeholder" style="font-size:4rem">${typeIcon(product.product_type)}</div>`;

    container.innerHTML = `
      <a class="btn btn-secondary btn-sm" href="${pathDepth}pages/store.html">${escapeHtml(t("btn_back_store"))}</a>
      <div class="detail-grid">
        <div class="detail-preview protected-media">${mediaHtml}<div class="watermark-overlay"><span class="watermark-text">CiTyZenZi • kzsimulator</span></div></div>
        <div style="display:flex;flex-direction:column;gap:1rem">
          <div class="card">
            <div style="display:flex;gap:0.5rem;margin-bottom:0.75rem"><span class="badge badge-type">${escapeHtml(product.product_type)}</span><span class="badge ${isFree ? "badge-free" : "badge-paid"}">${escapeHtml(isFree ? t("badge_free") : t("badge_paid"))}</span></div>
            <h1 style="font-size:1.6rem;line-height:1.25;margin-bottom:0.6rem">${escapeHtml(title)}</h1>
            <p style="color:var(--text-muted);margin-bottom:1rem">${escapeHtml(desc)}</p>
            <div class="detail-info-list">
              <div class="info-box"><span>${escapeHtml(t("meta_price"))}</span><strong>${escapeHtml(formatPrice(product))}</strong></div>
              <div class="info-box"><span>${escapeHtml(t("meta_format"))}</span><strong>${escapeHtml(product.file_format || product.product_type.toUpperCase())}</strong></div>
              <div class="info-box"><span>${escapeHtml(t("meta_date"))}</span><strong>${formatDate(product.created_at)}</strong></div>
              <div class="info-box"><span>${escapeHtml(t("meta_downloads"))}</span><strong>${product.download_count || 0}</strong></div>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:0.6rem;margin-top:1rem">
              <button class="btn btn-primary" id="btn-claim-product">${escapeHtml(isFree ? t("btn_get_free") : t("btn_buy_future"))}</button>
              <button class="btn btn-secondary" id="btn-fav-product">♡ ${escapeHtml(t("btn_favorite"))}</button>
            </div>
            <div id="download-result" style="margin-top:1rem"></div>
          </div>
          <div id="product-owner-orbital"></div>
        </div>
      </div>`;

    renderOwnerOrbitalAvatar(document.getElementById("product-owner-orbital"), true);

    // V2.0 SECURE CLAIM FLOW via RPC
    document.getElementById("btn-claim-product")?.addEventListener("click", async () => {
      if (!currentUser) { showToast(t("msg_login_required"), "error"); return setTimeout(() => window.location.href = `${pathDepth}pages/login.html`, 800); }
      if (!isFree) return showToast(t("btn_buy_future"), "info");

      const { data: claim, error: claimErr } = await supabaseClient.rpc("claim_free_product", { p_product_id: product.id });
      if (claimErr) return showToast(t("msg_error") + claimErr.message, "error");

      const { data: access, error: accErr } = await supabaseClient.rpc("get_product_access", { p_product_id: product.id });
      if (accErr) return showToast(t("msg_error") + accErr.message, "error");

      const resultBox = document.getElementById("download-result");
      if (access?.product_type === "link" && access.external_link) {
        resultBox.innerHTML = `<a class="btn btn-primary btn-sm" href="${escapeHtml(access.external_link)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t("btn_open_link"))}</a>`;
      } else if (access?.asset_path) {
        const { data: signed, error: signErr } = await supabaseClient.storage
          .from(CFG.STORAGE_BUCKETS.ASSETS)
          .createSignedUrl(access.asset_path, CFG.SIGNED_URL_EXPIRES_IN || 300);
        if (signErr) return showToast(t("msg_error") + signErr.message, "error");
        resultBox.innerHTML = `<a class="btn btn-primary btn-sm" href="${escapeHtml(signed.signedUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t("btn_download"))}</a>`;
      }
      showToast(claim?.already_claimed ? t("msg_already_claimed") : t("msg_claimed"), "success");
    });

    document.getElementById("btn-fav-product")?.addEventListener("click", async () => {
      if (!currentUser) return showToast(t("msg_login_required"), "error");
      const { error: e } = await supabaseClient.from("favorites").upsert({ user_id: currentUser.id, product_id: product.id }, { onConflict: "user_id,product_id" });
      showToast(e ? t("msg_error") + e.message : t("btn_favorited"), e ? "error" : "success");
    });
  }

  async function initLoginPage() {
    renderConfigBanner(document.getElementById("config-notice"));
    document.querySelectorAll("[data-auth-tab]").forEach(btn => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-auth-tab");
        document.querySelectorAll("[data-auth-tab]").forEach(b => b.classList.toggle("active", b === btn));
        document.querySelectorAll("[data-auth-panel]").forEach(p => p.style.display = p.getAttribute("data-auth-panel") === target ? "block" : "none");
      });
    });
    document.getElementById("form-login")?.addEventListener("submit", async e => {
      e.preventDefault();
      if (!supabaseClient) return showToast(t("config_needed_title"), "error");
      const { error } = await supabaseClient.auth.signInWithPassword({ email: e.target.email.value.trim(), password: e.target.password.value });
      if (error) return showToast(t("msg_error") + error.message, "error");
      window.location.href = `${pathDepth}pages/profile.html`;
    });
    document.getElementById("form-register")?.addEventListener("submit", async e => {
      e.preventDefault();
      if (!supabaseClient) return showToast(t("config_needed_title"), "error");
      const { error } = await supabaseClient.auth.signUp({ email: e.target.email.value.trim(), password: e.target.password.value, options: { data: { full_name: e.target.full_name.value.trim(), preferred_lang: currentLang } } });
      showToast(error ? t("msg_error") + error.message : t("msg_saved"), error ? "error" : "success");
    });
    document.getElementById("form-forgot")?.addEventListener("submit", async e => {
      e.preventDefault();
      if (!supabaseClient) return showToast(t("config_needed_title"), "error");
      const { error } = await supabaseClient.auth.resetPasswordForEmail(e.target.email.value.trim());
      showToast(error ? t("msg_error") + error.message : t("msg_saved"), error ? "error" : "success");
    });
  }

  async function initProfilePage() {
    renderConfigBanner(document.getElementById("config-notice"));
    if (!supabaseClient || !currentUser) {
      document.getElementById("profile-content").innerHTML = `<div class="empty-state"><h3>${escapeHtml(t("msg_login_required"))}</h3><a class="btn btn-primary" style="margin-top:1rem" href="${pathDepth}pages/login.html">${escapeHtml(t("nav_login"))}</a></div>`;
      return;
    }

    // Only show OWNER Orbital Avatar if this account is actually OWNER
    const ownerSlot = document.getElementById("profile-owner-orbital");
    if (ownerSlot && currentProfile?.role === "OWNER") {
      renderOwnerOrbitalAvatar(ownerSlot, true);
    }

    document.getElementById("profile-email").textContent = currentUser.email;
    document.getElementById("profile-role").textContent = currentProfile?.role || "USER";
    document.getElementById("profile-name-input").value = currentProfile?.full_name || "";

    document.getElementById("form-profile-update")?.addEventListener("submit", async e => {
      e.preventDefault();
      const { error } = await supabaseClient.from("profiles").update({ full_name: document.getElementById("profile-name-input").value.trim(), preferred_lang: currentLang }).eq("id", currentUser.id);
      showToast(error ? t("msg_error") + error.message : t("msg_saved"), error ? "error" : "success");
    });
    document.getElementById("form-change-password")?.addEventListener("submit", async e => {
      e.preventDefault();
      const { error } = await supabaseClient.auth.updateUser({ password: e.target.new_password.value });
      showToast(error ? t("msg_error") + error.message : t("msg_saved"), error ? "error" : "success");
      if (!error) e.target.reset();
    });
  }

  async function initAdminPage() {
    renderConfigBanner(document.getElementById("config-notice"));
    const main = document.getElementById("admin-main-area");
    if (!supabaseClient || !currentUser || currentProfile?.role !== "OWNER") {
      main.innerHTML = `<div class="empty-state"><h3>${escapeHtml(t("admin_denied"))}</h3><a class="btn btn-primary" style="margin-top:1rem" href="${pathDepth}pages/login.html">${escapeHtml(t("nav_login"))}</a></div>`;
      return;
    }

    document.querySelectorAll("[data-admin-tab]").forEach(btn => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-admin-tab");
        document.querySelectorAll("[data-admin-tab]").forEach(b => b.classList.toggle("active", b === btn));
        document.querySelectorAll("[data-admin-section]").forEach(s => s.style.display = s.getAttribute("data-admin-section") === target ? "block" : "none");
      });
    });

    // Render OWNER Orbital Avatar preview in settings
    renderOwnerOrbitalAvatar(document.getElementById("admin-owner-orbital"), true);

    const [{ count: pc }, { count: uc }, { count: oc }, { count: dc }] = await Promise.all([
      supabaseClient.from("products").select("*", { count: "exact", head: true }),
      supabaseClient.from("profiles").select("*", { count: "exact", head: true }),
      supabaseClient.from("orders").select("*", { count: "exact", head: true }),
      supabaseClient.from("downloads").select("*", { count: "exact", head: true })
    ]);
    document.getElementById("stat-products").textContent = pc || 0;
    document.getElementById("stat-users").textContent = uc || 0;
    document.getElementById("stat-orders").textContent = oc || 0;
    document.getElementById("stat-downloads").textContent = dc || 0;

    // OWNER Avatar upload & reset
    document.getElementById("form-owner-avatar")?.addEventListener("submit", async e => {
      e.preventDefault();
      const file = e.target.avatar_file.files[0];
      if (!file) return;
      const path = `avatars/owner-${Date.now()}-${file.name}`;
      const { error: upErr } = await supabaseClient.storage.from(CFG.STORAGE_BUCKETS.PREVIEWS).upload(path, file);
      if (upErr) return showToast(t("msg_error") + upErr.message, "error");
      const { data: pub } = supabaseClient.storage.from(CFG.STORAGE_BUCKETS.PREVIEWS).getPublicUrl(path);
      const { error } = await supabaseClient.from("profiles").update({ avatar_url: pub.publicUrl }).eq("id", currentUser.id);
      if (error) return showToast(t("msg_error") + error.message, "error");
      ownerPublic.avatar_url = pub.publicUrl;
      renderOwnerOrbitalAvatar(document.getElementById("admin-owner-orbital"), true);
      showToast(t("msg_saved"), "success");
    });

    document.getElementById("btn-reset-owner-avatar")?.addEventListener("click", async () => {
      const { error } = await supabaseClient.from("profiles").update({ avatar_url: null }).eq("id", currentUser.id);
      if (error) return showToast(t("msg_error") + error.message, "error");
      ownerPublic.avatar_url = null;
      renderOwnerOrbitalAvatar(document.getElementById("admin-owner-orbital"), true);
      showToast(t("msg_saved"), "success");
    });

    // Add Product -> saves secrets in product_access_secrets
    document.getElementById("form-add-product")?.addEventListener("submit", async e => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const title_vi = fd.get("title_vi").trim();
      const slug = title_vi.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + "-" + Date.now().toString(36);
      let thumbnail_path = null, asset_path = null;
      const thumbFile = fd.get("thumbnail_file");
      if (thumbFile && thumbFile.size > 0) {
        const path = `thumbs/${slug}-${thumbFile.name}`;
        const { error: uErr } = await supabaseClient.storage.from(CFG.STORAGE_BUCKETS.PREVIEWS).upload(path, thumbFile);
        if (!uErr) thumbnail_path = supabaseClient.storage.from(CFG.STORAGE_BUCKETS.PREVIEWS).getPublicUrl(path).data.publicUrl;
      }
      const assetFile = fd.get("asset_file");
      if (assetFile && assetFile.size > 0) {
        const path = `assets/${slug}-${assetFile.name}`;
        const { error: aErr } = await supabaseClient.storage.from(CFG.STORAGE_BUCKETS.ASSETS).upload(path, assetFile);
        if (aErr) return showToast(t("msg_error") + aErr.message, "error");
        asset_path = path;
      }
      const { data: prod, error } = await supabaseClient.from("products").insert({
        slug, title_vi, title_en: fd.get("title_en").trim() || title_vi,
        description_vi: fd.get("description_vi").trim(), description_en: fd.get("description_en").trim() || fd.get("description_vi").trim(),
        product_type: fd.get("product_type"), pricing_status: fd.get("pricing_status"), price: Number(fd.get("price") || 0),
        thumbnail_path, preview_path: thumbnail_path, file_format: fd.get("file_format")?.trim() || null,
        is_featured: Boolean(fd.get("is_featured")), is_published: true, created_by: currentUser.id
      }).select("id").single();
      if (error) return showToast(t("msg_error") + error.message, "error");

      await supabaseClient.from("product_access_secrets").upsert({
        product_id: prod.id,
        external_link: fd.get("external_link")?.trim() || null,
        asset_path
      });
      showToast(t("msg_saved"), "success");
      e.target.reset();
    });
  }

  document.addEventListener("DOMContentLoaded", async () => {
    applyTheme(currentTheme);
    applyLanguage(currentLang);
    initMediaProtection();
    document.querySelectorAll("[data-theme-toggle]").forEach(btn => btn.addEventListener("click", () => applyTheme(currentTheme === "dark" ? "light" : "dark")));
    document.querySelectorAll("[data-lang-toggle]").forEach(btn => btn.addEventListener("click", () => applyLanguage(currentLang === "vi" ? "en" : "vi")));
    document.querySelectorAll("[data-logout-btn]").forEach(btn => btn.addEventListener("click", async () => { if (supabaseClient) await supabaseClient.auth.signOut(); window.location.href = `${pathDepth}index.html`; }));
    document.getElementById("mobile-menu-btn")?.addEventListener("click", () => document.getElementById("mobile-drawer")?.classList.toggle("open"));

    initSupabase();
    await loadOwnerPublic();
    await loadSession();

    const page = document.body.getAttribute("data-page");
    if (page === "home") await initHomePage();
    else if (page === "store") await initStorePage();
    else if (page === "product") await initProductDetailPage();
    else if (page === "login") await initLoginPage();
    else if (page === "profile") await initProfilePage();
    else if (page === "admin") await initAdminPage();
  });
})();

/* ==========================================================================
   V2.0 – 2027 Lunar New Year Edition & Creator Studio Interactive Enhancements
   ========================================================================== */
document.addEventListener("DOMContentLoaded", () => {
  // 1. Toggleable Tết 2027 Theme
  const savedTet = localStorage.getItem("cz_tet") || "on";
  document.body.setAttribute("data-tet", savedTet);
  document.querySelectorAll("[data-tet-toggle]").forEach(btn => {
    btn.style.opacity = savedTet === "on" ? "1" : "0.5";
    btn.addEventListener("click", () => {
      const next = document.body.getAttribute("data-tet") === "on" ? "off" : "on";
      document.body.setAttribute("data-tet", next);
      localStorage.setItem("cz_tet", next);
      document.querySelectorAll("[data-tet-toggle]").forEach(b => b.style.opacity = next === "on" ? "1" : "0.5");
    });
  });

  // 2. Creator Studio: Free / Paid price field visibility
  const pricingSelect = document.getElementById("studio-pricing-status");
  const priceWrap = document.getElementById("studio-price-wrap");
  const priceInput = document.getElementById("studio-price");
  function syncPricingUI() {
    if (!pricingSelect || !priceWrap) return;
    const isPaid = pricingSelect.value === "paid";
    priceWrap.style.display = isPaid ? "flex" : "none";
    if (!isPaid && priceInput) priceInput.value = "0";
  }
  pricingSelect?.addEventListener("change", () => { syncPricingUI(); updateStudioPreview(); });
  syncPricingUI();

  // 3. Creator Studio: File meta feedback & Live Preview
  const thumbInput = document.getElementById("studio-thumb-file");
  const assetInput = document.getElementById("studio-asset-file");
  const thumbMeta = document.getElementById("studio-thumb-meta");
  const assetMeta = document.getElementById("studio-asset-meta");
  let previewDataUrl = "";

  function fmtSize(bytes) {
    if (!bytes) return "";
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  thumbInput?.addEventListener("change", () => {
    const f = thumbInput.files[0];
    if (thumbMeta) thumbMeta.textContent = f ? `${f.name} (${fmtSize(f.size)})` : "";
    if (f && f.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = ev => { previewDataUrl = ev.target.result; updateStudioPreview(); };
      reader.readAsDataURL(f);
    } else {
      previewDataUrl = "";
      updateStudioPreview();
    }
  });

  assetInput?.addEventListener("change", () => {
    const f = assetInput.files[0];
    if (assetMeta) assetMeta.textContent = f ? `${f.name} (${fmtSize(f.size)})` : "";
  });

  function updateStudioPreview() {
    const box = document.getElementById("studio-live-preview");
    if (!box) return;
    const title = document.getElementById("studio-title-vi")?.value.trim() || "Tên sản phẩm mẫu";
    const desc = document.getElementById("studio-desc-vi")?.value.trim() || "Mô tả ngắn sản phẩm sẽ hiển thị tại đây.";
    const type = document.getElementById("studio-type")?.value || "image";
    const isPaid = document.getElementById("studio-pricing-status")?.value === "paid";
    const priceVal = Number(document.getElementById("studio-price")?.value || 0);
    const priceLabel = isPaid && priceVal > 0 ? `${priceVal.toLocaleString("vi-VN")} ₫` : "Miễn phí";

    box.innerHTML = `
      <div class="product-card">
        <div class="product-thumb protected-media">
          ${previewDataUrl ? `<img src="${previewDataUrl}" alt="Preview" />` : `<div class="product-thumb-placeholder">✦</div>`}
          <div class="product-badges">
            <span class="badge badge-type">${type}</span>
            <span class="badge ${isPaid ? "badge-paid" : "badge-free"}">${priceLabel}</span>
          </div>
        </div>
        <div class="product-body">
          <div class="product-title">${title.replace(/</g, "&lt;")}</div>
          <div class="product-desc">${desc.replace(/</g, "&lt;")}</div>
          <div class="product-meta"><span>@kzsimulator</span><span class="product-price ${isPaid ? "paid" : ""}">${priceLabel}</span></div>
        </div>
      </div>`;
  }

  ["studio-title-vi", "studio-desc-vi", "studio-type", "studio-price"].forEach(id => {
    document.getElementById(id)?.addEventListener("input", updateStudioPreview);
  });
  updateStudioPreview();
});
