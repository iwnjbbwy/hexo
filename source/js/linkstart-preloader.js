(function (window, document) {
  "use strict";

  var DEFAULT_CONFIG = {
    connectingText: "CONNECTING",
    completeTitle: "LINK START",
    minDuration: 2200,
    maxWait: 5500,
    completeHold: 900,
    fadeDuration: 950,
    corridorSpeed: 1.0,
    oncePerSession: false,
    sessionKey: "hexo_butterfly_linkstart_seen",
    allowSkip: true,
    accentColor: "#00dcff",
    accentRgb: "0, 220, 255"
  };

  var userCfg = window.LINKSTART_CONFIG || {};
  var cfg = {};
  for (var k in DEFAULT_CONFIG) {
    if (Object.prototype.hasOwnProperty.call(DEFAULT_CONFIG, k)) {
      cfg[k] = userCfg[k] !== undefined ? userCfg[k] : DEFAULT_CONFIG[k];
    }
  }

  // Optional: play only once per browser session
  if (cfg.oncePerSession && window.sessionStorage) {
    try {
      if (window.sessionStorage.getItem(cfg.sessionKey) === "1") {
        document.documentElement.classList.remove("ls-lock");
        var existing = document.getElementById("ls-preloader");
        if (existing) existing.remove();
        return;
      }
    } catch (e) {
      // Ignore storage restrictions
    }
  }

  function hexToRgbTuple(hex) {
    if (typeof hex !== "string") return null;
    var clean = hex.replace("#", "").trim();
    if (clean.length === 3) {
      clean = clean[0] + clean[0] + clean[1] + clean[1] + clean[2] + clean[2];
    }
    if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
    var r = parseInt(clean.slice(0, 2), 16);
    var g = parseInt(clean.slice(2, 4), 16);
    var b = parseInt(clean.slice(4, 6), 16);
    return r + ", " + g + ", " + b;
  }

  var rootStyle = document.documentElement.style;
  if (cfg.accentColor) {
    rootStyle.setProperty("--ls-accent", cfg.accentColor);
    var rgbTuple = userCfg.accentRgb || hexToRgbTuple(cfg.accentColor);
    if (rgbTuple) {
      rootStyle.setProperty("--ls-accent-rgb", rgbTuple);
    }
  }
  rootStyle.setProperty("--ls-fade-duration", cfg.fadeDuration + "ms");

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function buildPreloaderMarkup() {
    return (
      '<canvas id="ls-canvas" aria-hidden="true"></canvas>' +
      '<div class="ls-visor-optics" aria-hidden="true"></div>' +
      '<div class="ls-visor-rim" aria-hidden="true">' +
        '<div class="ls-visor-bridge-top"></div>' +
        '<div class="ls-visor-bridge-bottom"></div>' +
        '<span class="ls-corner ls-corner--tl"></span>' +
        '<span class="ls-corner ls-corner--tr"></span>' +
        '<span class="ls-corner ls-corner--bl"></span>' +
        '<span class="ls-corner ls-corner--br"></span>' +
      '</div>' +
      '<div class="ls-screen" role="dialog" aria-label="Loading Screen">' +
        '<div class="ls-phase-loading">' +
          '<div class="ls-connect-row">' +
            '<span class="ls-connect-label"><span class="ls-pulse-dot"></span>' + escapeHtml(cfg.connectingText) + '</span>' +
            '<span class="ls-percent" data-ls-percent>0%</span>' +
          '</div>' +
          '<div class="ls-bar-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" data-ls-bar-track>' +
            '<div class="ls-bar-fill" data-ls-bar-fill></div>' +
          '</div>' +
        '</div>' +
        '<div class="ls-phase-complete">' +
          '<h1 class="ls-link-start">' + escapeHtml(cfg.completeTitle) + '</h1>' +
          '<div class="ls-link-line" aria-hidden="true"></div>' +
        '</div>' +
      '</div>'
    );
  }

  function mountPreloaderElement() {
    var el = document.getElementById("ls-preloader");
    if (!el) {
      el = document.createElement("div");
      el.id = "ls-preloader";
      el.setAttribute("aria-label", "Loading");
      el.innerHTML = buildPreloaderMarkup();
      document.body.insertBefore(el, document.body.firstChild);
    } else if (!el.querySelector("#ls-canvas")) {
      el.innerHTML = buildPreloaderMarkup();
    }
    return el;
  }

  // Slow Abstract Perspective Line Corridor Engine
  function createCorridorEngine(canvas) {
    var ctx = canvas.getContext("2d");
    var width = 0;
    var height = 0;
    var dpr = 1;
    var gates = [];
    var railPulses = [];
    var drifts = [];
    var railAngles = [];
    var accentRgb = rootStyle.getPropertyValue("--ls-accent-rgb").trim() || cfg.accentRgb;

    function refreshAccent() {
      var computed = getComputedStyle(document.documentElement).getPropertyValue("--ls-accent-rgb").trim();
      if (computed) accentRgb = computed;
    }

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function initCorridor() {
      railAngles = [];
      var railCount = 12;
      for (var r = 0; r < railCount; r++) {
        railAngles.push((r * Math.PI * 2) / railCount + Math.PI / 12);
      }

      gates = [];
      var gateCount = 14;
      for (var i = 0; i < gateCount; i++) {
        gates.push({
          z: 0.05 + (i / gateCount) * 0.95,
          kind: i % 3 === 0 ? "brackets" : "chamfer",
          aspect: i % 2 === 0 ? 1.55 : 1.35
        });
      }

      railPulses = [];
      for (var p = 0; p < 18; p++) {
        railPulses.push({
          angle: railAngles[p % railAngles.length],
          z: 0.08 + Math.random() * 0.9,
          len: 0.07 + Math.random() * 0.08,
          alpha: 0.2 + Math.random() * 0.25
        });
      }

      drifts = [];
      for (var d = 0; d < 24; d++) {
        drifts.push({
          angle: Math.random() * Math.PI * 2,
          z: 0.08 + Math.random() * 0.9,
          len: 0.03 + Math.random() * 0.05,
          alpha: 0.1 + Math.random() * 0.2
        });
      }
    }

    function drawChamferRect(cx, cy, hw, hh, cut, bracketsOnly) {
      if (!bracketsOnly) {
        ctx.beginPath();
        ctx.moveTo(cx - hw + cut, cy - hh);
        ctx.lineTo(cx + hw - cut, cy - hh);
        ctx.lineTo(cx + hw, cy - hh + cut);
        ctx.lineTo(cx + hw, cy + hh - cut);
        ctx.lineTo(cx + hw - cut, cy + hh);
        ctx.lineTo(cx - hw + cut, cy + hh);
        ctx.lineTo(cx - hw, cy + hh - cut);
        ctx.lineTo(cx - hw, cy - hh + cut);
        ctx.closePath();
        ctx.stroke();
        return;
      }

      var seg = Math.min(hw, hh) * 0.34;
      ctx.beginPath();
      ctx.moveTo(cx - hw, cy - hh + seg);
      ctx.lineTo(cx - hw, cy - hh + cut);
      ctx.lineTo(cx - hw + cut, cy - hh);
      ctx.lineTo(cx - hw + seg, cy - hh);

      ctx.moveTo(cx + hw - seg, cy - hh);
      ctx.lineTo(cx + hw - cut, cy - hh);
      ctx.lineTo(cx + hw, cy - hh + cut);
      ctx.lineTo(cx + hw, cy - hh + seg);

      ctx.moveTo(cx + hw, cy + hh - seg);
      ctx.lineTo(cx + hw, cy + hh - cut);
      ctx.lineTo(cx + hw - cut, cy + hh);
      ctx.lineTo(cx + hw - seg, cy + hh);

      ctx.moveTo(cx - hw + seg, cy + hh);
      ctx.lineTo(cx - hw + cut, cy + hh);
      ctx.lineTo(cx - hw, cy + hh - cut);
      ctx.lineTo(cx - hw, cy + hh - seg);
      ctx.stroke();
    }

    function render(dt, speedMult) {
      ctx.clearRect(0, 0, width, height);
      var cx = width * 0.5;
      var cy = height * 0.5;
      var maxDist = Math.hypot(cx, cy) * 1.1;

      // 1. Perspective Corridor Rails
      for (var r = 0; r < railAngles.length; r++) {
        var ang = railAngles[r];
        var xStart = cx + Math.cos(ang) * 42;
        var yStart = cy + Math.sin(ang) * 42;
        var xEnd = cx + Math.cos(ang) * maxDist;
        var yEnd = cy + Math.sin(ang) * maxDist;

        var grad = ctx.createLinearGradient(xStart, yStart, xEnd, yEnd);
        grad.addColorStop(0, "rgba(" + accentRgb + ", 0)");
        grad.addColorStop(0.28, "rgba(" + accentRgb + ", 0.10)");
        grad.addColorStop(1, "rgba(" + accentRgb + ", 0.18)");

        ctx.strokeStyle = grad;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(xStart, yStart);
        ctx.lineTo(xEnd, yEnd);
        ctx.stroke();
      }

      // 2. Slow-Traversing Abstract Corridor Gates
      var gateStep = 0.000145 * cfg.corridorSpeed * speedMult * dt;
      var baseWidth = Math.min(width, height) * 0.34;
      for (var i = 0; i < gates.length; i++) {
        var g = gates[i];
        g.z -= gateStep;
        if (g.z <= 0.04) {
          g.z += 0.96;
        }

        var persp = 1 / g.z;
        var hw = (baseWidth * 0.32) * persp * g.aspect;
        var hh = (baseWidth * 0.32) * persp;
        if (hw > width * 1.4 && hh > height * 1.4) continue;

        var depthFade = Math.sin(Math.min(1, Math.max(0, (1 - g.z) / 0.96)) * Math.PI);
        var alpha = depthFade * (g.kind === "brackets" ? 0.32 : 0.22);
        if (alpha <= 0.01) continue;

        ctx.strokeStyle = "rgba(" + accentRgb + ", " + alpha.toFixed(3) + ")";
        ctx.lineWidth = Math.max(0.7, (1 - g.z) * 1.4);
        var cut = Math.min(hw, hh) * 0.14;
        drawChamferRect(cx, cy, hw, hh, cut, g.kind === "brackets");
      }

      // 3. Slow Gliding Light Pulses Along Rails
      var pulseStep = 0.00019 * cfg.corridorSpeed * speedMult * dt;
      for (var p = 0; p < railPulses.length; p++) {
        var rp = railPulses[p];
        rp.z -= pulseStep;
        if (rp.z <= 0.05) {
          rp.z = 0.96;
        }
        var r1 = (1 / (rp.z + rp.len)) * 56;
        var r2 = (1 / rp.z) * 56;
        if (r1 > maxDist) continue;

        var px1 = cx + Math.cos(rp.angle) * r1;
        var py1 = cy + Math.sin(rp.angle) * r1;
        var px2 = cx + Math.cos(rp.angle) * r2;
        var py2 = cy + Math.sin(rp.angle) * r2;
        var pAlpha = rp.alpha * Math.sin(Math.min(1, (1 - rp.z) / 0.95) * Math.PI);

        ctx.strokeStyle = "rgba(" + accentRgb + ", " + Math.max(0, pAlpha).toFixed(3) + ")";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(px1, py1);
        ctx.lineTo(px2, py2);
        ctx.stroke();
      }

      // 4. Sparse Slow Ambient Line Particles
      var driftStep = 0.00016 * cfg.corridorSpeed * speedMult * dt;
      for (var d = 0; d < drifts.length; d++) {
        var dr = drifts[d];
        dr.z -= driftStep;
        if (dr.z <= 0.05) {
          dr.z = 0.96;
          dr.angle = Math.random() * Math.PI * 2;
        }
        var dr1 = (1 / (dr.z + dr.len)) * 46;
        var dr2 = (1 / dr.z) * 46;
        if (dr1 > maxDist) continue;

        var dAlpha = dr.alpha * Math.sin(Math.min(1, (1 - dr.z) / 0.95) * Math.PI);
        ctx.strokeStyle = "rgba(" + accentRgb + ", " + Math.max(0, dAlpha).toFixed(3) + ")";
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(dr.angle) * dr1, cy + Math.sin(dr.angle) * dr1);
        ctx.lineTo(cx + Math.cos(dr.angle) * dr2, cy + Math.sin(dr.angle) * dr2);
        ctx.stroke();
      }
    }

    resize();
    initCorridor();

    return {
      resize: resize,
      reset: initCorridor,
      render: render,
      refreshAccent: refreshAccent
    };
  }

  function startController() {
    document.documentElement.classList.add("ls-lock");
    var el = mountPreloaderElement();
    var canvas = el.querySelector("#ls-canvas");
    var percentEl = el.querySelector("[data-ls-percent]");
    var barFillEl = el.querySelector("[data-ls-bar-fill]");
    var barTrackEl = el.querySelector("[data-ls-bar-track]");

    var corridor = createCorridorEngine(canvas);
    var rafId = null;
    var pageLoaded = document.readyState === "complete";
    var startTime = performance.now();
    var lastFrame = startTime;
    var displayProgress = 0;
    var completed = false;
    var timers = [];

    function scheduleTimer(fn, delay) {
      var id = setTimeout(fn, delay);
      timers.push(id);
      return id;
    }

    function clearAllTimers() {
      for (var i = 0; i < timers.length; i++) {
        clearTimeout(timers[i]);
      }
      timers = [];
    }

    function onWindowLoad() {
      pageLoaded = true;
    }
    if (!pageLoaded) {
      window.addEventListener("load", onWindowLoad, { once: true });
    }

    function finishSequence(immediateSkip) {
      if (completed) return;
      completed = true;

      if (cfg.oncePerSession && window.sessionStorage) {
        try {
          window.sessionStorage.setItem(cfg.sessionKey, "1");
        } catch (e) {
          // Ignore storage errors
        }
      }

      if (immediateSkip) {
        el.classList.add("is-complete");
        el.classList.add("is-leaving");
        document.documentElement.classList.remove("ls-lock");
        scheduleTimer(function () {
          el.classList.add("is-hidden");
          if (rafId) {
            cancelAnimationFrame(rafId);
            rafId = null;
          }
        }, cfg.fadeDuration);
        return;
      }

      // Brief beat at 100%, then reveal "LINK START" on visor screen, then fade transparently into homepage
      scheduleTimer(function () {
        el.classList.add("is-complete");
        scheduleTimer(function () {
          el.classList.add("is-leaving");
          document.documentElement.classList.remove("ls-lock");
          scheduleTimer(function () {
            el.classList.add("is-hidden");
            if (rafId) {
              cancelAnimationFrame(rafId);
              rafId = null;
            }
          }, cfg.fadeDuration);
        }, cfg.completeHold);
      }, 180);
    }

    function skipNow() {
      if (completed) return;
      displayProgress = 100;
      percentEl.textContent = "100%";
      barFillEl.style.width = "100%";
      if (barTrackEl) barTrackEl.setAttribute("aria-valuenow", "100");
      finishSequence(true);
    }

    function onKeyDown(e) {
      if (e.key === "Escape" && cfg.allowSkip && !completed) {
        skipNow();
      }
    }

    if (cfg.allowSkip) {
      el.addEventListener("click", function () {
        if (!completed) skipNow();
      });
      window.addEventListener("keydown", onKeyDown);
    }

    window.addEventListener("resize", corridor.resize);

    function computeTargetProgress(elapsed) {
      var readyScore =
        document.readyState === "complete" ? 100 :
        document.readyState === "interactive" ? 72 : 38;

      var imgs = document.images;
      if (imgs && imgs.length > 0 && !pageLoaded) {
        var loadedImgs = 0;
        for (var i = 0; i < imgs.length; i++) {
          if (imgs[i].complete) loadedImgs++;
        }
        readyScore = Math.max(readyScore, Math.round(40 + (loadedImgs / imgs.length) * 55));
      }

      var timeRatio = Math.min(1, elapsed / cfg.minDuration);
      var easedTime = 1 - Math.pow(1 - timeRatio, 2.0);

      if (elapsed >= cfg.maxWait) {
        pageLoaded = true;
      }

      if (pageLoaded && elapsed >= cfg.minDuration) {
        return 100;
      }

      var cap = pageLoaded ? 99 : Math.min(94, readyScore);
      return Math.min(cap, easedTime * 100);
    }

    function tick(now) {
      var dt = Math.min(50, now - lastFrame);
      lastFrame = now;
      var elapsed = now - startTime;

      if (!completed) {
        var target = computeTargetProgress(elapsed);
        displayProgress += (target - displayProgress) * Math.min(1, dt * 0.011);
        if (target === 100 && displayProgress > 99.2) {
          displayProgress = 100;
        }

        var shown = Math.floor(displayProgress);
        percentEl.textContent = shown + "%";
        barFillEl.style.width = displayProgress.toFixed(2) + "%";
        if (barTrackEl) barTrackEl.setAttribute("aria-valuenow", String(shown));

        if (displayProgress >= 100) {
          finishSequence(false);
        }
      }

      var speedMult = 1.0 + (displayProgress / 100) * 0.35 + (completed ? 0.5 : 0);
      corridor.render(dt, speedMult);

      if (!el.classList.contains("is-hidden")) {
        rafId = requestAnimationFrame(tick);
      }
    }

    rafId = requestAnimationFrame(tick);

    window.LinkStartPreloader = {
      skip: skipNow,
      replay: function () {
        clearAllTimers();
        if (rafId) cancelAnimationFrame(rafId);
        completed = false;
        displayProgress = 0;
        pageLoaded = true;
        startTime = performance.now();
        lastFrame = startTime;

        el.classList.remove("is-hidden", "is-leaving", "is-complete");
        document.documentElement.classList.add("ls-lock");
        barFillEl.style.width = "0%";
        percentEl.textContent = "0%";
        if (barTrackEl) barTrackEl.setAttribute("aria-valuenow", "0");
        corridor.refreshAccent();
        corridor.resize();
        corridor.reset();
        rafId = requestAnimationFrame(tick);
      }
    };
  }

  if (document.body) {
    startController();
  } else {
    document.addEventListener("DOMContentLoaded", startController, { once: true });
  }
})(window, document);
