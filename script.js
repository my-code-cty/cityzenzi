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

/* ==========================================================================
   V2.1 FIX: Creator Studio Products Table (Load / Lock-Unlock / Delete)
   ========================================================================== */
document.addEventListener("DOMContentLoaded", async () => {
  if (document.body.getAttribute("data-page") !== "admin") return;
  const tbody = document.getElementById("admin-products-body");
  if (!tbody || !window.CITYZENZI_CONFIG || !window.isSupabaseConfigured?.()) return;

  const sb = window.supabase.createClient(window.CITYZENZI_CONFIG.SUPABASE_URL, window.CITYZENZI_CONFIG.SUPABASE_ANON_KEY);

  async function renderAdminProducts() {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align:center;color:var(--text-subtle)">Đang tải...</td></tr>`;
    const { data, error } = await sb
      .from("products")
      .select("id,title_vi,product_type,pricing_status,price,currency,download_count,is_published,created_at")
      .order("created_at", { ascending: false })
      .limit(100);

    if (error) {
      tbody.innerHTML = `<tr><td colspan="5" style="color:var(--danger)">Lỗi: ${error.message}</td></tr>`;
      return;
    }
    if (!data || !data.length) {
      tbody.innerHTML = `<tr><td colspan="5" style="text-align:center;color:var(--text-subtle)">Chưa có sản phẩm nào.</td></tr>`;
      return;
    }

    tbody.innerHTML = data.map(p => {
      const priceText = (p.pricing_status === "free" || Number(p.price) === 0) ? "Free" : `${Number(p.price).toLocaleString("vi-VN")} ${p.currency || "VND"}`;
      const pubLabel = p.is_published ? "Ẩn" : "Hiện";
      const pubBadge = p.is_published ? "" : ` <span class="badge badge-type">Đã ẩn</span>`;
      return `
        <tr>
          <td>${String(p.title_vi || "").replace(/</g, "&lt;")}${pubBadge}</td>
          <td>${p.product_type}</td>
          <td>${priceText}</td>
          <td>${p.download_count || 0}</td>
          <td style="display:flex;gap:0.35rem">
            <button type="button" class="btn btn-secondary btn-sm" data-toggle-pub="${p.id}" data-pub-state="${p.is_published ? "1" : "0"}">${pubLabel}</button>
            <button type="button" class="btn btn-danger btn-sm" data-del-prod="${p.id}">Xóa</button>
          </td>
        </tr>`;
    }).join("");

    tbody.querySelectorAll("[data-toggle-pub]").forEach(btn => {
      btn.addEventListener("click", async () => {
        const id = btn.getAttribute("data-toggle-pub");
        const nextState = btn.getAttribute("data-pub-state") !== "1";
        const { error: uErr } = await sb.from("products").update({ is_published: nextState }).eq("id", id);
        if (uErr) alert("Lỗi: " + uErr.message);
        else renderAdminProducts();
      });
    });

    tbody.querySelectorAll("[data-del-prod]").forEach(btn => {
      btn.addEventListener("click", async () => {
        if (!confirm("Bạn có chắc muốn xóa sản phẩm này?")) return;
        const id = btn.getAttribute("data-del-prod");
        const { error: dErr } = await sb.from("products").delete().eq("id", id);
        if (dErr) alert("Lỗi: " + dErr.message);
        else renderAdminProducts();
      });
    });
  }

  document.querySelector('[data-admin-tab="products"]')?.addEventListener("click", renderAdminProducts);
  await renderAdminProducts();
});

/* ==========================================================================
   V2.1 FULL LOGIC: Lucky Wheel 2027, Wallet, Notifications, Contact Owner
   ========================================================================== */
document.addEventListener("DOMContentLoaded", async () => {
  if (!window.CITYZENZI_CONFIG || !window.isSupabaseConfigured?.() || !window.supabase) return;
  const sb = window.supabase.createClient(window.CITYZENZI_CONFIG.SUPABASE_URL, window.CITYZENZI_CONFIG.SUPABASE_ANON_KEY);
  const page = document.body.getAttribute("data-page");

  function fmtDate(d) {
    return d ? new Date(d).toLocaleString("vi-VN") : "-";
  }
  function esc(s) {
    return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  // --- LUCKY WHEEL 2027 ---
  if (page === "lucky-wheel") {
    const canvas = document.getElementById("lucky-wheel-canvas");
    const statusEl = document.getElementById("wheel-status");
    const spinBtn = document.getElementById("btn-spin-wheel");
    const historyBody = document.getElementById("wheel-history-body");
    const soundBtn = document.getElementById("btn-sound-toggle");
    let soundOn = true;
    soundBtn?.addEventListener("click", () => { soundOn = !soundOn; soundBtn.textContent = soundOn ? "🔊" : "🔇"; });

    const { data: ev } = await sb.from("reward_events").select("*").eq("slug", "lucky-wheel-2027").single();
    if (!ev) {
      if (statusEl) statusEl.textContent = "Chưa kích hoạt sự kiện Lucky Wheel (hãy chạy migration_v2_1.sql).";
      return;
    }

    const { data: prizes } = await sb.from("reward_prizes").select("*").eq("event_id", ev.id).eq("is_active", true).order("sort_order", { ascending: true });
    if (canvas && prizes?.length) {
      const ctx = canvas.getContext("2d");
      const r = canvas.width / 2;
      const arc = (2 * Math.PI) / prizes.length;
      prizes.forEach((p, i) => {
        ctx.beginPath();
        ctx.moveTo(r, r);
        ctx.arc(r, r, r - 2, i * arc, (i + 1) * arc);
        ctx.fillStyle = p.color || "#7a1f2d";
        ctx.fill();
        ctx.strokeStyle = "rgba(216,183,120,0.45)";
        ctx.stroke();
        ctx.save();
        ctx.translate(r, r);
        ctx.rotate(i * arc + arc / 2);
        ctx.textAlign = "right";
        ctx.fillStyle = "#f7f3eb";
        ctx.font = "bold 11px Inter, sans-serif";
        ctx.fillText(p.name_vi, r - 14, 4);
        ctx.restore();
      });
    }

    const { data: { session } } = await sb.auth.getSession();
    if (!session?.user) {
      if (statusEl) statusEl.textContent = "Vui lòng đăng nhập để tham gia quay.";
      return;
    }

    async function loadWheelHistory() {
      const { data: hist } = await sb.from("lucky_spin_history").select("*").eq("user_id", session.user.id).order("spun_at", { ascending: false }).limit(20);
      if (historyBody) {
        historyBody.innerHTML = hist?.length
          ? hist.map(h => `<tr><td>${esc(h.prize_name_vi)}</td><td>${Number(h.credit_awarded || 0).toLocaleString("vi-VN")} Credit</td><td>${fmtDate(h.spun_at)}</td></tr>`).join("")
          : `<tr><td colspan="3" style="text-align:center;color:var(--text-subtle)">Chưa có lịch sử quay.</td></tr>`;
      }
      if (hist?.length) {
        const nextAt = new Date(hist[0].spun_at).getTime() + (ev.cooldown_hours || 24) * 3600000;
        if (Date.now() < nextAt) {
          if (statusEl) statusEl.textContent = `Lượt quay tiếp theo vào: ${fmtDate(nextAt)}`;
          if (spinBtn) spinBtn.disabled = true;
          return;
        }
      }
      if (statusEl) statusEl.textContent = "Bạn có 1 lượt quay miễn phí sẵn sàng!";
      if (spinBtn) spinBtn.disabled = false;
    }

    await loadWheelHistory();

    spinBtn?.addEventListener("click", async () => {
      spinBtn.disabled = true;
      if (statusEl) statusEl.textContent = "Đang quay...";
      const { data: res, error } = await sb.rpc("spin_lucky_wheel", { p_event_id: ev.id });
      if (error) {
        if (statusEl) statusEl.textContent = "Chưa thể quay: " + error.message;
        return;
      }
      if (canvas && prizes?.length) {
        const idx = prizes.findIndex(p => p.id === res.prize_id);
        const sliceDeg = 360 / prizes.length;
        // Pointer is at top (-90deg / 270deg). Canvas draws slice i from i*sliceDeg to (i+1)*sliceDeg.
        const targetCenter = idx >= 0 ? (idx * sliceDeg + sliceDeg / 2) : 0;
        const stopAngle = (270 - targetCenter + 360) % 360;
        canvas.style.transition = "none";
        canvas.style.transform = "rotate(0deg)";
        void canvas.offsetWidth;
        canvas.style.transition = "transform 3.2s cubic-bezier(0.17, 0.67, 0.12, 0.99)";
        canvas.style.transform = `rotate(${1800 + stopAngle}deg)`;
      }
      setTimeout(async () => {
        if (statusEl) statusEl.textContent = `🎉 Bạn đã quay trúng: ${res.name_vi}`;
        await loadWheelHistory();
      }, 3300);
    });
  }

  // --- WALLET ---
  if (page === "wallet") {
    const { data: { session } } = await sb.auth.getSession();
    const balEl = document.getElementById("wallet-balance");
    const txBody = document.getElementById("wallet-tx-body");
    if (!session?.user) {
      if (balEl) balEl.textContent = "Đăng nhập để xem";
      return;
    }
    const [{ data: w }, { data: txs }] = await Promise.all([
      sb.from("user_wallets").select("balance").eq("user_id", session.user.id).maybeSingle(),
      sb.from("wallet_transactions").select("*").eq("user_id", session.user.id).order("created_at", { ascending: false }).limit(50)
    ]);
    if (balEl) balEl.textContent = `${Number(w?.balance || 0).toLocaleString("vi-VN")} Credit`;
    if (txBody) {
      txBody.innerHTML = txs?.length
        ? txs.map(x => `<tr><td>${esc(x.tx_type)}</td><td>+${Number(x.amount).toLocaleString("vi-VN")}</td><td>${Number(x.balance_after).toLocaleString("vi-VN")}</td><td>${esc(x.note || "-")}</td><td>${fmtDate(x.created_at)}</td></tr>`).join("")
        : `<tr><td colspan="5" style="text-align:center;color:var(--text-subtle)">Chưa có giao dịch.</td></tr>`;
    }
  }

  // --- NOTIFICATIONS ---
  if (page === "notifications") {
    const { data: { session } } = await sb.auth.getSession();
    const listEl = document.getElementById("notifications-list");
    const badgeEl = document.getElementById("notif-unread-badge");
    if (!session?.user) {
      if (listEl) listEl.innerHTML = `<div class="empty-state"><h3>Vui lòng đăng nhập để xem thông báo.</h3></div>`;
      return;
    }
    async function loadNotifs() {
      const { data: items } = await sb.from("notifications").select("*").eq("user_id", session.user.id).order("created_at", { ascending: false }).limit(50);
      const unread = (items || []).filter(i => !i.is_read).length;
      if (badgeEl) badgeEl.textContent = unread;
      if (listEl) {
        listEl.innerHTML = items?.length
          ? items.map(n => `<div class="card" style="border-color:${n.is_read ? "var(--border)" : "var(--gold)"}"><strong>${esc(n.title)}</strong><p style="font-size:0.88rem;color:var(--text-muted);margin:0.35rem 0">${esc(n.body)}</p><small style="color:var(--text-subtle)">${fmtDate(n.created_at)}</small></div>`).join("")
          : `<div class="empty-state"><h3>Chưa có thông báo nào.</h3></div>`;
      }
    }
    await loadNotifs();
    document.getElementById("btn-mark-all-read")?.addEventListener("click", async () => {
      await sb.from("notifications").update({ is_read: true }).eq("user_id", session.user.id).eq("is_read", false);
      await loadNotifs();
    });
  }

  // --- CONTACT OWNER ---
  if (page === "contact") {
    const ownerSlot = document.getElementById("contact-owner-orbital");
    if (ownerSlot) {
      ownerSlot.innerHTML = `
        <div class="owner-orbital-card">
          <div class="orbital-stage">
            <div class="orbital-ring orbital-ring-primary"><span class="orbital-particle"></span></div>
            <div class="orbital-ring orbital-ring-secondary"></div>
            <div class="orbital-avatar-core">CZ</div>
          </div>
          <div class="owner-identity-meta">
            <span class="owner-role-tag">OWNER</span>
            <div class="owner-name">CiTyZenZi</div>
            <div class="owner-handle">@kzsimulator</div>
            <span class="verified-owner-badge">✓ Verified Owner</span>
          </div>
        </div>`;
    }
    document.getElementById("form-contact-owner")?.addEventListener("submit", async e => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const { data: { session } } = await sb.auth.getSession();
      const { error } = await sb.from("owner_messages").insert({
        sender_user_id: session?.user?.id || null,
        sender_name: fd.get("sender_name").trim(),
        sender_email: fd.get("sender_email").trim(),
        subject: fd.get("subject").trim(),
        message: fd.get("message").trim()
      });
      if (error) alert("Lỗi gửi tin nhắn: " + error.message);
      else { alert("Đã gửi tin nhắn thành công tới CiTyZenZi!"); e.target.reset(); }
    });
  }
});

/* ==========================================================================
   V2.2: Creator Studio Gift Center, Events & Messages Wiring
   ========================================================================== */
document.addEventListener("DOMContentLoaded", async () => {
  if (document.body.getAttribute("data-page") !== "admin") return;
  if (!window.CITYZENZI_CONFIG || !window.isSupabaseConfigured?.() || !window.supabase) return;
  const sb = window.supabase.createClient(window.CITYZENZI_CONFIG.SUPABASE_URL, window.CITYZENZI_CONFIG.SUPABASE_ANON_KEY);

  // Gift Center UI toggles
  const gType = document.getElementById("gift-type");
  const gMode = document.getElementById("gift-target-mode");
  function syncGiftUI() {
    document.getElementById("gift-credit-wrap").style.display = gType?.value === "credit" ? "flex" : "none";
    document.getElementById("gift-product-wrap").style.display = gType?.value === "product" ? "flex" : "none";
    document.getElementById("gift-random-wrap").style.display = gMode?.value === "random" ? "flex" : "none";
    document.getElementById("gift-selected-wrap").style.display = gMode?.value === "selected" ? "flex" : "none";
  }
  gType?.addEventListener("change", syncGiftUI);
  gMode?.addEventListener("change", syncGiftUI);
  syncGiftUI();

  // Populate product dropdown for Gift Center
  const gpSel = document.getElementById("gift-product-select");
  if (gpSel) {
    const { data: prods } = await sb.from("products").select("id,title_vi").order("created_at", { ascending: false }).limit(100);
    gpSel.innerHTML = (prods || []).map(p => `<option value="${p.id}">${String(p.title_vi || "").replace(/</g, "&lt;")}</option>`).join("");
  }

  // Send Owner Gift RPC
  document.getElementById("form-owner-gift")?.addEventListener("submit", async e => {
    e.preventDefault();
    if (!confirm("Xác nhận gửi quà này?")) return;
    const fd = new FormData(e.target);
    const giftType = fd.get("gift_type");
    const targetMode = fd.get("target_mode");
    const selRaw = (fd.get("selected_user_ids") || "").trim();
    const selIds = selRaw ? selRaw.split(",").map(s => s.trim()).filter(Boolean) : [];
    const prodId = fd.get("product_id");

    const btn = document.getElementById("btn-send-gift");
    if (btn) { btn.disabled = true; btn.textContent = "Đang gửi..."; }

    const { data, error } = await sb.rpc("send_owner_gift", {
      p_target_mode: targetMode,
      p_gift_type: giftType,
      p_credit_amount: giftType === "credit" ? Number(fd.get("credit_amount") || 0) : 0,
      p_product_ids: giftType === "product" && prodId ? [prodId] : [],
      p_selected_user_ids: targetMode === "selected" ? selIds : [],
      p_random_count: targetMode === "random" ? Number(fd.get("random_count") || 1) : 0,
      p_message: (fd.get("message") || "").trim(),
      p_idempotency_key: "gift-" + Date.now()
    });

    if (btn) { btn.disabled = false; btn.textContent = "Gửi quà ngay"; }
    if (error) alert("Lỗi gửi quà: " + error.message);
    else { alert(`Đã gửi quà thành công cho ${data?.recipient_count || 0} người dùng!`); e.target.reset(); syncGiftUI(); }
  });

  // Load Events tab
  async function loadAdminEvents() {
    const box = document.getElementById("admin-events-box");
    if (!box) return;
    const { data: ev } = await sb.from("reward_events").select("*").eq("slug", "lucky-wheel-2027").maybeSingle();
    if (!ev) { box.innerHTML = `<p style="color:var(--text-muted)">Chưa có sự kiện Lucky Wheel (hãy chạy migration_v2_1.sql).</p>`; return; }
    box.innerHTML = `
      <p><strong>${ev.title_vi}</strong> — Trạng thái: <span class="badge ${ev.is_active ? "badge-free" : "badge-type"}">${ev.is_active ? "ĐANG MỞ" : "ĐÃ TẮT"}</span></p>
      <button type="button" class="btn btn-secondary btn-sm" style="margin-top:0.75rem" id="btn-toggle-event">${ev.is_active ? "Tắt sự kiện" : "Bật sự kiện"}</button>`;
    document.getElementById("btn-toggle-event")?.addEventListener("click", async () => {
      await sb.from("reward_events").update({ is_active: !ev.is_active }).eq("id", ev.id);
      loadAdminEvents();
    });
  }
  document.querySelector('[data-admin-tab="events"]')?.addEventListener("click", loadAdminEvents);

  // Load Contact Messages tab
  async function loadAdminMessages() {
    const body = document.getElementById("admin-messages-body");
    if (!body) return;
    const { data: msgs } = await sb.from("owner_messages").select("*").order("created_at", { ascending: false }).limit(50);
    body.innerHTML = msgs?.length
      ? msgs.map(m => `<tr><td>${String(m.sender_name).replace(/</g,"&lt;")}</td><td>${String(m.sender_email).replace(/</g,"&lt;")}</td><td>${String(m.subject).replace(/</g,"&lt;")}</td><td>${String(m.message).replace(/</g,"&lt;")}</td><td>${m.status}</td></tr>`).join("")
      : `<tr><td colspan="5" style="text-align:center;color:var(--text-subtle)">Chưa có tin nhắn nào.</td></tr>`;
  }
  document.querySelector('[data-admin-tab="messages"]')?.addEventListener("click", loadAdminMessages);
});
