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
  const params = new URLSearchParams(location.search);
  const slug = params.get('category');
  const review = params.get('review');
  const pairs = {lipgloss:'LG02 4 ml wand vs squeeze', foundation:'FD02 30 ml airless vs glass pump', serum:'30 ml dropper vs pump'};
  const site = review === 'site';
  if (!site && !Object.prototype.hasOwnProperty.call(topics, slug)) return;
  const pair = review === 'pair' && Object.prototype.hasOwnProperty.call(pairs, slug);
  const topic = site ? 'Supplier check: proposed site and documents' : topics[slug] + (pair ? ' · ' + pairs[slug] + ' · A/B sample costs and freight' : '');
  const card = document.querySelector('[data-quick]');
  const line = document.getElementById('sample-topic');
  if (!card || !line) return;
  card.dataset.product = topic;
  line.textContent = topic + (site || pair ? '' : ' · Samples & MOQ');
  line.hidden = false;
  const wa = card.querySelector('a.direct');
  const mail = document.querySelector('main a[href^="mailto:"]');
  const request = site ? 'Please help me check the proposed production site and which documents are available for my project.' : pair ? 'Please quote ' + topic + '. Separate samples, revisions and freight, and confirm bulk credit and timing.' : 'Could you share sample options and minimum order quantities for ' + topic + '?';
  if (wa) wa.href = wa.href.split('?')[0] + '?text=' + encodeURIComponent('Hello Vanya Heart. ' + request);
  if (mail) mail.href = mail.href.split('?')[0] + '?subject=' + encodeURIComponent(topic + (site || pair ? '' : ' — Samples and MOQ')) + '&body=' + encodeURIComponent(request);
})();
