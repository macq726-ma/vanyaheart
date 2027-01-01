// Private label studio. URLs include only option numbers, never customer input.
(()=>{
  'use strict';
  const root=document.getElementById('pack-studio');if(!root?.classList.contains('ser'))return;
  const {product,slug,main}=root.dataset;
  const q=s=>root.querySelector(s),all=s=>[...root.querySelectorAll(s)];
  const dialog=q('dialog'),form=q('#briefForm'),name=q('.ser-name input'),box=q('.ser-carton'),photo=q('.ser-focus img');
  const options=all('[data-pick]'),groups=all('[data-set]').map(e=>e.dataset.set),picks={};
  const get=(key,num)=>options.find(b=>b.dataset.pick===key&&b.dataset.num===String(num));
  const value=k=>picks[k]?.dataset.value||'';
  const action=k=>q(`[data-action="${k}"]`);
  const status=q('.ser-status'),message=q('.ser-message'),output=q('.ser-url');
  let preset=null,share='',summary='',note='',sending=false,receipt='',lastSignature='',orderId='';
  const start=new URL(location.href),state=start.searchParams;
  if(!state.has('vh_shade') && state.has('sel_shade') && slug!=='eyeshadow'){
    const legacy=JSON.parse(root.dataset.legacy||'[]');
    const ref=legacy[Number(state.get('sel_shade'))-1];
    const target=Tint21.groups(slug,'brief').shade?.find(s=>s.en===ref);
    if(target)state.set('vh_shade',target.id);
  }
  const lab=Tint21.mount(q('.tint21'),refresh,state);
  const routeLinks=[...document.links].filter(a=>a.origin===location.origin && [`/design/${slug}/`,`/products/${slug}/`].includes(a.dataset.storePath || a.pathname)&&!a.search&&!a.href.includes(location.pathname+'#'));
  const selfLinks=routeLinks.filter(a=>a.pathname!==location.pathname);
  const startingUnits=1000;
  function scope23(){const parts=[...document.querySelectorAll('.q23 input:checked')].map(i=>i.dataset.part23).join(', ');return parts?'Price separately: '+parts:'';}
  const reviewed23=()=>[summary,scope23()].filter(Boolean).join('\n');
  form.addEventListener('change',e=>{if(e.target.matches('[data-part23]'))q('.ser-review').textContent=product+'\n'+reviewed23()});
  function guidance(){
    const count=parseInt(value('qty').replace(/,/g,''),10),pack=value('pack');
    if(slug==='foundation-stick'){
      return count||pack ? 'Please confirm the minimum per shade and the minimums for tubes and printing separately.' : '';
    }
    const min=startingUnits; let extra='';
    if(slug==='eyeshadow'){
      const per=parseInt(value('shade'),10);
      if(!per)extra='Confirm the number of eyeshadow pans separately. ';
      else if(count)extra=`${value('qty').includes('+')?'At least ':''}${(per*count).toLocaleString('en-US')} filled eyeshadow pans excluding spares. `;
    }
    if((slug==='eyeliner'&&pack==='Eyeliner pencil')||(slug==='blush'&&pack==='Blush stick tube')||(slug==='concealer'&&pack==='Concealer pot'))extra='Confirm packaging compatibility separately. ';
    if(slug==='sunscreen')extra='SPF is a target only. Include the destination market for testing review. ';
    if(slug==='cushion'&&pack==='Cushion refill only'){extra='Quote filled cushion refills without outer compacts. ';}
    if(slug==='serum')extra='Quantities apply to finished bottles of one formula in one packaging format. ';
    if(!count)return extra;

    if(count<min)return extra+`Below the usual ${min.toLocaleString('en-US')}-unit starting quantity. Request a feasibility check, not a confirmed run.`;
    return extra+`Minimum order for planning: ${min.toLocaleString('en-US')}${['lipstick','cushion'].includes(slug)?' per shade':''}. Confirm minimums for printed packaging separately.`;
  }
  function impression(){
    const badge=box.querySelector('span');badge.textContent=name.value.trim()||'YOUR BRAND';
    badge.style.fontSize=Math.min(7.5,59/badge.textContent.length)+'cqw';
    action('reset').disabled=!lab.lines().length&&!name.value&&!Object.keys(picks).length;
  }
  function display(){
    const choice=picks[main]||get(main,1),{photo:file,box:shape}=choice.dataset;
    const tint=Number(picks.carton?.dataset.num||1),color=['gold','ivory','black'][tint-1];
    const bare=value('print')==='Unbranded';
    const preview=file ? `/assets/series/${file}.webp` : choice.querySelector('img')?.src;
    photo.hidden=!preview;q('.ser-focus p').hidden=!!preview;
    if(preview){photo.src=preview;photo.alt=`${product} · ${choice.dataset.value} — AI concept`;}
    box.hidden=!color;q('.ser-name').hidden=!color||bare;box.querySelector('span').hidden=bare;
    if(color){box.dataset.shape=shape;box.dataset.tint=color;box.querySelector('img').src=`/assets/series/${shape}-${color}.webp`;box.querySelector('img').alt=`${color} box design concept`;}
    q('.ser-cap').textContent=`${preview?choice.dataset.value:'Your packaging reference'}${color?' / '+get('carton',tint).dataset.value+' outer box':''}. Only selected options appear in your quote request. Colours and finishes are illustrative.`;
    impression();
  }
  function refresh(){
    for(const b of options)b.setAttribute('aria-pressed',String(picks[b.dataset.pick]===b));
    const rows=lab.lines();const clean=new URL(`/products/${slug}/`,location.origin);clean.hash='pack-studio';
    const sync=url=>{for(const key of groups){const v=picks[key]?.dataset.num;v?url.searchParams.set('sel_'+key,v):url.searchParams.delete('sel_'+key);}if(slug!=='eyeshadow')url.searchParams.delete('sel_shade');return lab.sync(url).href;};
    for(const k of groups)if(picks[k])rows.push(`${q(`[data-set="${k}"] legend`).dataset.original}: ${value(k)}`);
    if(picks.pack&&['brow','blush'].includes(slug))rows.push('Product type: '+(slug==='brow'?['Wooden brow pencil','Retractable brow pencil','Brow powder']:['Pressed powder','Cream','Liquid','Stick'])[Number(picks.pack.dataset.num)-1]);
    note=guidance();q('.ser-note').textContent=note;q('.ser-note').hidden=!note;
    q('.ser-list').textContent=rows.join(' · ')||'Choose your product specifications. No account required.';
    for(const k of ['save','review','copy'])action(k).disabled=!rows.length;
    output.hidden=true;message.textContent='';summary=rows.join('\n')+(note?'\n'+note:'');share=sync(clean);
    for(const a of selfLinks)a.href=sync(new URL(a.href));
    try{const here=new URL(location.href);if(!preset)here.searchParams.delete('brief');const next=sync(here);if(location.href!==next)history.replaceState(history.state,'',next);}catch{}
    display();
  }
  function normalize(k){
    if(k==='pack'&&slug==='eyeliner'&&value('pack')==='Eyeliner pencil')picks.format=get('format',4);
    if(k==='pack'&&slug==='eyeliner'&&value('pack')!=='Eyeliner pencil'&&value('format')==='Eyeliner pencil tip')delete picks.format;
    if(k==='format'&&slug==='eyeliner'){
      if(value('format')==='Eyeliner pencil tip')picks.pack=get('pack',3);
      else if(value('format')&&value('pack')==='Eyeliner pencil')delete picks.pack;
    }
    if(slug==='eyeshadow'){
      const id=Number(picks.shade?.dataset.num);
      if(k==='shade'){
        if(!id&&value('pack')==='Single eyeshadow pan')delete picks.pack;
        if(id===7){picks.pack=get('pack',4);picks.texture=get('texture',3);}
        else{if(id===6)picks.pack=get('pack',3);else if(Number(picks.pack?.dataset.num)>2)delete picks.pack;if(value('texture')==='Loose eyeshadow powder')delete picks.texture;}
      }
      if(k==='texture'&&value('texture')==='Loose eyeshadow powder'){picks.pack=get('pack',4);picks.shade=get('shade',7);}
      if(k==='texture'&&value('texture')!=='Loose eyeshadow powder'&&id===7){delete picks.shade;delete picks.pack;}
      if(k==='pack'&&!picks.pack&&id>=6){delete picks.shade;delete picks.texture;}
      if(k==='pack'&&picks.pack){
        if(value('pack')==='Loose eyeshadow jar'){picks.shade=get('shade',7);picks.texture=get('texture',3);}
        else{if(value('pack')==='Single eyeshadow pan')picks.shade=get('shade',6);else if(id>=6)delete picks.shade;if(value('texture')==='Loose eyeshadow powder')delete picks.texture;}
      }
    }
    if(slug==='cleanser'&&k==='pack'&&value('pack')==='Cleansing balm jar')picks.texture=get('texture',4);
    if(slug==='cleanser'&&k==='pack'&&value('pack')!=='Cleansing balm jar'&&value('texture')==='Balm')delete picks.texture;
    if(slug==='cleanser'&&k==='texture'&&value('texture')==='Balm')picks.pack=get('pack',3);
    if(slug==='cleanser'&&k==='texture'&&value('texture')!=='Balm'&&value('pack')==='Cleansing balm jar')delete picks.pack;
  }
  const field=k=>form.elements.namedItem(k);
  function clearPreset(){if(preset&&field('notes').value===preset.notes)field('notes').value='';preset=null;}
  if(state.get('brief')==='pack-review'&&root.dataset.preset){
    preset=JSON.parse(root.dataset.preset);
    for(const key of ['pack','qty']){const b=options.find(b=>b.dataset.pick===key&&b.dataset.value===preset[key]);if(b)picks[key]=b;}
    if(!field('notes').value)field('notes').value=preset.notes;
  }
  for(const key of groups){const b=get(key,state.get('sel_'+key));if(b)picks[key]=b;}
  if(preset&&(preset.pack!==value('pack')||preset.qty!==value('qty')))clearPreset();
  if(picks[main])normalize(main);
  else if(slug==='eyeshadow'&&picks.pack)normalize('pack');
  else if(slug==='eyeliner'&&picks.format)normalize('format');
  else if(picks.texture)normalize('texture');
  if(all('.ser-more [data-pick]').some(b=>picks[b.dataset.pick]))q('.ser-more').open=true;
  for(const b of options)b.addEventListener('click',()=>{
    const k=b.dataset.pick;
    if(picks[k]===b)delete picks[k];else picks[k]=b;
    if(k==='qty'||k==='pack')clearPreset();normalize(k);refresh();
    if((k===main||k==='carton')&&matchMedia('(max-width:850px)').matches){
      const stage=q('.ser-stage');if(stage.getBoundingClientRect().bottom<40)stage.scrollIntoView({block:'start'});
    }
  });
  name.addEventListener('input',impression);
  action('reset').onclick=()=>{form.vhClearPhoto?.();form.querySelectorAll('[data-part23]').forEach(i=>i.checked=false);lab.reset();for(const k of groups)delete picks[k];clearPreset();name.value='';refresh();options[0].focus();};
  action('copy').onclick=async()=>{
    try{await navigator.clipboard.writeText(share);message.textContent='Selection link copied. No personal details are included.';}
    catch{output.value=share;output.hidden=false;output.focus();output.select();message.textContent='Copy this selection link.';}
  };
  action('save').onclick=()=>{
    const text=['VANYA HEART / '+product,summary,q('.ser-min').innerText,'Concept only. Verify shade, fit and print minimums on a physical sample.',share].join('\r\n\r\n');
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=UTF-8'}));a.download=`vanya-heart-${slug}-brief.txt`;root.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),12000);
  };
  const send=q('[type=submit]');
  action('review').onclick=()=>{
    receipt='';status.textContent='';form.hidden=false;send.disabled=false;
    q('#ser-title').textContent='Review your inquiry';action('close').textContent='Back to options';
    q('.ser-review').textContent=product+'\n'+reviewed23();dialog.showModal();dialog.scrollTop=0;
  };
  action('close').onclick=()=>dialog.close();dialog.addEventListener('cancel',e=>{if(sending)e.preventDefault();});
  form.addEventListener('submit',async ev=>{
    ev.preventDefault();if(sending||receipt||!summary)return;
    const val=k=>field(k).value.trim();const email=val('email');
    if(!val('name')||!/^\S+@[^\s@]+\.[^\s@]+$/.test(email)){status.textContent='Please enter a name and valid email address.';return;}
    const details={name:val('name'),email,brand:val('brand'),country:val('country'),notes:val('notes'),product,quantity:value('qty'),brief:product+'\n'+reviewed23()};
    const refFile=form.vhPhoto,signature=JSON.stringify([details,refFile?.sha]);
    if(signature!==lastSignature){orderId=Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join('');lastSignature=signature;}
    sending=true;action('close').disabled=true;for(const el of form.elements)el.disabled=true;
    status.textContent='Sending…';const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),refFile?45000:15000);
    try{
      const res=await fetch('https://vanyaheart.com/api/inquiry',{method:'POST',credentials:'omit',referrerPolicy:'origin',keepalive:!refFile,signal:ctrl.signal,headers:{'Content-Type':'application/json'},body:JSON.stringify({...details,brief_email:1,partial:false,inquiry_id:(refFile?'ref:':'')+orderId,...(refFile?{reference_sha:refFile.sha,reference_jpeg:refFile.data}:{}),source:'vanyaheart.com / design / '+product,attribution:window.vhMeasure?.data()})});
      if(res.status===429)throw Error('Rate limited');
      const ack=await res.json();if(!res.ok||!ack.success||ack.receipt!==orderId.slice(-10)||(refFile&&ack.reference_sha!==refFile.sha))throw Error('Receipt missing');
      receipt=ack.receipt;form.hidden=true;q('#ser-title').textContent='Request received';
      q('.ser-review').textContent='Reference: '+receipt+(refFile?'\nReference photo received.':'')+'\n'+details.brief+'\n\nWe will reply by email.';action('close').textContent='Close';
      message.textContent='Request received · '+receipt;dialog.scrollTop=0;form.reset();clearPreset();
      try{if(ack.confirmed===true)window.vhMeasure?.confirmed(orderId);}catch{}
    }catch(e){
      status.textContent=e.message==='Rate limited'?'Too many recent requests. Your entries are still here. Try later or ':'Delivery not confirmed. Your entries are still here. Retry or ';
      const a=document.createElement('a');a.href='mailto:chao@vanyaheart.com?subject='+encodeURIComponent(product+' inquiry')+'&body='+encodeURIComponent(details.brief);a.textContent=refFile?'send by email (attach photo manually)':'send by email';status.append(a);
    }finally{clearTimeout(timer);sending=false;action('close').disabled=false;for(const el of form.elements)el.disabled=false;}
  });
  refresh();
})();
