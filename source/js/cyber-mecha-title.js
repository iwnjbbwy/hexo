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

  /* Custom 3D Ice-Cyan Titanium Mecha SVG with Prominent Static Side Extrusion for "姜来" */
  function buildJiangLaiMechaSvg() {
    // 20-layer thick metallic 3D side-wall extrusion stepping right (+28px) & up (-8px)
    var slices = [
      { dx: 28.0, dy: -8.0, fill: "#12283a", stroke: "#5da9cc" },
      { dx: 26.6, dy: -7.6, fill: "#1b3a52" },
      { dx: 25.2, dy: -7.2, fill: "#285575" },
      { dx: 23.8, dy: -6.8, fill: "#3a769c" },
      { dx: 22.4, dy: -6.4, fill: "#539bc2" },
      { dx: 21.0, dy: -6.0, fill: "#75c1e3" },
      { dx: 19.6, dy: -5.6, fill: "#a4e2fa" },
      { dx: 18.2, dy: -5.2, fill: "#d2f5ff" },
      { dx: 16.8, dy: -4.8, fill: "#b5ebfc" },
      { dx: 15.4, dy: -4.4, fill: "#8bd4f0" },
      { dx: 14.0, dy: -4.0, fill: "#65b3d6" },
      { dx: 12.6, dy: -3.6, fill: "#4990b5" },
      { dx: 11.2, dy: -3.2, fill: "#367294" },
      { dx: 9.8,  dy: -2.8, fill: "#295a78" },
      { dx: 8.4,  dy: -2.4, fill: "#204861" },
      { dx: 7.0,  dy: -2.0, fill: "#18394f" },
      { dx: 5.6,  dy: -1.6, fill: "#132d40" },
      { dx: 4.2,  dy: -1.2, fill: "#0f2433" },
      { dx: 2.8,  dy: -0.8, fill: "#0c1c29" },
      { dx: 1.4,  dy: -0.4, fill: "#091520" }
    ];

    var extrudeMarkup = "";
    for (var i = 0; i < slices.length; i++) {
      var s = slices[i];
      extrudeMarkup +=
        '<use href="#jl-3d-glyphs" transform="translate(' + s.dx + ' ' + s.dy + ')" fill="' + s.fill + '"' +
        (s.stroke ? ' stroke="' + s.stroke + '" stroke-width="0.9"' : '') +
        ' />';
    }

    // Stacked horizontal LED bars along the central spine of "来"
    var spineLeds = [27, 35, 58, 66, 74, 102, 110, 118, 126, 134, 142, 149];
    var spineLedMarkup = "";
    for (var j = 0; j < spineLeds.length; j++) {
      var sy = spineLeds[j];
      spineLedMarkup +=
        '<rect x="312.5" y="' + sy + '" width="11" height="3.2" rx="1" fill="url(#jl-led-grad)" />';
    }

    return (
      '<svg class="jl-mecha-svg" viewBox="0 0 474 190" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="姜来">' +
        '<defs>' +
          '<!-- Cool Ice-Cyan Brushed Titanium Front Armor Gradient -->' +
          '<linearGradient id="jl-gunmetal-face" x1="12%" y1="0%" x2="88%" y2="100%">' +
            '<stop offset="0%" stop-color="#5d839e"/>' +
            '<stop offset="28%" stop-color="#355269"/>' +
            '<stop offset="56%" stop-color="#1e3447"/>' +
            '<stop offset="82%" stop-color="#2e4d63"/>' +
            '<stop offset="100%" stop-color="#132330"/>' +
          '</linearGradient>' +
          '<!-- Bright Ice-Cyan Metallic Bevel Rim -->' +
          '<linearGradient id="jl-metal-bevel" x1="0%" y1="0%" x2="100%" y2="100%">' +
            '<stop offset="0%" stop-color="#e8fbff"/>' +
            '<stop offset="45%" stop-color="var(--jl-led-edge, #00dcff)"/>' +
            '<stop offset="100%" stop-color="#2b5570"/>' +
          '</linearGradient>' +
          '<!-- Glowing Recessed Energy LED Gradient (Ice Cyan Default) -->' +
          '<linearGradient id="jl-led-grad" x1="0%" y1="0%" x2="100%" y2="0%">' +
            '<stop offset="0%" stop-color="var(--jl-led-edge, #00dcff)"/>' +
            '<stop offset="50%" stop-color="var(--jl-led-core, #ebfcff)"/>' +
            '<stop offset="100%" stop-color="var(--jl-led-edge, #00dcff)"/>' +
          '</linearGradient>' +
          '<!-- Floor Ambient Reflection Glow -->' +
          '<radialGradient id="jl-floor-glow" cx="50%" cy="50%" r="50%">' +
            '<stop offset="0%" stop-color="var(--jl-led-edge, #00dcff)" stop-opacity="0.38"/>' +
            '<stop offset="55%" stop-color="var(--jl-led-edge, #00dcff)" stop-opacity="0.12"/>' +
            '<stop offset="100%" stop-color="#000000" stop-opacity="0"/>' +
          '</radialGradient>' +
          '<!-- LED Bloom Filter -->' +
          '<filter id="jl-led-bloom" x="-30%" y="-30%" width="160%" height="160%">' +
            '<feGaussianBlur stdDeviation="2.4" result="blur"/>' +
            '<feMerge>' +
              '<feMergeNode in="blur"/>' +
              '<feMergeNode in="SourceGraphic"/>' +
            '</feMerge>' +
          '</filter>' +

          '<!-- Reusable Sharp Angular Geometric Shapes for "姜" & "来" -->' +
          '<g id="jl-3d-glyphs">' +
            '<!-- ===== 姜 (x: 26..196, y: 22..156) ===== -->' +
            '<polygon points="64,22 80,22 90,38 74,38"/>' +
            '<polygon points="142,22 158,22 148,38 132,38"/>' +
            '<polygon points="46,40 176,40 180,44 180,50 176,54 46,54 42,50 42,44"/>' +
            '<rect x="103" y="44" width="16" height="46"/>' +
            '<polygon points="58,59 164,59 168,63 168,68 164,72 58,72 54,68 54,63"/>' +
            '<polygon points="32,78 190,78 194,82 194,88 190,92 32,92 28,88 28,82"/>' +
            '<polygon points="30,107 192,107 196,111 196,116 192,120 30,120 26,116 26,111"/>' +
            '<polygon points="101,92 118,92 94,123 186,156 157,156 73,127"/>' +
            '<polygon points="136,96 154,96 142,126 62,156 34,156 125,123"/>' +

            '<!-- ===== 来 (x: 232..404, y: 22..156) ===== -->' +
            '<polygon points="313,22 323,22 327,26 327,156 309,156 309,26"/>' +
            '<polygon points="254,40 382,40 386,44 386,50 382,54 254,54 250,50 250,44"/>' +
            '<polygon points="258,59 274,59 284,76 268,76"/>' +
            '<polygon points="362,59 378,59 368,76 352,76"/>' +
            '<polygon points="236,81 400,81 404,85 404,92 400,96 236,96 232,92 232,85"/>' +
            '<polygon points="304,94 315,104 258,156 234,156"/>' +
            '<polygon points="332,94 402,156 378,156 321,104"/>' +
          '</g>' +
        '</defs>' +

        '<!-- Soft Floor Shadow & Ice-Cyan LED Reflection -->' +
        '<ellipse cx="122" cy="164" rx="94" ry="13" fill="url(#jl-floor-glow)"/>' +
        '<ellipse cx="328" cy="164" rx="94" ry="13" fill="url(#jl-floor-glow)"/>' +
        '<ellipse cx="226" cy="161" rx="204" ry="8" fill="rgba(0, 0, 0, 0.56)"/>' +

        '<!-- Subtle Minimal Energy Conduit Wires -->' +
        '<g fill="none" stroke="#142736" stroke-width="2" stroke-linecap="round">' +
          '<path d="M 193 88 C 209 88, 206 154, 218 159 L 230 159"/>' +
          '<path d="M 412 151 C 426 151, 424 162, 440 162"/>' +
        '</g>' +
        '<g filter="url(#jl-led-bloom)">' +
          '<line x1="226" y1="159" x2="232" y2="159" stroke="var(--jl-led-core, #ebfcff)" stroke-width="2.2" stroke-linecap="round"/>' +
          '<line x1="437" y1="162" x2="444" y2="162" stroke="var(--jl-led-core, #ebfcff)" stroke-width="2.2" stroke-linecap="round"/>' +
        '</g>' +

        '<!-- Layer 1: Deep 16-Layer 3D Metallic Side-Wall Extrusion -->' +
        '<g class="jl-extrude-group">' + extrudeMarkup + '</g>' +

        '<!-- Layer 2: Brushed Cool Titanium Front Armor Face -->' +
        '<use href="#jl-3d-glyphs" fill="url(#jl-gunmetal-face)" stroke="url(#jl-metal-bevel)" stroke-width="1.45" stroke-linejoin="bevel"/>' +

        '<!-- Layer 3: Machined Armor Panel Seams & Heat-Sink Ribs -->' +
        '<g stroke="#0e1e2b" stroke-width="1.2" opacity="0.88">' +
          '<line x1="103" y1="54" x2="119" y2="54"/>' +
          '<line x1="103" y1="60" x2="119" y2="60"/>' +
          '<line x1="103" y1="66" x2="119" y2="66"/>' +
          '<line x1="103" y1="72" x2="119" y2="72"/>' +
          '<line x1="88" y1="78" x2="88" y2="92"/>' +
          '<line x1="134" y1="78" x2="134" y2="92"/>' +
          '<line x1="286" y1="81" x2="286" y2="96"/>' +
          '<line x1="350" y1="81" x2="350" y2="96"/>' +
        '</g>' +
        '<!-- Micro Rivets -->' +
        '<g fill="#9edcf2">' +
          '<circle cx="48" cy="47" r="1.1"/><circle cx="174" cy="47" r="1.1"/>' +
          '<circle cx="34" cy="85" r="1.1"/><circle cx="188" cy="85" r="1.1"/>' +
          '<circle cx="256" cy="47" r="1.1"/><circle cx="380" cy="47" r="1.1"/>' +
          '<circle cx="238" cy="88.5" r="1.1"/><circle cx="398" cy="88.5" r="1.1"/>' +
        '</g>' +

        '<!-- Layer 4: Dark Recessed Light-Bar Slots -->' +
        '<g fill="#08131c" stroke="#08131c" stroke-linecap="round">' +
          '<rect x="54" y="44.5" width="42" height="5" rx="1"/>' +
          '<rect x="126" y="44.5" width="42" height="5" rx="1"/>' +
          '<rect x="64" y="63" width="32" height="4.8" rx="1"/>' +
          '<rect x="126" y="63" width="32" height="4.8" rx="1"/>' +
          '<rect x="40" y="82.5" width="44" height="5" rx="1"/>' +
          '<rect x="93" y="82.5" width="36" height="5" rx="1"/>' +
          '<rect x="138" y="82.5" width="44" height="5" rx="1"/>' +
          '<rect x="36" y="111" width="36" height="4.8" rx="1"/>' +
          '<rect x="150" y="111" width="36" height="4.8" rx="1"/>' +
          '<line x1="94" y1="129" x2="156" y2="150" stroke-width="5"/>' +
          '<line x1="128" y1="129" x2="62" y2="150" stroke-width="5"/>' +
          '<rect x="311.5" y="25.5" width="13" height="128" rx="1.5"/>' +
          '<rect x="262" y="44.5" width="38" height="5" rx="1"/>' +
          '<rect x="336" y="44.5" width="38" height="5" rx="1"/>' +
          '<rect x="244" y="86" width="56" height="5" rx="1"/>' +
          '<rect x="336" y="86" width="56" height="5" rx="1"/>' +
          '<line x1="302" y1="106" x2="251" y2="151" stroke-width="5.2"/>' +
          '<line x1="334" y1="106" x2="385" y2="151" stroke-width="5.2"/>' +
        '</g>' +

        '<!-- Layer 5: Glowing Segmented Ice-Cyan Energy Light-Bars -->' +
        '<g class="jl-led-bars" filter="url(#jl-led-bloom)">' +
          '<line x1="73" y1="26" x2="80" y2="34" stroke="url(#jl-led-grad)" stroke-width="3" stroke-linecap="round"/>' +
          '<line x1="149" y1="26" x2="142" y2="34" stroke="url(#jl-led-grad)" stroke-width="3" stroke-linecap="round"/>' +
          '<rect x="56" y="45.4" width="17" height="3.2" rx="1" fill="url(#jl-led-grad)"/>' +
          '<rect x="77" y="45.4" width="17" height="3.2" rx="1" fill="url(#jl-led-grad)"/>' +
          '<rect x="128" y="45.4" width="17" height="3.2" rx="1" fill="url(#jl-led-grad)"/>' +
          '<rect x="149" y="45.4" width="17" height="3.2" rx="1" fill="url(#jl-led-grad)"/>' +
          '<rect x="66" y="63.9" width="28" height="3" rx="1" fill="url(#jl-led-grad)"/>' +
          '<rect x="128" y="63.9" width="28" height="3" rx="1" fill="url(#jl-led-grad)"/>' +
          '<rect x="42" y="83.4" width="18" height="3.2" rx="1" fill="url(#jl-led-grad)"/>' +
          '<rect x="64" y="83.4" width="18" height="3.2" rx="1" fill="url(#jl-led-grad)"/>' +
          '<rect x="96" y="83.4" width="30" height="3.2" rx="1" fill="url(#jl-led-grad)"/>' +
          '<rect x="140" y="83.4" width="18" height="3.2" rx="1" fill="url(#jl-led-grad)"/>' +
          '<rect x="162" y="83.4" width="18" height="3.2" rx="1" fill="url(#jl-led-grad)"/>' +
          '<rect x="38" y="111.9" width="32" height="3" rx="1" fill="url(#jl-led-grad)"/>' +
          '<rect x="152" y="111.9" width="32" height="3" rx="1" fill="url(#jl-led-grad)"/>' +
          '<line x1="97" y1="130" x2="123" y2="139" stroke="url(#jl-led-grad)" stroke-width="3.2" stroke-linecap="round"/>' +
          '<line x1="130" y1="141.5" x2="155" y2="150" stroke="url(#jl-led-grad)" stroke-width="3.2" stroke-linecap="round"/>' +
          '<line x1="125" y1="130" x2="96" y2="139.5" stroke="url(#jl-led-grad)" stroke-width="3.2" stroke-linecap="round"/>' +
          '<line x1="89" y1="141.8" x2="62" y2="150" stroke="url(#jl-led-grad)" stroke-width="3.2" stroke-linecap="round"/>' +
          spineLedMarkup +
          '<rect x="264" y="45.4" width="16" height="3.2" rx="1" fill="url(#jl-led-grad)"/>' +
          '<rect x="284" y="45.4" width="14" height="3.2" rx="1" fill="url(#jl-led-grad)"/>' +
          '<rect x="338" y="45.4" width="14" height="3.2" rx="1" fill="url(#jl-led-grad)"/>' +
          '<rect x="356" y="45.4" width="16" height="3.2" rx="1" fill="url(#jl-led-grad)"/>' +
          '<line x1="267" y1="63" x2="275" y2="72" stroke="url(#jl-led-grad)" stroke-width="3" stroke-linecap="round"/>' +
          '<line x1="369" y1="63" x2="361" y2="72" stroke="url(#jl-led-grad)" stroke-width="3" stroke-linecap="round"/>' +
          '<rect x="246" y="86.9" width="24" height="3.2" rx="1" fill="url(#jl-led-grad)"/>' +
          '<rect x="275" y="86.9" width="23" height="3.2" rx="1" fill="url(#jl-led-grad)"/>' +
          '<rect x="338" y="86.9" width="23" height="3.2" rx="1" fill="url(#jl-led-grad)"/>' +
          '<rect x="366" y="86.9" width="24" height="3.2" rx="1" fill="url(#jl-led-grad)"/>' +
          '<line x1="299" y1="108" x2="278" y2="127" stroke="url(#jl-led-grad)" stroke-width="3.4" stroke-linecap="round"/>' +
          '<line x1="272" y1="132.5" x2="253" y2="149.5" stroke="url(#jl-led-grad)" stroke-width="3.4" stroke-linecap="round"/>' +
          '<line x1="337" y1="108" x2="358" y2="127" stroke="url(#jl-led-grad)" stroke-width="3.4" stroke-linecap="round"/>' +
          '<line x1="364" y1="132.5" x2="383" y2="149.5" stroke="url(#jl-led-grad)" stroke-width="3.4" stroke-linecap="round"/>' +
        '</g>' +
      '</svg>'
    );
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
      mainPart = rawText;
      subPart = userCfg.subText || "";
    }

    var mainMarkup =
      mainPart === "姜来"
        ? '<span class="jl-mecha-svg-wrap">' + buildJiangLaiMechaSvg() + '</span>'
        : '<span class="jl-brand-main-wrap">' +
            '<span class="jl-brand-sizer" aria-hidden="true">' + escapeHtml(mainPart) + '</span>' +
            '<span class="jl-brand-depth" aria-hidden="true">' + escapeHtml(mainPart) + '</span>' +
            '<span class="jl-brand-top" aria-hidden="true">' + escapeHtml(mainPart) + '</span>' +
          '</span>';

    titleEl.classList.add("jl-enhanced");
    titleEl.setAttribute("aria-label", mainPart + subPart);
    titleEl.innerHTML =
      '<span class="jl-mecha-title">' +
        '<svg class="jl-minimal-border" viewBox="0 0 600 180" preserveAspectRatio="none" aria-hidden="true">' +
          '<polygon class="jl-border-frame" points="16,2 584,2 598,16 598,164 584,178 16,178 2,164 2,16" />' +
          '<polyline class="jl-border-corner" points="2,34 2,16 16,2 34,2" />' +
          '<polyline class="jl-border-corner" points="566,2 584,2 598,16 598,34" />' +
          '<polyline class="jl-border-corner" points="598,146 598,164 584,178 566,178" />' +
          '<polyline class="jl-border-corner" points="34,178 16,178 2,164 2,146" />' +
        '</svg>' +
        mainMarkup +
        (subPart
          ? '<span class="jl-mecha-joint" aria-hidden="true"></span>' +
            '<span class="jl-brand-sub">' + escapeHtml(subPart) + '</span>'
          : "") +
      '</span>';
  }

  function syncHomeAside() {
    var uiCfg = window.CYBER_UI_CONFIG || {};
    var keepHomeAside = uiCfg.hideHomeAside === false;
    var root = document.documentElement;
    var isHome = Boolean(document.querySelector("#content-inner > #recent-posts"));

    root.classList.toggle("jl-keep-home-aside", keepHomeAside);
    root.classList.toggle("jl-hide-home-aside", !keepHomeAside && isHome);
  }

  function applyHomeEnhancements() {
    enhanceTopTitle();
    syncHomeAside();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", applyHomeEnhancements, { once: true });
  } else {
    applyHomeEnhancements();
  }

  // Re-apply when navigating via Hexo Butterfly PJAX
  document.addEventListener("pjax:complete", applyHomeEnhancements);
})(window, document);
