(() => {
  'use strict';
  const dialog = document.getElementById('vh-contact-popup');
  if (!dialog?.showModal) return;
  const contact = document.getElementById('quick-contact');
  let prompted = false;
  function stopPrompt() {
    prompted = true;
    window.removeEventListener('scroll', showOnScroll);
  }
  function openInquiry() {
    if (!dialog.open) dialog.showModal();
    stopPrompt();
  }
  document.querySelectorAll('a[href="#quick-contact"]').forEach(link => {
    link.setAttribute('aria-haspopup','dialog');
    link.setAttribute('aria-controls',dialog.id);
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      openInquiry();
    });
  });
  dialog.querySelector('.vh-contact-popup__close')?.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right ||
        event.clientY < r.top || event.clientY > r.bottom) dialog.close();
  });
  // One automatic prompt per page load. A manual request can always reopen it.
  function showOnScroll() {
    if (prompted || document.querySelector('dialog[open]')) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (max <= 0 || window.scrollY < .42 * max) return;
    if (contact && (contact.contains(document.activeElement) ||
        contact.getBoundingClientRect().top < window.innerHeight)) {
      stopPrompt();
      return;
    }
    openInquiry();
  }
  contact?.addEventListener('focusin', stopPrompt, {once:true});
  // Keep deep links from buyer guides readable when the browser jumps to a section.
  if (!location.hash) {
    window.addEventListener('scroll', showOnScroll, {passive:true});
    window.addEventListener('pageshow', showOnScroll, {once:true});
  }
})();
