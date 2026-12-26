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
  const storageKey = 'vypax-accent';
  let accent = 'indigo';
  try { if (localStorage.getItem(storageKey) === 'lime') accent = 'lime'; } catch { /* Storage may be unavailable. */ }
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
    button.setAttribute('aria-label', value === 'lime' ? 'Use Acid Lime accent' : 'Use Violet accent');
    button.title = value === 'lime' ? 'Acid Lime' : 'Violet';
    button.setAttribute('aria-pressed', String(value === accent));
    button.addEventListener('click', () => {
      accent = value;
      document.documentElement.dataset.accent = value;
      buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
      try { localStorage.setItem(storageKey, value); } catch { /* Selection still works for this visit. */ }
    });
    controls.append(button);
    return button;
  });
  if (header && !header.querySelector('.kinetic-accent-controls')) header.append(controls);
  document.querySelectorAll('footer .copyright span').forEach(span => {
    if (span.textContent.trim() === 'Software that moves business forward..') span.textContent = 'Software that moves business forward.';
  });
  const hero = document.querySelector('body.homepage #home');
  if (!hero) return;
  const media = document.createElement('div');
  media.className = 'hero-visual';
  media.setAttribute('aria-hidden', 'true');
  hero.prepend(media);
  // A still hero keeps the full business homepage free of video and play controls.
  if (document.body.dataset.heroMedia === 'poster') return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const video = document.createElement('video');
  video.className = 'hero-background-film';
  video.muted = true;
  video.defaultMuted = true;
  video.loop = true;
  video.playsInline = true;
  video.preload = 'none';
  video.poster = 'assets/vypax-technology-hero-poster.jpg';
  video.setAttribute('tabindex', '-1');
  media.append(video);
  const control = document.createElement('button');
  control.type = 'button';
  control.className = 'hero-film-control';
  hero.append(control);
  let visible = true;
  let userPaused = false;
  let failed = false;
  let motionAllowed = false;
  let needsGesture = false;
  let dataSaver = Boolean(navigator.connection?.saveData);
  try { userPaused = localStorage.getItem('vypax-hero-paused') === 'true'; } catch {}
  function label() {
    control.disabled = failed;
    control.textContent = failed ? 'Video unavailable' : reduced.matches && !motionAllowed ? 'Play background video' : userPaused || dataSaver || needsGesture ? 'Play background video' : 'Pause background video';
    control.setAttribute('aria-pressed', String((!reduced.matches || motionAllowed) && !userPaused && !dataSaver && !needsGesture && !failed));
    control.setAttribute('aria-label', reduced.matches && !motionAllowed ? 'Play background video; motion is off by default for reduced motion' : control.textContent);
  }
  function sync() {
    label();
    if ((reduced.matches && !motionAllowed) || userPaused || dataSaver || document.hidden || !visible || failed) {
      video.pause();
      return;
    }
    if (!video.getAttribute('src')) video.src = 'assets/vypax-technology-hero.mp4';
    video.play().then(() => { needsGesture = false; label(); }).catch(() => { needsGesture = true; label(); });
  }
  control.addEventListener('click', () => {
    userPaused = !((reduced.matches && !motionAllowed) || userPaused || dataSaver || needsGesture);
    motionAllowed = true;
    dataSaver = false;
    needsGesture = false;
    try { localStorage.setItem('vypax-hero-paused', String(userPaused)); } catch {}
    sync();
  });
  video.addEventListener('error', () => { failed = true; label(); });
  reduced.addEventListener('change', () => { motionAllowed = false; sync(); });
  document.addEventListener('visibilitychange', sync);
  if ('IntersectionObserver' in window) new IntersectionObserver(entries => { visible = entries[0].isIntersecting; sync(); }).observe(hero);
  window.addEventListener('pagehide', () => video.pause());
  sync();
})();
