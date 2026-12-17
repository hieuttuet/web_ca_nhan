/**
 * shared/tiktok-mode.js
 * Nút Chế độ Quay TikTok (#btn-tiktok-mode) dùng chung cho tất cả template.
 * Bấm nút 📹 ở góc trên phải (hoặc phím H) để ẩn toàn bộ HUD/nút bấm khi quay video TikTok.
 */
(function () {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  const IS_PREVIEW = /[?&]preview=1(?:&|$)/.test(window.location.search);
  const HAS_EDIT_TOKEN = /[?&]edit_token=([^&]+)/.test(window.location.search);
  // ?preview=popup: popup "Xem Thử" ở trang chủ, chạy từ đầu như người nhận (ẩn .creator-only)
  const IS_POPUP = /[?&]preview=popup(?:&|$)/.test(window.location.search);
  const IS_VIEWER = (/[?&]id=([^&]+)/.test(window.location.search) && !HAS_EDIT_TOKEN) || IS_POPUP;

  if (IS_VIEWER) {
    document.documentElement.classList.add('viewer-mode');
    if (document.body) document.body.classList.add('viewer-mode');
    if (!document.getElementById('shared-viewer-mode-style')) {
      const vStyle = document.createElement('style');
      vStyle.id = 'shared-viewer-mode-style';
      vStyle.textContent = `
        html.viewer-mode .creator-only,
        body.viewer-mode .creator-only,
        html.viewer-mode [data-creator-only],
        body.viewer-mode [data-creator-only] {
          display: none !important;
          opacity: 0 !important;
          visibility: hidden !important;
          pointer-events: none !important;
        }
      `;
      document.head.appendChild(vStyle);
    }
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => {
        if (document.body) document.body.classList.add('viewer-mode');
      });
    }
  }

  // ==================== CHẾ ĐỘ ?preview=1 (LIVE CARD TRÊN TRANG CHỦ) ====================
  if (IS_PREVIEW) {
    // 1. Khóa hoàn toàn âm thanh Web Audio & <audio>/<video> khi xem thử ở card trang chủ
    try {
      const mutedMasters = new WeakMap();
      const origConnect = window.AudioNode && window.AudioNode.prototype.connect;
      if (origConnect) {
        window.AudioNode.prototype.connect = function (dest, ...rest) {
          try {
            if (dest && dest.context && dest === dest.context.destination) {
              let master = mutedMasters.get(dest.context);
              if (!master) {
                master = dest.context.createGain();
                master.gain.value = 0;
                origConnect.call(master, dest);
                mutedMasters.set(dest.context, master);
              }
              return origConnect.call(this, master, ...rest);
            }
          } catch (e) {}
          return origConnect.call(this, dest, ...rest);
        };
      }
      if (window.HTMLMediaElement) {
        const origPlay = window.HTMLMediaElement.prototype.play;
        window.HTMLMediaElement.prototype.play = function () {
          this.muted = true;
          this.volume = 0;
          return Promise.resolve();
        };
        void origPlay;
      }
    } catch (e) {}

    // 2. Ẩn toàn bộ HUD, nút bấm, preset, phase-pill, bottom-dock & modal ngay từ frame đầu tiên
    if (!document.getElementById('shared-preview-clean-style')) {
      const pStyle = document.createElement('style');
      pStyle.id = 'shared-preview-clean-style';
      pStyle.textContent = `
        header.top-hud, .top-hud, .top-hud-bar, .top-hud-group, .top-left-group, .top-right-group,
        .top-bar, .hud-header, .hud-top-right, .top-center-stack, .hud-region-switch,
        .preset-bar, .presets-bar, .quick-presets-bar, .quick-preset-bar, .anniversary-presets-bar,
        .galaxy-header, .valentine-header, .rose-header, .silk-header, #rose-header, #garden-header,
        .phase-pill-wrap, #phase-pill, .phase-pill,
        [class*="-progress-row"], #book-progress-row, #puzzle-progress-row,
        .bottom-dock, .bottom-bar, .bottom-hud, .bottom-hud-stack, .hud-bottom-bar, .dock-wrap, .controls-bar,
        .hud-hint, .hud-hint-bottom, #hud-hint, .hud-occasion-badge, .hud-couple-names, #hud-days,
        .occasion-pill, .hud-names, .gesture-badge, .bloom-status-pill,
        .story-caption-pill, .action-hint-pill, .swipe-hint-pill, .swipe-hint-wrap,
        .sound-unlock-pill, .sound-prompt-pill, .bow-charge-wrap, .stage-badge, .stage-hint,
        .gift-tap-banner, .ingot-pointer, .webcam-container, .webcam-close-btn,
        .intro-overlay, .intro-story-overlay, .intro-splash, .modal-backdrop, .spotlight-modal,
        .photo-spotlight-overlay, .memory-burst-overlay, .ambient-controls,
        .creator-modal, .form-container, #creator-panel, .ui-panel, .nav-btn, .hud-btn,
        .toast, .toast-msg, #toast-container, .watermark-btn, #btn-tiktok-mode, .shared-tiktok-btn,
        .creator-only {
          display: none !important;
          opacity: 0 !important;
          visibility: hidden !important;
          pointer-events: none !important;
        }
        html, body {
          overflow: hidden !important;
        }
      `;
      document.head.appendChild(pStyle);
    }

    // 3. Tự động kích hoạt cao trào 3D showcase nếu mẫu có nút vào/bỏ qua màn chờ
    const runPreviewShowcase = () => {
      document.querySelectorAll('audio, video').forEach((el) => {
        el.muted = true;
        el.volume = 0;
        try { el.pause(); } catch (e) {}
      });
      if (window.musicBox) window.musicBox.isMuted = true;
      if (window.soundEnabled !== undefined) window.soundEnabled = false;

      setTimeout(() => {
        const triggerIds = ['btn-skip-climax', 'btn-enter-galaxy', 'btn-enter-gift', 'btn-skip-countdown', 'btn-skip-finale'];
        for (const id of triggerIds) {
          const btn = document.getElementById(id);
          if (btn) {
            btn.click();
            break;
          }
        }
        // Riêng birthday-cake: bật đèn thổi nến để thấy bánh kem + pháo hoa
        const switchLight = document.getElementById('btn-switch-light');
        if (switchLight) {
          setTimeout(() => switchLight.click(), 180);
        }
      }, 280);
    };

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', runPreviewShowcase);
    } else {
      runPreviewShowcase();
    }
    return;
  }

  if (!document.querySelector('link[rel~="icon"]')) {
    const fav = document.createElement('link');
    fav.rel = 'icon';
    fav.type = 'image/svg+xml';
    fav.href = '/favicon.svg';
    document.head.appendChild(fav);
  }

  const STYLE_ID = 'shared-tiktok-mode-style';
  if (!document.getElementById(STYLE_ID)) {
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      #btn-tiktok-mode.shared-tiktok-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-width: 34px;
        height: 34px;
        padding: 0 9px;
        border-radius: 999px;
        border: 1px solid rgba(255, 255, 255, 0.22);
        background: rgba(15, 10, 24, 0.58);
        backdrop-filter: blur(10px);
        -webkit-backdrop-filter: blur(10px);
        color: #fff;
        font-size: 0.92rem;
        line-height: 1;
        cursor: pointer;
        pointer-events: auto;
        transition: opacity 0.25s ease, transform 0.2s ease, background 0.2s ease;
        user-select: none;
        flex-shrink: 0;
      }
      #btn-tiktok-mode.shared-tiktok-btn:hover {
        background: rgba(255, 255, 255, 0.16);
        transform: translateY(-1px);
      }
      #btn-tiktok-mode.shared-tiktok-btn.floating-fallback {
        position: fixed;
        top: 12px;
        right: 12px;
        z-index: 9990;
      }
      @media (max-width: 520px) {
        #btn-tiktok-mode.shared-tiktok-btn {
          width: 34px !important;
          min-width: 34px !important;
          max-width: 34px !important;
          height: 34px !important;
          padding: 0 !important;
          font-size: 0.95rem !important;
        }
        .top-hud,
        .top-hud-bar,
        .top-bar {
          top: max(8px, env(safe-area-inset-top)) !important;
          left: 8px !important;
          right: 8px !important;
          align-items: flex-start !important;
          justify-content: space-between !important;
        }
        .top-hud > .top-hud-group:last-child:not(:first-child),
        .top-hud > .hud-group:last-child:not(:first-child),
        .top-hud > .top-right-group,
        .top-hud-bar > .top-right-group,
        .top-hud > .hud-top-right,
        .hud-top-right {
          display: flex !important;
          flex-direction: column !important;
          align-items: flex-end !important;
          gap: 6px !important;
        }
        .top-hud a.hud-btn,
        .top-hud a.hud-pill,
        .top-hud a.nav-btn,
        .top-hud a.pill-btn,
        .top-hud a.icon-btn,
        .top-hud-bar a.nav-btn,
        .top-hud > button:not(.hud-region-btn),
        .top-hud-group > button:not(.hud-region-btn),
        .top-hud-group > a,
        .hud-group > button:not(.hud-region-btn),
        .hud-group > a,
        .top-left-group > a,
        .top-right-group > button:not(.hud-region-btn),
        .hud-top-right > button,
        .hud-top-right > a {
          width: 34px !important;
          min-width: 34px !important;
          max-width: 34px !important;
          height: 34px !important;
          padding: 0 !important;
          border-radius: 999px !important;
          align-items: center !important;
          justify-content: center !important;
          gap: 0 !important;
          font-size: 0.95rem !important;
          line-height: 1 !important;
          letter-spacing: 0 !important;
          white-space: nowrap !important;
          overflow: hidden !important;
          flex-shrink: 0 !important;
        }
        .top-hud a span:nth-child(n+2),
        .top-hud button:not(.hud-region-btn) span:nth-child(n+2),
        .top-hud-bar a span:nth-child(n+2),
        .top-hud-bar button:not(.hud-region-btn) span:nth-child(n+2),
        .top-hud .hud-btn-label,
        .top-hud .btn-label,
        .top-hud-bar .hud-btn-label,
        .top-hud-bar .btn-label {
          display: none !important;
        }
      }

      /* Ẩn toàn bộ HUD/nút bấm khi bật Chế độ Quay TikTok */
      body.tiktok-clean-mode .top-hud > :not(.top-hud-group):not(.hud-group):not(.top-right-group):not(.hud-top-right):not(#btn-tiktok-mode),
      body.tiktok-clean-mode .top-hud-group > :not(#btn-tiktok-mode),
      body.tiktok-clean-mode .hud-group > :not(#btn-tiktok-mode),
      body.tiktok-clean-mode .top-left-group,
      body.tiktok-clean-mode .top-right-group > :not(#btn-tiktok-mode),
      body.tiktok-clean-mode .top-bar > :not(#btn-tiktok-mode),
      body.tiktok-clean-mode .hud-top-right > :not(#btn-tiktok-mode),
      body.tiktok-clean-mode .bottom-dock,
      body.tiktok-clean-mode .bottom-bar,
      body.tiktok-clean-mode .dock-wrap,
      body.tiktok-clean-mode .controls-bar,
      body.tiktok-clean-mode .hud-bottom-bar,
      body.tiktok-clean-mode .bottom-hud,
      body.tiktok-clean-mode .hud-header,
      body.tiktok-clean-mode .hud-hint,
      body.tiktok-clean-mode .preset-bar,
      body.tiktok-clean-mode .quick-presets-bar,
      body.tiktok-clean-mode .quick-preset-bar,
      body.tiktok-clean-mode .action-hint-pill,
      body.tiktok-clean-mode .stage-action-btn,
      body.tiktok-clean-mode .story-caption-pill,
      body.tiktok-clean-mode .swipe-hint-pill,
      body.tiktok-clean-mode .gift-tap-banner,
      body.tiktok-clean-mode .bow-charge-wrap,
      body.tiktok-clean-mode #phase-pill,
      body.tiktok-clean-mode #rose-header,
      body.tiktok-clean-mode #garden-header,
      body.tiktok-clean-mode .hud-region-switch,
      body.tiktok-clean-mode .creator-only:not(#btn-tiktok-mode) {
        opacity: 0 !important;
        pointer-events: none !important;
        transition: opacity 0.25s ease;
      }

      body.tiktok-clean-mode #btn-tiktok-mode {
        opacity: 0.26 !important;
        pointer-events: auto !important;
      }
      body.tiktok-clean-mode #btn-tiktok-mode:hover {
        opacity: 1 !important;
      }

      .shared-tiktok-toast {
        position: fixed;
        top: 56px;
        left: 50%;
        transform: translateX(-50%) translateY(-8px);
        z-index: 9999;
        padding: 7px 14px;
        border-radius: 999px;
        background: rgba(12, 8, 22, 0.86);
        border: 1px solid rgba(255, 255, 255, 0.18);
        color: #fef3c7;
        font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
        font-size: 0.76rem;
        font-weight: 600;
        white-space: nowrap;
        pointer-events: none;
        opacity: 0;
        transition: opacity 0.25s ease, transform 0.25s ease;
      }
      .shared-tiktok-toast.show {
        opacity: 1;
        transform: translateX(-50%) translateY(0);
      }
    `;
    document.head.appendChild(style);
  }

  function showMiniToast(msg) {
    let toast = document.getElementById('shared-tiktok-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'shared-tiktok-toast';
      toast.className = 'shared-tiktok-toast';
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => toast.classList.remove('show'), 2200);
  }

  function toggleTikTokMode() {
    document.body.classList.toggle('tiktok-clean-mode');
    const isClean = document.body.classList.contains('tiktok-clean-mode');
    showMiniToast(
      isClean
        ? '📹 Chế độ Quay TikTok: Bật (chạm lại 📹 để hiện nút)'
        : '✨ Đã hiện lại thanh điều khiển'
    );
  }

  function mountButton() {
    initUnifiedMobileTopHud();
    if (IS_POPUP || document.getElementById('btn-tiktok-mode')) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'btn-tiktok-mode';
    btn.className = 'shared-tiktok-btn';
    btn.title = 'Chế độ Quay TikTok (Ẩn nút bấm • Phím H)';
    btn.setAttribute('aria-label', 'Chế độ Quay TikTok');
    btn.textContent = '📹';
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleTikTokMode();
    });

    const hudGroups = document.querySelectorAll('.top-hud-group, .hud-group');
    const container =
      (hudGroups.length ? hudGroups[hudGroups.length - 1] : null) ||
      document.querySelector('.top-right-group') ||
      document.querySelector('.hud-top-right') ||
      document.querySelector('.top-hud') ||
      document.querySelector('.top-hud-bar') ||
      document.querySelector('.top-bar');

    if (container) {
      container.appendChild(btn);
    } else {
      btn.classList.add('floating-fallback');
      document.body.appendChild(btn);
    }
    initUnifiedMobileTopHud();
  }

  let hudSyncing = false;
  let hudObserverStarted = false;

  function extractLeadingIcon(raw) {
    const trimmed = String(raw || '').trim();
    if (!trimmed) return '';
    return trimmed.split(/\s+/)[0] || '';
  }

  function syncTopHudCompactLabels() {
    if (hudSyncing) return;
    hudSyncing = true;
    try {
      const isMobileCompact = window.innerWidth <= 520;
      const buttons = document.querySelectorAll(
        '.top-hud a, .top-hud button:not(.hud-region-btn), .top-hud-bar a, .top-hud-bar button:not(.hud-region-btn), .hud-top-right a, .hud-top-right button'
      );
      buttons.forEach((btn) => {
        if (btn.id === 'btn-tiktok-mode') return;
        Array.from(btn.childNodes).forEach((node) => {
          if (node.nodeType !== 3) return;
          const val = node.nodeValue || '';
          const trimmed = val.trim();
          if (!trimmed) return;
          if (isMobileCompact) {
            const icon = extractLeadingIcon(trimmed);
            if (icon && icon !== trimmed) {
              if (!node._hudOrigText) node._hudOrigText = val;
              if (!btn.title) btn.title = trimmed;
              node.nodeValue = icon;
            }
          } else if (node._hudOrigText && val === extractLeadingIcon(node._hudOrigText)) {
            node.nodeValue = node._hudOrigText;
          }
        });
      });
    } finally {
      hudSyncing = false;
    }
  }

  function initUnifiedMobileTopHud() {
    syncTopHudCompactLabels();
    if (hudObserverStarted) return;
    hudObserverStarted = true;
    window.addEventListener('resize', syncTopHudCompactLabels);
    const hudRoots = document.querySelectorAll('.top-hud, .top-hud-bar, .hud-top-right, .top-bar');
    if (hudRoots.length && typeof MutationObserver !== 'undefined') {
      const obs = new MutationObserver(() => syncTopHudCompactLabels());
      hudRoots.forEach((root) => {
        obs.observe(root, { childList: true, characterData: true, subtree: true });
      });
    }
  }

  window.addEventListener('keydown', (e) => {
    if (e.key && e.key.toLowerCase() === 'h' && !/INPUT|TEXTAREA|SELECT/.test((e.target && e.target.tagName) || '')) {
      toggleTikTokMode();
    }
  });

  if (document.querySelector('.top-hud, .top-hud-bar, .hud-top-right, .top-bar')) {
    mountButton();
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountButton);
  } else {
    mountButton();
  }

  // ==================== QUY CHUẨN LUỒNG TÙY CHỈNH → THANH TOÁN (38/38 TEMPLATES) ====================
  if (!IS_PREVIEW && !IS_VIEWER) {
    if (typeof window.__creatorHasCustomized === 'undefined') {
      window.__creatorHasCustomized = false;
    }
    if (typeof window.__userUploadedPhoto === 'undefined') {
      window.__userUploadedPhoto = false;
    }

    document.addEventListener(
      'change',
      (e) => {
        const inp = e.target;
        if (inp && inp.tagName === 'INPUT' && inp.type === 'file') {
          if (inp.files && inp.files.length > 0) {
            window.__userUploadedPhoto = true;
          }
          if (inp.id) {
            const st = document.querySelector(`.vn-file-status[data-for="${inp.id}"]`);
            if (st) {
              st.textContent =
                inp.files && inp.files.length > 0
                  ? `Đã chọn ${inp.files.length} ảnh ✓`
                  : 'Chưa chọn ảnh nào';
            }
          }
        }
      },
      true
    );

    if (!document.getElementById('shared-vn-file-picker-style')) {
      const fStyle = document.createElement('style');
      fStyle.id = 'shared-vn-file-picker-style';
      fStyle.textContent = `
        .vn-file-picker {
          display: inline-flex; align-items: center; gap: 10px; flex-wrap: wrap;
          width: 100%; padding: 8px 11px; border-radius: 10px;
          border: 1px dashed rgba(225, 29, 72, 0.45);
          background: rgba(244, 63, 94, 0.08);
          cursor: pointer; box-sizing: border-box;
          transition: border-color 0.18s ease, background 0.18s ease;
        }
        .vn-file-picker:hover {
          border-color: rgba(244, 63, 94, 0.8);
          background: rgba(244, 63, 94, 0.14);
        }
        .vn-file-btn-pill {
          display: inline-flex; align-items: center; gap: 6px;
          padding: 6px 12px; border-radius: 8px;
          background: linear-gradient(135deg, #e11d48, #be123c);
          color: #ffffff; font-size: 0.78rem; font-weight: 700; white-space: nowrap;
        }
        .vn-file-status {
          font-size: 0.78rem; font-weight: 600; opacity: 0.88;
        }
      `;
      document.head.appendChild(fStyle);
    }

    const PREVIEW_AND_MODAL_PAY_SELECTOR = [
      '#btn-preview-creator',
      '#btn-apply-custom',
      '#btn-preview-3d',
      '#btn-preview-tet',
      '#btn-preview-ride',
      '#btn-preview-scene',
      '#btn-submit-creator',
      '#btn-modal-pay',
      '#btn-proceed-pay',
      '#btn-proceed-payment',
      '#btn-create-order'
    ].join(', ');

    const DOCK_PAYMENT_TRIGGER_SELECTOR = '#btn-open-payment, #btn-pay, #btn-create-gift';

    const CUSTOMIZE_MODAL_TRIGGERS = [
      'btn-open-customize',
      'btn-customize',
      'btn-open-creator',
      'btn-open-creator-modal'
    ];

    function findCustomizeTrigger() {
      for (const id of CUSTOMIZE_MODAL_TRIGGERS) {
        const el = document.getElementById(id);
        if (el) return el;
      }
      return null;
    }

    function isAnyCustomizeModalOpen() {
      const m =
        document.getElementById('modal-customize') ||
        document.getElementById('modal-creator') ||
        document.getElementById('modal-create-gift');
      if (!m) return false;
      const cs = getComputedStyle(m);
      return cs.display !== 'none' && cs.visibility !== 'hidden' && cs.opacity !== '0';
    }

    // 1. Đánh dấu đã tùy chỉnh / xem thử khi bấm các nút bên trong Modal
    document.addEventListener(
      'click',
      (e) => {
        const target = e.target && e.target.closest ? e.target.closest(PREVIEW_AND_MODAL_PAY_SELECTOR) : null;
        if (!target) return;
        window.__creatorHasCustomized = true;

        // Nút ✨ Tạo Link & QR chuẩn ở chân Modal (cho 16 mẫu Họ 2): áp dụng form rồi kích hoạt thanh toán
        if (target.id === 'btn-modal-pay') {
          e.preventDefault();
          const applyBtn = document.getElementById('btn-apply-custom');
          if (applyBtn) applyBtn.click();
          setTimeout(() => {
            const payBtn =
              document.getElementById('btn-pay') ||
              document.getElementById('btn-open-payment') ||
              document.getElementById('btn-create-gift');
            if (payBtn) payBtn.click();
          }, 30);
        }
      },
      true
    );

    document.addEventListener(
      'submit',
      (e) => {
        const form = e.target;
        if (form && (form.id === 'customize-form' || form.id === 'creator-form')) {
          window.__creatorHasCustomized = true;
        }
      },
      true
    );

    // 2. Bấm nút ✨ Tạo Link & QR ở .bottom-dock khi chưa tùy chỉnh -> mở Modal Tùy Chỉnh trước
    document.addEventListener(
      'click',
      (e) => {
        const payTrigger =
          e.target && e.target.closest ? e.target.closest(DOCK_PAYMENT_TRIGGER_SELECTOR) : null;
        if (!payTrigger) return;
        const isEditMode =
          window.PaymentQrKit &&
          typeof window.PaymentQrKit.isEditMode === 'function' &&
          window.PaymentQrKit.isEditMode();
        if (isEditMode || window.__creatorHasCustomized || isAnyCustomizeModalOpen()) {
          return;
        }
        const custBtn = findCustomizeTrigger();
        if (custBtn && custBtn !== payTrigger) {
          e.preventDefault();
          e.stopImmediatePropagation();
          custBtn.click();
        }
      },
      true
    );
  }
})();
