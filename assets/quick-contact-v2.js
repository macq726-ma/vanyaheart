(() => {
  'use strict';
  const endpoint = 'https://vanyaheart-leads.vanyaheart.workers.dev/';
  let id,signature;
  function inquiryId(data){
    const next=JSON.stringify(data);
    if(!id || signature!==next){signature=next;id=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');}
    return id;
  }
  async function send(data) {
    if (location.protocol === 'file:') throw Error('Offline preview');
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 13000);
    try {
      const res = await fetch(endpoint, {
        method:'POST', headers:{'Content-Type':'application/json',Accept:'application/json'},
        body: JSON.stringify({...data, inquiry_id:inquiryId(data), attribution:window.vhMeasure?.data()}),
        signal:controller.signal, keepalive:true, credentials:'omit', referrerPolicy:'origin'
      });
      if(res.status===429)throw Error('Rate limited');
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
  const ready={};
  let finalizing=false,done=false;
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
  async function confirmReply() {
    if (done || finalizing) return;
    retry.hidden = true;
    const invalid = fields.find(field => !read(field,false));
    if (invalid) {invalid.focus(); return;}
    if (!Object.keys(ready).length) {
      show('Enter your email or phone number.',true);
      fields[0].focus(); return;
    }
    finalizing = true;
    button.disabled = true;
    fields.forEach(field => field.readOnly = true);
    button.textContent = 'Sending…';
    show('');
    try {
      await send({...ready,source:card.dataset.quick,partial:false,quick_confirm:true,...(card.dataset.product ? {product:card.dataset.product} : {})});
      done = true;
      button.textContent = 'Sent ✓';
      show('Thank you. Your request is confirmed. We’ll follow up within one business day.');
      id = null;
    } catch (error) {
      show(error.message==='Rate limited'?'Too many requests. Please try later or use WhatsApp.':'Could not confirm delivery. Try again or use WhatsApp.',true);
      fields.forEach(field => field.readOnly = false);
      button.disabled = false;
      button.textContent = 'Send my details';
    } finally {finalizing = false;}
  }
  for(const field of fields)field.addEventListener('input',()=>{field.removeAttribute('aria-invalid');show('');});
  button.addEventListener('click',confirmReply);
  retry.addEventListener('click',confirmReply);
})();
