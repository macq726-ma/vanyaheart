(() => {
  'use strict';

  const trigger = document.querySelector('.foundation-language');
  const dialog = document.getElementById('language-picker');
  const options = dialog.querySelector('.language-options');
  const heading = dialog.querySelector('h2');
  const close = dialog.querySelector('button');
  const search = dialog.querySelector('input');
  const status = dialog.querySelector('[role=status]');
  const html = document.documentElement;
  const title = document.title;
  const originals = new WeakMap();
  const privacy = document.getElementById('vh-privacy-controls')?.shadowRoot;
  const skip = 'script, style, noscript, textarea, .pl-frame span, #review22, #review22-localized, .proof-copy, #status p, .foundation-language, #language-picker';
  const path = '/assets/foundation-languages/';
  const label = value => labels[value] ?? value;
  const number = value => formatter.format(Number(value.replaceAll(',', '')));
  let formatter = new Intl.NumberFormat('en');
  let labels = {};
  let current = 'en';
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
    const item = document.createElement(external ? 'a' : 'button');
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
      link.searchParams.set('u', document.querySelector('link[rel=canonical]').href);
      item.href = link.href;
      item.target = '_blank';
      item.rel = 'noopener noreferrer';
    } else {
      item.type = 'button';
      item.addEventListener('click', () => choose(entry));
    }
    const local = browserNames?.of(code) || '';
    entry.search = normalize([code, name, native, local, entry.alias || ''].join(' '));
    entry.item = item;
    return item;
  }

  async function read(file, signal) {
    const response = await fetch(path + file + '.json', {signal});
    if (!response.ok) throw new Error('Language unavailable');
    return response.json();
  }

  async function openMenu() {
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
    if (current === entry.code) return dialog.close();
    request = new AbortController();
    const {signal} = request;
    showMessage('…');
    try {
      const messages = entry.code === 'en' ? {} : await read(entry.code, signal);
      if (signal.aborted || !dialog.open) return;
      switchTo(entry, messages);
      dialog.close();
    } catch {
      if (!signal.aborted) showMessage('Unable to load this language. Please try again.');
    }
  }

  // These strings only contain preset choices, never the buyer's free text.
  function translateChoices(message) {
    return message.split(/(\n| · |: |, |; | \/ |[()])/).map(part => {
      if (/^FD0[123] /.test(part)) {
        const suffix = part.slice(5).trim();
        return part.slice(0, 5) + label(suffix) + (part.endsWith(' ') ? ' ' : '');
      }
      if (/^F\d{2} /.test(part)) {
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

  function dynamic(value, parent) {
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
    if (!parent || parent.closest(skip)) return;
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
      if (enabled) translate(node);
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
          const translated = attr.value.startsWith('Remove ') && el.closest('.t-compare')
            ? label('Remove') + ' ' + translateChoices(attr.value.slice(7)) : labels[attr.value];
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
    const pack = document.querySelector('[data-choice=pack]').options[frame.dataset.shape];
    const tone = document.querySelector('[data-extra=tone]').options[frame.dataset.color];
    if (!pack || !tone) return;
    const description = pack.text + ', ' + tone.text;
    const alt = current === 'en' ? 'Liquid foundation: ' + description + ' finish — AI packaging concept'
      : label('Liquid Foundation') + ': ' + description + ' — ' + label('Packaging concept created with AI');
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
        const heading = line.match(/^Liquid Foundation — (.+)$/);
        if (heading) return label('Liquid Foundation') + ' — ' + label(heading[1]);
        return label(line);
      }
      const [, key, value] = match;
      const prefix = (labels[key] || translateChoices(key)) + ': ';
      const field = briefFields.get(key);
      if (field) return prefix + (form.elements[field].value.trim() || label('TBC'));
      if (key === 'Units') {
        const split = value.match(/^([\d,]+) bottles total \((\d+) shades?\)$/);
        if (split) return label('Total bottles') + ': ' + number(split[1]) + ' · ' + label('Shades') + ': ' + split[2];
        const amount = value.replace(/ \(per shade\)$/, '');
        return label('Units per shade *').replace(/\s*\*$/, '') + ': ' + (label(amount) || label('TBC'));
      }
      const bottles = value.match(/^([\d,]+) bottles$/);
      if (bottles) return prefix + number(bottles[1]) + ' ' + label('bottles');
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
    html.lang = current;
    html.dir = ['ar', 'fa', 'iw', 'ur', 'he'].includes(current) ? 'rtl' : 'ltr';
    const locale = current === 'id' ? 'id-ID' : current;
    formatter = new Intl.NumberFormat(locale, {useGrouping: 'always', numberingSystem: 'latn'});
    for (const key of Object.keys(labels)) {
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
      labels[key] = label(source).replace(/\s*\*$/, '');
    }
    trigger.querySelector('span').textContent = entry.native;
    trigger.querySelector('abbr').textContent = current.split('-')[0].toUpperCase();
    trigger.setAttribute('aria-label', label('Language') + ' · ' + entry.native);
    heading.textContent = label('Language');
    close.setAttribute('aria-label', label('Close'));
    search.placeholder = label('Search languages');
    search.setAttribute('aria-label', search.placeholder);
    document.title = current === 'en' ? title : label('Liquid Foundation') + ' | ' + label('Request a quote') + ' | Vanya Heart';
    if (current !== 'en') {
      applyText(document.body, true);
      if (privacy) applyText(privacy, true);
      observer.observe(document.body, {childList: true, subtree: true});
      observer.observe(document.querySelector('.pl-frame img'), {attributes: true, attributeFilter: ['alt']});
    }
    describeBottle();
    syncSplitError();
    syncLocalizedBrief();
  }

  // Keep the calculator's ASCII input format across localized keyboards.
  document.querySelector('#shade-check').addEventListener('input', event => {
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
  dialog.addEventListener('close', () => request?.abort());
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
  trigger.setAttribute('aria-label', 'Language · English');
  trigger.hidden = false;
})();
