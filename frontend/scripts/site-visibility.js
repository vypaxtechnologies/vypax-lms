import '../public/site/site-features.js';
export const SITE_FEATURES = globalThis.VYPAX_SITE_FEATURES;
export function isBusinessPage(file) { return SITE_FEATURES.businessPages.includes(file); }
export function applyLearningVisibility(html, { visible }) {
  return html.replace(/<([\w-]+)\b[^>]*\bdata-learning-feature(?:="[^"]*")?[^>]*>/g, (tag, name) => {
    const wasHidden = /\bdata-feature-default-hidden\b/.test(tag);
    tag = tag.replace(/\s+(?:hidden|inert|disabled)(?:="[^"]*")?/g, '');
    if (!visible) {
      tag = tag.slice(0, -1) + (name === 'option' ? ' hidden disabled>' : ' hidden inert>');
    } else if (wasHidden) {
      tag = tag.slice(0, -1) + ' hidden>';
    }
    return tag;
  });
}
