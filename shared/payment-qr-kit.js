/**
 * SHARED PAYMENT, PACKAGE SELECTOR, TRÀ ĐÁ TIP, QR CARD & POST-PURCHASE EDIT KIT
 * (shared/payment-qr-kit.js)
 * Dùng chung cho toàn bộ 38/38 template HTML/JS trong Web Cá Nhân Hóa:
 *  1. Chọn gói thời hạn (1 tháng / 6 tháng / 1 năm / Vĩnh viễn) + Tip trà đá (5k / 10k / 20k / 50k)
 *  2. Thanh toán VietQR tự động (/api/create-order + /api/check-order + lưu PendingOrder 45p)
 *  3. Xuất Link quà (/q/LOVE... — không hiển thị gói hay hạn dùng lên link khách nhận) + Thiệp QR 600x780
 *  4. Xuất Link tự chỉnh sửa sau mua (?id=LOVE...&edit_token=... tối đa 3 lần, không cần đăng nhập)
 *  5. Upload & nén ảnh kỷ niệm client-side (bindPhotoUploader / compressImageFile)
 */
(function (global) {
  'use strict';

  const ORDER_TTL_MS = 45 * 60 * 1000;

  // Phễu bán hàng: nạp shared/funnel-track.js cạnh file này; sự kiện gửi sớm được xếp hàng trong __ftq
  const KIT_SCRIPT_SRC = (document.currentScript && document.currentScript.src) || '';
  function trackFunnel(event) {
    try {
      if (global.FunnelTrack) global.FunnelTrack.track(event);
      else (global.__ftq = global.__ftq || []).push(event);
    } catch (e) {}
  }
  (function loadFunnelTracker() {
    if (global.FunnelTrack || !KIT_SCRIPT_SRC || document.querySelector('script[data-funnel-track]')) return;
    try {
      const el = document.createElement('script');
      el.src = KIT_SCRIPT_SRC.replace(/[^/]*$/, 'funnel-track.js');
      el.async = true;
      el.setAttribute('data-funnel-track', '1');
      (document.head || document.documentElement).appendChild(el);
    } catch (e) {}
  })();
  const MY_GIFTS_STORAGE_KEY = 'my_created_gifts_v1';

  const CATALOG_BASE_PRICES = {
    confess_polaroid_date_ticket_3d: 29000,
    confess_melting_ice_heart: 29000,
    confess_red_thread_destiny: 29000,
    confess_love_letter_bottle: 29000,
    confess_wish_meteor_shower: 29000,
    fireworks_confess: 19000,
    anniversary_love_matrix_heart_3d: 39000,
    anniversary_rose_heart_bloom_3d: 39000,
    anniversary_cosmic_photo_sphere: 39000,
    anniversary_star_hourglass_3d: 39000,
    anniversary_love_tree_3d: 39000,
    anniversary_galaxy_flight: 39000,
    galaxy_love_3d: 39000,
    birthday_scrapbook_cube_cake_3d: 39000,
    birthday_shooting_star_wish_3d: 39000,
    birthday_memory_film_3d: 39000,
    birthday_surprise_gift_box: 29000,
    birthday_zodiac_galaxy: 39000,
    birthday_summer_balloons_3d: 29000,
    birthday_cake_interactive: 29000,
    valentine_phone_love_universe_3d: 39000,
    valentine_crystal_puzzle_heart: 39000,
    valentine_love_book_3d: 39000,
    valentine_rose_vortex: 39000,
    valentine_cupid_arrow_3d: 39000,
    valentine_heart_3d: 39000,
    women_flower_bouquet_letter_3d: 39000,
    women_crystal_rose_3d: 39000,
    women_thousand_wishes: 39000,
    women_glowing_flower_garden: 39000,
    women_flowing_silk_3d: 39000,
    mensday_secret_door_1911: 39000,
    christmas_tree_3d: 39000,
    holiday_fireworks: 25000,
    reindeer_sleigh_magic: 35000,
    spring_blossom_3d: 50000,
    ong_do_cho_chu_3d: 50000,
    red_envelope_3d: 39000,
    snow_globe_magic: 39000,
    christmas_house_tour: 39000,
    confess_cinema_proposal: 29000,
    anniversary_memory_train: 39000,
    birthday_carousel_3d: 39000,
    valentine_love_lock_bridge: 39000,
    women_muse_gallery: 39000,
    mensday_award_night: 39000,
    confess_cat_courier: 29000,
    anniversary_tiny_planet: 39000,
    birthday_bear_bakery: 39000,
    valentine_penguin_date: 39000,
    women_hedgehog_garden: 39000,
    mensday_super_hero: 39000,
    holiday_goat_tet: 39000
  };

  const PLANS = [
    {
      id: '1m',
      title: 'Gói 1 tháng',
      addon: 0,
      desc: 'Hiệu lực 30 ngày kể từ khi tạo',
      popular: false
    },
    {
      id: '6m',
      title: 'Gói 6 tháng',
      addon: 20000,
      desc: 'Hiệu lực 180 ngày',
      popular: true
    },
    {
      id: '1y',
      title: 'Gói 1 năm',
      addon: 30000,
      desc: 'Hiệu lực 365 ngày',
      popular: false
    },
    {
      id: 'lifetime',
      title: '👑 Gói Vĩnh viễn',
      addon: 50000,
      desc: 'Lưu giữ lâu dài, không giới hạn ngày',
      popular: false
    }
  ];

  let activeOrderCode = '';
  let activeEditToken = '';
  let activeEnginePath = '';
  let pollTimer = null;
  let activeConfig = null;
  let activeSampleUploadCb = null;
  let modalInjected = false;

  // Trạng thái chọn gói & tip
  let selectedPlanId = '1m';
  let selectedTipMode = 'none'; // 'none' | '5000' | '10000' | '20000' | '50000'
  let currentBasePrice = 39000;
  let pendingPlanResolver = null;

  // Trạng thái sửa sau mua (?id=LOVE...&edit_token=...)
  let editSession = {
    active: false,
    verified: false,
    orderCode: '',
    editToken: '',
    editsRemaining: 0,
    maxEdits: 3
  };

  function formatVnd(amount) {
    const clean = Math.max(0, Math.round(Number(amount) || 0));
    return clean.toLocaleString('vi-VN') + 'đ';
  }

  function resolveTemplateBasePrice(templateId, fallbackAmount) {
    if (global.TEMPLATES_CATALOG && Array.isArray(global.TEMPLATES_CATALOG)) {
      const found =
        global.TEMPLATES_CATALOG.find((t) => t.id === templateId) ||
        global.TEMPLATES_CATALOG.find(
          (t) => t.engineUrl && window.location.pathname.endsWith('/' + String(t.engineUrl).replace(/^\/+/, ''))
        );
      if (found && Number(found.price) > 0) {
        return Math.round(Number(found.price) / 1000) * 1000;
      }
    }
    if (templateId && CATALOG_BASE_PRICES[templateId]) {
      return CATALOG_BASE_PRICES[templateId];
    }
    if (Number(fallbackAmount) > 0) {
      return Math.round(Number(fallbackAmount) / 1000) * 1000;
    }
    return 39000;
  }

  function getSelectedTipAmount() {
    const amt = Number(selectedTipMode);
    return amt === 5000 || amt === 10000 || amt === 20000 || amt === 50000 ? amt : 0;
  }

  function getSelectedTotalAmount() {
    const plan = PLANS.find((p) => p.id === selectedPlanId) || PLANS[0];
    return currentBasePrice + plan.addon + getSelectedTipAmount();
  }

  // ==================== 1. PENDING ORDER & MY GIFTS HISTORY ====================
  function getPendingKey(templateId) {
    return 'pending_order_' + (templateId || 'default');
  }

  function savePendingOrder(templateId, data) {
    try {
      const payload = JSON.stringify({ ...data, savedAt: Date.now() });
      const k = getPendingKey(templateId);
      sessionStorage.setItem(k, payload);
      localStorage.setItem(k, payload);
    } catch (_) {}
  }

  function loadPendingOrder(templateId) {
    const k = getPendingKey(templateId);
    let raw = null;
    try {
      raw = sessionStorage.getItem(k) || localStorage.getItem(k);
    } catch (_) {}
    if (!raw) return null;
    try {
      const p = JSON.parse(raw);
      if (!p.savedAt || Date.now() - p.savedAt > ORDER_TTL_MS) {
        clearPendingOrder(templateId);
        return null;
      }
      return p;
    } catch (_) {
      return null;
    }
  }

  function clearPendingOrder(templateId) {
    const k = getPendingKey(templateId);
    try { sessionStorage.removeItem(k); } catch (_) {}
    try { localStorage.removeItem(k); } catch (_) {}
  }

  function buildEditUrl(orderCode, editToken, enginePath) {
    if (!orderCode || !editToken) return '';
    const pathPart = enginePath || window.location.pathname;
    return `${window.location.origin}${pathPart}?id=${encodeURIComponent(orderCode)}&edit_token=${encodeURIComponent(editToken)}`;
  }

  function saveGiftToLocalHistory(entry) {
    if (!entry || !entry.orderCode) return;
    try {
      const raw = localStorage.getItem(MY_GIFTS_STORAGE_KEY);
      const list = raw ? JSON.parse(raw) : [];
      const arr = Array.isArray(list) ? list : [];
      const idx = arr.findIndex((x) => x && x.orderCode === entry.orderCode);
      const merged = {
        ...(idx >= 0 ? arr[idx] : {}),
        ...entry,
        updatedAt: Date.now()
      };
      if (idx >= 0) arr.splice(idx, 1);
      arr.unshift(merged);
      localStorage.setItem(MY_GIFTS_STORAGE_KEY, JSON.stringify(arr.slice(0, 30)));
    } catch (_) {}
  }

  // ==================== 2. QR DOWNLOAD & RASTER PNG ====================
  async function rasterizeBlobToPng(blob) {
    const url = URL.createObjectURL(blob);
    try {
      return await new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => {
          const c = document.createElement('canvas');
          c.width = img.naturalWidth || 600;
          c.height = img.naturalHeight || 600;
          const g = c.getContext('2d');
          g.fillStyle = '#ffffff';
          g.fillRect(0, 0, c.width, c.height);
          g.drawImage(img, 0, 0);
          c.toBlob((out) => (out ? resolve(out) : reject(new Error('toBlob failed'))), 'image/png', 1);
        };
        img.onerror = reject;
        img.src = url;
      });
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  async function urlToImageBlob(url, filename = 'QR.png') {
    if (url.startsWith('data:') || url.startsWith('blob:')) {
      const res = await fetch(url);
      return await res.blob();
    }
    try {
      const parsed = new URL(url, window.location.href);
      if (parsed.hostname === 'img.vietqr.io' || parsed.hostname === 'api.qrserver.com') {
        const proxyUrl = `/api/download-qr?url=${encodeURIComponent(parsed.toString())}&filename=${encodeURIComponent(filename)}`;
        const pRes = await fetch(proxyUrl);
        if (pRes.ok) {
          return await rasterizeBlobToPng(await pRes.blob());
        }
      }
    } catch (_) {}
    const res = await fetch(url, { mode: 'cors' });
    return await rasterizeBlobToPng(await res.blob());
  }

  async function downloadBlobImage(url, filename) {
    try {
      const blob = await urlToImageBlob(url, filename);
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(blobUrl), 1500);
    } catch (_) {
      window.open(url, '_blank');
    }
  }

  // ==================== 3. GIFT QR CARD RENDERER (600x580) ====================
  function renderGiftQrCard(canvas, opts = {}) {
    if (!canvas) return;
    canvas.width = 600;
    canvas.height = 580;
    const g = canvas.getContext('2d');
    const stops = opts.gradientStops || ['#450a0a', '#991b1b', '#2d0606'];
    const bg = g.createLinearGradient(0, 0, 600, 580);
    bg.addColorStop(0, stops[0]);
    bg.addColorStop(0.55, stops[1]);
    bg.addColorStop(1, stops[2]);
    g.fillStyle = bg;
    g.fillRect(0, 0, 600, 580);

    g.strokeStyle = '#fde047';
    g.lineWidth = 4;
    g.strokeRect(24, 24, 552, 532);

    g.fillStyle = '#fef08a';
    g.textAlign = 'center';
    g.font = '800 28px "Cinzel", "Playfair Display SC", Georgia, serif';
    g.fillText(opts.cardTitle || '✨ THIỆP QUÀ TẶNG 3D ✨', 300, 90);

    g.fillStyle = '#ffe4e6';
    let recSize = 40;
    const recLine = `Gửi ${opts.receiver || 'Bạn Yêu Thương'}`;
    do {
      g.font = `700 ${recSize}px "Dancing Script", Georgia, cursive`;
      if (g.measureText(recLine).width <= 500 || recSize <= 22) break;
      recSize -= 2;
    } while (recSize > 22);
    g.fillText(recLine, 300, 148);

    g.fillStyle = '#ffffff';
    g.fillRect(145, 195, 310, 310);

    const shareUrl = opts.shareUrl || window.location.href;
    // QR đỏ đậm trên nền trắng: hợp tông thiệp, vẫn đủ tương phản để quét
    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=360x360&color=9f1239&data=${encodeURIComponent(shareUrl)}`;
    const qrImg = new Image();
    qrImg.crossOrigin = 'anonymous';
    qrImg.onload = () => {
      g.drawImage(qrImg, 160, 210, 280, 280);
    };
    qrImg.src = qrUrl;
  }

  // ==================== 4. UNIFIED MODAL (PLAN + TIP -> VIETQR -> SUCCESS / EDIT) ====================
  function ensureModalInjected() {
    if (modalInjected || document.getElementById('pqk-modal-payment')) {
      modalInjected = true;
      return;
    }
    const style = document.createElement('style');
    style.textContent = `
      #pqk-modal-payment {
        position: fixed; inset: 0; z-index: 9995;
        background: rgba(8, 4, 12, 0.86); backdrop-filter: blur(12px);
        display: flex; align-items: center; justify-content: center;
        padding: 12px; transition: opacity 0.22s ease;
        font-family: 'Plus Jakarta Sans', system-ui, sans-serif; color: #fffbeb;
      }
      #pqk-modal-payment.pqk-hidden { opacity: 0; pointer-events: none; display: none !important; }
      .pqk-card {
        position: relative; width: 100%; max-width: 465px; max-height: 94vh; overflow-y: auto;
        border-radius: 22px; padding: 20px 18px;
        background: linear-gradient(165deg, rgba(36, 14, 24, 0.98), rgba(16, 7, 14, 0.99));
        border: 1.5px solid rgba(251, 191, 36, 0.45);
        box-shadow: 0 28px 70px rgba(0, 0, 0, 0.88); text-align: center;
      }
      .pqk-close {
        position: absolute; top: 12px; right: 12px; width: 32px; height: 32px;
        border-radius: 50%; border: 1px solid rgba(251, 191, 36, 0.35);
        background: rgba(255, 255, 255, 0.08); color: #fef08a; font-size: 0.95rem; cursor: pointer;
      }
      .pqk-badge {
        display: inline-block; padding: 4px 13px; border-radius: 999px;
        background: rgba(251, 191, 36, 0.14); border: 1px solid rgba(251, 191, 36, 0.45);
        color: #fde047; font-size: 0.74rem; font-weight: 700; margin-bottom: 6px;
      }
      .pqk-title { font-size: 1.14rem; font-weight: 800; color: #fef08a; margin: 0 0 4px; }
      .pqk-sub { font-size: 0.79rem; color: #fde68a; opacity: 0.88; margin: 0 0 12px; line-height: 1.42; }

      /* Plan Selector */
      .pqk-plan-list { display: flex; flex-direction: column; gap: 8px; margin-bottom: 12px; text-align: left; }
      .pqk-plan-item {
        position: relative; display: flex; align-items: flex-start; gap: 10px;
        padding: 10px 12px; border-radius: 14px; cursor: pointer;
        background: rgba(255, 255, 255, 0.04); border: 1.5px solid rgba(255, 255, 255, 0.13);
        transition: all 0.18s ease; user-select: none;
      }
      .pqk-plan-item:hover { border-color: rgba(251, 191, 36, 0.45); background: rgba(255, 255, 255, 0.07); }
      .pqk-plan-item.active {
        background: rgba(225, 29, 72, 0.16);
        border-color: #fb7185;
        box-shadow: 0 0 0 1px rgba(251, 113, 133, 0.35), 0 8px 20px rgba(225, 29, 72, 0.18);
      }
      .pqk-radio {
        width: 18px; height: 18px; border-radius: 50%; margin-top: 2px; flex-shrink: 0;
        border: 2px solid rgba(255, 255, 255, 0.4); display: flex; align-items: center; justify-content: center;
      }
      .pqk-plan-item.active .pqk-radio { border-color: #fb7185; background: #e11d48; }
      .pqk-plan-item.active .pqk-radio::after {
        content: ''; width: 6px; height: 6px; border-radius: 50%; background: #fff;
      }
      .pqk-plan-main { flex: 1; min-width: 0; }
      .pqk-plan-head { display: flex; align-items: baseline; justify-content: space-between; gap: 6px; flex-wrap: wrap; }
      .pqk-plan-name { font-size: 0.88rem; font-weight: 800; color: #fff; }
      .pqk-plan-price { font-size: 0.9rem; font-weight: 800; color: #fde047; white-space: nowrap; }
      .pqk-plan-desc { font-size: 0.74rem; color: #cbd5e1; margin-top: 2px; line-height: 1.35; }
      .pqk-pop-tag {
        position: absolute; top: -8px; right: 12px;
        background: linear-gradient(135deg, #f97316, #ea580c); color: #fff;
        font-size: 0.66rem; font-weight: 800; padding: 2px 9px; border-radius: 999px;
        box-shadow: 0 4px 10px rgba(234, 88, 12, 0.45); letter-spacing: 0.2px;
      }

      /* Tip Trà Đá 1 hàng ngang */
      .pqk-tip-box {
        border-radius: 14px; padding: 10px 11px; margin-bottom: 11px; text-align: left;
        background: rgba(255, 255, 255, 0.045); border: 1px solid rgba(251, 191, 36, 0.26);
      }
      .pqk-tip-header {
        display: flex; align-items: center; justify-content: space-between; gap: 6px;
        font-size: 0.8rem; font-weight: 700; color: #fef08a; margin-bottom: 7px;
      }
      .pqk-tip-status { font-size: 0.72rem; font-weight: 600; color: #fda4af; }
      .pqk-tip-row {
        display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px;
      }
      .pqk-tip-chip {
        height: 34px; border-radius: 10px; border: 1px solid rgba(255, 255, 255, 0.18);
        background: rgba(255, 255, 255, 0.06); color: #fff; font-weight: 700; font-size: 0.78rem;
        cursor: pointer; transition: all 0.16s ease; padding: 0 4px; white-space: nowrap;
      }
      .pqk-tip-chip:hover { border-color: rgba(251, 191, 36, 0.5); }
      .pqk-tip-chip.active {
        background: linear-gradient(135deg, #e11d48, #be123c);
        border-color: #fda4af; color: #fff; box-shadow: 0 4px 12px rgba(225, 29, 72, 0.35);
      }

      .pqk-note-box {
        border-radius: 12px; padding: 8px 11px; margin-bottom: 12px; text-align: left;
        background: rgba(244, 63, 94, 0.1); border: 1px solid rgba(251, 113, 133, 0.25);
        font-size: 0.74rem; color: #fecdd3; line-height: 1.42;
      }
      .pqk-sample-warn-card {
        border-radius: 14px; padding: 12px 13px; margin: 10px 0 4px; text-align: left;
        background: rgba(245, 158, 11, 0.14); border: 1px solid rgba(251, 191, 36, 0.45);
        color: #fef3c7; font-size: 0.8rem; line-height: 1.5;
      }
      /* Đồng ý điều khoản trước khi thanh toán */
      .pqk-terms {
        display: flex; align-items: flex-start; gap: 9px; margin-bottom: 12px; padding: 9px 11px;
        border-radius: 12px; text-align: left; cursor: pointer;
        background: rgba(255, 255, 255, 0.045); border: 1px solid rgba(255, 255, 255, 0.16);
        font-size: 0.76rem; color: #e2e8f0; line-height: 1.45;
      }
      .pqk-terms input {
        flex: 0 0 auto; width: 18px; height: 18px; margin: 1px 0 0; cursor: pointer;
        accent-color: #e11d48;
      }
      .pqk-terms a { color: #fde047; font-weight: 700; text-decoration: underline; }
      /* Khung nổi xem chính sách ngay trong trang (không rời trang thiệp) */
      #pqk-policy-overlay {
        position: fixed; inset: 0; z-index: 9996; display: flex; align-items: center; justify-content: center;
        padding: max(10px, env(safe-area-inset-top)) 10px max(10px, env(safe-area-inset-bottom));
        background: rgba(5, 2, 12, 0.78); backdrop-filter: blur(6px);
      }
      #pqk-policy-overlay[hidden] { display: none !important; }
      .pqk-policy-box {
        width: 100%; max-width: 760px; height: 100%; max-height: 900px;
        display: flex; flex-direction: column; overflow: hidden; border-radius: 18px;
        background: #070312; border: 1px solid rgba(255, 255, 255, 0.14);
        box-shadow: 0 20px 60px rgba(0, 0, 0, 0.6);
      }
      .pqk-policy-head {
        display: flex; align-items: center; justify-content: space-between; gap: 8px;
        padding: 9px 10px 9px 14px; border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
      }
      .pqk-policy-title {
        flex: 1; min-width: 0; font-size: 0.86rem; font-weight: 800; color: #fef08a;
        white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
      }
      .pqk-policy-newtab { font-size: 0.72rem; color: #94a3b8; white-space: nowrap; }
      .pqk-policy-close {
        flex: 0 0 auto; padding: 7px 13px; border-radius: 999px; cursor: pointer;
        border: 1px solid rgba(253, 224, 71, 0.6); background: rgba(255, 255, 255, 0.08);
        color: #fff; font-weight: 800; font-size: 0.8rem;
      }
      .pqk-policy-frame { flex: 1; width: 100%; border: 0; background: #070312; }
      .pqk-terms-hint {
        flex: 1; display: flex; align-items: center; justify-content: center; text-align: center;
        font-size: 0.74rem; color: #94a3b8; line-height: 1.35;
      }
      .pqk-plan-actions { display: flex; gap: 8px; }
      .pqk-btn-cancel {
        flex: 0 0 auto; padding: 11px 16px; border-radius: 999px; cursor: pointer;
        border: 1px solid rgba(255, 255, 255, 0.2); background: rgba(255, 255, 255, 0.06);
        color: #e2e8f0; font-weight: 700; font-size: 0.84rem;
      }
      .pqk-btn-pay-now {
        flex: 1; padding: 11px 16px; border-radius: 999px; cursor: pointer;
        border: 1px solid rgba(253, 224, 71, 0.75);
        background: linear-gradient(135deg, #e11d48, #be123c 55%, #d97706);
        color: #fff; font-weight: 800; font-size: 0.88rem;
        box-shadow: 0 8px 22px rgba(225, 29, 72, 0.4);
      }
      .pqk-btn-pay-now:disabled { opacity: 0.65; cursor: wait; }

      /* Waiting & Success */
      .pqk-qr-wrap {
        display: inline-block; padding: 10px; border-radius: 16px; background: #fff;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.45); margin: 4px auto 10px;
      }
      .pqk-qr-wrap img { width: 198px; height: 198px; display: block; object-fit: contain; }
      .pqk-info-table {
        border-radius: 14px; background: rgba(15, 6, 10, 0.7);
        border: 1px solid rgba(251, 191, 36, 0.28); padding: 9px 13px;
        margin-bottom: 10px; font-size: 0.8rem; text-align: left;
      }
      .pqk-info-row {
        display: flex; justify-content: space-between; padding: 4px 0;
        border-bottom: 1px solid rgba(255, 255, 255, 0.06); gap: 8px;
      }
      .pqk-info-row:last-child { border-bottom: none; }
      .pqk-btn-primary, .pqk-btn-secondary {
        display: inline-flex; align-items: center; justify-content: center; gap: 6px;
        padding: 10px 12px; border-radius: 999px; font-weight: 700; font-size: 0.81rem;
        cursor: pointer; border: 1px solid rgba(251, 191, 36, 0.45); transition: all 0.2s ease;
      }
      .pqk-btn-primary {
        background: linear-gradient(135deg, #b91c1c, #dc2626 55%, #d97706);
        color: #fffbeb; border-color: rgba(253, 224, 71, 0.78);
      }
      .pqk-btn-secondary { background: rgba(255, 255, 255, 0.08); color: #fef08a; }
      .pqk-btn-row { display: flex; gap: 8px; margin-bottom: 8px; }
      .pqk-btn-row > * { flex: 1; }
      .pqk-input {
        width: 100%; padding: 9px 11px; border-radius: 11px; box-sizing: border-box;
        border: 1px solid rgba(251, 191, 36, 0.35); background: rgba(15, 6, 10, 0.78);
        color: #fffbeb; font-size: 0.79rem; text-align: center; margin-bottom: 8px;
      }
      .pqk-canvas-wrap {
        margin: 0 auto 10px; max-width: 245px; border-radius: 15px; overflow: hidden;
        border: 1.5px solid rgba(251, 191, 36, 0.5); box-shadow: 0 12px 32px rgba(0, 0, 0, 0.55);
      }
      .pqk-canvas-wrap canvas { width: 100%; height: auto; display: block; }

      /* Post-purchase Edit Box */
      .pqk-edit-link-box {
        margin-top: 10px; padding: 10px 12px; border-radius: 14px; text-align: left;
        background: rgba(16, 185, 129, 0.1); border: 1px dashed rgba(52, 211, 153, 0.5);
      }
      .pqk-edit-link-title { font-size: 0.8rem; font-weight: 800; color: #6ee7b7; margin-bottom: 3px; }
      .pqk-edit-link-desc { font-size: 0.72rem; color: #d1fae5; opacity: 0.9; margin-bottom: 7px; line-height: 1.38; }

      /* Floating Edit Mode Banner */
      #pqk-edit-banner {
        position: fixed; top: max(48px, calc(env(safe-area-inset-top) + 42px)); left: 50%;
        transform: translateX(-50%); z-index: 9980;
        display: inline-flex; align-items: center; gap: 8px; white-space: nowrap;
        padding: 6px 13px; border-radius: 999px;
        background: rgba(6, 78, 59, 0.92); border: 1px solid rgba(110, 231, 183, 0.65);
        color: #ecfdf5; font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
        font-size: 0.75rem; font-weight: 700; box-shadow: 0 8px 24px rgba(0, 0, 0, 0.5);
        backdrop-filter: blur(10px); max-width: calc(100vw - 16px);
      }
      #pqk-edit-banner button {
        padding: 3px 9px; border-radius: 999px; border: 1px solid rgba(253, 224, 71, 0.7);
        background: linear-gradient(135deg, #d97706, #b45309); color: #fff;
        font-size: 0.71rem; font-weight: 800; cursor: pointer;
      }

      @media (max-width: 480px) {
        .pqk-card { padding: 16px 13px; border-radius: 18px; }
        .pqk-plan-item { padding: 8px 10px; gap: 8px; }
        .pqk-plan-name { font-size: 0.83rem; }
        .pqk-plan-price { font-size: 0.84rem; }
        .pqk-plan-desc { font-size: 0.7rem; }
        .pqk-tip-chip { height: 32px; font-size: 0.74rem; }
        #pqk-edit-banner { font-size: 0.69rem; padding: 5px 10px; gap: 6px; }
      }
    `;
    document.head.appendChild(style);

    const wrap = document.createElement('div');
    wrap.id = 'pqk-modal-payment';
    wrap.className = 'pqk-hidden';
    wrap.innerHTML = `
      <div class="pqk-card">
        <button type="button" class="pqk-close" id="pqk-btn-close" aria-label="Đóng">✕</button>

        <!-- BƯỚC 0 (TÙY CHỌN): CẢNH BÁO DÙNG ẢNH MẪU TRƯỚC KHI CHỌN GÓI THANH TOÁN -->
        <div id="pqk-step-sample-warn" style="display:none;">
          <div class="pqk-badge">🖼️ Nhắc Nhở Ảnh Kỷ Niệm</div>
          <h3 class="pqk-title">Bạn chưa tải ảnh riêng</h3>
          <p class="pqk-sub" id="pqk-sample-warn-text">
            Hệ thống đang hiển thị ảnh mẫu minh họa. Hãy tải ảnh kỷ niệm của hai bạn để món quà ý nghĩa hơn nhé!
          </p>
          <div class="pqk-sample-warn-card">
            💡 Nếu tiếp tục, thiệp của bạn sẽ hiển thị bằng <b>ảnh mẫu mặc định</b> (bạn vẫn có thể đổi ảnh sau mua tối đa 3 lần).
          </div>
          <div class="pqk-plan-actions" style="margin-top: 14px;">
            <button type="button" class="pqk-btn-cancel" id="pqk-btn-continue-sample">Tiếp tục →</button>
            <button type="button" class="pqk-btn-pay-now" id="pqk-btn-upload-own-photos">📸 Tải Ảnh Riêng Ngay</button>
          </div>
        </div>

        <!-- BƯỚC 1: CHỌN GÓI THỜI HẠN & TIP TRÀ ĐÁ -->
        <div id="pqk-step-plan" style="display:none;">
          <div class="pqk-badge">🛒 Chọn gói sử dụng</div>
          <h3 class="pqk-title" id="pqk-plan-modal-title">Món Quà 3D Cá Nhân Hóa</h3>
          <p class="pqk-sub">Chọn thời hạn lưu giữ đường link & mã QR phù hợp với dịp tặng quà của bạn</p>

          <div class="pqk-plan-list" id="pqk-plan-list"></div>

          <div class="pqk-tip-box">
            <div class="pqk-tip-header">
              <span>🧊 Tip shop một cốc trà đá</span>
              <span class="pqk-tip-status" id="pqk-tip-status">Chưa chọn (0đ)</span>
            </div>
            <div class="pqk-tip-row">
              <button type="button" class="pqk-tip-chip" data-tip="5000">5k</button>
              <button type="button" class="pqk-tip-chip" data-tip="10000">10k</button>
              <button type="button" class="pqk-tip-chip" data-tip="20000">20k</button>
              <button type="button" class="pqk-tip-chip" data-tip="50000">50k</button>
            </div>
          </div>

          <div class="pqk-note-box">
            ✨ Tặng kèm <b>Link tự chỉnh sửa nội dung & ảnh miễn phí 3 lần</b> ngay sau khi thanh toán (không cần đăng nhập).
          </div>

          <label class="pqk-terms" for="pqk-terms-check">
            <input type="checkbox" id="pqk-terms-check" />
            <span>
              Tôi đã đọc và đồng ý với
              <a href="/dieu-khoan-dich-vu" target="_blank" rel="noopener">Điều khoản dịch vụ</a>,
              <a href="/chinh-sach-bao-mat" target="_blank" rel="noopener">Chính sách bảo mật</a> và
              <a href="/chinh-sach-cung-cap-dich-vu-va-hoan-tien" target="_blank" rel="noopener">Chính sách hoàn tiền</a>.
            </span>
          </label>

          <div class="pqk-plan-actions">
            <button type="button" class="pqk-btn-cancel" id="pqk-btn-cancel-plan">Huỷ</button>
            <div class="pqk-terms-hint" id="pqk-terms-hint">Tick ô đồng ý để hiện nút thanh toán</div>
            <button type="button" class="pqk-btn-pay-now" id="pqk-btn-confirm-plan" style="display:none;">Thanh toán 39.000đ</button>
          </div>
        </div>

        <!-- BƯỚC 2: QUÉT VIETQR -->
        <div id="pqk-step-waiting" style="display:none;">
          <div class="pqk-badge">📲 Thanh Toán Tự Động VietQR</div>
          <h3 class="pqk-title" id="pqk-wait-title">Quét Mã Mở Khóa Thiệp VIP 3D</h3>
          <p class="pqk-sub">Quét mã VietQR bằng bất kỳ App Ngân Hàng nào. Hệ thống tự động mở khóa ngay sau 3 giây khi nhận chuyển khoản!</p>
          <div class="pqk-qr-wrap"><img id="pqk-vietqr-img" src="" alt="VietQR" /></div>
          <button type="button" id="pqk-btn-download-vietqr" class="pqk-btn-secondary" style="width:100%; margin-bottom:10px;">📥 Tải Mã QR Chuyển Tiền</button>
          <div class="pqk-info-table">
            <div class="pqk-info-row"><span style="color:#d6c7b2;">Ngân hàng:</span><strong id="pqk-bank-name">MB</strong></div>
            <div class="pqk-info-row"><span style="color:#d6c7b2;">Chủ tài khoản:</span><strong id="pqk-account-name">---</strong></div>
            <div class="pqk-info-row"><span style="color:#d6c7b2;">Số tài khoản:</span><strong id="pqk-account-no">---</strong></div>
            <div class="pqk-info-row"><span style="color:#d6c7b2;">Số tiền:</span><strong id="pqk-amount-text" style="color:#fde047;">39.000đ</strong></div>
            <div class="pqk-info-row"><span style="color:#d6c7b2;">Nội dung CK (Bắt buộc):</span><strong id="pqk-memo-text" style="color:#fda4af;">---</strong></div>
          </div>
          <div style="display:flex; gap:8px; align-items:center;">
            <button type="button" id="pqk-btn-change-plan" class="pqk-btn-secondary" style="padding:9px 12px; font-size:0.75rem;">← Đổi gói</button>
            <div style="flex:1; padding:9px; border-radius:12px; background:rgba(251,191,36,0.12); border:1px solid rgba(251,191,36,0.35); color:#fde047; font-size:0.78rem; font-weight:700;">
              🔄 Đang chờ xác nhận tự động...
            </div>
          </div>
        </div>

        <!-- BƯỚC 3: THÀNH CÔNG (LINK QUÀ + THIỆP QR + LINK SỬA 3 LẦN) -->
        <div id="pqk-step-success" style="display:none;">
          <div style="font-size:1.85rem; margin-bottom:2px;" id="pqk-success-emoji">🎉</div>
          <h3 class="pqk-title" style="color:#6ee7b7;" id="pqk-success-title">Thiệp 3D Đã Sẵn Sàng!</h3>
          <p class="pqk-sub" id="pqk-success-sub">Tải tấm <b>Thiệp QR</b> bên dưới hoặc sao chép đường link gửi tặng người nhận nhé!</p>
          <div class="pqk-canvas-wrap"><canvas id="pqk-gift-card-canvas" width="600" height="580"></canvas></div>
          <input id="pqk-share-url" type="text" class="pqk-input" readonly />
          <div class="pqk-btn-row">
            <button type="button" id="pqk-btn-copy" class="pqk-btn-primary">📋 Copy Link</button>
            <button type="button" id="pqk-btn-download-card" class="pqk-btn-secondary">📥 Tải Thiệp QR</button>
          </div>
          <div class="pqk-btn-row">
            <button type="button" id="pqk-btn-share" class="pqk-btn-secondary" style="color:#fde047;">📤 Chia Sẻ</button>
            <button type="button" id="pqk-btn-open-share" class="pqk-btn-primary">✨ Mở Xem Ngay</button>
          </div>

          <div class="pqk-edit-link-box" id="pqk-edit-link-box" style="display:none;">
            <div class="pqk-edit-link-title" id="pqk-edit-link-title">✏️ Link tự chỉnh sửa & Mã bảo mật (Còn 3/3 lần)</div>
            <div class="pqk-edit-link-desc">Lưu riêng link hoặc mã bảo mật này để tự sửa tên, lời chúc, đổi ảnh hoặc xóa thiệp khi cần (xem trong mục Quà đã tạo):</div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;background:rgba(15,23,42,0.75);border:1px solid rgba(251,191,36,0.45);border-radius:10px;padding:8px 10px;margin-bottom:8px;">
              <div style="text-align:left;min-width:0;">
                <div style="font-size:0.7rem;color:#cbd5e1;">🔐 Mã bảo mật sửa / xóa thiệp:</div>
                <strong id="pqk-manage-pin" style="font-size:0.96rem;letter-spacing:0.12em;color:#fde047;font-family:monospace;"></strong>
              </div>
              <button type="button" id="pqk-btn-copy-pin" class="pqk-btn-secondary" style="width:auto;padding:6px 12px;font-size:0.74rem;border-color:rgba(251,191,36,0.55);color:#fef08a;flex-shrink:0;">📋 Copy Mã</button>
            </div>
            <input id="pqk-edit-url" type="text" class="pqk-input" readonly style="margin-bottom:7px; border-color:rgba(52,211,153,0.45); color:#a7f3d0;" />
            <div class="pqk-btn-row" style="margin-bottom:0;">
              <button type="button" id="pqk-btn-copy-edit" class="pqk-btn-secondary" style="border-color:rgba(52,211,153,0.5); color:#6ee7b7;">📋 Copy Link Sửa</button>
              <button type="button" id="pqk-btn-open-edit" class="pqk-btn-secondary" style="border-color:rgba(251,191,36,0.5);">✏️ Sửa Nội Dung</button>
            </div>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(wrap);

    const policyOverlay = document.createElement('div');
    policyOverlay.id = 'pqk-policy-overlay';
    policyOverlay.hidden = true;
    policyOverlay.setAttribute('role', 'dialog');
    policyOverlay.setAttribute('aria-modal', 'true');
    policyOverlay.innerHTML = `
      <div class="pqk-policy-box">
        <div class="pqk-policy-head">
          <span class="pqk-policy-title" id="pqk-policy-title">Chính sách</span>
          <a class="pqk-policy-newtab" id="pqk-policy-newtab" href="#" target="_blank" rel="noopener">Mở tab mới ↗</a>
          <button type="button" class="pqk-policy-close" id="pqk-policy-close">✕ Đóng</button>
        </div>
        <iframe class="pqk-policy-frame" id="pqk-policy-frame" title="Nội dung chính sách"></iframe>
      </div>
    `;
    document.body.appendChild(policyOverlay);
    modalInjected = true;

    const closePolicyOverlay = () => {
      policyOverlay.hidden = true;
      document.getElementById('pqk-policy-frame').src = 'about:blank';
    };
    document.getElementById('pqk-policy-close').addEventListener('click', closePolicyOverlay);
    policyOverlay.addEventListener('click', (e) => {
      if (e.target === policyOverlay) closePolicyOverlay();
    });

    // Mở 3 link chính sách trong khung nổi để khách không rời trang (trình duyệt trong app
    // TikTok/Facebook/Zalo có thể bỏ qua target="_blank" và làm mất dữ liệu đã nhập).
    // Lỗi bất ngờ thì để link chạy mặc định (mở tab mới).
    wrap.querySelectorAll('.pqk-terms a').forEach((link) => {
      link.addEventListener('click', (e) => {
        try {
          const href = link.getAttribute('href');
          const frame = document.getElementById('pqk-policy-frame');
          const newTab = document.getElementById('pqk-policy-newtab');
          frame.src = `${href}${href.includes('?') ? '&' : '?'}embed=1`;
          newTab.href = href;
          document.getElementById('pqk-policy-title').textContent = link.textContent.trim();
          policyOverlay.hidden = false;
          e.preventDefault();
          e.stopPropagation();
        } catch (_) {}
      });
    });

    const closeAll = () => {
      if (pendingPlanResolver) {
        const resolve = pendingPlanResolver;
        pendingPlanResolver = null;
        resolve(null);
      }
      if (activeConfig) clearPendingOrder(activeConfig.templateId);
      if (pollTimer) {
        clearInterval(pollTimer);
        pollTimer = null;
      }
      wrap.classList.add('pqk-hidden');
    };

    document.getElementById('pqk-btn-close').addEventListener('click', closeAll);
    document.getElementById('pqk-btn-cancel-plan').addEventListener('click', closeAll);
    document.getElementById('pqk-btn-upload-own-photos').addEventListener('click', () => {
      const cb =
        typeof activeSampleUploadCb === 'function'
          ? activeSampleUploadCb
          : activeConfig && typeof activeConfig.onUploadPhotos === 'function'
            ? activeConfig.onUploadPhotos
            : null;
      closeAll();
      if (cb) cb();
    });
    document.getElementById('pqk-btn-continue-sample').addEventListener('click', () => {
      showOnlyModalStep('pqk-step-plan');
      refreshPlanSelectorUI();
    });

    // Chuyển lại sang chọn gói nếu khách bấm "← Đổi gói" ở màn VietQR
    document.getElementById('pqk-btn-change-plan').addEventListener('click', () => {
      if (pollTimer) {
        clearInterval(pollTimer);
        pollTimer = null;
      }
      if (activeConfig) {
        clearPendingOrder(activeConfig.templateId);
        openPlanSelectorStep(activeConfig, null);
      }
    });

    // Chọn mức Tip trà đá
    wrap.querySelectorAll('.pqk-tip-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        const mode = chip.getAttribute('data-tip');
        selectedTipMode = selectedTipMode === mode ? 'none' : mode;
        refreshPlanSelectorUI();
      });
    });

    document.getElementById('pqk-terms-check').addEventListener('change', syncTermsConsentUI);

    document.getElementById('pqk-btn-confirm-plan').addEventListener('click', async () => {
      if (!activeConfig || !isTermsAccepted()) return;
      const btn = document.getElementById('pqk-btn-confirm-plan');
      btn.disabled = true;
      btn.textContent = '⏳ Đang tạo mã VietQR...';
      try {
        const snap = await submitOrderToServer(activeConfig, selectedPlanId, getSelectedTipAmount());
        if (pendingPlanResolver) {
          const resolve = pendingPlanResolver;
          pendingPlanResolver = null;
          resolve(snap);
        }
      } catch (err) {
        alert(err.message || 'Không thể khởi tạo mã VietQR. Vui lòng thử lại!');
      } finally {
        btn.disabled = false;
        refreshPlanSelectorUI();
      }
    });

    document.getElementById('pqk-btn-download-vietqr').addEventListener('click', () => {
      const src = document.getElementById('pqk-vietqr-img').src;
      if (src) downloadBlobImage(src, `VietQR-${activeOrderCode || 'Gift'}.png`);
    });

    document.getElementById('pqk-btn-copy').addEventListener('click', async () => {
      const btn = document.getElementById('pqk-btn-copy');
      try {
        await navigator.clipboard.writeText(document.getElementById('pqk-share-url').value);
        btn.textContent = 'Đã chép ✓';
        setTimeout(() => { btn.textContent = '📋 Copy Link'; }, 2000);
      } catch (_) {}
    });

    document.getElementById('pqk-btn-copy-pin').addEventListener('click', async () => {
      const btn = document.getElementById('pqk-btn-copy-pin');
      const pin = (document.getElementById('pqk-manage-pin').textContent || '').trim();
      if (!pin) return;
      try {
        await navigator.clipboard.writeText(pin);
        btn.textContent = 'Đã chép ✓';
        setTimeout(() => { btn.textContent = '📋 Copy Mã'; }, 2000);
      } catch (_) {}
    });

    document.getElementById('pqk-btn-copy-edit').addEventListener('click', async () => {
      const btn = document.getElementById('pqk-btn-copy-edit');
      try {
        await navigator.clipboard.writeText(document.getElementById('pqk-edit-url').value);
        btn.textContent = 'Đã chép Link Sửa ✓';
        setTimeout(() => { btn.textContent = '📋 Copy Link Sửa'; }, 2200);
      } catch (_) {}
    });

    document.getElementById('pqk-btn-open-edit').addEventListener('click', () => {
      const u = document.getElementById('pqk-edit-url').value;
      if (u) window.location.href = u;
    });

    document.getElementById('pqk-btn-download-card').addEventListener('click', async () => {
      const c = document.getElementById('pqk-gift-card-canvas');
      await downloadBlobImage(c.toDataURL('image/png'), `Thiep-QR-${activeOrderCode || 'VIP'}.png`);
    });

    // Chia sẻ thiệp QR + link qua menu chia sẻ của máy (Zalo, Messenger...); máy không hỗ trợ thì chép link
    document.getElementById('pqk-btn-share').addEventListener('click', async () => {
      const btn = document.getElementById('pqk-btn-share');
      const shareUrl = document.getElementById('pqk-share-url').value;
      const data = { title: 'Món quà 3D dành cho bạn', text: '🎁 Mở món quà 3D dành cho bạn:', url: shareUrl };
      try {
        if (navigator.share) {
          const c = document.getElementById('pqk-gift-card-canvas');
          const blob = await new Promise((resolve) => c.toBlob(resolve, 'image/png'));
          const file = blob ? new File([blob], `Thiep-QR-${activeOrderCode || 'Gift'}.png`, { type: 'image/png' }) : null;
          if (file && navigator.canShare && navigator.canShare({ files: [file] })) data.files = [file];
          await navigator.share(data);
          return;
        }
        await navigator.clipboard.writeText(shareUrl);
        btn.textContent = 'Đã chép link ✓';
        setTimeout(() => { btn.textContent = '📤 Chia Sẻ'; }, 2000);
      } catch (_) {}
    });

    const recheck = () => {
      if (activeOrderCode && !wrap.classList.contains('pqk-hidden')) {
        const waitEl = document.getElementById('pqk-step-waiting');
        if (waitEl && waitEl.style.display !== 'none') {
          checkActiveOrderOnce();
        }
      }
    };
    window.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') recheck(); });
    window.addEventListener('focus', recheck);
  }

  function showOnlyModalStep(stepId) {
    ['pqk-step-sample-warn', 'pqk-step-plan', 'pqk-step-waiting', 'pqk-step-success'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.style.display = id === stepId ? 'block' : 'none';
    });
  }

  function isTermsAccepted() {
    const check = document.getElementById('pqk-terms-check');
    return Boolean(check && check.checked);
  }

  // Chỉ hiện nút thanh toán khi khách đã tick đồng ý điều khoản
  function syncTermsConsentUI() {
    const accepted = isTermsAccepted();
    const confirmBtn = document.getElementById('pqk-btn-confirm-plan');
    const hint = document.getElementById('pqk-terms-hint');
    if (confirmBtn) confirmBtn.style.display = accepted ? '' : 'none';
    if (hint) hint.style.display = accepted ? 'none' : '';
  }

  // Mỗi lần mở bước chọn gói đều bỏ tick, bắt khách xác nhận lại (không ghi nhớ)
  function resetTermsConsent() {
    const check = document.getElementById('pqk-terms-check');
    if (check) check.checked = false;
    syncTermsConsentUI();
  }

  function refreshPlanSelectorUI() {
    const listEl = document.getElementById('pqk-plan-list');
    if (!listEl) return;

    listEl.innerHTML = PLANS.map((p) => {
      const price = currentBasePrice + p.addon;
      const isAct = p.id === selectedPlanId;
      return `
        <div class="pqk-plan-item ${isAct ? 'active' : ''}" data-plan-id="${p.id}">
          ${p.popular ? '<span class="pqk-pop-tag">Phổ biến</span>' : ''}
          <div class="pqk-radio"></div>
          <div class="pqk-plan-main">
            <div class="pqk-plan-head">
              <span class="pqk-plan-name">${p.title}</span>
              <span class="pqk-plan-price">${formatVnd(price)}</span>
            </div>
            <div class="pqk-plan-desc">${p.desc}</div>
          </div>
        </div>
      `;
    }).join('');

    listEl.querySelectorAll('.pqk-plan-item').forEach((item) => {
      item.addEventListener('click', () => {
        selectedPlanId = item.getAttribute('data-plan-id') || '1m';
        refreshPlanSelectorUI();
      });
    });

    const modal = document.getElementById('pqk-modal-payment');
    modal.querySelectorAll('.pqk-tip-chip').forEach((chip) => {
      chip.classList.toggle('active', chip.getAttribute('data-tip') === selectedTipMode);
    });

    const tipAmt = getSelectedTipAmount();
    const tipStatus = document.getElementById('pqk-tip-status');
    tipStatus.textContent = tipAmt > 0 ? `+${formatVnd(tipAmt)} (Cảm ơn bạn ❤️)` : 'Không tip (0đ)';

    const confirmBtn = document.getElementById('pqk-btn-confirm-plan');
    if (confirmBtn && !confirmBtn.disabled) {
      confirmBtn.textContent = `Thanh toán ${formatVnd(getSelectedTotalAmount())}`;
    }
  }

  function resolveSamplePhotoGate(cfg) {
    if (typeof cfg.usesSamplePhotos === 'boolean') {
      return {
        shouldWarn: Boolean(cfg.usesSamplePhotos && !cfg.hasCustomPhotos && !editSession.active),
        notice: cfg.samplePhotoNotice || null,
        onUpload: typeof cfg.onUploadPhotos === 'function' ? cfg.onUploadPhotos : null
      };
    }

    if (editSession.active) {
      return { shouldWarn: false, notice: null, onUpload: null };
    }

    const fileInput = document.querySelector(
      '#modal-customize input[type="file"], #modal-creator input[type="file"], #modal-create-gift input[type="file"], form input[type="file"]'
    );
    if (!fileInput) {
      return { shouldWarn: false, notice: null, onUpload: null };
    }

    const payload = (cfg && cfg.payload) || {};
    const userDidUpload = Boolean(typeof window !== 'undefined' && window.__userUploadedPhoto);
    const isUploadedUrl = (val) => {
      if (typeof val !== 'string') return false;
      const s = val.trim();
      if (!s || s.includes('sample-photos')) return false;
      if (/\/storage\/v1\/object\//i.test(s) || /supabase\.co\/storage\//i.test(s)) return true;
      return userDidUpload && (/^data:image\//i.test(s) || /^blob:/i.test(s));
    };
    const isPlainPhotoObj = (item) =>
      item && typeof item === 'object' && isUploadedUrl(item.url || item.dataUrl || item.src);

    let hasOwn = false;
    if (Array.isArray(payload.photos)) {
      hasOwn = payload.photos.some((p) => isUploadedUrl(p) || isPlainPhotoObj(p));
    }
    if (!hasOwn) {
      for (const k of ['photo', 'moonPhoto', 'framePhoto', 'photoDataUrl', 'image', 'coverPhoto']) {
        if (isUploadedUrl(payload[k])) {
          hasOwn = true;
          break;
        }
      }
    }

    const defaultOnUpload = () => {
      const custBtn =
        document.getElementById('btn-open-customize') ||
        document.getElementById('btn-customize') ||
        document.getElementById('btn-open-creator') ||
        document.getElementById('btn-open-creator-modal');
      if (custBtn) custBtn.click();
      setTimeout(() => {
        const targetEl =
          (fileInput.id && document.querySelector(`label[for="${fileInput.id}"]`)) ||
          fileInput.closest('.form-group, .form-field, .photo-multi-box') ||
          fileInput;
        if (targetEl && typeof targetEl.scrollIntoView === 'function') {
          targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 90);
    };

    return {
      shouldWarn: !hasOwn,
      notice:
        cfg.samplePhotoNotice ||
        'Hệ thống đang dùng ảnh/họa tiết minh họa mặc định. Hãy tải ảnh kỷ niệm riêng của bạn để món quà ý nghĩa hơn nhé!',
      onUpload: typeof cfg.onUploadPhotos === 'function' ? cfg.onUploadPhotos : defaultOnUpload
    };
  }

  function openPlanSelectorStep(cfg, resolver) {
    ensureModalInjected();
    activeConfig = cfg;
    if (resolver) pendingPlanResolver = resolver;
    currentBasePrice = resolveTemplateBasePrice(cfg.templateId, cfg.defaultAmount);
    document.getElementById('pqk-plan-modal-title').textContent =
      cfg.occasion || cfg.cardTitle || 'VIP - Món Quà Kỷ Niệm, Tình Yêu, Sinh Nhật';

    resetTermsConsent();

    trackFunnel('checkout');

    const gate = resolveSamplePhotoGate(cfg);
    activeSampleUploadCb = gate.onUpload;

    const warnText = document.getElementById('pqk-sample-warn-text');
    const warnBtn = document.getElementById('pqk-btn-upload-own-photos');
    if (gate.shouldWarn) {
      if (warnText) {
        warnText.innerHTML =
          gate.notice ||
          'Hệ thống đang hiển thị ảnh mẫu minh họa. Hãy tải ảnh kỷ niệm của hai bạn để món quà ý nghĩa hơn nhé!';
      }
      if (warnBtn) {
        warnBtn.style.display = typeof gate.onUpload === 'function' ? 'inline-flex' : 'none';
      }
      showOnlyModalStep('pqk-step-sample-warn');
    } else {
      showOnlyModalStep('pqk-step-plan');
      refreshPlanSelectorUI();
    }
    document.getElementById('pqk-modal-payment').classList.remove('pqk-hidden');
  }

  async function submitOrderToServer(opts, planId, tipAmount) {
    const res = await fetch('/api/create-order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        templateId: opts.templateId,
        templateType: opts.templateType,
        senderName: opts.senderName,
        receiverName: opts.receiverName,
        occasion: opts.occasion,
        message: opts.message,
        planId,
        tipAmount,
        termsAccepted: isTermsAccepted(),
        payload: opts.payload || {}
      })
    });
    const data = await res.json();
    if (!res.ok || !data.orderCode || !data.qrUrl) {
      throw new Error(data.error || 'Tạo đơn thất bại');
    }

    trackFunnel('order');

    const enginePath = data.enginePath || window.location.pathname;
    const orderSnap = {
      ...data,
      enginePath,
      senderName: opts.senderName,
      receiverName: opts.receiverName,
      occasion: opts.occasion
    };

    savePendingOrder(opts.templateId, orderSnap);
    saveGiftToLocalHistory({
      orderCode: data.orderCode,
      templateId: opts.templateId,
      enginePath,
      receiverName: opts.receiverName || 'Người Thương',
      senderName: opts.senderName || 'Bạn',
      occasion: opts.occasion || 'Món Quà 3D',
      editToken: data.editToken || '',
      editsRemaining: typeof data.editsRemaining === 'number' ? data.editsRemaining : 3,
      status: 'PENDING'
    });

    showWaitingModal(orderSnap, opts);
    if (pollTimer) clearInterval(pollTimer);
    pollTimer = setInterval(checkActiveOrderOnce, 2800);
    checkActiveOrderOnce();
    return orderSnap;
  }

  function showWaitingModal(orderData, cfg) {
    ensureModalInjected();
    activeConfig = cfg;
    activeOrderCode = orderData.orderCode;
    activeEditToken = orderData.editToken || activeEditToken || '';
    activeEnginePath = orderData.enginePath || window.location.pathname;

    document.getElementById('pqk-wait-title').textContent = cfg.waitTitle || 'Quét Mã Mở Khóa Thiệp VIP 3D';
    showOnlyModalStep('pqk-step-waiting');
    document.getElementById('pqk-vietqr-img').src = orderData.qrUrl || '';
    document.getElementById('pqk-bank-name').textContent = orderData.bankId || 'MB';
    document.getElementById('pqk-account-name').textContent = orderData.accountName || '---';
    document.getElementById('pqk-account-no').textContent = orderData.accountNo || '---';
    document.getElementById('pqk-amount-text').textContent = formatVnd(orderData.amount || cfg.defaultAmount || 39000);
    document.getElementById('pqk-memo-text').textContent = orderData.orderCode || '---';
    document.getElementById('pqk-modal-payment').classList.remove('pqk-hidden');
  }

  function showSuccessStep(orderCode, customOptions = {}) {
    ensureModalInjected();
    const cfg = activeConfig || {};
    if (cfg.templateId) clearPendingOrder(cfg.templateId);
    if (pollTimer) {
      clearInterval(pollTimer);
      pollTimer = null;
    }

    showOnlyModalStep('pqk-step-success');
    document.getElementById('pqk-success-emoji').textContent = customOptions.emoji || cfg.emoji || '🎉';
    document.getElementById('pqk-success-title').textContent =
      customOptions.title || cfg.successTitle || 'Thiệp 3D Đã Sẵn Sàng!';
    document.getElementById('pqk-success-sub').innerHTML =
      customOptions.subtitleHtml ||
      'Tải tấm <b>Thiệp QR</b> bên dưới hoặc sao chép đường link gửi tặng người nhận nhé!';

    // Link gửi khách nhận: giữ nguyên sạch sẽ (/q/LOVE...), KHÔNG hiển thị gói hay hạn dùng
    const shareUrl = `${window.location.origin}/q/${encodeURIComponent(orderCode)}`;
    document.getElementById('pqk-share-url').value = shareUrl;
    document.getElementById('pqk-btn-open-share').onclick = () => {
      window.location.href = shareUrl;
    };

    renderGiftQrCard(document.getElementById('pqk-gift-card-canvas'), {
      shareUrl,
      cardTitle: cfg.cardTitle,
      receiver: cfg.receiverName,
      gradientStops: cfg.gradientStops
    });

    const editTokenToUse = customOptions.editToken || activeEditToken || '';
    const editsLeft =
      typeof customOptions.editsRemaining === 'number' ? customOptions.editsRemaining : 3;
    const editBox = document.getElementById('pqk-edit-link-box');

    if (editTokenToUse) {
      const editUrl = buildEditUrl(orderCode, editTokenToUse, activeEnginePath || window.location.pathname);
      document.getElementById('pqk-edit-link-title').textContent =
        `✏️ Link tự chỉnh sửa & Mã bảo mật (Còn ${editsLeft}/3 lần)`;
      document.getElementById('pqk-manage-pin').textContent = editTokenToUse;
      document.getElementById('pqk-edit-url').value = editUrl;
      editBox.style.display = 'block';

      saveGiftToLocalHistory({
        orderCode,
        editToken: editTokenToUse,
        editsRemaining: editsLeft,
        enginePath: activeEnginePath || window.location.pathname,
        receiverName: cfg.receiverName || '',
        occasion: cfg.occasion || '',
        status: 'PAID'
      });
    } else {
      editBox.style.display = 'none';
    }

    document.getElementById('pqk-modal-payment').classList.remove('pqk-hidden');
  }

  async function checkActiveOrderOnce() {
    if (!activeOrderCode) return;
    try {
      const res = await fetch(`/api/check-order?code=${encodeURIComponent(activeOrderCode)}`);
      const data = await res.json();
      if (res.ok && data && data.status === 'PAID') {
        showSuccessStep(activeOrderCode, { editToken: activeEditToken, editsRemaining: 3 });
      }
    } catch (_) {}
  }

  // ==================== 5. POST-PURCHASE EDIT SESSION (?id=LOVE...&edit_token=...) ====================
  function findCustomizeTriggerButton() {
    const selectors = [
      '#btn-open-customize',
      '#btn-customize',
      '#btn-open-creator',
      '#btn-open-creator-modal',
      '#btn-open-settings',
      '#btn-edit',
      '[data-action="customize"]',
      '.dock-btn:not(.primary):not([id*="pay"]):not([id*="wish"]):not([id*="letter"])'
    ];
    for (const sel of selectors) {
      const el = document.querySelector(sel);
      if (el && /tùy chỉnh|sửa|tạo|ảnh|thông tin/i.test(el.textContent || '')) return el;
    }
    const allBtns = Array.from(document.querySelectorAll('button'));
    return allBtns.find((b) => /tùy chỉnh|chỉnh sửa/i.test(b.textContent || '')) || null;
  }

  function restoreCreatorControlsForEdit() {
    if (!editSession.active || !editSession.verified) return;
    document.documentElement.classList.remove('viewer-mode');
    if (document.body) document.body.classList.remove('viewer-mode');

    document.querySelectorAll('.creator-only, [data-creator-only]').forEach((el) => {
      const id = el.id || '';
      const cls = el.className || '';
      const isModal =
        /modal/i.test(id) ||
        (typeof cls === 'string' && /modal-backdrop|modal-overlay|creator-modal/.test(cls));
      if (!isModal) {
        if (el.style.display === 'none') el.style.removeProperty('display');
        el.classList.remove('hidden');
      }
    });

    // Cập nhật chữ trên nút thanh toán chính thành "Lưu Chỉnh Sửa"
    const paySelectors = [
      '#btn-open-payment',
      '#btn-create-gift',
      '#btn-pay',
      '#btn-proceed-payment',
      '#btn-proceed-pay',
      '#btn-create-order',
      '#btn-submit-creator',
      '#btn-submit-modal',
      '#btn-submit-order',
      '.cta-create',
      '.primary-cta:not(#btn-enter-gift)'
    ];
    paySelectors.forEach((sel) => {
      document.querySelectorAll(sel).forEach((btn) => {
        if (btn.closest('#pqk-modal-payment')) return;
        const isInsideCreatorModal = Boolean(btn.closest('.modal-backdrop, .modal-overlay, [id*="modal"]'));
        btn.innerHTML = isInsideCreatorModal
          ? `💾 Lưu Chỉnh Sửa (${editSession.editsRemaining}/${editSession.maxEdits})`
          : `💾 Lưu Sửa (${editSession.editsRemaining}/${editSession.maxEdits})`;
      });
    });

    mountOrUpdateEditBanner();
  }

  function mountOrUpdateEditBanner() {
    if (!editSession.active || !editSession.verified || !document.body) return;
    let banner = document.getElementById('pqk-edit-banner');
    if (!banner) {
      ensureModalInjected();
      banner = document.createElement('div');
      banner.id = 'pqk-edit-banner';
      document.body.appendChild(banner);
    }

    const left = editSession.editsRemaining;
    const max = editSession.maxEdits;
    banner.innerHTML = `
      <span>✏️ Sửa đơn <b>${editSession.orderCode}</b> • Còn <b>${left}/${max}</b> lần</span>
      ${left > 0 ? '<button type="button" id="pqk-banner-open-form">🎨 Sửa ngay</button>' : ''}
    `;

    const openBtn = document.getElementById('pqk-banner-open-form');
    if (openBtn) {
      openBtn.onclick = () => {
        const trigger =
          findCustomizeTriggerButton() ||
          document.querySelector('#btn-open-creator, #btn-open-creator-modal, #btn-open-customize, #btn-customize, #btn-open-settings');
        if (trigger) trigger.click();
      };
    }
  }

  const UNAVAILABLE_TEXT = {
    expired: ['⏳', 'Đường link món quà đã hết thời hạn lưu trữ', 'Món quà 3D này đã kết thúc chu kỳ lưu giữ trực tuyến. Bạn có thể quay về trang chủ để tạo món quà mới nhé!'],
    deleted: ['🧹', 'Thiệp này đã được xóa', 'Chủ sở hữu đã yêu cầu xóa nội dung món quà này.'],
    missing: ['🔍', 'Không tìm thấy món quà', 'Bạn kiểm tra lại đường link hoặc mã QR nhé!']
  };

  // Link không còn quà để mở: trả về lý do, hoặc '' nếu đơn vẫn dùng được / lỗi tạm thời
  function getUnavailableKind(res, data) {
    if (data && data.status === 'EXPIRED') return 'expired';
    if (data && data.status === 'DELETED') return 'deleted';
    return res.status === 404 ? 'missing' : '';
  }

  function showUnavailableOverlay(kind) {
    const [icon, title, desc] = UNAVAILABLE_TEXT[kind];
    if (document.getElementById('pqk-expired-overlay')) return;
    const div = document.createElement('div');
    div.id = 'pqk-expired-overlay';
    div.style.cssText =
      'position:fixed;inset:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;text-align:center;background:radial-gradient(circle at 50% 40%,#3b0d16 0%,#140508 65%,#070204 100%);color:#fffbeb;font-family:"Plus Jakarta Sans",sans-serif;';
    div.innerHTML = `
      <div style="font-size:3.2rem;margin-bottom:12px;">${icon}</div>
      <h2 style="font-size:1.45rem;color:#fef08a;margin:0 0 10px;">${title}</h2>
      <p style="font-size:0.92rem;color:#fde68a;opacity:0.88;max-width:420px;margin:0 0 22px;line-height:1.55;">
        ${desc}
      </p>
      <a href="/" style="padding:12px 24px;border-radius:999px;background:linear-gradient(135deg,#b91c1c,#dc2626 55%,#d97706);border:1.5px solid #fde047;color:#fffbeb;text-decoration:none;font-weight:700;font-size:0.9rem;">✨ Về Kho Mẫu Quà Tặng 3D</a>
    `;
    (document.body || document.documentElement).appendChild(div);
  }

  async function bootstrapUrlOrderAndEditCheck() {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (params.get('preview') === '1') return;

    const orderCode = (params.get('id') || '').trim().toUpperCase();
    const editToken = (params.get('edit_token') || '').trim();
    if (!orderCode) return;

    try {
      const qs = editToken
        ? `?code=${encodeURIComponent(orderCode)}&edit_token=${encodeURIComponent(editToken)}`
        : `?code=${encodeURIComponent(orderCode)}`;
      const res = await fetch(`/api/check-order${qs}`);
      const data = await res.json();

      const unavailable = getUnavailableKind(res, data);
      if (unavailable) {
        if (document.body) showUnavailableOverlay(unavailable);
        else window.addEventListener('DOMContentLoaded', () => showUnavailableOverlay(unavailable));
        return;
      }

      if (editToken) {
        if (res.ok && data && data.canEdit) {
          editSession = {
            active: true,
            verified: true,
            orderCode,
            editToken,
            editsRemaining: typeof data.editsRemaining === 'number' ? data.editsRemaining : 3,
            maxEdits: data.maxEdits || 3
          };
          activeOrderCode = orderCode;
          activeEditToken = editToken;
          activeEnginePath = window.location.pathname;

          const runRestore = () => {
            restoreCreatorControlsForEdit();
            setTimeout(restoreCreatorControlsForEdit, 400);
            setTimeout(restoreCreatorControlsForEdit, 1100);
            setTimeout(restoreCreatorControlsForEdit, 2400);
          };
          if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', runRestore);
          } else {
            runRestore();
          }
        } else {
          // Token sai -> khóa về chế độ người nhận
          applyRecipientUI();
        }
      }
    } catch (_) {}
  }

  async function saveOrderEditAndShowResult(opts) {
    if (editSession.editsRemaining <= 0) {
      alert(`Đơn ${editSession.orderCode} đã dùng hết ${editSession.maxEdits}/${editSession.maxEdits} lượt chỉnh sửa miễn phí.`);
      return null;
    }

    const res = await fetch('/api/update-order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        orderCode: editSession.orderCode,
        editToken: editSession.editToken,
        senderName: opts.senderName,
        receiverName: opts.receiverName,
        occasion: opts.occasion,
        message: opts.message,
        payload: opts.payload || {}
      })
    });

    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.error || 'Không thể lưu chỉnh sửa.');
    }

    editSession.editsRemaining =
      typeof data.editsRemaining === 'number' ? data.editsRemaining : Math.max(0, editSession.editsRemaining - 1);
    activeConfig = opts;
    restoreCreatorControlsForEdit();
    setTimeout(restoreCreatorControlsForEdit, 80);

    showSuccessStep(editSession.orderCode, {
      emoji: '✅',
      title: 'Đã Lưu Chỉnh Sửa Thành Công!',
      subtitleHtml: `Link & Mã QR gửi người nhận <b>giữ nguyên không đổi</b> và đã cập nhật nội dung mới! (Còn <b>${editSession.editsRemaining}/${editSession.maxEdits}</b> lần sửa)`,
      editToken: editSession.editToken,
      editsRemaining: editSession.editsRemaining
    });

    return data;
  }

  // ==================== 6. PUBLIC ENTRY POINTS ====================
  // Đổi tên trường kiểu cũ (sender/receiver/customData) sang tên chuẩn để không mất dữ liệu đơn.
  function normalizeOrderOptions(opts) {
    const out = { ...opts };
    const legacy = [];
    if (out.senderName === undefined && out.sender !== undefined) { out.senderName = out.sender; legacy.push('sender'); }
    if (out.receiverName === undefined && out.receiver !== undefined) { out.receiverName = out.receiver; legacy.push('receiver'); }
    if (out.payload === undefined && out.customData !== undefined) { out.payload = out.customData; legacy.push('customData'); }
    if (legacy.length) {
      console.warn('[PaymentQrKit] createOrderAndPay nhận trường cũ: ' + legacy.join(', ') + '. Hãy dùng senderName / receiverName / payload.');
    }
    return out;
  }

  async function createOrderAndPay(rawOpts = {}) {
    const opts = normalizeOrderOptions(rawOpts);
    if (editSession.active && editSession.verified) {
      return await saveOrderEditAndShowResult(opts);
    }

    return await new Promise((resolve) => {
      openPlanSelectorStep(opts, resolve);
    });
  }

  function restorePendingIfAny(cfg = {}) {
    if (editSession.active) return false;
    const params = new URLSearchParams(window.location.search);
    if (params.get('id') || params.has('preview')) return false;

    const snap = loadPendingOrder(cfg.templateId);
    if (!snap || !snap.orderCode) return false;
    showWaitingModal(snap, { ...cfg, ...snap });
    if (pollTimer) clearInterval(pollTimer);
    pollTimer = setInterval(checkActiveOrderOnce, 2800);
    checkActiveOrderOnce();
    return true;
  }

  // ==================== 7. SHARED PHOTO UPLOAD, COMPRESSION & INIT ====================
  function compressCanvasSmart(canvas, quality = 0.78) {
    if (!canvas || typeof canvas.toDataURL !== 'function') return '';
    try {
      const webpUrl = canvas.toDataURL('image/webp', quality);
      if (typeof webpUrl === 'string' && webpUrl.startsWith('data:image/webp')) {
        return webpUrl;
      }
    } catch (_) {}
    return canvas.toDataURL('image/jpeg', quality);
  }

  if (!global.compressCanvasSmart) {
    global.compressCanvasSmart = compressCanvasSmart;
  }

  function drawScaledCanvas(source, tw, th) {
    const cvs = document.createElement('canvas');
    cvs.width = tw;
    cvs.height = th;
    cvs.getContext('2d').drawImage(source, 0, 0, tw, th);
    return cvs;
  }

  // Canvas trống (toàn điểm trong suốt hoặc toàn đen) = trình duyệt vẽ ảnh thất bại
  function isCanvasBlank(cvs) {
    try {
      const data = cvs.getContext('2d').getImageData(0, 0, cvs.width, cvs.height).data;
      let allClear = true;
      let allBlack = true;
      for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3] !== 0) allClear = false;
        if (data[i] || data[i + 1] || data[i + 2]) allBlack = false;
        if (!allClear && !allBlack) return false;
      }
      return true;
    } catch (_) {
      return false;
    }
  }

  function compressImageFile(file, maxSide = 720, quality = 0.78) {
    return new Promise((resolve) => {
      if (!file) return resolve('');
      // Dùng object URL thay vì data URL để không giữ chuỗi base64 khổng lồ của ảnh camera trong bộ nhớ
      const objUrl = URL.createObjectURL(file);
      const img = new Image();
      img.onload = async () => {
        URL.revokeObjectURL(objUrl);
        let tw = img.width;
        let th = img.height;
        const cap = Math.min(720, maxSide || 720);
        if (tw > cap || th > cap) {
          if (tw >= th) {
            th = Math.round((th * cap) / tw);
            tw = cap;
          } else {
            tw = Math.round((tw * cap) / th);
            th = cap;
          }
        }
        let cvs = drawScaledCanvas(img, tw, th);
        // Ảnh camera Android độ phân giải lớn có thể vẽ ra canvas trống: giải mã thu nhỏ sẵn rồi vẽ lại
        if (isCanvasBlank(cvs) && typeof createImageBitmap === 'function') {
          try {
            const bmp = await createImageBitmap(file, {
              imageOrientation: 'from-image',
              resizeWidth: tw,
              resizeHeight: th,
              resizeQuality: 'high'
            });
            cvs = drawScaledCanvas(bmp, tw, th);
            if (bmp.close) bmp.close();
          } catch (_) {}
        }
        resolve(isCanvasBlank(cvs) ? '' : compressCanvasSmart(cvs, quality));
      };
      img.onerror = () => {
        URL.revokeObjectURL(objUrl);
        resolve('');
      };
      img.src = objUrl;
    });
  }

  function bindPhotoUploader(inputEl, opts = {}) {
    if (!inputEl) return;
    const maxCount = opts.maxCount || 6;
    const maxSide = Math.min(720, opts.maxSide || 720);
    const quality = typeof opts.quality === 'number' ? Math.min(0.8, opts.quality) : 0.78;

    inputEl.addEventListener('change', (e) => {
      const currentList = typeof opts.getList === 'function' ? opts.getList() : [];
      const files = Array.from(e.target.files || []).slice(0, Math.max(0, maxCount - currentList.length));
      files.forEach((file) => {
        compressImageFile(file, maxSide, quality).then((dataUrl) => {
          if (dataUrl && typeof opts.onPhotoReady === 'function') opts.onPhotoReady(dataUrl);
        });
      });
      e.target.value = '';
    });
  }

  function applyRecipientUI() {
    const hasEditToken = /[?&]edit_token=([^&]+)/.test(window.location.search);
    if (hasEditToken && editSession.verified) return;
    if (document.documentElement) document.documentElement.classList.add('viewer-mode');
    if (document.body) document.body.classList.add('viewer-mode');
    document.querySelectorAll('.creator-only, [data-creator-only]').forEach((el) => {
      el.style.display = 'none';
    });
  }

  async function init(options = {}) {
    const params = new URLSearchParams(window.location.search);
    const tplId = params.get('tpl') || options.templateId || 'custom_template';
    const orderId = params.get('id');
    const editToken = (params.get('edit_token') || '').trim();

    if (orderId) {
      try {
        const qs = editToken
          ? `?code=${encodeURIComponent(orderId)}&edit_token=${encodeURIComponent(editToken)}`
          : `?code=${encodeURIComponent(orderId)}`;
        const res = await fetch(`/api/check-order${qs}`);
        const data = await res.json();
        const unavailable = getUnavailableKind(res, data);
        if (unavailable) {
          showUnavailableOverlay(unavailable);
          return { mode: 'expired' };
        }
        if (res.ok && data.status === 'PAID' && data.order) {
          if (editToken && data.canEdit) {
            editSession = {
              active: true,
              verified: true,
              orderCode: orderId.toUpperCase(),
              editToken,
              editsRemaining: typeof data.editsRemaining === 'number' ? data.editsRemaining : 3,
              maxEdits: data.maxEdits || 3
            };
            activeOrderCode = orderId.toUpperCase();
            activeEditToken = editToken;
            activeEnginePath = window.location.pathname;
            if (typeof options.onGiftLoaded === 'function') {
              await options.onGiftLoaded(data.order);
            }
            restoreCreatorControlsForEdit();
            return { mode: 'edit', order: data.order, editsRemaining: editSession.editsRemaining };
          }

          applyRecipientUI();
          if (typeof options.onGiftLoaded === 'function') {
            await options.onGiftLoaded(data.order);
          }
          return { mode: 'recipient', order: data.order };
        }
      } catch (err) {
        console.warn('PaymentQrKit load order error:', err);
      }
    }

    if (params.get('demo') === '1' && typeof options.onDemoMode === 'function') {
      options.onDemoMode();
      return { mode: 'demo' };
    }

    if (params.get('create') === '1' && typeof options.onCreateMode === 'function') {
      options.onCreateMode();
      return { mode: 'create' };
    }

    const isPreview = /[?&]preview=(1|popup)(?:&|$)/.test(window.location.search);
    if (!isPreview && options.restorePending !== false && tplId) {
      restorePendingIfAny({
        templateId: tplId,
        emoji: options.emoji,
        cardTitle: options.cardTitle,
        gradientStops: options.gradientStops
      });
    }

    return { mode: 'default' };
  }

  // ==================== 6. THANH NÚT DƯỚI CHUẨN (badge giá + chiều cao nút) ====================
  // Badge giá ở nút CTA: <span class="dock-price-badge" data-price-badge="<templateId>">39k</span>
  function renderPriceBadges() {
    document.querySelectorAll('[data-price-badge]').forEach((el) => {
      el.textContent = Math.round(resolveTemplateBasePrice(el.getAttribute('data-price-badge')) / 1000) + 'k';
    });
  }

  function injectDockStyles() {
    if (document.getElementById('pqk-dock-style')) return;
    const style = document.createElement('style');
    style.id = 'pqk-dock-style';
    style.textContent = `
      .std-dock-btn.std-dock-btn {
        height: 40px; box-sizing: border-box; white-space: nowrap;
        display: inline-flex; align-items: center; justify-content: center;
      }
      .dock-price-badge[data-price-badge] {
        display: inline-block; margin-left: 4px; padding: 2px 7px; border-radius: 999px;
        background: rgba(0, 0, 0, 0.35); border: 1px solid rgba(255, 255, 255, 0.4);
        font-size: 0.72rem; font-weight: 800; line-height: 1.2; color: #fde047; white-space: nowrap;
      }
      @media (max-width: 520px) {
        .std-dock-btn.std-dock-btn.std-dock-btn { height: 36px; padding: 0 10px; font-size: 0.74rem; gap: 4px; }
        .dock-price-badge[data-price-badge] { margin-left: 2px; padding: 1px 5px; font-size: 0.66rem; }
        .bottom-dock .dock-btn-row.dock-btn-row > button { height: 36px; padding: 0 11px; font-size: 0.76rem; }
      }
      @media (max-width: 400px) {
        .bottom-dock.bottom-dock.bottom-dock { gap: 4px; }
        .bottom-dock .dock-btn-row.dock-btn-row { gap: 4px; padding: 5px; }
        .std-dock-btn.std-dock-btn.std-dock-btn.std-dock-btn,
        .bottom-dock .dock-btn-row.dock-btn-row > button { padding: 0 8px; font-size: 0.7rem; gap: 3px; letter-spacing: 0; }
      }
      @media (max-width: 370px) {
        .std-dock-btn.std-dock-btn.std-dock-btn.std-dock-btn,
        .bottom-dock .dock-btn-row.dock-btn-row > button { padding: 0 6px; font-size: 0.68rem; }
      }
    `;
    (document.head || document.documentElement).appendChild(style);
  }

  injectDockStyles();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', renderPriceBadges);
  else renderPriceBadges();
  window.addEventListener('catalog-prices-updated', renderPriceBadges);

  // Tự động kiểm tra chế độ hết hạn & chế độ ?edit_token=... ngay cả với các mẫu tự fetch /api/check-order
  bootstrapUrlOrderAndEditCheck();

  global.PaymentQrKit = {
    PLANS,
    init,
    applyRecipientUI,
    savePendingOrder,
    loadPendingOrder,
    clearPendingOrder,
    rasterizeBlobToPng,
    urlToImageBlob,
    downloadBlobImage,
    renderGiftQrCard,
    createOrderAndPay,
    restorePendingIfAny,
    compressCanvasSmart,
    compressImageFile,
    bindPhotoUploader
  };
})(window);
