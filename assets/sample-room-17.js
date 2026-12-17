(() => {
  const cases = [...document.querySelectorAll('.case')];
  const links = [...document.querySelectorAll('.tabs a')];
  function show(scroll) {
    const item = cases.find(c => location.hash === '#'+c.id || location.hash === '#sheet-'+c.id) || cases[0];
    for (const c of cases) c.hidden = c !== item;
    for (const link of links) {
      if (link.hash === '#'+item.id) link.setAttribute('aria-current','true');
      else link.removeAttribute('aria-current');
    }
    if (scroll && location.hash && document.getElementById(location.hash.slice(1))) {
      (location.hash.startsWith('#sheet-') ? item.querySelector('.sheet') : document.querySelector('.tabs')).scrollIntoView();
    }
  }
  show(false);
  window.addEventListener('hashchange', () => show(true));
  window.addEventListener('load', () => show(true));
  function mirror() {
    for (const el of document.querySelectorAll('.fields :is(input,select,textarea)')) el.nextElementSibling.textContent=el.value;
  }
  window.addEventListener('beforeprint',mirror);
  for (const btn of document.querySelectorAll('.print')) btn.onclick=()=>{mirror();window.print()};
  mirror();
})();
