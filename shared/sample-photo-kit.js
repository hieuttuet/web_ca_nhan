/*
 * SamplePhotoKit: kho ảnh mẫu dùng chung cho chế độ xem thử (demo) của mọi template.
 *
 * - Ảnh nằm trong shared/sample-photos/<nhóm>/ (webp 512×512, người Việt 18–23 tuổi).
 * - Chỉ dùng để HIỂN THỊ khi người mua chưa tải ảnh: không bao giờ ghi vào appState.photos / payload.
 * - Người nhận mở quà (?id=… không kèm edit_token) sẽ KHÔNG thấy ảnh mẫu: template quay về tranh vẽ mặc định.
 * - Nạp file này TRƯỚC script inline của template:
 *     <script src="../../../shared/sample-photo-kit.js"></script>
 */
(function (global) {
  'use strict';

  var SETS = {
    // Cặp đôi trưởng thành: kỷ niệm, valentine, lễ hội, 8/3, 20/10, 19/11
    couple: [
      'couple/couple-01.webp',
      'couple/couple-02.webp',
      'couple/couple-03.webp',
      'couple/couple-04.webp',
      'couple/couple-05.webp',
      'couple/couple-06.webp'
    ],
    // Cặp đôi tuổi học trò: tỏ tình, thả thính
    couple_teen: [
      'couple_teen/couple-teen-01.webp',
      'couple_teen/couple-teen-02.webp',
      'couple_teen/couple-teen-03.webp',
      'couple_teen/couple-teen-04.webp',
      'happy_birth_day/hbd-05.webp',
      'happy_birth_day/hbd-11.webp'
    ],
    // Sinh nhật: có bánh kem, bóng bay, nến
    birthday: [
      'happy_birth_day/hbd-01.webp',
      'happy_birth_day/hbd-02.webp',
      'happy_birth_day/hbd-03.webp',
      'happy_birth_day/hbd-04.webp',
      'happy_birth_day/hbd-06.webp',
      'happy_birth_day/hbd-07.webp',
      'happy_birth_day/hbd-08.webp',
      'happy_birth_day/hbd-09.webp',
      'happy_birth_day/hbd-10.webp'
    ]
  };

  // Thư mục gốc của kho ảnh, suy ra từ chính đường dẫn file này (chạy được cả qua file://)
  var BASE = (function () {
    try {
      var s = document.currentScript;
      if (s && s.src) return s.src.replace(/[^\/]*$/, '') + 'sample-photos/';
    } catch (e) { /* bỏ qua */ }
    return '../../../shared/sample-photos/';
  })();

  function isRecipientView() {
    try {
      var q = new URLSearchParams(global.location.search);
      return !!q.get('id') && !q.get('edit_token');
    } catch (e) {
      return false;
    }
  }

  var enabled = !isRecipientView();

  // Trả về n đường dẫn ảnh của nhóm (lặp vòng nếu thiếu); [] khi đang ở chế độ người nhận
  function list(set, n) {
    if (!enabled) return [];
    var arr = SETS[set] || SETS.couple;
    var count = n || arr.length;
    var out = [];
    for (var i = 0; i < count; i++) out.push(BASE + arr[i % arr.length]);
    return out;
  }

  // Thay mảng ảnh mặc định cũ bằng ảnh mẫu (giữ nguyên số lượng); người nhận vẫn thấy mảng cũ
  function or(set, fallback) {
    var fb = Array.isArray(fallback) ? fallback : [];
    if (!enabled) return fb;
    return list(set, fb.length || (SETS[set] || SETS.couple).length);
  }

  function url(set, idx) {
    var l = list(set);
    return l.length ? l[((idx % l.length) + l.length) % l.length] : null;
  }

  function isSample(u) {
    return typeof u === 'string' && u.indexOf('sample-photos/') !== -1;
  }

  // Nạp sẵn ảnh để vẽ đồng bộ vào canvas về sau
  var cache = {};
  function loadImage(u) {
    if (!u) return Promise.resolve(null);
    if (cache[u]) return cache[u];
    cache[u] = new Promise(function (resolve) {
      var img = new Image();
      img.decoding = 'async';
      img.onload = function () { resolve(img); };
      img.onerror = function () { resolve(null); };
      img.src = u;
    });
    return cache[u];
  }

  // Vẽ ảnh theo kiểu "cover" (cắt giữa, lấp đầy khung) lên context 2D
  function drawCover(ctx, img, x, y, w, h) {
    if (!img || !img.width) return false;
    var r = Math.max(w / img.width, h / img.height);
    var sw = w / r;
    var sh = h / r;
    var sx = (img.width - sw) / 2;
    var sy = (img.height - sh) / 2;
    ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
    return true;
  }

  // Bọc hàm vẽ tranh mặc định (trả về canvas đồng bộ) để thay bằng ảnh mẫu cùng kích thước.
  // opts.when(): chỉ thay khi trả về true (thường là "người mua chưa tải ảnh nào").
  // opts.onReady(): gọi một lần khi ảnh mẫu đã nạp xong để template vẽ lại texture.
  var ready = {};
  function wrapCanvasBuilder(set, builder, opts) {
    opts = opts || {};
    var urls = list(set, opts.count || 6);
    if (!urls.length || typeof builder !== 'function') return builder;
    var pending = urls.length;
    urls.forEach(function (u) {
      loadImage(u).then(function (img) {
        if (img) ready[u] = img;
        pending--;
        if (pending === 0 && typeof opts.onReady === 'function') {
          setTimeout(function () {
            try { opts.onReady(); } catch (e) { /* cảnh chưa dựng xong: lần vẽ sau sẽ tự dùng ảnh mẫu */ }
          }, 0);
        }
      });
    });
    return function (idx) {
      var base = builder.apply(this, arguments);
      if (typeof opts.when === 'function' && !opts.when()) return base;
      var n = urls.length;
      var img = ready[urls[(((idx | 0) % n) + n) % n]];
      if (!img || !base || typeof base.getContext !== 'function') return base;
      var c = document.createElement('canvas');
      c.width = base.width;
      c.height = base.height;
      drawCover(c.getContext('2d'), img, 0, 0, c.width, c.height);
      return c;
    };
  }

  // Lọc ảnh mẫu trước khi gửi đơn: item có fallbackUrl đổi về ảnh dự phòng, còn lại bị bỏ
  function stripSamples(arr) {
    if (!Array.isArray(arr)) return arr;
    var out = [];
    arr.forEach(function (p) {
      var u = typeof p === 'string' ? p : p && p.url;
      if (!isSample(u)) {
        out.push(p);
        return;
      }
      if (p && typeof p === 'object' && p.fallbackUrl) {
        var c = {};
        Object.keys(p).forEach(function (k) {
          if (k !== 'fallbackUrl') c[k] = p[k];
        });
        c.url = p.fallbackUrl;
        out.push(c);
      }
    });
    return out;
  }

  global.SamplePhotoKit = {
    wrapCanvasBuilder: wrapCanvasBuilder,
    stripSamples: stripSamples,
    SETS: SETS,
    BASE: BASE,
    enabled: enabled,
    list: list,
    or: or,
    url: url,
    isSample: isSample,
    loadImage: loadImage,
    drawCover: drawCover
  };
})(typeof window !== 'undefined' ? window : globalThis);
