(function (window, document) {
  "use strict";

  var userCfg = window.CYBER_FOOTER_CONFIG || {};
  var START_RAW = userCfg.startDate || "2026-01-01T00:00:00+08:00";
  var LABEL_TEXT = userCfg.label || "运行时间";

  function parseStartTime(raw) {
    if (typeof raw === "number") return raw;
    var normalized = String(raw).trim();
    if (/^\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}/.test(normalized)) {
      normalized = normalized.replace(/\s+/, "T");
    }
    var ms = Date.parse(normalized);
    return isNaN(ms) ? Date.parse("2026-01-01T00:00:00+08:00") : ms;
  }

  var startMs = parseStartTime(START_RAW);
  var timerId = null;

  function pad2(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function computeDurationParts() {
    var diffSec = Math.max(0, Math.floor((Date.now() - startMs) / 1000));
    var days = Math.floor(diffSec / 86400);
    var hours = Math.floor((diffSec % 86400) / 3600);
    var mins = Math.floor((diffSec % 3600) / 60);
    var secs = diffSec % 60;
    return { days: days, hours: pad2(hours), mins: pad2(mins), secs: pad2(secs) };
  }

  function updateDom() {
    var box = document.getElementById("jl-footer-runtime");
    if (!box) return;
    var p = computeDurationParts();
    var dEl = box.querySelector("[data-jl-days]");
    var hEl = box.querySelector("[data-jl-hours]");
    var mEl = box.querySelector("[data-jl-mins]");
    var sEl = box.querySelector("[data-jl-secs]");
    if (dEl) dEl.textContent = String(p.days);
    if (hEl) hEl.textContent = p.hours;
    if (mEl) mEl.textContent = p.mins;
    if (sEl) sEl.textContent = p.secs;
  }

  function mountRuntimeWidget() {
    var target = document.getElementById("footer-wrap") || document.getElementById("footer");
    if (!target) return;

    var existing = document.getElementById("jl-footer-runtime");
    if (!existing) {
      var wrapper = document.createElement("div");
      wrapper.id = "jl-footer-runtime";
      wrapper.className = "jl-footer-runtime";
      wrapper.innerHTML =
        '<span class="jl-runtime-label">' +
          '<span class="jl-runtime-dot" aria-hidden="true"></span>' +
          escapeHtml(LABEL_TEXT) +
        '</span>' +
        '<span class="jl-runtime-sep" aria-hidden="true"></span>' +
        '<span class="jl-runtime-clock">' +
          '<span class="jl-runtime-segment"><span class="jl-runtime-num" data-jl-days>0</span><span class="jl-runtime-unit">天</span></span>' +
          '<span class="jl-runtime-segment"><span class="jl-runtime-num" data-jl-hours>00</span><span class="jl-runtime-unit">时</span></span>' +
          '<span class="jl-runtime-segment"><span class="jl-runtime-num" data-jl-mins>00</span><span class="jl-runtime-unit">分</span></span>' +
          '<span class="jl-runtime-segment"><span class="jl-runtime-num" data-jl-secs>00</span><span class="jl-runtime-unit">秒</span></span>' +
        '</span>';
      var customText = target.querySelector(".footer_custom_text");
      if (customText && customText.parentNode) {
        customText.insertAdjacentElement("afterend", wrapper);
      } else {
        target.appendChild(wrapper);
      }
    }

    updateDom();

    if (timerId) {
      clearInterval(timerId);
    }
    timerId = setInterval(updateDom, 1000);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountRuntimeWidget, { once: true });
  } else {
    mountRuntimeWidget();
  }

  // Re-mount cleanly across Hexo Butterfly PJAX navigations
  document.addEventListener("pjax:complete", mountRuntimeWidget);
})(window, document);
