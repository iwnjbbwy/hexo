/**
 * Hexo Butterfly - Sword Art Online "LINK START" Preloader Controller (完整版 · 2-3秒维持)
 * 支持：完整 NerveGear HUD、实时资源进度结合 2.5 秒平滑推进、100% LINK START 爆发转场、PJAX 兼容、超时兜底
 */
(function () {
  'use strict';

  const CONFIG = {
    minDuration: 2500,       // 首屏至少维持 2500ms（2.5秒，配合淡出约 2.5~3 秒）
    pjaxMinDuration: 2200,   // PJAX 站内跳页维持时长（2.2秒；若希望切页更快可改小如 900）
    burstDuration: 380,      // 到达 100% 后 "LINK START!" 爆发停顿毫秒数
    firstLoadTimeout: 6500,  // 首屏最大等待兜底（防止第三方脚本卡死）
    pjaxTimeout: 3500        // PJAX 最大等待兜底
  };

  const PHASES = [
    { min: 0,   tag: 'BOOT',   msg: 'CONNECTING TO NERVEGEAR...' },
    { min: 25,  tag: 'CALIB',  msg: 'CALIBRATING SENSORY DATA...' },
    { min: 55,  tag: 'SYNC',   msg: 'SYNCHRONIZING NEURAL LINK...' },
    { min: 82,  tag: 'WORLD',  msg: 'INITIALIZING AINCRAD WORLD...' },
    { min: 100, tag: 'ONLINE', msg: 'NEURAL LINK ESTABLISHED.' }
  ];

  const MARKUP = `
    <div class="ls-stage">
      <div class="ls-grid"></div>
      <div class="ls-tunnel">
        <div class="ls-rays"></div>
        <div class="ls-warp-ring"></div>
        <div class="ls-warp-ring"></div>
        <div class="ls-warp-ring"></div>
        <div class="ls-warp-ring"></div>
        <div class="ls-warp-ring"></div>
      </div>
      <div class="ls-scanlines"></div>

      <div class="ls-hud-frame">
        <div class="ls-corner ls-corner-tl"></div>
        <div class="ls-corner ls-corner-tr"></div>
        <div class="ls-corner ls-corner-bl"></div>
        <div class="ls-corner ls-corner-br"></div>
        <div class="ls-meta-top">
          <span><i class="ls-blink-dot"></i>NERVEGEAR // SYS.V2.4</span>
          <span class="ls-meta-ping">SYNC: ACTIVE</span>
        </div>
        <div class="ls-meta-bottom">
          <span>PROTOCOL: FULL-DIVE</span>
          <span>AINCRAD.GATEWAY</span>
        </div>
      </div>

      <div class="ls-center">
        <div class="ls-rings-box">
          <div class="ls-ring-outer"></div>
          <div class="ls-ring-mid"></div>
          <div class="ls-ring-inner"></div>
          <svg class="ls-progress-svg" viewBox="0 0 260 260" aria-hidden="true">
            <defs>
              <linearGradient id="lsArcGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#2979ff" />
                <stop offset="45%" stop-color="#00f0ff" />
                <stop offset="80%" stop-color="#00ffaa" />
                <stop offset="100%" stop-color="#b84dff" />
              </linearGradient>
            </defs>
            <circle class="ls-progress-track" cx="130" cy="130" r="104"></circle>
            <circle class="ls-progress-arc" cx="130" cy="130" r="104"></circle>
          </svg>
          <div class="ls-core-readout">
            <div class="ls-sys-label">NEURAL SYNC</div>
            <div class="ls-percent">
              <span class="ls-percent-num">0</span>
              <span class="ls-percent-unit">%</span>
            </div>
            <div class="ls-phase-tag">BOOT</div>
          </div>
        </div>

        <div class="ls-brand-wrap">
          <div class="ls-title">INITIALIZING</div>
          <div class="ls-bar-outer" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
            <div class="ls-bar-fill"></div>
            <div class="ls-bar-segments"></div>
          </div>
          <div class="ls-status-row">
            <span class="ls-status-msg">CONNECTING TO NERVEGEAR...</span>
            <span class="ls-status-ratio">000 / 100</span>
          </div>
        </div>
      </div>
    </div>
  `;

  let box = null;
  let els = null;
  let rafId = null;
  let safetyTimer = null;
  let finishTimer = null;
  let sessionStartTime = 0;
  let activeMinDuration = CONFIG.minDuration;
  let currentProgress = 0;
  let pageReady = false;
  let isFinished = false;

  function ensureBox() {
    box = document.getElementById('loading-box');
    if (!box) {
      box = document.createElement('div');
      box.id = 'loading-box';
      (document.body || document.documentElement).prepend(box);
    }
    box.classList.add('ls-managed');

    if (!box.querySelector('.ls-stage')) {
      box.insertAdjacentHTML('beforeend', MARKUP);
    }

    els = {
      num: box.querySelector('.ls-percent-num'),
      tag: box.querySelector('.ls-phase-tag'),
      title: box.querySelector('.ls-title'),
      msg: box.querySelector('.ls-status-msg'),
      ratio: box.querySelector('.ls-status-ratio'),
      bar: box.querySelector('.ls-bar-outer'),
      ping: box.querySelector('.ls-meta-ping')
    };
  }

  function computeRealProgress() {
    if (pageReady) return 100;

    let base = 16;
    if (document.readyState === 'interactive') base = 48;
    else if (document.readyState === 'complete') base = 90;

    const imgs = document.images;
    if (imgs && imgs.length > 0) {
      let loaded = 0;
      for (let i = 0; i < imgs.length; i++) {
        if (imgs[i].complete) loaded++;
      }
      base = Math.max(base, 20 + Math.round((loaded / imgs.length) * 68));
    }
    return Math.min(94, base);
  }

  function renderProgress(val) {
    const clamped = Math.min(100, Math.max(0, val));
    const rounded = Math.round(clamped);
    box.style.setProperty('--ls-progress', clamped.toFixed(2));

    if (els.num) els.num.textContent = String(rounded);
    if (els.ratio) els.ratio.textContent = String(rounded).padStart(3, '0') + ' / 100';
    if (els.bar) els.bar.setAttribute('aria-valuenow', String(rounded));

    let phase = PHASES[0];
    for (let i = PHASES.length - 1; i >= 0; i--) {
      if (rounded >= PHASES[i].min) {
        phase = PHASES[i];
        break;
      }
    }
    if (els.tag) els.tag.textContent = phase.tag;
    if (els.msg) els.msg.textContent = phase.msg;
    if (els.title) {
      els.title.textContent = rounded >= 100 ? 'LINK START!' : 'INITIALIZING';
    }
    if (els.ping) {
      els.ping.textContent = rounded >= 100 ? 'SYNC: 100% OK' : 'SYNC: ACTIVE';
    }
  }

  function tick() {
    if (isFinished) return;

    const elapsed = performance.now() - sessionStartTime;
    const climbDuration = Math.max(600, activeMinDuration - CONFIG.burstDuration);
    const ratio = Math.min(1, elapsed / climbDuration);
    const eased = 1 - Math.pow(1 - ratio, 2.0);
    const real = computeRealProgress();

    let target;
    if (pageReady && elapsed >= climbDuration) {
      target = 100;
    } else if (pageReady) {
      target = eased * 99;
    } else {
      target = Math.min(95, Math.max(eased * 95, real * 0.85));
    }

    const lerpSpeed = pageReady && elapsed >= climbDuration ? 0.32 : 0.16;
    currentProgress += (target - currentProgress) * lerpSpeed;

    if (pageReady && elapsed >= climbDuration && 100 - currentProgress < 0.5) {
      currentProgress = 100;
    }

    renderProgress(currentProgress);

    if (currentProgress >= 100 && pageReady && elapsed >= climbDuration) {
      triggerBurstAndExit();
      return;
    }

    rafId = requestAnimationFrame(tick);
  }

  function triggerBurstAndExit() {
    if (isFinished) return;
    isFinished = true;
    cancelAnimationFrame(rafId);
    clearTimeout(safetyTimer);

    box.classList.add('ls-burst');
    finishTimer = setTimeout(() => {
      box.classList.add('loaded', 'ls-done');
      if (document.body) document.body.style.overflow = '';
    }, CONFIG.burstDuration);
  }

  function startSession(pjaxMode) {
    ensureBox();
    clearTimeout(safetyTimer);
    clearTimeout(finishTimer);
    cancelAnimationFrame(rafId);

    const isPjax = Boolean(pjaxMode);
    activeMinDuration = isPjax ? CONFIG.pjaxMinDuration : CONFIG.minDuration;
    sessionStartTime = performance.now();
    currentProgress = 0;
    pageReady = false;
    isFinished = false;

    box.classList.remove('loaded', 'ls-done', 'ls-burst');
    if (document.body) document.body.style.overflow = 'hidden';

    renderProgress(0);
    rafId = requestAnimationFrame(tick);

    const timeout = isPjax ? CONFIG.pjaxTimeout : CONFIG.firstLoadTimeout;
    safetyTimer = setTimeout(completeSession, timeout);
  }

  function completeSession() {
    if (!box || isFinished) return;
    pageReady = true;
  }

  function init() {
    ensureBox();

    // 监听 Butterfly 原生 preloader.endLoading() 添加 .loaded 的动作
    const observer = new MutationObserver(() => {
      if (box.classList.contains('loaded') && !box.classList.contains('ls-done')) {
        completeSession();
      }
    });
    observer.observe(box, { attributes: true, attributeFilter: ['class'] });

    startSession(false);
    if (document.readyState === 'complete') {
      completeSession();
    } else {
      window.addEventListener('load', completeSession, { once: true });
    }

    // 适配 Butterfly PJAX
    document.addEventListener('pjax:send', () => startSession(true));
    document.addEventListener('pjax:complete', completeSession);

    if (window.btf && typeof window.btf.addGlobalFn === 'function') {
      window.btf.addGlobalFn('pjaxSend', () => startSession(true), 'ls_preloader_send');
      window.btf.addGlobalFn('pjaxComplete', completeSession, 'ls_preloader_complete');
    }

    // 调试接口
    window.LinkStartLoader = {
      start: (pjax) => startSession(pjax),
      complete: completeSession,
      replay: () => {
        startSession(false);
        completeSession();
      }
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
