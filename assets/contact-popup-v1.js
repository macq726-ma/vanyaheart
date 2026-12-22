(() => {
  'use strict';
  const dialog = document.getElementById('vh-contact-popup');
  if (!dialog) return;
  const close = dialog.querySelector('.vh-contact-popup__close');
  const open = () => { if (dialog.showModal) dialog.showModal(); };
  document.querySelectorAll('[href="#quick-contact"]').forEach(link => {
    link.addEventListener('click', event => {
      if (window.innerWidth < 700 || !document.getElementById('quick-contact')) return;
      event.preventDefault();
      document.getElementById('quick-contact').scrollIntoView({behavior:'smooth',block:'center'});
      setTimeout(() => document.querySelector('#quick-contact input[type="email"],#quick-contact input[type="tel"]')?.focus(), 550);
    });
  });
  close?.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  let shown = false;
  const showOnScroll = () => {
    if (shown || sessionStorage.getItem('vh_contact_popup_seen') === '1') return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (max <= 0 || window.scrollY / max < .42) return;
    shown = true;
    sessionStorage.setItem('vh_contact_popup_seen','1');
    open();
    window.removeEventListener('scroll', showOnScroll);
  };
  window.addEventListener('scroll', showOnScroll, {passive:true});
  setTimeout(showOnScroll, 900);
})();
