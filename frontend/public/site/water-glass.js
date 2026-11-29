/* Shared presentation behavior. Data handling stays in the Vypax application. */
(() => {
  const theme = document.querySelector('link[href^="water-glass.css"]');
  // Older scripts may append their legacy theme after parsing. Keep this system last.
  if (theme) {
    const observer = new MutationObserver(() => {
      const sheets = [...document.head.querySelectorAll('link[rel="stylesheet"], style')];
      if (sheets.at(-1) !== theme) document.head.append(theme);
    });
    observer.observe(document.head, { childList: true });
  }
  const nav = document.querySelector('header nav');
  const menu = document.querySelector('header .menu');
  // Some account/portal pages do not load app.js; supply navigation there only.
  const hasApp = [...document.scripts].some(script => /\/app\.js(?:\?|$)/.test(script.src));
  if (nav && menu && !hasApp) {
    menu.addEventListener('click', () => {
      const open = menu.getAttribute('aria-expanded') !== 'true';
      menu.setAttribute('aria-expanded', String(open));
      nav.classList.toggle('open', open);
    });
    nav.addEventListener('click', event => {
      if (event.target.closest('a')) {
        menu.setAttribute('aria-expanded', 'false');
        nav.classList.remove('open');
      }
    });
  }
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    const hadOpenMenu = menu?.getAttribute('aria-expanded') === 'true';
    document.querySelectorAll('header details[open]').forEach(detail => detail.removeAttribute('open'));
    menu?.setAttribute('aria-expanded', 'false');
    nav?.classList.remove('open');
    if (hadOpenMenu) menu.focus();
  });
  const current = location.pathname.split('/').pop() || 'index.html';
  nav?.querySelectorAll('a').forEach(link => {
    if (link.getAttribute('href') === current) link.setAttribute('aria-current', 'page');
  });
  document.querySelectorAll('header details').forEach(detail => {
    detail.addEventListener('toggle', () => {
      if (detail.open) document.querySelectorAll('header details').forEach(other => {
        if (other !== detail) other.removeAttribute('open');
      });
    });
  });
})();

/* Progressive kinetic theme enhancement. No data leaves the browser. */
(() => {
  const fontId = 'vypax-kinetic-fonts';
  if (!document.getElementById(fontId)) {
    const fonts = document.createElement('link');
    fonts.id = fontId;
    fonts.rel = 'stylesheet';
    fonts.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Syne:wght@700;800&display=swap';
    document.head.insertBefore(fonts, document.querySelector('link[href^="water-glass.css"]'));
  }
  let renderAccent = () => {};
  const storageKey = 'vypax-accent';
  let accent = 'lime';
  try { if (localStorage.getItem(storageKey) === 'indigo') accent = 'indigo'; } catch { /* Storage may be unavailable. */ }
  document.documentElement.dataset.accent = accent;
  const header = document.querySelector('header.water-header');
  const controls = document.createElement('div');
  controls.className = 'kinetic-accent-controls';
  controls.setAttribute('role', 'group');
  controls.setAttribute('aria-label', 'Accent colour');
  const buttons = ['lime', 'indigo'].map(value => {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.setAccent = value;
    button.setAttribute('aria-label', value === 'lime' ? 'Use Acid Lime accent' : 'Use Electric Indigo accent');
    button.title = value === 'lime' ? 'Acid Lime' : 'Electric Indigo';
    button.setAttribute('aria-pressed', String(value === accent));
    button.addEventListener('click', () => {
      accent = value;
      document.documentElement.dataset.accent = value;
      buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
      try { localStorage.setItem(storageKey, value); } catch { /* Selection still works for this visit. */ }
      renderAccent();
    });
    controls.append(button);
    return button;
  });
  if (header && !header.querySelector('.kinetic-accent-controls')) header.insertBefore(controls, header.querySelector('.water-header-cta'));
  document.querySelectorAll('footer .copyright span').forEach(span => {
    if (span.textContent.trim() === 'Software that moves business forward..') span.textContent = 'Software that moves business forward.';
  });
  const hero = document.querySelector('body.homepage #home');
  if (!hero) return;
  const canvas = document.createElement('canvas');
  canvas.className = 'kinetic-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  hero.prepend(canvas);
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let width = 0, height = 0, raf = 0, visible = true, time = 0;
  const points = Array.from({ length: 38 }, (_, index) => ({
    x: ((index * 37 + 11) % 101) / 100,
    y: ((index * 23 + 7) % 97) / 96,
    phase: index * 1.72,
    speed: .7 + (index % 5) * .1
  }));
  renderAccent = () => draw(time);
  const updateSize = () => {
    const rect = hero.getBoundingClientRect();
    width = rect.width; height = rect.height;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    draw(time);
  };
  function draw(t) {
    if (!ctx || !width) return;
    ctx.clearRect(0, 0, width, height);
    const rgb = accent === 'indigo' ? '99,102,241' : '204,255,0';
    const positions = points.map(point => ({
      x: point.x * width + Math.sin(t * .00015 * point.speed + point.phase) * 16,
      y: point.y * height + Math.cos(t * .00012 + point.phase) * 18
    }));
    positions.forEach((point, index) => {
      // Keep the text area quiet; the field gains density towards the right.
      const strength = .12 + .38 * point.x / width;
      ctx.fillStyle = `rgba(${rgb},${strength})`;
      ctx.beginPath(); ctx.arc(point.x, point.y, index % 6 === 0 ? 2 : 1.2, 0, Math.PI * 2); ctx.fill();
      for (let next = index + 1; next < positions.length; next++) {
        const other = positions[next];
        const distance = Math.hypot(point.x - other.x, point.y - other.y);
        if (distance > 175) continue;
        ctx.strokeStyle = `rgba(${rgb},${(1 - distance / 175) * strength * .25})`;
        ctx.lineWidth = .6;
        ctx.beginPath(); ctx.moveTo(point.x, point.y); ctx.lineTo(other.x, other.y); ctx.stroke();
      }
    });
  }
  function tick(t) {
    raf = 0;
    if (reduced.matches || document.hidden || !visible) return;
    time = t;
    draw(t);
    raf = requestAnimationFrame(tick);
  }
  function sync() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    draw(reduced.matches ? 0 : time);
    if (!reduced.matches && !document.hidden && visible) raf = requestAnimationFrame(tick);
  }
  new ResizeObserver(updateSize).observe(hero);
  new IntersectionObserver(entries => { visible = entries[0].isIntersecting; sync(); }, { threshold: 0 }).observe(hero);
  reduced.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('pagehide', () => { if (raf) cancelAnimationFrame(raf); });
  updateSize(); sync();
})();
