(() => {
  'use strict';
  const topics = {
    "foundation": "Liquid Foundation",
    "lipstick": "Lipstick",
    "lipgloss": "Lip Gloss",
    "cushion": "Cushion Foundation",
    "serum": "Face Serum",
    "mascara": "Mascara",
    "brow": "Eyebrow Pencil & Brow Powder",
    "primer": "Makeup Primer",
    "sunscreen": "Sunscreen",
    "eyeshadow": "Eyeshadow Palette",
    "eyeliner": "Eyeliner",
    "blush": "Blush",
    "bb-cream": "BB Cream & CC Cream",
    "cleanser": "Facial Cleanser",
    "concealer": "Concealer",
    "cream": "Face Cream",
    "mask": "Face Mask",
    "powder": "Setting Powder"
};
  const slug = new URLSearchParams(location.search).get('category');
  if (!Object.prototype.hasOwnProperty.call(topics, slug)) return;
  const topic = topics[slug];
  const card = document.querySelector('[data-quick]');
  const line = document.getElementById('sample-topic');
  if (!card || !line) return;
  card.dataset.product = topic;
  line.textContent = topic + ' · Samples & MOQ';
  line.hidden = false;
  const wa = card.querySelector('a.direct');
  const mail = document.querySelector('main a[href^="mailto:"]');
  if (wa) wa.href = wa.href.split('?')[0] + '?text=' + encodeURIComponent('Hello VanyaHeart, could you share sample options and minimum order quantities for ' + topic + '?');
  if (mail) mail.href = mail.href.split('?')[0] + '?subject=' + encodeURIComponent(topic + ' — Samples and MOQ');
})();
