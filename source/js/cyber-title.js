/**
 * Hexo Butterfly 首页标题配置脚本 - 姜来实验室（原图 1:1 透明 PNG 直出）
 * 放置路径：<Hexo根目录>/source/js/cyber-title.js
 * 配套资源：<Hexo根目录>/source/img/cyber-title.png
 *           <Hexo根目录>/source/css/cyber-title.css
 *
 * 功能特性：
 * - 严格按原图透明 PNG 1:1 渲染首页标题“姜来实验室”，零失真、零重绘偏差
 * - 自动兼容 Hexo Butterfly 首页（仅作用于 #page-header.full_page #site-title）与 PJAX 局部刷新
 * - 保留 SEO 与读屏器语义文本 <h1>姜来实验室</h1>
 * - 自动适配本地双击预览（file:// 协议）与线上 Hexo 站点根路径（/img/cyber-title.png）
 * - 图片异常缺失时自动平滑降级为文字标题，避免破图
 */
(function () {
  'use strict';

  const DEFAULT_CONFIG = {
    // 站点无障碍与回退标题文本
    titleText: '姜来实验室',
    mainText: '姜来',
    subText: '实验室',
    // Hexo 线上图片路径（对应 <Hexo根目录>/source/img/cyber-title.png）
    imageUrl: '/img/cyber-title.png',
    // 标题响应式显示宽度（在原基础上缩小至 0.6 倍）
    titleWidth: 'clamp(144px, 36.6vw, 451px)',
    // 叠加 3D 角度微调（原图本身已是恒定微侧 3D 视角，默认保持 0° 原样直出）
    rotateY: 0,
    rotateX: 0,
    // 背后左冷右暖环境辉光与立体投影强度
    glowIntensity: 1,
    shadowOpacity: 0.65
  };

  function getActiveConfig() {
    return Object.assign({}, DEFAULT_CONFIG, window.JLL_TITLE_CONFIG || {});
  }

  /**
   * 解析图片地址：本地直接双击预览 HTML（file://）时自动兼容相对路径 ./img/cyber-title.png
   */
  function resolveImageUrl(url) {
    if (window.location.protocol === 'file:' && url.startsWith('/')) {
      return '.' + url;
    }
    return url;
  }

  /**
   * 异常兜底：当图片路径尚未复制到 source/img/ 时回退为冷暖渐变文字，不显示破图
   */
  function mountFallbackText(titleEl, config) {
    titleEl.textContent = '';
    const srOnly = document.createElement('span');
    srOnly.className = 'jll-sr-only';
    srOnly.textContent = config.titleText;
    titleEl.appendChild(srOnly);

    const row = document.createElement('span');
    row.className = 'jll-fallback-row';
    row.setAttribute('aria-hidden', 'true');

    const mainSpan = document.createElement('span');
    mainSpan.className = 'jll-fallback-main';
    mainSpan.textContent = config.mainText;

    const subSpan = document.createElement('span');
    subSpan.className = 'jll-fallback-sub';
    subSpan.textContent = config.subText;

    row.appendChild(mainSpan);
    row.appendChild(subSpan);
    titleEl.appendChild(row);
  }

  /**
   * 挂载首页标题原图配置
   */
  function mountCyberTitle(forceRerender) {
    const titleEl = document.querySelector('#page-header.full_page #site-title');
    if (!titleEl) return;
    if (!forceRerender && titleEl.dataset.cyberTitleMounted === 'true') return;

    const config = getActiveConfig();
    titleEl.dataset.cyberTitleMounted = 'true';
    titleEl.classList.add('jll-cyber-title');
    titleEl.setAttribute('aria-label', config.titleText);

    // 同步全局 CSS 配置变量
    const rootStyle = document.documentElement.style;
    rootStyle.setProperty('--jll-title-width', String(config.titleWidth));
    rootStyle.setProperty('--jll-rot-y', config.rotateY + 'deg');
    rootStyle.setProperty('--jll-rot-x', config.rotateX + 'deg');
    rootStyle.setProperty('--jll-glow-intensity', String(config.glowIntensity));
    rootStyle.setProperty('--jll-shadow-opacity', String(config.shadowOpacity));

    const stage = document.createElement('span');
    stage.className = 'jll-title-stage';
    stage.setAttribute('aria-hidden', 'true');

    // 下层冷暖氛围底光
    const aura = document.createElement('span');
    aura.className = 'jll-ambient-glow';
    stage.appendChild(aura);

    // 1:1 原图雕塑载体
    const frame = document.createElement('span');
    frame.className = 'jll-title-frame';

    const img = document.createElement('img');
    img.className = 'jll-title-img';
    img.src = resolveImageUrl(config.imageUrl);
    img.alt = config.titleText;
    img.width = 1240;
    img.height = 428;
    img.loading = 'eager';
    img.decoding = 'sync';
    img.draggable = false;
    try {
      img.setAttribute('fetchpriority', 'high');
    } catch (e) {
      // 忽略低版本浏览器不支持的属性
    }

    img.addEventListener('error', function () {
      mountFallbackText(titleEl, config);
    });

    frame.appendChild(img);
    stage.appendChild(frame);

    // 写入无障碍语义节点 + 原图展示舞台
    titleEl.textContent = '';
    const srOnly = document.createElement('span');
    srOnly.className = 'jll-sr-only';
    srOnly.textContent = config.titleText;
    titleEl.appendChild(srOnly);
    titleEl.appendChild(stage);
  }

  // 暴露实时更新接口（供预览面板或自定义脚本调用）
  window.renderJllCyberTitle = function () {
    mountCyberTitle(true);
  };

  // 首次加载挂载
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      mountCyberTitle(false);
    });
  } else {
    mountCyberTitle(false);
  }

  // 原生兼容 Hexo Butterfly PJAX 局部刷新
  document.addEventListener('pjax:complete', function () {
    mountCyberTitle(false);
  });
})();
