/* Reversible public visibility only. This is not an access-control mechanism. */
globalThis.VYPAX_SITE_FEATURES = Object.freeze({
  learning: false,
  businessPages: ['index.html', 'services.html', 'about.html', 'contact.html', 'careers.html', 'career-application.html']
});
if (typeof document !== 'undefined') {
  const route = location.pathname.replace(/^\/site(?:\/|$)/, '/');
  const file = route.split('/').filter(Boolean).pop() || 'index.html';
  const normalized = file.includes('.') ? file : file + '.html';
  const adminContext = normalized === 'admin.html' || (normalized === 'account.html' && /(?:^\?|&)next=admin(?:\.|%2e)html(?:&|$|%3f)/i.test(location.search || ''));
  document.documentElement.dataset.adminContext = String(adminContext);
  document.documentElement.dataset.learningVisible = String(!adminContext && (globalThis.VYPAX_SITE_FEATURES.learning || !globalThis.VYPAX_SITE_FEATURES.businessPages.includes(normalized)));
}
