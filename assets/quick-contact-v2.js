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
        body: JSON.stringify({...data, inquiry_id:inquiryId(), attribution:window.vhMeasure?.data()}),
        signal:controller.signal, keepalive:true, credentials:'omit', referrerPolicy:'origin'
      });
      const result=await res.json();
      if (!res.ok || result.success !== true) throw Error('Delivery failed');
      if(!data.partial && result.confirmed===true){try{window.vhMeasure?.confirmed(id)}catch{}}
    } finally { clearTimeout(timeout); }
  }
  const card = document.querySelector('[data-quick]');
  if (!card) return;
  const fields = Array.from(card.querySelectorAll('input'));
  const button = card.querySelector('.vh-send');
  const retry = card.querySelector('.vh-retry');
  const status = card.querySelector('[role=status]');
  const dirty = new Set();
  const ready = {};
  let timer, pending, finalizing = false, done = false, version = 0, saved = '';
  button.disabled = false;
  function show(text, error = false) {
    status.textContent = text;
    status.classList.toggle('failure', error);
  }
  function read(field, quiet) {
    const v = field.value.trim();
    const valid = field.type === 'email'
      ? field.validity.valid && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)
      : /^\+?[\d ().-]+$/.test(v) && /^\d{7,15}$/.test(v.replace(/\D/g,''));
    field.setAttribute('aria-invalid', String(!!v && !valid));
    if (valid) ready[field.name] = v;
    else delete ready[field.name];
    if (v && !valid && !quiet) show(field.type === 'email' ? 'Check your email address.' : 'Check your phone number and country code.',true);
    return !v || valid;
  }
  async function saveDraft(leaving = false) {
    if (done || finalizing || !Object.keys(ready).length) return;
    const snapshot = JSON.stringify(ready);
    if (saved === snapshot || pending?.snapshot === snapshot) return;
    if (pending && !leaving) {await pending.promise; return saveDraft();}
    const at = version;
    const promise = send({...ready,partial:true,source:card.dataset.quick});
    pending = {snapshot,promise:promise.catch(()=>{})};
    retry.hidden = true;
    if (!leaving) show('Saving your details…');
    try {
      await promise;
      saved = snapshot;
      if (at === version && !finalizing && !done) show('Details saved. Click Send to confirm.');
    } catch {
      if (at === version && !finalizing && !done) {
        show('Could not confirm delivery.',true);
        retry.hidden = false;
      }
    } finally {
      if (pending?.snapshot === snapshot) pending = null;
    }
  }
  async function confirmReply() {
    if (done || finalizing) return;
    clearTimeout(timer);
    retry.hidden = true;
    const invalid = fields.find(field => !read(field,false));
    if (invalid) {invalid.focus(); return;}
    if (!Object.keys(ready).length) {
      show('Enter your email or phone number.',true);
      fields[0].focus(); return;
    }
    finalizing = true;
    dirty.clear();
    button.disabled = true;
    fields.forEach(field => field.readOnly = true);
    button.textContent = 'Sending…';
    show('');
    try {
      // A late draft cannot overwrite an already confirmed inquiry.
      await send({...ready,source:card.dataset.quick,partial:false,quick_confirm:true,...(card.dataset.product ? {product:card.dataset.product} : {})});
      done = true;
      button.textContent = 'Sent ✓';
      show('Thank you! We’ll be in touch.');
      try {sessionStorage.removeItem(keyName);} catch {}
      id = null;
    } catch {
      show('Could not confirm delivery. Try again or use WhatsApp.',true);
      fields.forEach(field => field.readOnly = false);
      button.disabled = false;
      button.textContent = 'Send my details';
    } finally {finalizing = false;}
  }
  for (const field of fields) {
    field.addEventListener('input',e=>{
      if (!e.isTrusted || done || finalizing) return;
      dirty.add(field); version++;
      delete ready[field.name];
      retry.hidden = true;
      field.removeAttribute('aria-invalid'); show('');
    });
    field.addEventListener('blur',()=>{
      if (!dirty.delete(field) || done || finalizing) return;
      if (read(field,false)) {
        clearTimeout(timer);
        timer = setTimeout(()=>saveDraft(),180);
      }
    });
    field.addEventListener('keydown',e=>{
      if (e.key === 'Enter' && !e.isComposing) {e.preventDefault(); field.blur();}
    });
  }
  button.addEventListener('click',confirmReply);
  retry.addEventListener('click',()=>saveDraft());
  window.addEventListener('pagehide',()=>{
    if (done || finalizing) return;
    clearTimeout(timer);
    for (const field of dirty) read(field,true);
    dirty.clear();saveDraft(true);
  });
})();
