(() => {
  const section = document.querySelector('.vh-global-markets');
  if (!section) return;
  const cards = [...section.querySelectorAll('.vh-market-card')];
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => { if (entry.isIntersecting) { section.classList.add('is-visible'); observer.disconnect(); } });
  }, {threshold:.12});
  observer.observe(section);
  cards.forEach((card,index) => card.style.setProperty('--market-delay', `${index * 70}ms`));
})();
