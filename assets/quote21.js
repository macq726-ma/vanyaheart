(() => {
  'use strict';
  const form=document.querySelector('#rfq'), status=document.querySelector('#status');
  const button=form.querySelector('button[type=submit]'), product=form.dataset.product;
  let pending=false, complete=false, signature='', id='';
  form.addEventListener('invalid',e=>{
    const panel=e.target.closest('details');
    if(panel)panel.open=true;
  },true);
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    if(pending||complete)return;
    const val=k=>form.elements.namedItem(k).value.trim();
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val('email'))||!val('country')){
      status.textContent='Please check your email and target market.';
      status.focus();return;
    }
    const quantity=val('quantity')+(product==='Lip Gloss'?' (total)':' (per shade)');
    const brief=[product+' — '+val('request'),'Target: '+val('country'),'Units: '+quantity,
      'Production shade count: '+(val('shades')||'TBC'),'Finish: '+val('finish'),'Pack: '+val('packaging'),form.dataset.plan||'',form.dataset.samples||'',
      val('delivery')?'Sample destination: '+val('delivery'):'',val('launch')?'Target launch: '+val('launch'):'',
      form.elements.namedItem('reference')?.value?.trim() ? 'Buyer reference: '+val('reference') : ''].filter(Boolean).join('\n');
    const fields={partial:false,product,quantity,brief,email:val('email'),country:val('country'),
      company:val('company'),notes:val('notes'),honeypot:val('honeypot'),
      source:'vanyaheart.com / design / '+product+' RFQ'};
    const current=JSON.stringify(fields);
    if(signature!==current){
      id=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
      signature=current;
    }
    const controller=new AbortController(), timer=setTimeout(()=>controller.abort(),15000);
    pending=true;
    form.dispatchEvent?.(new Event('vh-sending'));
    for(const item of form.elements)item.disabled=true;
    status.textContent='Sending…';
    try{
      const res=await fetch('https://vanyaheart-leads.vanyaheart.workers.dev/',{
        method:'POST',credentials:'omit',referrerPolicy:'origin',keepalive:true,
        signal:controller.signal,headers:{'Content-Type':'application/json'},
        body:JSON.stringify({...fields,inquiry_id:id,attribution:window.vhMeasure?.data()})
      });
      if(res.status===429)throw Error('Rate limited');
      const ack=await res.json();
      if(!res.ok||!ack.success||ack.receipt!==id.slice(-10))throw Error('Unconfirmed');
      complete=true;
      form.hidden=true;
      status.textContent='Request received. Reference: '+ack.receipt+'. We’ll reply by email within one business day. No payment has been taken.';
      status.focus();
      try{if(ack.confirmed===true)window.vhMeasure?.confirmed(id);}catch{}
    }catch(error){
      status.textContent=error.message==='Rate limited'?'Too many requests. Your entries are still here. Please try later or email chao@vanyaheart.com.':'Delivery not confirmed. Your entries are still here. Retry or email chao@vanyaheart.com.';
      status.focus();
    }finally{
      clearTimeout(timer);pending=false;
      if(!complete)for(const item of form.elements)item.disabled=false;
      form.dispatchEvent?.(new Event(complete?'vh-complete':'vh-retry'));
    }
  });
  button.disabled=false;
})();
