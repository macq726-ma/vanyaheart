// Only public reference IDs and enumerated options travel between product and RFQ.
(() => {
  'use strict';
  const root=document.getElementById('choose-samples');
  const guideKind=location.pathname==='/blog/private-label-lip-gloss-cost/'?'lipgloss':location.pathname==='/blog/1762e18493e46ff9704f0d76/'?'foundation':'';
  if(!root && guideKind){
    const input=new URLSearchParams(location.search);
    for(const link of document.links){
      if(link.origin!==location.origin||![`/quote/${guideKind}/`,`/products/${guideKind}/`].includes(link.pathname))continue;
      const dest=new URL(link.href),prefix=guideKind==='lipgloss'?'LG':'FD';
      for(const k of ['spec','pack','base','print','tone'])if(/^[1-5]$/.test(input.get(k)))dest.searchParams.set(k,input.get(k));
      const ids=(input.get('refs')||'').split('.').filter(v=>v.startsWith(prefix)&&/^(LG|FD)0[123]$/.test(v));
      if(ids.length)dest.searchParams.set('refs',[...new Set(ids)].join('.'));
      link.href=Tint21.sync(dest,Tint21.read(guideKind,'brief',input)).href;
    }
  }
  if(!root)return;
  const form=document.getElementById('rfq');
  const lip=root.dataset.kind==='lipgloss';
  const cards=[...root.querySelectorAll('[data-id]')];
  const pack=root.querySelector('[data-choice=pack]'), spec=root.querySelector('[data-choice=spec]');
  const reset=root.querySelector('.vh-clear'), line=root.querySelector('#vh-count');
  const review=document.getElementById('sample-review');
  const controls=[...document.querySelectorAll('#choose-samples button,#choose-samples select,#pack-studio button,#pack-studio select,#pack-studio .pl-brand input')];
  const field=k=>form.elements.namedItem(k);
  const destinations=[...document.links].filter(a=>a.origin===location.origin&&(((a.dataset.storePath || a.pathname)===`/quote/${root.dataset.kind}/`&&a.hash==='#quote')||(a.dataset.storePath || a.pathname)===(lip?'/blog/private-label-lip-gloss-cost/':'/blog/1762e18493e46ff9704f0d76/')));
  const contactLinks=[...document.links].filter(a=>a.hostname==='wa.me'||a.protocol==='mailto:').map(a=>[a,a.href]);
  const pressed=b=>b.getAttribute('aria-pressed')==='true';
  const choice=s=>s.selectedOptions[0]?.dataset.en||'';
  const params=new URLSearchParams(location.search);
  const lab=Tint21.mount(root.querySelector('.tint21'),()=>update());
  const finish=form?.elements.namedItem('finish');
  function reflectFinish(){
    if(!finish)return;
    finish.value=lab.values.look?.[0]?.en || 'Open to advice';
  }
  if(finish)finish.addEventListener('change',()=>{
    const opts=Tint21.groups(root.dataset.kind,'brief').look;
    const pick=opts.find(o=>o.en===finish.value)||lab.values.look[0];if(pick)lab.pick('look',pick.id);
  });
  const extra=[...document.querySelectorAll('#choose-samples [data-extra],#pack-studio [data-extra]')];
  // The private wordmark never enters the selection, request, history or download.
  const studio=document.getElementById('pack-studio');
  const tone=studio?.querySelector('[data-extra=tone]');
  const brand=studio?.querySelector('.pl-brand input');
  const decoration=root.querySelector('[data-extra=print]');
  let share='',memo='';
  function imprint(){
    const label=studio.querySelector('.pl-frame span');
    label.textContent=brand.value.trim();
    label.style.fontSize=Math.min(4.6,(lip ? 38 : 29)/Math.max(1,label.textContent.length))+'cqw';
    if(!form?.hidden)reset.hidden=!lab.lines().length&&!brand.value && ![...cards].some(pressed) && ![spec,pack,...extra].some(el=>el.value);
  }
  function draw(parts,sync){
    if(!studio)return;
    const custom=pack.value==='3',bare=decoration?.value==='5';
    const shape=pack.value||'1',color=tone.value||'1';
    const frame=studio.querySelector('.pl-frame'),image=frame.querySelector('img');
    const title=lip?'Lip gloss':'Liquid foundation';
    if(!custom){
      const version = lip ? 'solo28' : 'glass28';
      const file=`/assets/concepts/${root.dataset.kind}-${shape}-${color}.webp?v=${version}`;
      if(image.getAttribute('src')!==file)image.setAttribute('src',file);
      image.alt=`${title}: ${pack.options[Number(shape)].text}, ${tone.options[Number(color)].text} finish — AI packaging concept`;
      frame.dataset.color=color;frame.dataset.shape=shape;
    }
    frame.querySelector('span').hidden=bare;
    studio.querySelector('.pl-brand').hidden=bare||custom;
    studio.querySelector('.pl-art').hidden=custom;
    studio.classList.toggle('pl-own',custom);
    for(const b of studio.querySelectorAll('[data-pl-pack]'))b.setAttribute('aria-pressed',String(b.dataset.plPack===pack.value));
    for(const b of studio.querySelectorAll('[data-pl-tone]')){
      b.setAttribute('aria-pressed',String(b.dataset.plTone===tone.value));b.disabled=custom;
    }
    const hint=custom?'Your own packaging: include a component drawing or dimensions in your request.':
      (!pack.value||!tone.value)?'Unselected options are shown for preview only.':'';
    studio.querySelector('.pl-read').textContent=[parts.length?'Selected: '+parts.join(' · '):'Choose a format or color to add it to your request.',hint,bare?'Unbranded product.':''].filter(Boolean).join(' ');
    studio.querySelector('.pl-url').hidden=true;
    studio.querySelector('.pl-msg').textContent='';
    const clean=new URL(`/products/${root.dataset.kind}/`,location.origin);clean.hash='pack-studio';share=sync(clean);
    memo=['VANYA HEART  /  '+title,'Sample & packaging preferences',...parts,'','Concepts only. Confirm shade, component fit, decoration and MOQ before ordering.',share].join('\r\n');
    for(const b of studio.querySelectorAll('[data-pl-copy],[data-pl-save]'))b.disabled=!parts.length;
    imprint();
  }
  if(studio){
    brand.addEventListener('input',imprint);
    for(const b of studio.querySelectorAll('[data-pl-pack],[data-pl-tone]')){
      b.addEventListener('click',()=>{
        const control=b.dataset.plPack?pack:tone;
        const val=b.dataset.plPack||b.dataset.plTone;
        control.value=control.value===val?'':val;
        control.dispatchEvent(new Event('change'));
      });
    }
    const message=studio.querySelector('.pl-msg');
    studio.querySelector('[data-pl-copy]').addEventListener('click',async()=>{
      try{await navigator.clipboard.writeText(share);message.textContent='Link copied. Only selections are included.';}
      catch{const link=studio.querySelector('.pl-url');link.value=share;link.hidden=false;link.focus();link.select();message.textContent='Copy this link to share your selections.';}
    });
    studio.querySelector('[data-pl-save]').addEventListener('click',()=>{
      const a=document.createElement('a');a.download=`vanya-heart-${root.dataset.kind}-selections.txt`;
      a.href=URL.createObjectURL(new Blob([memo],{type:'text/plain;charset=utf-8'}));
      document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),15000);
    });
  }
  function restore(){
    const ids=(params.get('refs')||'').split('.');
    for(const b of cards)b.setAttribute('aria-pressed',String(ids.includes(b.dataset.id)));
    for(const s of [pack,spec]){
      const v=params.get(s.dataset.choice);
      if(v && [...s.options].some(o=>o.value===v))s.value=v;
    }
    for(const sel of extra){
      const v=params.get(sel.dataset.extra);
      if(v && [...sel.options].some(o=>o.value===v))sel.value=v;
      if(sel.value&&sel.closest('details'))sel.closest('details').open=true;
    }
    if(!form)return;
    const intent=params.get('intent');
    if(intent==='sample'&&field('request').selectedIndex===0)field('request').value='Sample terms only';
    if(intent==='brief'||intent==='pack-review'){
      form.querySelector('details').open=true;
      if(intent==='pack-review'&&!field('quantity').value){
        field('quantity').value='1,000';
        if(!pack.value){pack.value='1';toForm();}
        if(!field('notes').value)field('notes').value='Please quote each shade separately and price pump decoration apart from filling. Can you provide a retained shade standard and filled pump sample?';
      }
    }
    if(field('packaging').selectedIndex>0)fromForm();
    else toForm();
  }
  function fromForm(){pack.value=[...pack.options].find(o=>o.dataset.en===field('packaging').value)?.value||'';}
  function toForm(){if(form)field('packaging').value=choice(pack)||'Open to advice';}
  let viewId='',viewIds=new Set();
  function update(){
    if(pack.value==='3'&&tone)tone.value='';
    if(lip)lab.squeeze(pack.value==='2');
    reflectFinish();
    const strip=document.querySelector('.t-compare');
    const viewer=document.querySelector('.swipe23');
    if(viewer){
      const shades=lab.values.shade;
      const last=shades.find(s=>!viewIds.has(s.id));
      viewIds=new Set(shades.map(s=>s.id));
      if(last)viewId=last.id;
      const active=shades.find(s=>s.id===viewId)||shades.at(-1);
      viewer.hidden=!active;
      if(active){viewer.style.setProperty('--pigment','#'+active.hex);viewer.querySelector('b').textContent=active.code+'  /  '+active.en;viewer.querySelector('small').textContent=shades.length+' selected · Screen reference';}
    }
    if(strip){strip.hidden=!lab.values.shade.length;strip.replaceChildren();
      for(const shade of lab.values.shade){
        const spot=document.createElement('button');spot.type='button';spot.style.setProperty('--pigment','#'+shade.hex);
        spot.title='Remove '+shade.en;spot.setAttribute('aria-label','Remove '+shade.code+' '+shade.en);
        spot.textContent=shade.code+' ×';spot.addEventListener('click',()=>lab.pick('shade',shade.id));strip.append(spot);
      }
    }
    const hints=root.querySelector('.kit22');
    if(hints)hints.textContent=lip&&pack.value==='2'?'Squeeze tube selected: applicator and insert preferences do not apply.':'Sample formats and checks are requests. Availability and fees are confirmed in writing.';
    const picked=cards.filter(pressed);
    const ids=picked.map(b=>b.dataset.id);
    const labels=picked.map(b=>`${b.dataset.id} ${b.dataset.label}`);
    const parts=[labels.join('; '),spec.value?`${lip?'Fill volume':'Makeup coverage'}: ${choice(spec)}`:'',pack.value?`Packaging: ${choice(pack)}`:''].filter(Boolean);
    for(const el of extra)if(el.value)parts.push(el.dataset.title+': '+choice(el));
    parts.push(...lab.lines());
    line.textContent=lab.values.shade?.length?`Shades: ${lab.values.shade.length} · Goals: ${lab.values.goals.length}`:ids.length?`${ids.length} selected · ${ids.join(', ')}`:parts.length?'Preferences added':'No references selected';
    reset.hidden=!parts.length;
    const linkState={refs:ids.join('.'),spec:spec.value,pack:pack.value};
    for(const el of extra)linkState[el.dataset.extra]=el.value;
    const sync=url=>{for(const [k,v] of Object.entries(linkState))v?url.searchParams.set(k,v):url.searchParams.delete(k);return lab.sync(url).href;};
    draw(parts,sync);
    const next=root.querySelector('.kit22-next');if(next)next.href=sync(new URL(next.href));
    const stock=root.querySelector('.art-samples');if(ids.length&&stock)stock.open=true;
    for(const a of document.links)if(a.origin===location.origin && (a.dataset.storePath || a.pathname)===`/design/${root.dataset.kind}/`)a.href=lab.sync(new URL(a.href)).href;
    for(const a of destinations)a.href=sync(new URL(a.href));
    const description=parts.join('\n');
    for(const [a,href] of contactLinks){
      if(!form && !a.hasAttribute('data-share-samples'))continue;
      const target=new URL(href), key=target.protocol==='mailto:'?'body':'text';
      const intro=target.searchParams.get(key)||`Hello Vanya Heart, I would like to discuss private label ${lip?'lip gloss':'liquid foundation'}.`;
      a.href=description?href.split('?')[0]+'?'+key+'='+encodeURIComponent(intro+'\nSample preferences: '+description):href;
    }
    if(form){for(const a of document.links)if(a.origin===location.origin && (a.dataset.storePath || a.pathname)===`/products/${root.dataset.kind}/`)a.href=sync(new URL(a.href));}
    if(!form){
      for(const a of document.links) {
        const u=new URL(a.href);
        if(u.origin===location.origin && (a.dataset.storePath || u.pathname)==='/contact/' && u.searchParams.get('category')===root.dataset.kind && !u.searchParams.has('review'))a.href=sync(u);
      }
      if(location.protocol.startsWith('http')){
        try{const next=sync(new URL(location.href));if(next!==location.href)history.replaceState(history.state,'',next);}catch{}
      }
      return;
    }
    form.dataset.shadeCodes=JSON.stringify((lab.values.shade||[]).map(o=>o.code+' '+o.en));
    form.dataset.samples=description?'Sample preferences (concepts only, not production quantities): '+description:'';
    form.dispatchEvent(new Event('vh-palette'));
    review.hidden=!description;
    document.getElementById('vh-choose-link').hidden=!!description;
    review.querySelector('span').textContent=parts.join('\n');
    if(location.protocol.startsWith('http')){
      try{const next=sync(new URL(location.href));if(next!==location.href)history.replaceState(history.state,'',next);}catch{}
    }
  }
  for(const b of cards){b.disabled=false;b.addEventListener('click',()=>{b.setAttribute('aria-pressed',String(!pressed(b)));update();});}
  for(const el of extra)el.addEventListener('change',update);
  spec.addEventListener('change',update);
  pack.addEventListener('change',()=>{toForm();update();});
  reset.addEventListener('click',()=>{lab.reset();for(const b of cards)b.setAttribute('aria-pressed','false');for(const el of extra)el.value='';pack.value=spec.value='';if(brand)brand.value='';toForm();update();cards[0].focus();});
  if(form){
    field('packaging').addEventListener('change',()=>{fromForm();update();});
    const changeRequest=()=>{
      const only=field('request').value==='Sample terms only';
      if(only&&!field('quantity').value)field('quantity').value='Need guidance';
      form.querySelector('[type=submit]').textContent=only?'Request sample terms →':field('request').value==='Quote only'?'Request a quote →':'Request a written quote →';
    };
    field('request').addEventListener('change',changeRequest);changeRequest();
    form.addEventListener('vh-sending',()=>controls.forEach(c=>c.disabled=true));
    form.addEventListener('vh-retry',()=>{controls.forEach(c=>c.disabled=false);update();});
    form.addEventListener('vh-complete',()=>{
      const result=document.getElementById('status');
      if(!result.querySelector('.proof-copy')&&form.dataset.samples){const p=document.createElement('p');p.textContent=form.dataset.samples;result.append(p);}
      root.querySelector('.vh-next').textContent='View receipt →';
      if(studio){studio.querySelector('a.av-action').textContent='View receipt →';studio.querySelectorAll('[data-pl-copy],[data-pl-save]').forEach(b=>b.disabled=!form.dataset.samples);}
      const receipt=document.createElement('p');
      receipt.textContent=[field('request').value,field('country').value,form.dataset.plan||field('quantity').value+(lip?' total':' per shade'),field('reference').value].filter(Boolean).join(' · ');
      result.append(receipt);line.textContent='Request sent';reset.hidden=true;
    });
  }
  restore();update();
  addEventListener('pageshow',e=>{if(e.persisted&&!form?.hidden){if(form)fromForm();update();}});
})();
