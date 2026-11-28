/* Legacy compatibility: enquiries belong exclusively to the Vypax API. */
(() => {
  document.querySelectorAll('form[action^="https://formsubmit.co/"]').forEach(form => {
    form.action = '/api/enquiries';
  });
})();
