(() => {
  const viewer = document.getElementById('study-viewer');
  if (!viewer.showModal) return;

  const video = viewer.querySelector('video');
  const comparison = viewer.querySelector('.study-compare');
  const image = comparison.querySelector('img');
  const cards = document.querySelectorAll('.study-cards a');
  const switches = comparison.querySelectorAll('button');

  function selectCard(index) {
    const thumbnail = cards[index].querySelector('img');
    image.src = thumbnail.src;
    image.alt = thumbnail.alt;
    switches.forEach((button, i) => {
      button.setAttribute('aria-pressed', String(i === index));
    });
  }

  function openMedia(link, show) {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      show();
      viewer.showModal();
    });
  }

  const film = document.querySelector('.study-film');
  openMedia(film, () => {
    comparison.hidden = true;
    video.hidden = false;
    if (!video.src) video.src = film.href;
    video.currentTime = 0;
    // Native controls remain available if the browser requires a second tap.
    video.play().catch(() => {});
  });

  cards.forEach((card, index) => {
    openMedia(card, () => {
      video.hidden = true;
      comparison.hidden = false;
      selectCard(index);
    });
    switches[index].addEventListener('click', () => selectCard(index));
  });

  viewer.querySelector('.study-close').addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });
  viewer.addEventListener('close', () => video.pause());
})();
