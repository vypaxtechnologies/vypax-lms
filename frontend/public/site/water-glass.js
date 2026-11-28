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
