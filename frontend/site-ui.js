import './site-icons.js';

// Shared keyboard and accessibility behavior for the supplied page renderer.
const dropdowns = Array.from(document.querySelectorAll('.nav-dropdown'));
function setDropdown(dropdown, open) {
  dropdown.classList.toggle('is-open', open);
  const button = dropdown.querySelector('button');
  if (button) button.setAttribute('aria-expanded', String(open));
}
dropdowns.forEach((dropdown, index) => {
  const button = dropdown.querySelector('button');
  const panel = dropdown.querySelector('.nav-dropdown-panel');
  if (!button || !panel) return;
  panel.id = 'navigation-panel-' + index;
  button.removeAttribute('aria-haspopup');
  button.setAttribute('aria-controls', panel.id);
  setDropdown(dropdown, false);
  button.addEventListener('click', () => {
    const open = !dropdown.classList.contains('is-open');
    dropdowns.forEach(item => setDropdown(item, item === dropdown && open));
  });
  dropdown.addEventListener('focusout', event => {
    if (event.relatedTarget && !dropdown.contains(event.relatedTarget)) setDropdown(dropdown, false);
  });
});
document.addEventListener('click', event => {
  dropdowns.forEach(dropdown => {
    if (!dropdown.contains(event.target) || event.target.closest('a')) setDropdown(dropdown, false);
  });
  if (event.target.closest('#mobile-drawer a')) {
    document.getElementById('mobile-drawer')?.classList.add('hidden');
    document.getElementById('mobile-menu-btn')?.setAttribute('aria-expanded', 'false');
  }
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  const open = dropdowns.find(item => item.classList.contains('is-open'));
  if (open) {
    setDropdown(open, false);
    open.querySelector('button')?.focus();
  }
  const drawer = document.getElementById('mobile-drawer');
  if (drawer && !drawer.classList.contains('hidden')) {
    drawer.classList.add('hidden');
    const button = document.getElementById('mobile-menu-btn');
    button?.setAttribute('aria-expanded', 'false');
    button?.focus();
  }
});
document.getElementById('mobile-menu-btn')?.setAttribute('aria-controls', 'mobile-drawer');

function enhance(root) {
  root.querySelectorAll('.lead-hub-container').forEach((hub, hubIndex) => {
    const tabs = Array.from(hub.querySelectorAll('.hub-tab-btn'));
    function sync() {
      tabs.forEach((tab, index) => {
        const active = tab.getAttribute('aria-selected') === 'true';
        const panel = Array.from(hub.querySelectorAll('[data-hub-panel]'))
          .find(item => item.dataset.hubPanel === tab.dataset.hubTab);
        tab.id = 'hub-tab-' + hubIndex + '-' + index;
        tab.tabIndex = active ? 0 : -1;
        if (panel) {
          panel.id = 'hub-panel-' + hubIndex + '-' + index;
          panel.setAttribute('role', 'tabpanel');
          panel.setAttribute('aria-labelledby', tab.id);
          tab.setAttribute('aria-controls', panel.id);
        }
      });
    }
    sync();
    tabs.forEach((tab, index) => {
      tab.addEventListener('click', sync);
      tab.addEventListener('keydown', event => {
        const next = {ArrowRight: (index + 1) % tabs.length, ArrowLeft: (index + tabs.length - 1) % tabs.length,
          Home: 0, End: tabs.length - 1}[event.key];
        if (next === undefined) return;
        event.preventDefault();
        tabs[next].click();
        tabs[next].focus();
      });
    });
  });
  root.querySelectorAll('.faq-toggle').forEach((button, index) => {
    const item = button.closest('.faq-item');
    const panel = item?.querySelector('.faq-body');
    if (!item || !panel) return;
    panel.id = 'faq-panel-' + index;
    button.setAttribute('aria-controls', panel.id);
    const sync = () => {
      const expanded = item.classList.contains('open');
      button.setAttribute('aria-expanded', String(expanded));
      panel.setAttribute('aria-hidden', String(!expanded));
    };
    sync();
    button.addEventListener('click', sync);
  });
  root.querySelectorAll('form').forEach((form, formIndex) => {
    form.querySelectorAll('label').forEach((label, labelIndex) => {
      if (label.htmlFor || label.querySelector('input,select,textarea')) return;
      const field = label.nextElementSibling;
      if (!field?.matches('input,select,textarea')) return;
      if (!field.id) field.id = 'form-field-' + formIndex + '-' + labelIndex;
      label.htmlFor = field.id;
    });
    const status = form.querySelector('.form-status');
    if (status) status.setAttribute('role', 'status');
  });
}
window.VypaxUI = {enhance};
