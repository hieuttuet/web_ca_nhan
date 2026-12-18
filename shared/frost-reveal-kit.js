/**
 * shared/frost-reveal-kit.js
 * Lớp băng phủ lên tâm thư: người xem chà ngón tay (hoặc kéo chuột) để làm tan băng rồi mới đọc được.
 *
 * Dùng: gọi FrostRevealKit.cover(phầnTửThư) MỖI LẦN mở thư (sau khi thư đã hiện, để đo được kích thước).
 * - Mỗi phần tử chỉ phủ băng một lần mỗi lần tải trang; đã chà tan thì lần mở sau đọc ngay.
 * - opts.onReveal: gọi khi băng tan hết.
 */
(function (global) {
  'use strict';

  const CLEAR_RATIO = 0.5; // Chà sạch 50% diện tích thì tự tan nốt
  const STYLE_ID = 'frost-reveal-kit-style';

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const st = document.createElement('style');
    st.id = STYLE_ID;
    st.textContent = `
      .frost-layer {
        position: absolute;
        inset: 0;
        z-index: 20;
        border-radius: inherit;
        overflow: hidden;
        touch-action: none;
        cursor: grab;
        transition: opacity 0.9s ease;
      }
      .frost-layer canvas {
        display: block;
        width: 100%;
        height: 100%;
      }
      .frost-layer.melting {
        opacity: 0;
        pointer-events: none;
      }
      .frost-hint {
        position: absolute;
        left: 50%;
        top: 50%;
        transform: translate(-50%, -50%);
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 8px;
        pointer-events: none;
        transition: opacity 0.4s ease;
        width: max-content;
        max-width: 86%;
      }
      .frost-hint-icon {
        width: 52px;
        height: 52px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1.6rem;
        color: #1e3a5f;
        background: rgba(255, 255, 255, 0.92);
        box-shadow: 0 6px 18px rgba(30, 58, 95, 0.25);
        animation: frostPulse 1.8s ease-in-out infinite;
      }
      .frost-hint-text {
        padding: 6px 14px;
        border-radius: 999px;
        background: rgba(15, 23, 42, 0.78);
        color: #ffffff;
        font: 700 0.82rem/1.3 'Plus Jakarta Sans', system-ui, sans-serif;
        text-align: center;
      }
      .frost-above {
        z-index: 21 !important;
        filter: drop-shadow(0 0 3px rgba(15, 23, 42, 0.9));
      }
      .frost-layer.touched .frost-hint {
        opacity: 0;
      }
      @keyframes frostPulse {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.1); }
      }
    `;
    document.head.appendChild(st);
  }

  // Vẽ lớp băng: nền trắng xanh mờ đục + hạt sương + vài nhánh tinh thể băng
  function paintFrost(ctx, w, h) {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, 'rgba(236, 244, 252, 0.98)');
    g.addColorStop(0.5, 'rgba(214, 229, 243, 0.98)');
    g.addColorStop(1, 'rgba(232, 240, 250, 0.98)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    const area = w * h;
    for (let i = 0; i < area / 260; i++) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      const r = Math.random() * 2.2 + 0.4;
      ctx.fillStyle = Math.random() < 0.5 ? 'rgba(255,255,255,0.75)' : 'rgba(170,195,220,0.35)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Nhánh tinh thể băng mọc từ mép vào trong
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineCap = 'round';
    const branch = (x, y, ang, len, depth) => {
      if (depth <= 0 || len < 4) return;
      const x2 = x + Math.cos(ang) * len;
      const y2 = y + Math.sin(ang) * len;
      ctx.lineWidth = depth * 0.6;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      branch(x2, y2, ang - 0.6 + Math.random() * 0.3, len * 0.62, depth - 1);
      branch(x2, y2, ang + 0.6 - Math.random() * 0.3, len * 0.62, depth - 1);
    };
    const n = Math.round((w + h) / 60);
    for (let i = 0; i < n; i++) {
      const side = i % 4;
      const x = side === 1 ? w : side === 3 ? 0 : Math.random() * w;
      const y = side === 0 ? 0 : side === 2 ? h : Math.random() * h;
      const toCenter = Math.atan2(h / 2 - y, w / 2 - x) + (Math.random() - 0.5) * 0.9;
      branch(x, y, toCenter, Math.min(w, h) * (0.12 + Math.random() * 0.14), 4);
    }

    // Viền sáng sương đọng quanh mép
    const v = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.max(w, h) * 0.75);
    v.addColorStop(0, 'rgba(255,255,255,0)');
    v.addColorStop(1, 'rgba(255,255,255,0.55)');
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, w, h);
  }

  function cover(el, opts = {}) {
    if (!el || el.__frostRevealed || el.querySelector(':scope > .frost-layer')) return;
    const rect = el.getBoundingClientRect();
    if (rect.width < 20 || rect.height < 20) return; // Thư chưa hiện, không đo được
    injectStyle();
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';

    const dpr = Math.min(global.devicePixelRatio || 1, 2);
    const w = Math.round(rect.width);
    const h = Math.round(rect.height);
    const layer = document.createElement('div');
    layer.className = 'frost-layer';
    layer.innerHTML = `
      <canvas></canvas>
      <div class="frost-hint">
        <div class="frost-hint-icon">❄</div>
        <div class="frost-hint-text">${opts.hint || 'Chà ngón tay để làm tan lớp băng'}</div>
      </div>`;
    const canvas = layer.querySelector('canvas');
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    paintFrost(ctx, w, h);
    el.appendChild(layer);
    // Nút đóng nằm trong thư vẫn bấm được khi còn băng
    const closeBtns = el.querySelectorAll(':scope > .modal-close-corner');
    closeBtns.forEach((btn) => {
      if (getComputedStyle(btn).position === 'static') btn.style.position = 'relative';
      btn.classList.add('frost-above');
    });

    const brush = Math.max(24, Math.min(w, h) * 0.09);
    let drawing = false;
    let last = null;
    let strokes = 0;
    let done = false;

    const pos = (e) => {
      const r = canvas.getBoundingClientRect();
      return { x: ((e.clientX - r.left) / r.width) * w, y: ((e.clientY - r.top) / r.height) * h };
    };

    const erase = (p) => {
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      const steps = last ? Math.max(1, Math.ceil(Math.hypot(p.x - last.x, p.y - last.y) / (brush * 0.35))) : 1;
      for (let i = 1; i <= steps; i++) {
        const x = last ? last.x + ((p.x - last.x) * i) / steps : p.x;
        const y = last ? last.y + ((p.y - last.y) * i) / steps : p.y;
        const rg = ctx.createRadialGradient(x, y, 0, x, y, brush);
        rg.addColorStop(0, 'rgba(0,0,0,1)');
        rg.addColorStop(0.6, 'rgba(0,0,0,0.85)');
        rg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.arc(x, y, brush, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      last = p;
    };

    // Đo tỷ lệ đã chà sạch bằng cách lấy mẫu thưa kênh alpha
    const clearedRatio = () => {
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      const step = 4 * 23;
      let clear = 0;
      let total = 0;
      for (let i = 3; i < data.length; i += step) {
        total++;
        if (data[i] < 60) clear++;
      }
      return total ? clear / total : 0;
    };

    const melt = () => {
      if (done) return;
      done = true;
      el.__frostRevealed = true;
      layer.classList.add('touched', 'melting');
      closeBtns.forEach((btn) => btn.classList.remove('frost-above'));
      setTimeout(() => layer.remove(), 950);
      if (typeof opts.onReveal === 'function') opts.onReveal();
    };

    layer.addEventListener('pointerdown', (e) => {
      drawing = true;
      last = null;
      layer.classList.add('touched');
      try { layer.setPointerCapture(e.pointerId); } catch (err) {}
      erase(pos(e));
    });
    layer.addEventListener('pointermove', (e) => {
      if (!drawing || done) return;
      erase(pos(e));
      if (++strokes % 8 === 0 && clearedRatio() >= CLEAR_RATIO) melt();
    });
    const stop = () => {
      drawing = false;
      last = null;
      if (!done && clearedRatio() >= CLEAR_RATIO) melt();
    };
    layer.addEventListener('pointerup', stop);
    layer.addEventListener('pointercancel', stop);
  }

  global.FrostRevealKit = { cover };
})(typeof window !== 'undefined' ? window : globalThis);
