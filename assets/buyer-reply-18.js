(() => {
  'use strict';
  const endpoint = 'https://vanyaheart.com/api/inquiry';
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
        body: JSON.stringify({...data, brief:[data.brief,'Inquiry reference: '+id.slice(-10)].filter(Boolean).join('\n'), inquiry_id:id, attribution:window.vhMeasure?.data()}),
        signal:controller.signal, keepalive:true, credentials:'omit', referrerPolicy:'origin'
      });
      if(res.status===429)throw Error('Rate limited');
      const result=await res.json();
      if (!res.ok || result.success !== true) throw Error('Delivery failed');
      if(!data.partial && result.confirmed===true){try{window.vhMeasure?.confirmed(id)}catch{}}
    } finally { clearTimeout(timeout); }
  }
  document.querySelectorAll('[data-quick]').forEach(card => {
    const fields = Array.from(card.querySelectorAll('input[type=email],input[type=tel]'));
    const optional = Array.from(card.querySelectorAll('[name=country],[name=quantity],[name=message]'));
    const editors = [...fields,...optional];
    const button = card.querySelector('.vh-send');
    const retry = card.querySelector('.vh-retry');
    const status = card.querySelector('[role=status]');
    const ready={};
    let finalizing=false,done=false,cardId,cardSignature;
    button.disabled = false;
    function show(text, error = false) { status.textContent = text; status.classList.toggle('failure', error); }
    function read(field, quiet) {
      const v = field.value.trim();
      const valid = field.type === 'email'
        ? field.validity.valid && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)
        : /^\+?[\d ().-]+$/.test(v) && /^\d{7,15}$/.test(v.replace(/\D/g,''));
      field.setAttribute('aria-invalid', String(!!v && !valid));
      if (valid) ready[field.name] = v; else delete ready[field.name];
      if (v && !valid && !quiet) show(field.type === 'email' ? 'Check your email address.' : 'Check your phone number and country code.',true);
      return !v || valid;
    }
    async function confirmReply() {
      if (done || finalizing) return;
      if (retry) retry.hidden = true;
      const invalid = fields.find(field => !read(field,false));
      if (invalid) {invalid.focus(); return;}
      if (!Object.keys(ready).length) { show('Enter your email or phone number.',true); fields[0].focus(); return; }
      const notes = Object.fromEntries(optional.filter(el=>el.value.trim()).map(el=>[el.name,el.value.trim()]));
      const data={...ready,...notes,source:card.dataset.quick,partial:false,quick_confirm:true,product:card.dataset.product||'General cosmetics inquiry',brief:card.dataset.brief||''};
      const next=JSON.stringify(data);
      if(!cardId || cardSignature!==next){cardSignature=next;cardId=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');}
      finalizing = true; button.disabled = true; editors.forEach(field => field.readOnly = true); button.textContent = 'Sending…'; show('');
      try {
        const controller = new AbortController(); const timeout = setTimeout(() => controller.abort(), 13000);
        try {
          const res = await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({...data,brief:[data.brief,'Inquiry reference: '+cardId.slice(-10)].filter(Boolean).join('\n'),inquiry_id:cardId,attribution:window.vhMeasure?.data()}),signal:controller.signal,keepalive:true,credentials:'omit',referrerPolicy:'origin'});
          if(res.status===429) throw Error('Rate limited');
          const result=await res.json(); if(!res.ok || result.success !== true) throw Error('Delivery failed');
          if(result.confirmed===true){try{window.vhMeasure?.confirmed(cardId)}catch{}}
        } finally {clearTimeout(timeout);}
        done = true; button.textContent = 'Sent ✓'; show('Request received. Reference: '+cardId.slice(-10)+'. Expect a reply within one business day. No payment was taken.'); status.focus({preventScroll:true}); status.scrollIntoView({block:'nearest'});
      } catch (error) {
        show(error.message==='Rate limited'?'Too many requests. Please try later or use WhatsApp.':'Delivery not confirmed. Your entries are still here. Retry or email chao@vanyaheart.com.',true);
        editors.forEach(field => field.readOnly = false); button.disabled = false; button.textContent = 'Retry inquiry →';
      } finally { finalizing = false; }
    }
    for(const field of editors)field.addEventListener('input',()=>{if(done||finalizing)return;field.removeAttribute('aria-invalid');show('');button.textContent='Send inquiry →';});
    button.addEventListener('click',confirmReply); retry?.addEventListener('click',confirmReply);
  });
})();
