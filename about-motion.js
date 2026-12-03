(() => {
  const cover = document.querySelector('.company-cover');
  const canvas = cover?.querySelector('.company-ai-background');
  const toggle = cover?.querySelector('.company-motion-toggle');
  const ctx = canvas?.getContext('2d');
  if (!ctx || !toggle) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const width = 540;
  const height = 244;
  const cards = [23, 205, 387];
  const labels = ['网页检索', 'AI 归纳', '引用来源'];
  let scale = 1;
  let panX = 0;
  let panY = 0;
  let frame = 0;
  let last = 0;
  let elapsed = 0;
  let inView = true;
  let paused = false;

  function line(points, color, weight = 1) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (const point of points.slice(1)) ctx.lineTo(...point);
    ctx.lineWidth = weight;
    ctx.strokeStyle = color;
    ctx.stroke();
  }

  function box(x, y, w, h, fill, border) {
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') ctx.roundRect(x, y, w, h, Math.min(7, h / 2));
    else ctx.rect(x, y, w, h);
    ctx.fillStyle = fill;
    ctx.fill();
    if (border) {
      ctx.strokeStyle = border;
      ctx.lineWidth = 1.25;
      ctx.stroke();
    }
  }

  function draw(time) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(scale, 0, 0, scale, panX, panY);

    const phase = time % 6600 / 2200;
    const active = reduced.matches ? -1 : Math.floor(phase);
    const pulse = phase % 1;
    const teal = '#16868a';
    const blue = '#195fb1';
    const lineColor = '#9abac7';
    const skin = ['#f7fbfd', '#f5fbff', '#f3faf8'];

    for (let x = 14; x <= 525; x += 22) {
      for (let y = 16; y < height - 12; y += 22) {
        ctx.fillStyle = '#bad4e0';
        ctx.fillRect(x, y, 1.2, 1.2);
      }
    }
    line([[31, 206], [504, 206]], '#b2cbd6');
    for (const [i, x] of cards.entries()) {
      if (i < 2) {
        const x1 = x + 130;
        const x2 = cards[i + 1] - 2;
        line([[x1, 107], [x2, 107]], lineColor, 1.2);
        line([[x2 - 6, 103], [x2, 107], [x2 - 6, 111]], lineColor, 1.2);
        if (active === i) {
          const pos = x1 + (x2 - x1 - 7) * pulse;
          box(pos, 104, 7, 6, blue);
        }
      }

      const emphasis = i === active;
      box(x, 46, 130, 122, skin[i], emphasis ? (i === 2 ? teal : blue) : '#a4c4d1');
      const gx = x + 17;
      if (i === 0) {
        box(gx, 62, 96, 19, '#e3eef5');
        ctx.beginPath();
        ctx.arc(gx + 12, 71, 4, 0, Math.PI * 2);
        ctx.strokeStyle = blue;
        ctx.stroke();
        line([[gx + 15, 74], [gx + 18, 77]], blue, 1.5);
        line([[gx + 28, 71], [gx + 81, 71]], '#81a6bc', 1.5);
        [94, 116, 138].forEach((y, row) => {
          box(gx, y, 9, 8, row === 0 ? '#5b9fd6' : '#b9d4e4');
          box(gx + 15, y + 2, 53 - row * 8, 4, '#9fbece');
        });
      } else if (i === 1) {
        box(gx, 63, 96, 68, '#e2eff9');
        line([[gx + 12, 80], [gx + 70, 80]], '#619bc3', 3);
        line([[gx + 12, 94], [gx + 82, 94]], '#83abc4', 3);
        line([[gx + 12, 108], [gx + 75, 108]], '#a1bfd1', 3);
        const token = emphasis ? Math.floor(pulse * 5) : -1;
        for (let j = 0; j < 5; j++) box(gx + j * 19, 142, 11, 8, j === token ? blue : '#b3d3e5');
      } else {
        [64, 94, 124].forEach((y, row) => {
          box(gx, y, 96, 22, row === 0 && emphasis ? '#d0ebe5' : '#e4f2f1');
          line([[gx + 9, y + 11], [gx + 13, y + 15], [gx + 20, y + 7]], teal, 1.7);
          line([[gx + 28, y + 11], [gx + 80 - row * 6, y + 11]], '#7faeae', 2);
        });
      }

      ctx.font = '600 18px "Microsoft YaHei", "PingFang SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = emphasis ? '#134885' : '#355d71';
      ctx.fillText(labels[i], x + 65, 192);
      box(x + 62, 203, 6, 6, emphasis ? blue : '#99b5c3');
    }
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(rect.width * dpr));
    canvas.height = Math.max(1, Math.round(rect.height * dpr));
    scale = Math.min(canvas.width / width, canvas.height / height);
    panX = (canvas.width - width * scale) / 2;
    panY = (canvas.height - height * scale) / 2;
    draw(elapsed);
  }

  function tick(now) {
    if (!last) last = now;
    if (now - last >= 32) {
      elapsed += Math.min(90, now - last);
      last = now;
      draw(elapsed);
    }
    frame = window.requestAnimationFrame(tick);
  }

  function sync() {
    const enabled = !reduced.matches && !paused && inView && !document.hidden;
    if (enabled && !frame) frame = window.requestAnimationFrame(tick);
    if (!enabled && frame) {
      window.cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
    }
    toggle.hidden = reduced.matches;
    toggle.toggleAttribute('data-paused', paused);
    const label = paused ? '播放背景动画' : '暂停背景动画';
    toggle.setAttribute('aria-label', label);
    toggle.title = label;
    if (!enabled) draw(elapsed);
  }

  canvas.hidden = false;
  cover.classList.add('company-cover-canvas');
  resize();
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(canvas);
  else window.addEventListener('resize', resize, { passive: true });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
    }).observe(cover);
  }
  toggle.addEventListener('click', () => { paused = !paused; sync(); });
  document.addEventListener('visibilitychange', sync);
  if (reduced.addEventListener) reduced.addEventListener('change', sync);
  else reduced.addListener?.(sync);
  sync();
})();
