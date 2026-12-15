(function (window, document) {
  "use strict";

  var userCfg = window.CYBER_TITLE_CONFIG || {};
  var MAIN_TEXT = userCfg.mainText || "姜来";
  var SUB_TEXT = userCfg.subText || "实验室";

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function enhanceTopTitle() {
    var titleEl = document.querySelector("#page-header.full_page #site-title");
    if (!titleEl || titleEl.classList.contains("jl-enhanced")) return;

    var rawText = (titleEl.textContent || "").trim();
    var mainPart = MAIN_TEXT;
    var subPart = SUB_TEXT;

    if (rawText && rawText.indexOf(MAIN_TEXT) === 0) {
      var rest = rawText.slice(MAIN_TEXT.length).trim();
      if (rest) subPart = rest;
    } else if (rawText && rawText !== MAIN_TEXT + SUB_TEXT) {
      // Allow custom site titles while keeping mecha framing if configured differently
      mainPart = rawText;
      subPart = userCfg.subText || "";
    }

    titleEl.classList.add("jl-enhanced");
    titleEl.setAttribute("aria-label", mainPart + subPart);
    titleEl.innerHTML =
      '<span class="jl-mecha-title">' +
        '<span class="jl-armor-corner jl-armor-corner--tl" aria-hidden="true"></span>' +
        '<span class="jl-armor-corner jl-armor-corner--tr" aria-hidden="true"></span>' +
        '<span class="jl-armor-corner jl-armor-corner--bl" aria-hidden="true"></span>' +
        '<span class="jl-armor-corner jl-armor-corner--br" aria-hidden="true"></span>' +
        '<span class="jl-brand-main" data-text="' + escapeHtml(mainPart) + '">' + escapeHtml(mainPart) + '</span>' +
        (subPart
          ? '<span class="jl-mecha-joint" aria-hidden="true"><span></span><span></span></span>' +
            '<span class="jl-brand-sub">' + escapeHtml(subPart) + '</span>'
          : "") +
      '</span>';
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", enhanceTopTitle, { once: true });
  } else {
    enhanceTopTitle();
  }

  // Re-apply when navigating back to homepage via Hexo Butterfly PJAX
  document.addEventListener("pjax:complete", enhanceTopTitle);
})(window, document);
