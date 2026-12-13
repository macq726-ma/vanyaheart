(() => {
  'use strict';
  const endpoint = 'https://vanyaheart-leads.vanyaheart.workers.dev/';
  const keyName = 'vh-inquiry-v3';
  let id;
  function inquiryId() {
    if (id) return id;
    try {
      const cache = JSON.parse(sessionStorage.getItem(keyName));
      if (cache && Date.now()-cache.time < 7200000) id = cache.id;
    } catch {}
    if (!id) {
      id = Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2,'0')).join('');
      try { sessionStorage.setItem(keyName, JSON.stringify({id,time:Date.now()})); } catch {}
    }
    return id;
  }
  async function send(data) {
    if (location.protocol === 'file:') throw Error('Offline preview');
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 13000);
    try {
      const res = await fetch(endpoint, {
        method:'POST', headers:{'Content-Type':'application/json',Accept:'application/json'},
        body: JSON.stringify({...data, inquiry_id:inquiryId()}),
        signal:controller.signal, keepalive:true, credentials:'omit', referrerPolicy:'origin'
      });
      if (!res.ok || (await res.json()).success !== true) throw Error('Delivery failed');
    } finally { clearTimeout(timeout); }
  }
  function reset() {
    id = null;
    try { sessionStorage.removeItem(keyName); } catch {}
  }
  if (document.querySelector('#contact-dialog')) {
    window.vhInquiry = Object.freeze({send,reset});
  }
  const quick = document.querySelector('[data-quick]');
  if (quick) {
    const [email, phone] = quick.querySelectorAll('input');
    const status = quick.querySelector('[role=status]');
    const retry = quick.querySelector('button');
    const edited = new Set();
    const confirmed = {};
    let pending = false, saved = '', version = 0;
    function show(text, error = false) {
      status.textContent = text;
      status.classList.toggle('failure',error);
    }
    function validate(field) {
      const v = field.value.trim();
      const ok = field === email ? field.validity.valid && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)
        : /^\+?[\d ().-]+$/.test(v) && /^[0-9]{7,15}$/.test(v.replace(/\D/g,''));
      field.setAttribute('aria-invalid', String(!!v && !ok));
      if (v && ok) confirmed[field.name] = v;
      if (v && !ok) show(field === email ? 'Check your email address.' : 'Check your number and country code.',true);
      return ok;
    }
    async function flush() {
      if (pending || !Object.keys(confirmed).length) return;
      const snapshot = JSON.stringify(confirmed);
      if (snapshot === saved) {
        retry.hidden = true;
        show('Received. Our team will be in touch.');
        return;
      }
      pending = true;
      retry.hidden = true;
      const current = version;
      show('Sending your contact details…');
      try {
        await send({...confirmed,partial:true,source:quick.dataset.quick});
        saved = snapshot;
        if (current === version) show('Received. Our team will be in touch.');
      } catch {
        show('Could not confirm delivery.',true);
        retry.hidden = false;
      } finally {
        pending = false;
        if (snapshot !== JSON.stringify(confirmed)) flush();
      }
    }
    function finish(field) {
      if (!edited.has(field)) return;
      edited.delete(field);
      if (validate(field)) flush();
      else if (!field.value.trim()) show(saved ? 'Previously sent details are on file.' : '');
    }
    for (const field of [email,phone]) {
      field.addEventListener('input',e => {
        if (!e.isTrusted) return;
        retry.hidden = true;
        version++;
        edited.add(field);
        field.removeAttribute('aria-invalid');
        show('');
      });
      field.addEventListener('blur',()=>finish(field));
      field.addEventListener('keydown',e=>{
        if (e.key === 'Enter' && !e.isComposing) {e.preventDefault(); field.blur();}
      });
    }
    window.addEventListener('pagehide',()=>edited.forEach(finish));
    retry.addEventListener('click', flush);
  }
  for (const form of document.querySelectorAll('form[data-inquiry]')) {
    const status = form.querySelector('[role=status]');
    const button = form.querySelector('button');
    const params = new URLSearchParams(location.search);
    const product = form.elements.product;
    const phone = form.elements.phone;
    phone.addEventListener('input',() => {
      const value = phone.value.trim();
      const valid = /^\+?[\d ().-]+$/.test(value) && /^\d{7,15}$/.test(value.replace(/\D/g,''));
      phone.setCustomValidity(value && !valid ? 'Use 7 to 15 digits with your country code.' : '');
    });
    if (Array.from(product.options).some(o => o.value === params.get('product'))) product.value = params.get('product');
    const size = params.get('dose');
    if (product.value && /^\d{1,3}(\.\d{1,3})?$/.test(size) && !form.elements.message.value) {
      form.elements.message.value = 'Requested presentation: ' + size + ' mg. ';
    }
    form.addEventListener('submit',async e=>{
      e.preventDefault();
      if (button.disabled || !form.reportValidity()) return;
      const data = Object.fromEntries(new FormData(form));
      if (data.batch) data.message = 'Batch: '+data.batch+'\n'+data.message;
      button.disabled = true;
      status.textContent = 'Sending…';
      try {
        await send({...data,source:form.dataset.inquiry});
        form.reset();
        status.textContent = 'Inquiry received. We’ll reply by email.';
        reset();
      } catch {
        status.textContent = 'Delivery unconfirmed. Retry or contact us on WhatsApp.';
      } finally { button.disabled = false; }
    });
  }
})();
