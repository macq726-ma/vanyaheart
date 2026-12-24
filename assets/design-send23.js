'use strict';
window.vhBriefForm = function(CAT,EMAIL,picks){
  function scope23(){const parts=[...document.querySelectorAll('.q23 input:checked')].map(i=>i.dataset.part23).join(', ');return parts?'Price separately: '+parts:'';}
  var sending=false, orderId='', submitted='';
  document.getElementById('briefForm').addEventListener('submit', async function(ev){
    ev.preventDefault();
    if(sending)return;
    const form=ev.currentTarget, button=form.querySelector('[type=submit]'), info=document.getElementById('briefStatus');
    const name=form.elements.namedItem('name').value.trim(), email=form.elements.namedItem('email').value.trim();
    const brand=form.elements.namedItem('brand').value.trim(), notes=form.elements.namedItem('notes').value.trim();
    if(!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){info.textContent='Enter your name and a valid email.';return;}
    const brief=[CAT,...Object.entries(picks).map(([k,v])=>(k==='qty'?(CAT==='Liquid Foundation'?'Quantity per shade':'Quantity'):k==='pack'?'Packaging':k==='coverage'?'Makeup coverage':k)+': '+v),scope23()].filter(Boolean).join('\n');
    const sum=brief+(brand?'\nBrand: '+brand:'')+(notes?'\nNotes: '+notes:'');
    const refFile=form.vhPhoto,signature=JSON.stringify([refFile?.sha,sum,name,email,form.elements.namedItem('country').value]);
    if(submitted && signature!==submitted)orderId='';
    if(!orderId){
      try{const d=JSON.parse(sessionStorage.getItem('vh-inquiry-v3'));if(!refFile && !submitted && d && Date.now()-d.time<7200000 && /^[0-9a-f]{32}$/.test(d.id))orderId=d.id;}catch{}
      if(!orderId) orderId=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
    }
    const link='mailto:'+EMAIL+'?subject='+encodeURIComponent(CAT+' customization request')+'&body='+encodeURIComponent(sum);
    const id=orderId;
    const controller=new AbortController(), timer=setTimeout(()=>controller.abort(),refFile?45000:15000);
    info.textContent='Sending…';sending=true;button.disabled=true;submitted=signature;
    const locks=[...form.querySelectorAll('.vh-ref button,.vh-ref input')];locks.forEach(i=>i.disabled=true);
    try{
      const response=await fetch('https://vanyaheart.com/api/inquiry',{
        method:'POST',credentials:'omit',keepalive:!refFile,referrerPolicy:'origin',signal:controller.signal,headers:{'Content-Type':'application/json'},
        body:JSON.stringify({inquiry_id:(refFile?'ref:':'')+id,...(refFile?{reference_sha:refFile.sha,reference_jpeg:refFile.data}:{}),brief_email:1,partial:false,name,email,brand,country:form.elements.namedItem('country').value.trim(),notes,product:CAT,brief,quantity:picks.qty && CAT==='Liquid Foundation'?picks.qty+' per shade':picks.qty||'',
          source:'vanyaheart.com / design / '+CAT, attribution:window.vhMeasure?.data()})
      });
      const ack=await response.json();
      if(!response.ok || !ack.success || ack.receipt!==id.slice(-10)||(refFile&&ack.reference_sha!==refFile.sha))throw Error('Unconfirmed');
      submitted=signature;info.textContent='';
      try{sessionStorage.removeItem('vh-inquiry-v3');}catch{}
      if(ack.confirmed===true){
        try{window.vhMeasure?.confirmed(id);}catch{}
      }
      document.getElementById('doneSummary').textContent='Reference: '+ack.receipt+(refFile?'\nReference photo received.':'')+'\n'+sum;
      document.getElementById('mailLink').href=link;form.vhClearPhoto?.();
      document.getElementById('formView').style.display='none';
      document.getElementById('doneView').style.display='';
      form.dispatchEvent(new CustomEvent('vh-received',{detail:ack.receipt}));
    }catch{
      info.textContent='Delivery not confirmed. Retry or ';
      const a=document.createElement('a');a.href=link;a.textContent=refFile?'send by email (attach photo manually)':'send by email';info.appendChild(a);
    }finally{clearTimeout(timer);sending=false;button.disabled=false;locks.forEach(i=>i.disabled=false);}
  });
};
