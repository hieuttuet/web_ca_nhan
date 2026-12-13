/*
 * AudioPolicyKit: chính sách âm thanh chung cho mọi template.
 *
 * Nạp ngay sau payment-qr-kit.js, TRƯỚC script của template:
 *   <script src="../../../shared/audio-policy-kit.js"></script>
 *
 * Kit không thay bộ âm thanh riêng của template. Nó chen một "van tổng" vào giữa
 * mọi nguồn Web Audio và loa (ctx.destination), đồng thời theo dõi <audio>/<video>:
 *   1. Mở khóa autoplay: trình duyệt chặn thì hiện pill "Chạm để bật âm thanh",
 *      lần chạm đầu tiên tự resume AudioContext và phát lại media bị chặn.
 *   2. Tự tắt tiếng khi mở Studio/form tùy chỉnh (nút ID chuẩn), bật lại khi đóng.
 *   3. Nút loa riêng của template vẫn hoạt động độc lập (van tổng chỉ chồng thêm).
 * Ở ?preview=1 kit đứng yên: tiktok-mode.js đã khóa hẳn âm thanh.
 *
 * API: AudioPolicyKit.studioOpened(), .studioClosed() cho template mở form bằng
 * nút không theo ID chuẩn; .isStudioMuted(); .unlock().
 */
(function () {
  if (window.AudioPolicyKit) return;

  const noop = () => {};
  let params;
  try { params = new URLSearchParams(window.location.search); } catch (e) { params = new URLSearchParams(''); }
  if (params.get('preview') === '1' || !window.AudioNode) {
    window.AudioPolicyKit = { studioOpened: noop, studioClosed: noop, isStudioMuted: () => false, unlock: noop };
    return;
  }

  const STUDIO_BUTTONS = '#btn-customize, #btn-open-customize, #btn-open-creator, #btn-open-creator-modal, #btn-open-settings';
  const STUDIO_CANDIDATES = '[class*="modal"], [id*="modal"], [class*="studio"], [id*="studio"], [class*="creator"], [id*="creator"], [class*="panel"], [id*="panel"], [class*="drawer"], [class*="sheet"], [class*="overlay"]';
  const TEMPLATE_PILLS = '#sound-unlock-pill, .sound-unlock-pill, .sound-prompt-pill';
  const PILL_DELAY_MS = 900;

  const contexts = new Set();
  const masters = new WeakMap();
  const mediaEls = new Set();
  const blockedMedia = new Set();
  const userSuspended = new WeakSet();
  let studioMuted = false;
  let studioEls = [];
  let studioWatchTimer = 0;
  let pillEl = null;
  let pillTimer = 0;

  // ==================== VAN TỔNG WEB AUDIO ====================
  const proto = window.AudioNode.prototype;
  const origConnect = proto.connect;
  const origDisconnect = proto.disconnect;

  function getMaster(ctx) {
    let master = masters.get(ctx);
    if (master) return master;
    master = ctx.createGain();
    master.gain.value = studioMuted ? 0 : 1;
    origConnect.call(master, ctx.destination);
    masters.set(ctx, master);
    contexts.add(ctx);
    try { ctx.addEventListener('statechange', schedulePill); } catch (e) {}
    schedulePill();
    return master;
  }

  function isDestination(node) {
    return !!(node && node.context && node === node.context.destination);
  }

  proto.connect = function (dest) {
    if (isDestination(dest) && masters.get(dest.context) !== this) {
      const args = Array.prototype.slice.call(arguments);
      args[0] = getMaster(dest.context);
      origConnect.apply(this, args);
      return dest;
    }
    return origConnect.apply(this, arguments);
  };

  proto.disconnect = function (dest) {
    if (isDestination(dest) && masters.has(dest.context) && masters.get(dest.context) !== this) {
      const args = Array.prototype.slice.call(arguments);
      args[0] = masters.get(dest.context);
      return origDisconnect.apply(this, args);
    }
    return origDisconnect.apply(this, arguments);
  };

  // Phân biệt "bị trình duyệt chặn" với "template tự suspend để tắt tiếng".
  const CtxProto = window.BaseAudioContext ? window.BaseAudioContext.prototype : (window.AudioContext && window.AudioContext.prototype);
  const AcProto = window.AudioContext && window.AudioContext.prototype;
  [AcProto, CtxProto].forEach((p) => {
    if (!p || !Object.prototype.hasOwnProperty.call(p, 'suspend') && !Object.prototype.hasOwnProperty.call(p, 'resume')) return;
    if (Object.prototype.hasOwnProperty.call(p, 'suspend')) {
      const origSuspend = p.suspend;
      p.suspend = function () { userSuspended.add(this); return origSuspend.apply(this, arguments); };
    }
    if (Object.prototype.hasOwnProperty.call(p, 'resume')) {
      const origResume = p.resume;
      p.resume = function () { userSuspended.delete(this); return origResume.apply(this, arguments); };
    }
  });

  function setMasterGain(value) {
    contexts.forEach((ctx) => {
      const master = masters.get(ctx);
      if (!master || ctx.state === 'closed') return;
      try {
        master.gain.cancelScheduledValues(ctx.currentTime);
        master.gain.setTargetAtTime(value, ctx.currentTime, 0.06);
      } catch (e) {
        master.gain.value = value;
      }
    });
  }

  // ==================== <audio> / <video> ====================
  const MediaProto = window.HTMLMediaElement && window.HTMLMediaElement.prototype;
  let origPlay = null;
  if (MediaProto) {
    origPlay = MediaProto.play;
    const origPause = MediaProto.pause;
    MediaProto.play = function () {
      mediaEls.add(this);
      if (studioMuted) muteMediaForStudio(this);
      const result = origPlay.apply(this, arguments);
      if (result && typeof result.then === 'function') {
        result.then(() => {
          blockedMedia.delete(this);
          schedulePill();
        }, (err) => {
          if (err && err.name === 'NotAllowedError') {
            blockedMedia.add(this);
            schedulePill();
          }
        });
      }
      return result;
    };
    MediaProto.pause = function () {
      blockedMedia.delete(this);
      return origPause.apply(this, arguments);
    };
  }

  function muteMediaForStudio(el) {
    if (el.__apkStudio) return;
    el.__apkStudio = true;
    el.__apkPrevMuted = el.muted;
    el.muted = true;
  }

  function restoreMediaAfterStudio(el) {
    if (!el.__apkStudio) return;
    el.__apkStudio = false;
    el.muted = !!el.__apkPrevMuted;
  }

  // ==================== MỞ KHÓA AUTOPLAY ====================
  function blockedContexts() {
    const list = [];
    contexts.forEach((ctx) => {
      if (ctx.state === 'suspended' && !userSuspended.has(ctx)) list.push(ctx);
    });
    return list;
  }

  function isBlocked() {
    return blockedContexts().length > 0 || blockedMedia.size > 0;
  }

  function unlock() {
    blockedContexts().forEach((ctx) => {
      try { ctx.resume().then(schedulePill, noop); } catch (e) {}
    });
    blockedMedia.forEach((el) => {
      try {
        const p = origPlay.call(el);
        if (p && typeof p.then === 'function') {
          p.then(() => { blockedMedia.delete(el); schedulePill(); }, noop);
        }
      } catch (e) {}
    });
    schedulePill();
  }

  ['pointerdown', 'touchend', 'keydown', 'click'].forEach((type) => {
    window.addEventListener(type, () => { if (isBlocked()) unlock(); }, { capture: true, passive: true });
  });

  // ==================== PILL "CHẠM ĐỂ BẬT ÂM THANH" ====================
  function isVisible(el) {
    if (!el || !el.isConnected) return false;
    const style = window.getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden') return false;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return false;
    // Modal hay ẩn bằng cách trượt ra ngoài màn hình hoặc làm mờ lớp cha.
    if (rect.bottom <= 0 || rect.right <= 0 || rect.top >= window.innerHeight || rect.left >= window.innerWidth) return false;
    for (let node = el; node && node !== document.documentElement; node = node.parentElement) {
      if (parseFloat(window.getComputedStyle(node).opacity) < 0.05) return false;
    }
    return true;
  }

  function templateHasOwnPill() {
    const pills = document.querySelectorAll(TEMPLATE_PILLS);
    for (let i = 0; i < pills.length; i++) {
      if (pills[i] !== pillEl && isVisible(pills[i])) return true;
    }
    return false;
  }

  function ensurePill() {
    if (pillEl || !document.body) return pillEl;
    const style = document.createElement('style');
    style.textContent = [
      '.apk-sound-pill{position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 64px);transform:translate(-50%,-8px);',
      'z-index:9000;padding:9px 16px;border-radius:999px;border:1px solid rgba(255,255,255,.28);',
      'background:rgba(15,23,42,.72);color:#f8fafc;font:600 13px/1.2 "Plus Jakarta Sans",system-ui,sans-serif;',
      'backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);box-shadow:0 8px 24px rgba(0,0,0,.35);',
      'cursor:pointer;opacity:0;pointer-events:none;transition:opacity .25s ease,transform .25s ease;white-space:nowrap}',
      '.apk-sound-pill.show{opacity:1;pointer-events:auto;transform:translate(-50%,0)}',
      'body.tiktok-clean-mode .apk-sound-pill{display:none!important}'
    ].join('');
    document.head.appendChild(style);
    pillEl = document.createElement('button');
    pillEl.type = 'button';
    pillEl.className = 'apk-sound-pill sound-unlock-pill';
    pillEl.setAttribute('aria-label', 'Bật âm thanh');
    pillEl.textContent = '🔊 Chạm để bật âm thanh';
    pillEl.addEventListener('click', unlock);
    document.body.appendChild(pillEl);
    return pillEl;
  }

  function updatePill() {
    pillTimer = 0;
    const shouldShow = isBlocked() && !studioMuted && !document.hidden && !templateHasOwnPill();
    if (shouldShow) {
      ensurePill();
      if (pillEl) pillEl.classList.add('show');
    } else if (pillEl) {
      pillEl.classList.remove('show');
    }
  }

  function schedulePill() {
    if (pillTimer) return;
    // Chờ một nhịp: template có thể tự resume hoặc tự hiện pill riêng.
    pillTimer = window.setTimeout(updatePill, pillEl && pillEl.classList.contains('show') ? 0 : PILL_DELAY_MS);
  }

  document.addEventListener('visibilitychange', schedulePill);

  // ==================== TẮT TIẾNG KHI MỞ STUDIO ====================
  function studioOpened(els) {
    studioEls = Array.isArray(els) ? els : [];
    if (!studioMuted) {
      studioMuted = true;
      setMasterGain(0);
      mediaEls.forEach(muteMediaForStudio);
    }
    updatePill();
    if (studioWatchTimer) window.clearInterval(studioWatchTimer);
    studioWatchTimer = 0;
    if (studioEls.length) {
      studioWatchTimer = window.setInterval(() => {
        if (!studioEls.some(isVisible)) studioClosed();
      }, 400);
    }
  }

  function studioClosed() {
    if (studioWatchTimer) window.clearInterval(studioWatchTimer);
    studioWatchTimer = 0;
    studioEls = [];
    if (!studioMuted) return;
    studioMuted = false;
    setMasterGain(1);
    mediaEls.forEach(restoreMediaAfterStudio);
    schedulePill();
  }

  function visibleCandidates() {
    const minArea = window.innerWidth * window.innerHeight * 0.12;
    const list = [];
    document.querySelectorAll(STUDIO_CANDIDATES).forEach((el) => {
      if (el === pillEl || el.matches(STUDIO_BUTTONS) || el.tagName === 'BUTTON') return;
      if (!isVisible(el)) return;
      const rect = el.getBoundingClientRect();
      if (rect.width * rect.height >= minArea) list.push(el);
    });
    return list;
  }

  // Bắt mọi cú bấm vào nút mở form chuẩn (kể cả khi payment-qr-kit tự bấm ở chế độ sửa).
  document.addEventListener('click', (event) => {
    const target = event.target && event.target.closest ? event.target.closest(STUDIO_BUTTONS) : null;
    if (!target) return;
    const before = new Set(visibleCandidates());
    let attempts = 0;
    const detect = () => {
      attempts += 1;
      const opened = visibleCandidates().filter((el) => !before.has(el));
      if (opened.length) {
        studioOpened(opened);
      } else if (attempts < 6) {
        window.setTimeout(detect, 120);
      }
    };
    window.setTimeout(detect, 30);
  }, true);

  window.AudioPolicyKit = {
    studioOpened: () => studioOpened([]),
    studioClosed,
    isStudioMuted: () => studioMuted,
    unlock,
    // Chỉ để kiểm tra/debug.
    debugState: () => ({
      contexts: Array.from(contexts).map((ctx) => ctx.state + ':' + masters.get(ctx).gain.value.toFixed(2)),
      media: mediaEls.size,
      blocked: isBlocked(),
      studioMuted,
      studioEls: studioEls.map((el) => el.id || el.className),
      pill: !!(pillEl && pillEl.classList.contains('show')),
      templatePill: templateHasOwnPill()
    })
  };
})();
