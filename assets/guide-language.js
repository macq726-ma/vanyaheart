(() => {
  'use strict';

  const {section, view} = document.currentScript.dataset;
  const trigger = document.querySelector('.foundation-language');
  const dialog = document.getElementById('language-picker');
  const options = dialog.querySelector('.language-options');
  const heading = dialog.querySelector('h2');
  const close = dialog.querySelector('button');
  const search = dialog.querySelector('input');
  const status = dialog.querySelector('[role=status]');
  const html = document.documentElement;
  const editionData = document.getElementById('vh-editions');
  const editions = editionData ? JSON.parse(editionData.textContent) : null;
  const localeOf = code => ({pt: 'pt-BR', iw: 'he'})[code] || code;
  const initialLanguage = ({'pt-BR': 'pt', he: 'iw'})[html.lang] || html.lang;
  const alternates = new Map();
  if (section) {
    for (const link of document.querySelectorAll('link[hreflang]')) {
      const url = new URL(link.href);
      if (url.origin === location.origin) alternates.set(link.hreflang, url);
    }
  }
  function updateEdition(code) {
    if (!editions) return;
    const locale = localeOf(code);
    const target = alternates.get(locale) || alternates.get('en');
    const source = alternates.get('en').pathname;
    const prefix = target.pathname.slice(0, -source.length);
    const intro = Array.from(document.querySelectorAll('p')).find(p => p.textContent.length > 55)?.textContent || document.title;
    const edition = editions[code] || (prefix ? {
      title: document.title,
      description: intro.trim().replace(/\s+/g, ' ').slice(0, 240)
    } : editions.en);
    if (location.pathname !== target.pathname) {
      history.replaceState(history.state, '', target.pathname + location.search + location.hash);
    }
    html.lang = locale;
    document.querySelector('link[rel=canonical]').href = target.href;
    document.title = edition.title;
    for (const [key, value] of Object.entries({title: edition.title, description: edition.description, url: target.href})) {
      const meta = document.querySelector('meta[property="og:' + key + '"]');
      if (meta) meta.content = value;
    }
    document.querySelector('meta[name="description"]').content = edition.description;
    for (const link of document.querySelectorAll('a[data-store-path]')) {
      // The product configurators attach active choices to the current link.
      const path = link.dataset.storePath.split(/[?#]/)[0];
      link.pathname = prefix + path;
    }
    for (const link of document.querySelectorAll('[data-edition]')) {
      if (link.dataset.edition === code) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
  }
  const originals = new WeakMap();
  let current = initialLanguage;
  if (editions) {
    for (const element of document.querySelectorAll('[data-vh-en]')) {
      for (const [key, value] of Object.entries(JSON.parse(element.dataset.vhEn))) {
        const node = key.startsWith('@') ? element.getAttributeNode(key.slice(1)) : element.childNodes[Number(key)];
        if (node && (node.nodeType === Node.TEXT_NODE || node.nodeType === Node.ATTRIBUTE_NODE)) {
          originals.set(node, value);
        }
      }
      element.removeAttribute('data-vh-en');
    }
    current = initialLanguage;
    for (const link of document.querySelectorAll('[data-edition]')) {
      link.addEventListener('click', event => {
        if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        openMenu().then(() => {
          const entry = languages?.find(row => row.code === link.dataset.edition);
          if (entry && dialog.open) choose(entry);
        });
      });
    }
  }
  if (section) {
    const style = document.createElement('style');
    style.textContent = '#language-picker a.vh-local:not([aria-current])::after{content:none}#language-picker a.vh-local[aria-current]::after{content:"✓"}';
    document.head.append(style);
  }
  const title = editions?.en.title || document.title;
  const storageKey = 'vh-store-language';
  const foundationQuote = !!document.querySelector('body.foundation #rfq');
  const privacy = document.getElementById('vh-privacy-controls')?.shadowRoot;
  const skip = 'script, style, noscript, textarea, .pl-frame span, .ser-carton span, .opt-mono, .brief-mono, #doneSummary, [lang=zh-Hans][translate=no], #review22, #review22-localized, .proof-copy, #status p, .foundation-language, #language-picker, [data-edition]';
  const path = '/assets/foundation-languages/';
  const label = value => labels[value] ?? value;
  const number = value => formatter.format(Number(value.replaceAll(',', '')));
  let formatter = new Intl.NumberFormat('en');
  let labels = {};
  let request;
  let languages;
  let browserNames;
  try {
    browserNames = new Intl.DisplayNames(navigator.languages, {type: 'language'});
  } catch { /* The menu already includes native and English names. */ }

  function showMessage(message) {
    status.hidden = !message;
    status.textContent = message;
  }

  function normalize(value) {
    return value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  }

  function filterLanguages() {
    const query = normalize(search.value);
    let found = 0;
    for (const entry of languages) {
      const match = entry.search.includes(query);
      entry.item.hidden = !match;
      if (match) found++;
    }
    options.scrollTop = 0;
    showMessage(found ? '' : label('No languages found'));
  }

  function languageItem(entry) {
    const {code, name, native, external} = entry;
    const alternate = alternates.get(localeOf(code));
    const item = document.createElement(external || alternate ? 'a' : 'button');
    const primary = document.createElement('bdi');
    primary.lang = code;
    primary.textContent = native;
    item.append(primary);
    if (native !== name || external) {
      const sub = document.createElement('small');
      sub.lang = 'en';
      sub.textContent = [native === name ? '' : name, external ? 'Google Translate' : ''].filter(Boolean).join(' · ');
      item.append(sub);
    }
    if (external) {
      // Share only the public English page. No campaign parameters or buyer selections.
      const link = new URL('https://translate.google.com/translate');
      link.searchParams.set('sl', 'en');
      link.searchParams.set('tl', code);
      link.searchParams.set('u', alternates.get('en')?.href || document.querySelector('link[rel=canonical]').href);
      item.href = link.href;
      item.target = '_blank';
      item.rel = 'noopener noreferrer';
    } else if (alternate) {
      item.href = alternate.pathname + location.search + location.hash;
      item.hreflang = localeOf(code);
      item.classList.add('vh-local');
      item.addEventListener('click', event => {
        if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        choose(entry);
      });
    } else {
      item.type = 'button';
      item.addEventListener('click', () => choose(entry));
    }
    const local = browserNames?.of(code) || '';
    entry.search = normalize([code, name, native, local, entry.alias || ''].join(' '));
    entry.item = item;
    return item;
  }

  async function read(file, signal, directory = path) {
    const response = await fetch(directory + file + '.json?v=' + (directory.includes('page-languages') ? 'lang4' : 'site3'), {signal});
    if (!response.ok) throw new Error('Language unavailable');
    return response.json();
  }

  async function messagesFor(code, signal) {
    if (code === 'en') return {};
    // Load the article group on demand. Ordinary readers don't need the
    // product configurator's vocabulary or any other language.
    const [common, store, page] = await Promise.all([
      read(code, signal),
      foundationQuote || view === 'reader' ? {} : read(code, signal, '/assets/store-languages/'),
      section ? read(code, signal, '/assets/page-languages/' + section + '/') : {}
    ]);
    const messages = Object.assign(store, common, page);
    if (editions) {
      // Recently revised English headings and intros share existing localized copy.
      const previous = {
        "Custom Cosmetics": "Private Label Cosmetics",
        "Bring us a reference sample and one thing you want to change. At our own factory in Guangdong, China, we customize the formula, shade and packaging for your brand. Orders start at 1,000 units.": "Vanya Heart manufactures makeup and skincare at its own factory in Guangdong, China. Start with 1,000 units, choose a formula and approve a physical sample.",
        "Custom cosmetics by Vanya Heart": "About Vanya Heart",
        "Vanya Heart (Guangdong) International Trading Co., Ltd. has its office in Guangzhou. We develop, make and fill custom makeup and skincare at our own factory in Guangdong, China. Send a reference sample and tell us which feature to preserve.": "Vanya Heart develops and manufactures private label makeup and skincare at its own factory in Guangdong, China. We turn your reference into a physical sample and a packaging specification for production.",
        "Discuss a custom sample": "Contact Vanya Heart",
        "Tell us what to keep from your reference and what to change. Include your market, packaging and quantity per shade. Within one business day we’ll confirm what we can quote and what needs a sample or site check.": "Tell us what you want to make. Expect a first reply within one business day. We’ll confirm what we can quote and what still needs a sample or site check.",
        "Design your": "Choose your",
        "formula.": "product.",
        "Choose a product to specify the finish, shade and packaging. For a reference sample, tell us which detail to keep and what you want to improve.": "Pick a product to customize its formula, shades and packaging. Request a quote when you’re ready.",
        "Custom Liquid Foundation": "Liquid Foundation",
        "Custom Foundation Stick": "Foundation Stick",
        "Custom Cushion Foundation": "Cushion Foundation",
        "Custom Lipstick": "Lipstick",
        "Custom Lip Gloss": "Lip Gloss",
        "Custom Eyeshadow Palettes": "Eyeshadow",
        "Custom Eyeliner": "Eyeliner",
        "Custom Mascara": "Mascara",
        "Custom Blush": "Blush",
        "Custom Brow Makeup": "Eyebrow Products",
        "Custom Setting Powder": "Setting Powder",
        "Custom Concealer": "Concealer",
        "Custom Makeup Primer": "Makeup Primer",
        "Custom BB & CC Cream": "BB & CC Cream",
        "Custom Face Serum": "Face Serum",
        "Custom Face Cream": "Face Cream",
        "Custom Face Masks": "Face Mask",
        "Custom Sunscreen": "Sunscreen",
        "Custom Facial Cleanser": "Cleanser",
        "Custom makeup and skincare from 1,000 units": "Low MOQ cosmetics from 1,000 units",
        "Custom": "Private label",
        "Vanya Heart makes custom hydrating liquid foundation in two shades from 2,000 bottles, 1,000 per shade, at": "For a first order of 2,000 bottles, Vanya Heart makes two shades of hydrating liquid foundation, 1,000 bottles per shade, at",
        "Custom cream foundation stick": "Private label cream foundation stick",
        "Vanya Heart manufactures refillable cushion foundation at its own factory in Guangdong, China. Our starting quantity is 1,000 complete compacts per shade. Case, print and spare refill quantities are quoted separately. Allow 10–15 working days for a first sample after reference confirmation and 30–40 days for bulk production, subject to case availability and approval.": "Vanya Heart manufactures refillable cushion foundation at its own factory in Guangdong, China. Our starting quantity is 1,000 complete compacts per shade. Case, print and spare refill quantities are quoted separately. Allow 10–15 working days for a first sample after reference confirmation and 30–40 days for bulk production, subject to case availability and approval. Spare inserts are quoted separately.",
        "Custom Mascara for US Brands": "Private Label Mascara for US Brands",
        "Vanya Heart customizes and manufactures private label mascara for US brands at": "Vanya Heart manufactures private label mascara for US brands at",
        "Custom Setting Powder for US Brands": "Private Label Setting Powder for US Brands",
        "Vanya Heart customizes and manufactures private label setting powder for US brands at": "Vanya Heart manufactures private label setting powder for US brands at",
        "Custom cosmetic formulation": "Formulation capability",
        "At our Guangdong factory, Vanya Heart develops custom cosmetics around the part of a sample you want to keep. A brand may want more coverage without a heavier feel, or better grip without a tacky finish. Start with the closest example below.": "Vanya Heart develops formulas, matches shades and tests packaging at its own factory in Guangdong, China. Start with a reference sample, intended market and packaging specification.",
        "Custom cosmetics FAQ": "Frequently Asked Questions"
};
      for (const [key, original] of Object.entries(previous)) {
        if (!Object.hasOwn(messages, key)) messages[key] = messages[original] || original;
      }
    }
    return messages;
  }

  async function openMenu() {
    if (initialLanguage === 'en') request?.abort();
    search.value = '';
    showMessage('');
    dialog.showModal();
    if (matchMedia('(pointer:fine)').matches) search.focus();
    if (!languages) {
      showMessage('…');
      try {
        const entries = await read('index');
        const content = document.createDocumentFragment();
        for (const entry of entries) content.append(languageItem(entry));
        options.replaceChildren(content);
        languages = entries;
      } catch {
        showMessage('Unable to load languages. Close and try again.');
        return;
      }
    }
    filterLanguages();
    for (const {code, item} of languages) {
      if (current === code) item.setAttribute('aria-current', 'true');
      else item.removeAttribute('aria-current');
    }
  }

  async function choose(entry) {
    request?.abort();
    const target = alternates.get(localeOf(entry.code));
    if (target || initialLanguage !== 'en') {
      const path = (target || alternates.get('en')).pathname;
      if (path === location.pathname && current === entry.code) return dialog.close();
      const url = path + location.search + location.hash;
      if (hasDraft && path !== location.pathname) {
        window.open(url, '_blank', 'noopener');
        return dialog.close();
      }
      try {
        if (entry.code === 'en') sessionStorage.removeItem(storageKey);
        else sessionStorage.setItem(storageKey, entry.code);
      } catch { /* Storage can be disabled. */ }
      if (path !== location.pathname) return location.assign(url);
    }
    if (current === entry.code && (current === 'en' || Object.keys(labels).length)) {
      if (current === 'en') {
        try { sessionStorage.removeItem(storageKey); } catch { /* Storage disabled. */ }
      }
      return dialog.close();
    }
    request = new AbortController();
    const {signal} = request;
    showMessage('…');
    try {
      const messages = await messagesFor(entry.code, signal);
      if (signal.aborted || !dialog.open) return;
      switchTo(entry, messages);
      try {
        if (current === 'en') sessionStorage.removeItem(storageKey);
        else sessionStorage.setItem(storageKey, current);
      } catch { /* Language switching also works with storage disabled. */ }
      dialog.close();
    } catch {
      if (!signal.aborted) showMessage('Unable to load this language. Please try again.');
    }
  }

  // These strings only contain preset choices, never the buyer's free text.
  function translateChoices(message) {
    if (labels[message] !== undefined) return labels[message];
    const fields = message.split(/(\n| · |: |; )/);
    if (fields.length > 1) {
      return fields.map((part, index) => index % 2 ? part : translateChoices(part)).join('');
    }
    return message.split(/(, | \/ )/).map(part => {
      if (/^(FD|LG)0[123] /.test(part)) {
        const suffix = part.slice(5).trim();
        return part.slice(0, 5) + label(suffix) + (part.endsWith(' ') ? ' ' : '');
      }
      if (/^[A-Z]\d{2} /.test(part)) {
        const suffix = part.slice(4).trim();
        return part.slice(0, 4) + label(suffix) + (part.endsWith(' ') ? ' ' : '');
      }
      return label(part);
    }).join('');
  }

  function packaging(message) {
    const hints = [];
    for (const sentence of [
      'Unbranded product.',
      'Unselected options are shown for preview only.',
      'Your own packaging: include a component drawing or dimensions in your request.',
      'Choose a format or color to add it to your request.'
    ]) {
      if (message.endsWith(sentence)) {
        message = message.slice(0, -sentence.length).trimEnd();
        hints.unshift(label(sentence));
      }
    }
    const choices = translateChoices(message.replace(/^Selected: /, label('Selection') + ': '));
    return [choices, ...hints].filter(Boolean).join(' ');
  }

  function quantityList(counts) {
    const list = counts.split(' / ').map(number).join(' / ');
    return html.dir === 'rtl' ? '\u2066' + list + '\u2069' : list;
  }

  function formatSummary(value, parent) {
    if (parent.closest('[data-result]')) {
      if (/^[\d,]+$/.test(value)) return number(value);
      return value
        .replace(/^([\d,]+) fills required · ([\d,]+) extra$/, (_, total, extra) =>
          label('Total bottles') + ': ' + number(total) + ' · ' + label('Extra units') + ': ' + number(extra))
        .replace(/^Original total: ([\d,]+)\. ([\d,]+) extra to meet shade minimums\.$/, (_, total, extra) =>
          label('Original total') + ': ' + number(total) + ' · ' + label('Extra units to meet the minimum per shade') + ': ' + number(extra))
        .replace(/^([\d,]+) cartons · ([\d,]+) unused$/, (_, total, extra) =>
          label('Cartons') + ': ' + number(total) + ' · ' + label('Unused cartons') + ': ' + number(extra))
        .replace(/^One shared artwork: ([\d,]+)\. Separate artwork: ([\d,]+)\. Difference: ([\d,]+) cartons\.$/, (_, shared, separate, diff) =>
          label('One shared design') + ': ' + number(shared) + ' · ' + label('Separate designs') + ': ' + number(separate) + ' · ' + label('Difference') + ': ' + number(diff))
        .replace(/^Allocate ([\d,]+) more units across shades and update the plan above before comparing cartons\.$/, (_, count) =>
          label('Additional units to allocate') + ': ' + number(count))
        .replace(/^Enter whole counts from (\d+) to 9,999,999 without commas\.$/, (_, min) => label('Enter whole numbers without commas.') + ' (' + min + '–9999999)');
    }
    return value
      .replace(/^(\d+) shades? · ([\d,]+) bottles at the minimum order per shade$/, (_, count, total) =>
        label('Shades') + ': ' + count + ' · ' + label('Minimum order') + ': ' + number(total))
      .replace(/^Shades: (\d+) · Goals: (\d+)$/, label('Shades') + ': $1 · ' + label('Desired benefits') + ': $2')
      .replace(/^(\d+) selected · Screen reference$/, label('Selected') + ': $1 · ' + label('Screen reference'))
      .replace(/^(\d+) selected\b/, label('Selected') + ': $1')
      .replace(/^Ready to send · (\d+) KB$/, label('Ready to send') + ' · $1 KB')
      .replace(/^Requested bottles by shade: ([\d, /]+)\. Please check minimums\.$/, (_, counts) =>
        label('Bottles per shade') + ': ' + quantityList(counts) + '. ' + label('Check the minimum quantities.'))
      .replace(/^([\d,]+) bottles · (\d+) production shades?\. (.+)$/, (_, total, count, warning) =>
        label('Total bottles') + ': ' + number(total) + ' · ' + label('Shades') + ': ' + count + '. ' + label(warning))
      .replace(/^Request received\. Reference: (.+?)(\. Reference photo received)?\. We’ll reply by email within one business day\. No payment has been taken\.$/, (_, receipt, photo) =>
        label('Request received') + ' · ' + receipt + (photo ? ' · ' + label('Reference photo received') : '') +
        '. ' + label('We will reply by email within one business day. No payment was taken.'));
  }

  // The tools render new text nodes as the buyer edits quantities. Only translate
  // known display labels, keeping the original numbers, dates and receipt IDs.
  function localizeResult(value, parent) {
    const receipt = value.match(/^(Inquiry received\. Thank you\. Reference|An inquiry with this reference is already closed\. Please contact us before resubmitting\. Reference|Plan received\. Reference): ([\da-f]{10})(.*)$/);
    if (receipt) return label(receipt[1]) + ': ' + receipt[2] + (receipt[3] ? '. ' + label('We’ll reply by email within one business day. This is not an order.') : '');
    if (parent.closest('#sample-topic')) return translateChoices(value);
    if (!parent.closest('.result, [data-result], output, #planner, #clock, #memo, #attachment, #recap, #mix, #headline, #comparison')) return;
    const launchDate = /\b(\d{1,2}) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sept?|Oct|Nov|Dec) (\d{4})\b/g;
    const phrases = value.replace(launchDate, (_, day, month, year) => {
      const date = new Date(day + ' ' + month.slice(0, 3) + ' ' + year + ' UTC');
      return date.toLocaleDateString(current, {dateStyle: 'medium', timeZone: 'UTC', numberingSystem: 'latn'});
    }).replace(/\bColour ([A-L])\b/g, (_, letter) => label('Colour') + ' ' + letter);
    const sections = phrases.split(/(\n| · |: |; |\. (?=[A-Za-z]))/);
    if (sections.length > 1) return sections.map((part, i) => i % 2 ? part : labels[part] ?? localizeResult(part, parent)).join('');
    return phrases.replace(/[A-Za-z][A-Za-z ’'&-]*(?:\.[ A-Za-z’'-]+)*/g, text => {
      const key = text.trim();
      const offer = key.match(/^([AB]) needs$/);
      if (offer) return text.replace(key, () => offer[1] + ' ' + label('needs'));
      if (key === 'sets left' || key === 'Inspect' || key === 'finished units in this planning example' || key === 'Inspection units are drawn from the sale run') {
        const compound = key === 'sets left' || key === 'Inspect' ? 'sets left. Inspect' : 'finished units in this planning example. Inspection units are drawn from the sale run';
        if (labels[compound]) return key === 'Inspect' || key.startsWith('Inspection') ? '' : text.replace(key, () => label(compound));
      }
      if (labels[key]) return text.replace(key, () => label(key));
      if (labels[key.replace(/\.$/, '')]) return text.replace(key.replace(/\.$/, ''), () => label(key.replace(/\.$/, '')));
      return text.split(/(\. |\.|\s+and\s+|\s+to\s+)/).map(part => {
        const phrase = part.trim();
        return labels[phrase] ? part.replace(phrase, () => label(phrase)) : part;
      }).join('');
    });
  }


  function dynamic(value, parent) {
    if (section && view !== 'catalog') {
      const formatted = formatSummary(value, parent);
      if (formatted !== value) return formatted;
      const result = localizeResult(value, parent);
      if (result !== undefined) return result;
    }
    if (!foundationQuote) {
      if (parent.matches('.ser-cap') && value.includes('Only selected options appear')) {
        const hint = 'Only selected options appear in your quote request. Colours and finishes are illustrative.';
        const choice = value.replace('. ' + hint, '').replace(/ outer box$/, '');
        return translateChoices(choice) + '. ' + label(hint);
      }
      if (parent.matches('.ser-review, .ser-list, #summary, #barTitle, .brow dd, .t-line small, #sample-review span, #rows22 label')) {
        return value.split('\n').map(line => labels[line] ?? translateChoices(line)).join('\n');
      }
      if (parent.matches('#barMeta')) return label('Selected') + ': ' + value.split(' ')[0];
      if (parent.matches('.meter-label span') && value.includes('%')) return value.split('%')[0] + '% ' + label('completed');
      if (/^\d+ shades?$/.test(value)) return label('Shades') + ': ' + value.split(' ')[0];
      if (/^[\d,]+ tubes · \d+ production shades?\. .+/.test(value)) {
        const [split, warning] = value.split('. ');
        const [total, count] = split.split(' · ');
        return label('Total tubes') + ': ' + number(total.split(' ')[0]) + ' · ' +
          label('Shades') + ': ' + count.split(' ')[0] + '. ' + label(warning);
      }
      if (value.startsWith('Request received. Reference: ') && value.includes('Expect a reply')) {
        return label('Request received') + ' · ' + value.split(': ')[1].split('.')[0] + '. ' +
          label('We will reply by email within one business day. No payment was taken.');
      }
      if (/^(Request received|Already received) · /.test(value)) return translateChoices(value);
    }
    if (parent.matches('.pl-read')) return packaging(value);
    if (parent.matches('#sample-review span, .t-line small, #rows22 label, .swipe23 b')) return translateChoices(value);
    if (current !== 'id') return formatSummary(value, parent);
    if (parent.closest('[data-result]')) {
      if (/^[\d,]+$/.test(value)) return number(value);
      return value.replaceAll(',', '.')
        .replace(/^([\d.]+) fills required · ([\d.]+) extra$/, '$1 botol diperlukan · tambahan $2')
        .replace(/^Original total: ([\d.]+)\. ([\d.]+) extra to meet shade minimums\.$/, 'Total awal $1. Tambahkan $2 untuk memenuhi minimum per warna.')
        .replace(/^([\d.]+) cartons · ([\d.]+) unused$/, '$1 kotak · $2 tersisa')
        .replace(/^One shared artwork: ([\d.]+)\. Separate artwork: ([\d.]+)\. Difference: ([\d.]+) cartons\.$/, 'Satu desain bersama $1. Desain terpisah $2. Selisih $3 kotak.')
        .replace(/^Allocate ([\d.]+) more units across shades and update the plan above before comparing cartons\.$/, 'Bagi $1 unit tambahan ke beberapa warna dan perbarui rencana sebelum membandingkan kotak.')
        .replace(/^Enter whole counts from (\d+) to 9\.999\.999 without commas\.$/, 'Masukkan bilangan bulat dari $1 hingga 9999999 tanpa tanda baca.');
    }
    return value
      .replace(/^(\d+) shades? · ([\d,]+) bottles at the minimum order per shade$/, (_, count, total) =>
        count + ' warna · minimum ' + number(total) + ' botol')
      .replace(/^Shades: (\d+) · Goals: (\d+)$/, '$1 warna · $2 manfaat')
      .replace(/^(\d+) selected · Screen reference$/, '$1 dipilih · Acuan di layar')
      .replace(/^(\d+) selected\b/, '$1 dipilih')
      .replace(/^Ready to send · (\d+) KB$/, 'Siap dikirim · $1 KB')
      .replace(/^Requested bottles by shade: ([\d, /]+)\. Please check minimums\.$/, (_, counts) =>
        'Botol per warna ' + counts.replaceAll(',', '.') + '. Periksa jumlah minimum.')
      .replace(/^([\d,]+) bottles · (\d+) production shades?\. (.+)$/, (_, total, count, warning) =>
        number(total) + ' botol · ' + count + ' warna produksi. ' + label(warning))
      .replace(/^Request received\. Reference: (.+?)(\. Reference photo received)?\. We’ll reply by email within one business day\. No payment has been taken\.$/, (_, receipt, photo) =>
        'Permintaan diterima. Nomor referensi ' + receipt + (photo ? '. Foto diterima' : '') +
        '. Kami akan membalas melalui email dalam satu hari kerja. Tidak ada pembayaran yang ditagihkan.');
  }

  function translate(node) {
    const parent = node.parentElement;
    if (!parent || parent.closest(skip) || originals.has(node)) return;
    const value = node.data.trim();
    if (!value) return;
    const translated = labels[value.replace(/\s+/g, ' ')] ?? dynamic(value, parent);
    if (value === translated) return;
    originals.set(node, node.data);
    node.data = node.data.replace(value, () => translated);
    if (parent.matches('#formula-studio span[lang=en]')) {
      // The existing palette hides its legacy zh-CN labels in English mode.
      parent.lang = current === 'zh-CN' ? 'zh-Hans' : current;
    }
  }

  function applyText(root, enabled) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (enabled && !originals.has(node)) translate(node);
      else if (originals.has(node)) {
        node.data = originals.get(node);
        originals.delete(node);
        if (node.parentElement.matches('#formula-studio span[lang]')) node.parentElement.lang = 'en';
      }
    }
    const elements = [...root.querySelectorAll('[placeholder], [aria-label], [alt], [title]')];
    if (root.nodeType === Node.ELEMENT_NODE) elements.push(root);
    for (const el of elements) {
      for (const key of ['placeholder', 'aria-label', 'alt', 'title']) {
        const attr = el.getAttributeNode(key);
        if (!attr) continue;
        if (enabled) {
          if (originals.has(attr)) continue;
          const translated = attr.value.startsWith('Remove ') && el.closest('.t-compare')
            ? label('Remove') + ' ' + translateChoices(attr.value.slice(7)) : labels[attr.value.trim().replace(/\s+/g, ' ')] ?? (el.closest('#mix') ? localizeResult(attr.value, el) : undefined);
          if (!translated || translated === attr.value) continue;
          originals.set(attr, attr.value);
          attr.value = translated;
        } else if (originals.has(attr)) {
          attr.value = originals.get(attr);
          originals.delete(attr);
        }
      }
    }
  }

  function describeBottle() {
    const frame = document.querySelector('.pl-frame');
    if (!frame) return;
    const pack = document.querySelector('[data-choice=pack]')?.options[frame.dataset.shape];
    const tone = document.querySelector('[data-extra=tone]')?.options[frame.dataset.color];
    if (!pack || !tone) return;
    const description = pack.text + ', ' + tone.text;
    const lip = document.querySelector('[data-kind="lipgloss"]');
    const title = lip ? 'Lip gloss' : 'Liquid foundation';
    const alt = current === 'en' ? title + ': ' + description + ' finish — AI packaging concept'
      : label(lip ? 'Lip Gloss' : 'Liquid Foundation') + ': ' + description + ' — ' + label('Packaging concept created with AI');
    const image = frame.querySelector('img');
    if (image.alt !== alt) image.alt = alt;
  }

  // Existing widgets replace their output on each change. Keep form values,
  // consent state, share URLs and the downloadable English brief intact.
  function syncSplitError() {
    const input = document.querySelector('#rows22 input');
    if (input?.validity.customError) {
      input.setCustomValidity(label('Enter units for at least one shade or turn off Add split.'));
    }
  }

  const briefFields = new Map([
    ['Destination market', 'country'], ['Sample destination', 'delivery'],
    ['Target launch', 'launch'], ['Buyer reference', 'reference'],
    ['Brand / company', 'company'], ['Notes', 'notes']
  ]);

  function localizeBrief(text) {
    // Notes are the last field and can contain newlines, colons or shade names.
    const form = document.getElementById('rfq');
    const notes = form.elements.notes.value.trim();
    const suffix = '\nNotes: ' + notes;
    const hasNotes = notes && text.endsWith(suffix);
    if (hasNotes) text = text.slice(0, -suffix.length);
    const result = text.split('\n').map(line => {
      if (line.startsWith('Requested bottles by shade: ')) return formatSummary(line, form);
      const match = line.match(/^([^:]+):\s*(.*)$/);
      if (!match) {
        const heading = line.match(/^(Liquid Foundation|Lip Gloss) — (.+)$/);
        if (heading) return label(heading[1]) + ' — ' + label(heading[2]);
        return label(line);
      }
      const [, key, value] = match;
      const prefix = (labels[key] || translateChoices(key)) + ': ';
      const field = briefFields.get(key);
      if (field) return prefix + (form.elements[field].value.trim() || label('TBC'));
      if (key === 'Units') {
        const split = value.match(/^([\d,]+) (?:bottles|tubes) total \((\d+) shades?\)$/);
        const lip = form.dataset.product === 'Lip Gloss';
        if (split) return label(lip ? 'Total tubes' : 'Total bottles') + ': ' + number(split[1]) + ' · ' + label('Shades') + ': ' + split[2];
        const amount = value.replace(/(?:^| )\((?:per shade|total)\)$/, '');
        return label(lip ? 'Total tubes' : 'Units per shade *').replace(/\s*\*$/, '') + ': ' + (label(amount) || label('TBC'));
      }
      const bottles = value.match(/^([\d,]+) (bottles|tubes)$/);
      if (bottles) return prefix + number(bottles[1]) + ' ' + label(bottles[2]);
      return prefix + translateChoices(value);
    }).join('\n');
    return hasNotes ? result + '\n' + label('Notes') + ': ' + notes : result;
  }

  function syncLocalizedBrief() {
    const source = document.getElementById('review22');
    if (!source) return;
    const old = document.getElementById('review22-localized');
    if (current === 'en') {
      source.hidden = false;
      old?.remove();
      return;
    }
    const preview = old || source.cloneNode(false);
    preview.id = 'review22-localized';
    preview.removeAttribute('data-spec-download');
    preview.removeAttribute('hidden');
    preview.setAttribute('aria-live', 'polite');
    preview.textContent = localizeBrief(source.textContent);
    source.hidden = true;
    if (!old) source.after(preview);
  }

  const observer = new MutationObserver(records => {
    for (const record of records) {
      if (dialog.contains(record.target) || trigger.contains(record.target)) continue;
      if (record.type === 'attributes') describeBottle();
      for (const node of record.addedNodes) {
        if (node.nodeType === Node.TEXT_NODE) translate(node);
        else if (node.nodeType === Node.ELEMENT_NODE) applyText(node, true);
      }
      if (record.target.id === 'total22') syncSplitError();
      if (record.target.id === 'review22') syncLocalizedBrief();
    }
  });


  function switchTo(entry, messages) {
    observer.disconnect();
    if (current !== 'en') {
      applyText(document.body, false);
      if (privacy) applyText(privacy, false);
    }
    current = entry.code;
    labels = Object.assign(Object.create(null), messages);
    html.lang = editions ? localeOf(current) : current;
    html.dir = ['ar', 'fa', 'iw', 'ur', 'he'].includes(current) ? 'rtl' : 'ltr';
    const locale = current === 'id' ? 'id-ID' : current;
    formatter = new Intl.NumberFormat(locale, {useGrouping: 'always', numberingSystem: 'latn'});
    for (const key of Object.keys(labels)) {
      if (view === 'reader' || view === 'tools') continue;
      labels[key] = labels[key].replace(/\b\d{1,3}[., \u202f\u00a0]\d{3}\b/g, value =>
        number(value.replace(/\D/g, '')));
    }
    for (const [key, source] of Object.entries({
      'Destination market': 'Target market *',
      'Production shade count': 'Production shades',
      'Sample destination': 'Sample delivery city',
      'Buyer reference': 'Your own shade reference (optional)',
      'Brand / company': 'Brand or company',
      'Need guidance': 'Not sure yet — please advise',
      'Sample fee and revision fees': 'Samples & revisions',
      'Sample courier charge': 'Sample shipping',
      'Ex-factory price per filled bottle by shade and quantity': 'Unit price by shade'
    })) {
      if (view !== 'catalog' && labels[key]) continue;
      labels[key] = label(source).replace(/\s*\*$/, '');
    }
    trigger.querySelector('span').textContent = entry.native;
    trigger.querySelector('abbr').textContent = current.split('-')[0].toUpperCase();
    trigger.setAttribute('aria-label', label('Language') + ' · ' + entry.native);
    heading.textContent = label('Language');
    close.setAttribute('aria-label', label('Close'));
    search.placeholder = label('Search languages');
    search.setAttribute('aria-label', search.placeholder);
    document.title = title;
    if (current !== 'en') {
      applyText(document.body, true);
      if (privacy) applyText(privacy, true);
      observer.observe(document.body, {childList: true, subtree: true});
      const image = document.querySelector('.pl-frame img');
      if (image) observer.observe(image, {attributes: true, attributeFilter: ['alt']});
      const headline = document.querySelector('h1').innerText.replace(/\s+/g, ' ').trim();
      const purpose = editions?.en.url.includes('/design/') ? ' · ' + label('Customize') : '';
      document.title = headline + purpose + (document.getElementById('rfq') ? ' | ' + label('Request a quote') : '') + ' | Vanya Heart';
    }
    describeBottle();
    syncSplitError();
    syncLocalizedBrief();
    updateEdition(current);
  }

  // Keep the calculator's ASCII input format across localized keyboards.
  document.querySelector('#shade-check')?.addEventListener('input', event => {
    const input = event.target;
    if (input.type !== 'text' || event.isComposing) return;
    const digits = input.value.replace(/[٠-٩۰-۹०-९০-৯௦-௯๐-๙０-９]/g, digit => {
      const zero = [0x660, 0x6f0, 0x966, 0x9e6, 0xbe6, 0xe50, 0xff10].find(start =>
        digit.charCodeAt(0) >= start && digit.charCodeAt(0) < start + 10);
      return String(digit.charCodeAt(0) - zero);
    });
    if (digits === input.value) return;
    const {selectionStart, selectionEnd} = input;
    input.value = digits;
    input.setSelectionRange(selectionStart, selectionEnd);
  }, true);

  trigger.addEventListener('click', openMenu);
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    if (!dialog.open) request?.abort();
  });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  search.addEventListener('input', () => {
    if (!languages) return;
    request?.abort();
    filterLanguages();
  });
  search.addEventListener('keydown', event => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      options.querySelector(':not([hidden]):is(button, a)')?.focus();
    }
  });
  if (initialLanguage === 'en') trigger.setAttribute('aria-label', 'Language · English');
  trigger.hidden = false;

  // Restore only a known local locale. Discard a late response if the shopper opens the menu.
  let hasDraft = false;
  document.querySelector('main')?.addEventListener('input', () => { hasDraft = true; });
  async function restoreLanguage() {
    try {
      const code = initialLanguage !== 'en' ? initialLanguage : sessionStorage.getItem(storageKey);
      if (!code || code === 'en') return;
      request = new AbortController();
      const {signal} = request;
      const entries = await read('index', signal);
      const entry = entries.find(row => row.code === code && !row.external);
      if (!entry || signal.aborted) return;
      const target = alternates.get(localeOf(code));
      if (initialLanguage === 'en' && target && target.pathname !== location.pathname && !hasDraft) {
        return location.replace(target.pathname + location.search + location.hash);
      }
      const messages = await messagesFor(code, signal);
      if (initialLanguage !== 'en' && !signal.aborted) {
        labels = Object.assign(Object.create(null), messages);
        formatter = new Intl.NumberFormat(localeOf(code), {numberingSystem: 'latn'});
        observer.observe(document.body, {childList: true, subtree: true});
        if (privacy) applyText(privacy, true);
        sessionStorage.setItem(storageKey, code);
        return;
      }
      if (!signal.aborted) {
        switchTo(entry, messages);
        if (initialLanguage !== 'en') sessionStorage.setItem(storageKey, code);
      }
    } catch { /* Keep the original page usable if a resource is offline. */ }
  }
  restoreLanguage();
})();
