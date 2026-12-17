/**
 * FunnelTrack: ghi nhận phễu bán hàng ẩn danh (không lưu IP, tên hay nội dung quà).
 * Bước phễu: home_view → view → customize → checkout → order (→ PAID lấy từ bảng orders),
 * cộng thêm gift_view (người nhận mở quà, đo độ lan truyền).
 * - Trang chủ nạp trực tiếp file này; template được payment-qr-kit.js tự nạp.
 * - Mỗi bước chỉ tính 1 lần cho mỗi phiên (tab) và mỗi trang.
 * - Bỏ qua: ?preview=1 (quay TikTok), ?preview=popup (popup Xem Thử ở trang chủ), ?edit_token= (người mua sửa quà), file://, trình duyệt tự động.
 */
(function (global) {
  if (global.FunnelTrack) return;

  const ENDPOINT = '/api/track';
  const SID_KEY = 'ft_sid';
  const SRC_KEY = 'ft_src';
  const EVENTS = ['home_view', 'view', 'customize', 'checkout', 'order', 'gift_view'];
  const CUSTOMIZE_SELECTOR =
    '#btn-customize, #btn-open-customize, #btn-open-creator, #btn-open-creator-modal, #btn-open-settings';

  const params = new URLSearchParams(global.location.search);
  const disabled =
    global.location.protocol === 'file:' ||
    params.has('preview') ||
    Boolean(params.get('edit_token')) ||
    Boolean(global.navigator && global.navigator.webdriver);

  function safeStorage() {
    try {
      const s = global.sessionStorage;
      s.setItem('ft_t', '1');
      s.removeItem('ft_t');
      return s;
    } catch (e) {
      return null;
    }
  }
  const store = safeStorage();
  const memory = {};

  function getItem(key) {
    return store ? store.getItem(key) : memory[key] || null;
  }
  function setItem(key, val) {
    if (store) store.setItem(key, val);
    else memory[key] = val;
  }

  function sessionId() {
    let sid = getItem(SID_KEY);
    if (!sid) {
      sid = (Date.now().toString(36) + Math.random().toString(36).slice(2, 10)).slice(0, 20);
      setItem(SID_KEY, sid);
    }
    return sid;
  }

  // Nguồn truy cập: lấy ở lần vào đầu tiên của phiên (utm_source ưu tiên, sau đó referrer)
  function detectSource() {
    const utm = (params.get('utm_source') || params.get('src') || '').toLowerCase();
    const ref = (document.referrer || '').toLowerCase();
    const text = utm || ref;
    if (/tiktok/.test(text)) return 'tiktok';
    if (/facebook|fb\.|fbclid|messenger|instagram/.test(text) || params.get('fbclid')) return 'facebook';
    if (/zalo/.test(text)) return 'zalo';
    if (/google|bing|coccoc|yahoo/.test(text)) return 'search';
    if (utm) return 'other';
    if (ref) {
      try {
        if (new URL(document.referrer).host === global.location.host) return '';
      } catch (e) {}
      return 'other';
    }
    return 'direct';
  }

  function sessionSource() {
    let src = getItem(SRC_KEY);
    if (!src) {
      src = detectSource() || 'direct';
      setItem(SRC_KEY, src);
    }
    return src;
  }

  function device() {
    const ua = (global.navigator && global.navigator.userAgent) || '';
    return /Mobi|Android|iPhone|iPad|iPod/i.test(ua) ? 'mobile' : 'desktop';
  }

  function send(body) {
    const json = JSON.stringify(body);
    try {
      if (global.navigator && typeof global.navigator.sendBeacon === 'function') {
        const ok = global.navigator.sendBeacon(ENDPOINT, new Blob([json], { type: 'text/plain' }));
        if (ok) return;
      }
    } catch (e) {}
    try {
      fetch(ENDPOINT, { method: 'POST', body: json, keepalive: true, headers: { 'Content-Type': 'text/plain' } }).catch(
        () => {}
      );
    } catch (e) {}
  }

  function track(event) {
    if (disabled || EVENTS.indexOf(event) === -1) return;
    const page = global.location.pathname;
    const onceKey = 'ft_ev:' + event + ':' + page;
    if (getItem(onceKey)) return;
    setItem(onceKey, '1');
    send({ event, page, sid: sessionId(), source: sessionSource(), device: device() });
  }

  function isHomePage() {
    const p = global.location.pathname;
    return p === '/' || p === '/index.html' || p === '/home.html';
  }

  // Lượt xem trang: trang chủ / người mua xem mẫu / người nhận mở quà
  if (!disabled) {
    sessionSource();
    if (isHomePage()) track('home_view');
    else if (params.get('id')) track('gift_view');
    else track('view');

    // Mở form tùy chỉnh: bắt chung mọi nút tùy chỉnh chuẩn của template
    if (!params.get('id')) {
      document.addEventListener(
        'click',
        (e) => {
          const el = e.target && e.target.closest ? e.target.closest(CUSTOMIZE_SELECTOR) : null;
          if (el) track('customize');
        },
        true
      );
    }
  }

  global.FunnelTrack = { track };

  // Sự kiện được gửi trước khi file này nạp xong (từ payment-qr-kit.js)
  const queued = global.__ftq;
  global.__ftq = { push: track };
  if (Array.isArray(queued)) queued.forEach(track);
})(window);
