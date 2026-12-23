/* ==========================================================================
   Hexo Butterfly — Sidebar 3D Mesh-Dot Tag Sphere (Canvas)
   - Non-invasive: reads #aside-content .card-tags .card-tag-cloud links
   - Supports aside.hide toggle (ResizeObserver), PJAX, Dark Mode, HiDPI
   ========================================================================== */
(function () {
  let state = null;

  function cleanup() {
    if (!state) return;
    if (state.rafId) cancelAnimationFrame(state.rafId);
    if (state.ro) state.ro.disconnect();
    if (state.onVisibility) {
      document.removeEventListener('visibilitychange', state.onVisibility);
    }
    state = null;
  }

  function initTagSphere() {
    cleanup();

    const cloud = document.querySelector('#aside-content .card-tags .card-tag-cloud');
    if (!cloud) return;

    const links = Array.from(cloud.querySelectorAll('a'));
    if (!links.length) return;

    const tags = links
      .map((a) => ({
        text: a.textContent.trim(),
        href: a.getAttribute('href')
      }))
      .filter((t) => t.text && t.href);

    if (!tags.length) return;

    // Hide original links (keep in DOM for SEO / fallback)
    links.forEach((a) => {
      a.style.display = 'none';
    });

    const oldCanvas = cloud.querySelector('canvas.jl-tag-sphere');
    if (oldCanvas) oldCanvas.remove();

    const canvas = document.createElement('canvas');
    canvas.className = 'jl-tag-sphere';
    canvas.setAttribute('aria-label', '3D Tag Cloud Sphere');
    canvas.style.cssText =
      'width:100%;height:240px;display:block;cursor:grab;user-select:none;touch-action:none;';
    cloud.appendChild(canvas);

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Build normalized unit Fibonacci sphere points (>= 36 nodes for a clean mesh)
    const totalPoints = Math.max(tags.length, 36);
    const points = [];
    for (let i = 0; i < totalPoints; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / totalPoints);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      points.push({
        x: Math.sin(phi) * Math.cos(theta),
        y: Math.sin(phi) * Math.sin(theta),
        z: Math.cos(phi),
        tag: null,
        sx: 0,
        sy: 0,
        scale: 1,
        alpha: 1,
        halfW: 24,
        labelY: 0
      });
    }

    // Spread real blog tags evenly across the sphere nodes
    tags.forEach((tag, idx) => {
      const targetIdx = Math.floor((idx * totalPoints) / tags.length);
      points[targetIdx].tag = tag;
    });

    // Precompute k-nearest-neighbor geodesic mesh edges (rotation-invariant)
    const edges = [];
    const edgeSet = new Set();
    const neighborsPerNode = 4;
    for (let i = 0; i < totalPoints; i++) {
      const dists = [];
      for (let j = 0; j < totalPoints; j++) {
        if (i === j) continue;
        const dx = points[i].x - points[j].x;
        const dy = points[i].y - points[j].y;
        const dz = points[i].z - points[j].z;
        dists.push({ j, d: dx * dx + dy * dy + dz * dz });
      }
      dists.sort((a, b) => a.d - b.d);
      for (let k = 0; k < Math.min(neighborsPerNode, dists.length); k++) {
        const a = Math.min(i, dists[k].j);
        const b = Math.max(i, dists[k].j);
        const key = a + '-' + b;
        if (!edgeSet.has(key)) {
          edgeSet.add(key);
          edges.push([a, b]);
        }
      }
    }

    let width = 0;
    let height = 240;
    let cx = 120;
    let cy = 120;
    let radius = 84;

    const baseVx = reducedMotion ? 0.0012 : 0.0038;
    const baseVy = reducedMotion ? 0.0024 : 0.0075;
    let vx = baseVx;
    let vy = baseVy;
    let targetVx = baseVx;
    let targetVy = baseVy;

    let hovered = null;
    let dragging = false;
    let dragged = false;
    let downX = 0;
    let downY = 0;
    let lastX = 0;
    let lastY = 0;

    function resize() {
      const w = cloud.clientWidth;
      if (!w || w < 10) {
        width = 0;
        return;
      }
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = w;
      height = Math.max(220, Math.min(260, Math.round(w * 0.96)));
      canvas.style.height = height + 'px';
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      cx = width / 2;
      cy = height / 2;
      radius = Math.min(width, height) * 0.36;
    }

    function rotateAll(ax, ay) {
      // Positive ay rolls front surface right (+x); positive ax rolls front surface down (+y)
      const cosY = Math.cos(ay);
      const sinY = Math.sin(ay);
      const cosX = Math.cos(ax);
      const sinX = Math.sin(ax);
      for (let i = 0; i < points.length; i++) {
        const p = points[i];
        const x1 = p.x * cosY + p.z * sinY;
        const z1 = -p.x * sinY + p.z * cosY;
        const y2 = p.y * cosX + z1 * sinX;
        const z2 = -p.y * sinX + z1 * cosX;
        p.x = x1;
        p.y = y2;
        p.z = z2;
      }
    }

    function hitTest(mx, my) {
      let best = null;
      let bestZ = -Infinity;
      for (let i = 0; i < points.length; i++) {
        const p = points[i];
        if (!p.tag || p.z < -0.25) continue;
        const dx = Math.abs(mx - p.sx);
        const dyLabel = Math.abs(my - p.labelY);
        const dyDot = Math.abs(my - p.sy);
        if ((dx <= p.halfW + 6 && dyLabel <= 10) || (dx <= 10 && dyDot <= 10)) {
          if (p.z > bestZ) {
            bestZ = p.z;
            best = p;
          }
        }
      }
      return best;
    }

    canvas.addEventListener('pointerdown', (e) => {
      const rect = canvas.getBoundingClientRect();
      downX = lastX = e.clientX - rect.left;
      downY = lastY = e.clientY - rect.top;
      dragging = true;
      dragged = false;
      hovered = hitTest(downX, downY);
      canvas.style.cursor = 'grabbing';
      if (canvas.setPointerCapture) {
        try {
          canvas.setPointerCapture(e.pointerId);
        } catch (_) {}
      }
    });

    canvas.addEventListener('pointermove', (e) => {
      if (!width) return;
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;

      if (dragging) {
        const dx = mx - lastX;
        const dy = my - lastY;
        if (Math.hypot(mx - downX, my - downY) > 5) {
          dragged = true;
        }
        const rotY = dx * 0.0085;
        const rotX = dy * 0.0085;
        rotateAll(rotX, rotY);
        vx = rotX;
        vy = rotY;
        lastX = mx;
        lastY = my;
        hovered = null;
        return;
      }

      hovered = hitTest(mx, my);
      canvas.style.cursor = hovered ? 'pointer' : 'grab';
      targetVy = ((mx - cx) / cx) * 0.022;
      targetVx = ((my - cy) / cy) * 0.022;
    });

    function endDrag(e) {
      if (!dragging) return;
      dragging = false;
      if (canvas.releasePointerCapture && e && e.pointerId != null) {
        try {
          canvas.releasePointerCapture(e.pointerId);
        } catch (_) {}
      }
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      hovered = hitTest(mx, my);
      canvas.style.cursor = hovered ? 'pointer' : 'grab';

      if (!dragged && hovered && hovered.tag) {
        const href = hovered.tag.href;
        if (window.pjax && typeof window.pjax.loadUrl === 'function') {
          window.pjax.loadUrl(href);
        } else {
          window.location.href = href;
        }
      }
    }

    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', () => {
      dragging = false;
      hovered = null;
      canvas.style.cursor = 'grab';
    });

    canvas.addEventListener('pointerleave', () => {
      if (dragging) return;
      hovered = null;
      canvas.style.cursor = 'grab';
      targetVx = baseVx;
      targetVy = baseVy;
    });

    function drawRoundedPill(x, y, w, h, r) {
      const x0 = x - w / 2;
      const y0 = y - h / 2;
      ctx.beginPath();
      ctx.moveTo(x0 + r, y0);
      ctx.lineTo(x0 + w - r, y0);
      ctx.quadraticCurveTo(x0 + w, y0, x0 + w, y0 + r);
      ctx.lineTo(x0 + w, y0 + h - r);
      ctx.quadraticCurveTo(x0 + w, y0 + h, x0 + w - r, y0 + h);
      ctx.lineTo(x0 + r, y0 + h);
      ctx.quadraticCurveTo(x0, y0 + h, x0, y0 + h - r);
      ctx.lineTo(x0, y0 + r);
      ctx.quadraticCurveTo(x0, y0, x0 + r, y0);
      ctx.closePath();
    }

    function render() {
      if (!state) return;

      if (!width || document.hidden) {
        state.rafId = null;
        return;
      }

      if (!dragging) {
        const damp = hovered ? 0.1 : 1;
        vx += (targetVx * damp - vx) * 0.08;
        vy += (targetVy * damp - vy) * 0.08;
        rotateAll(vx, vy);
      }

      const focal = 2.8;
      for (let i = 0; i < points.length; i++) {
        const p = points[i];
        p.scale = focal / (focal - p.z);
        p.sx = cx + p.x * radius * p.scale;
        p.sy = cy + p.y * radius * p.scale;
        p.alpha = Math.max(0.16, Math.min(1, ((p.z + 1) / 2) * 0.84 + 0.16));
      }

      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      const accentRGB = isDark ? '0, 220, 255' : '0, 152, 204';
      const crimsonRGB = '255, 42, 109';
      const textRGB = isDark ? '234, 246, 255' : '42, 54, 70';

      ctx.clearRect(0, 0, width, height);

      // 1. Mesh lines
      ctx.lineWidth = 0.8;
      for (let i = 0; i < edges.length; i++) {
        const p1 = points[edges[i][0]];
        const p2 = points[edges[i][1]];
        const lineAlpha = ((p1.alpha + p2.alpha) / 2) * (isDark ? 0.28 : 0.22);
        ctx.strokeStyle = `rgba(${accentRGB}, ${lineAlpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(p1.sx, p1.sy);
        ctx.lineTo(p2.sx, p2.sy);
        ctx.stroke();
      }

      // 2. Depth-sorted dots & tag labels (back to front)
      const sorted = points.slice().sort((a, b) => a.z - b.z);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      for (let i = 0; i < sorted.length; i++) {
        const p = sorted[i];
        const isHover = p === hovered;
        const dotR = (p.tag ? 2.6 : 1.65) * p.scale;

        // Subtle outer glow for front tag nodes or hovered node
        if (isHover || (p.tag && p.z > 0.25)) {
          ctx.beginPath();
          ctx.arc(p.sx, p.sy, isHover ? dotR * 2.5 : dotR * 1.9, 0, Math.PI * 2);
          ctx.fillStyle = isHover
            ? `rgba(${crimsonRGB}, 0.28)`
            : `rgba(${accentRGB}, ${(p.alpha * 0.18).toFixed(3)})`;
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(p.sx, p.sy, isHover ? dotR * 1.35 : dotR, 0, Math.PI * 2);
        ctx.fillStyle = isHover
          ? `rgba(${crimsonRGB}, 1)`
          : `rgba(${accentRGB}, ${(p.alpha * (p.tag ? 0.96 : 0.6)).toFixed(3)})`;
        ctx.fill();

        if (p.tag) {
          const fontSize = Math.max(9, Math.round((isHover ? 12.5 : 10.5) * p.scale));
          ctx.font = `${isHover ? '600 ' : ''}${fontSize}px -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif`;
          const textW = ctx.measureText(p.tag.text).width;
          p.halfW = textW / 2;
          p.labelY = p.sy - (9.5 * p.scale);

          if (isHover) {
            drawRoundedPill(p.sx, p.labelY, textW + 12, fontSize + 7, 4);
            ctx.fillStyle = isDark ? 'rgba(7, 14, 26, 0.88)' : 'rgba(255, 255, 255, 0.92)';
            ctx.fill();
            ctx.strokeStyle = `rgba(${accentRGB}, 0.85)`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }

          ctx.fillStyle = isHover
            ? (isDark ? '#00dcff' : '#007ea8')
            : `rgba(${textRGB}, ${p.alpha.toFixed(3)})`;
          ctx.fillText(p.tag.text, p.sx, p.labelY);
        }
      }

      state.rafId = requestAnimationFrame(render);
    }

    function ensureRunning() {
      if (!state) return;
      if (width > 0 && !document.hidden && !state.rafId) {
        state.rafId = requestAnimationFrame(render);
      }
    }

    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            resize();
            ensureRunning();
          })
        : null;

    if (ro) ro.observe(cloud);

    const onVisibility = () => {
      if (!document.hidden) ensureRunning();
    };
    document.addEventListener('visibilitychange', onVisibility);

    state = { rafId: null, ro, onVisibility };

    resize();
    ensureRunning();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTagSphere);
  } else {
    initTagSphere();
  }
  document.addEventListener('pjax:complete', initTagSphere);
})();
