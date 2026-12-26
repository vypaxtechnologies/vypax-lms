module.exports = {
  darkMode: 'class',
  content: {relative: true, files: ['./index.html', './site-ui.js']},
  theme: {extend: {
    colors: {
      navy: '#071A35', navyLight: '#0F2A52', electric: '#1264F5',
      electricDark: '#0B4FD1', cyanBrand: '#20B8E6', cloud: '#F4F7FC',
      slateBrand: '#64748B', ink: '#101828', borderLight: '#E2E8F0'
    },
    fontFamily: {
      heading: ['Space Grotesk', 'system-ui', 'sans-serif'],
      body: ['Inter', 'system-ui', 'sans-serif']
    },
    boxShadow: {
      card: '0 4px 24px -4px rgba(7, 26, 53, 0.06), 0 1px 3px rgba(7, 26, 53, 0.04)',
      cardHover: '0 16px 36px -8px rgba(18, 100, 245, 0.14), 0 4px 12px rgba(7, 26, 53, 0.06)',
      nav: '0 8px 30px rgba(7, 26, 53, 0.08)'
    }
  }}
};
