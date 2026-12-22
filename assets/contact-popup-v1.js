(() => {
  'use strict';
  const dialog = document.getElementById('vh-contact-popup');
  if (!dialog) return;
  const close = dialog.querySelector('.vh-contact-popup__close');
  let shown = false;
  const dismissPrompt = () => {
    shown = true;
    window.removeEventListener('scroll', showOnScroll);
    try { sessionStorage.setItem('vh_contact_popup_seen','1'); } catch {}
  };
  document.querySelectorAll('[href="#quick-contact"]').forEach(link => {
    link.addEventListener('click', event => {
      if (!document.getElementById('quick-contact')) return;
      dismissPrompt();
      if (window.innerWidth < 700) return;
      event.preventDefault();
      document.getElementById('quick-contact').scrollIntoView({behavior:'smooth',block:'center'});
      setTimeout(() => document.querySelector('#quick-contact input[type="email"],#quick-contact input[type="tel"]')?.focus(), 550);
    });
  });
  close?.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right ||
        event.clientY < r.top || event.clientY > r.bottom) dialog.close();
  });
  const showOnScroll = () => {
    if (shown || !dialog.showModal || document.querySelector('dialog[open]')) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (max <= 0 || window.scrollY / max < .42) return;
    const contact = document.getElementById('quick-contact');
    if (location.hash === '#quick-contact' || contact?.getBoundingClientRect().top < window.innerHeight) {
      dismissPrompt();
      return;
    }
    dialog.showModal();
    dismissPrompt();
  };
  try { if (sessionStorage.getItem('vh_contact_popup_seen') === '1') return; } catch {}
  window.addEventListener('scroll', showOnScroll, {passive:true});
  setTimeout(showOnScroll, 900);
})();
