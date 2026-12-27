(() => {
  const viewer = document.getElementById('study-viewer');
  if (!viewer?.showModal) return;

  function openMedia(link, show) {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      show();
      viewer.showModal();
    });
  }

  viewer.querySelector('.study-close').addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });

  const video = viewer.querySelector('video');
  if (video) {
    const film = document.querySelector('#shade-study .study-film');
    openMedia(film, () => {
      if (!video.src) video.src = film.href;
      video.currentTime = 0;
      // Native controls remain available if the browser requires a second tap.
      video.play().catch(() => {});
    });
    viewer.addEventListener('close', () => video.pause());
    return;
  }

  const image = viewer.querySelector('.study-compare img');
  const cards = document.querySelectorAll('#dry-down-study .study-cards a');
  const switches = viewer.querySelectorAll('.study-switch button');

  function selectCard(index) {
    const thumbnail = cards[index].querySelector('img');
    image.src = thumbnail.src;
    image.alt = thumbnail.alt;
    switches.forEach((button, i) => {
      button.setAttribute('aria-pressed', String(i === index));
    });
  }

  cards.forEach((card, index) => {
    openMedia(card, () => selectCard(index));
    switches[index].addEventListener('click', () => selectCard(index));
  });
})();
