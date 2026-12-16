// Only public reference IDs and enumerated options travel between product and RFQ.
(() => {
  'use strict';
  const root=document.getElementById('choose-samples');
  if(!root)return;
  const form=document.getElementById('rfq');
  const lip=root.dataset.kind==='lipgloss';
  const cards=[...root.querySelectorAll('[data-id]')];
  const pack=root.querySelector('[data-choice=pack]'), spec=root.querySelector('[data-choice=spec]');
  const reset=root.querySelector('.vh-clear'), line=root.querySelector('#vh-count');
  const review=document.getElementById('sample-review');
  const controls=[...root.querySelectorAll('button,select')];
  const field=k=>form.elements.namedItem(k);
  const destinations=[...document.links].filter(a=>a.origin===location.origin&&a.pathname===`/quote/${root.dataset.kind}/`&&a.hash==='#quote');
  const contactLinks=[...document.links].filter(a=>a.hostname==='wa.me'||a.protocol==='mailto:').map(a=>[a,a.href]);
  const pressed=b=>b.getAttribute('aria-pressed')==='true';
  const choice=s=>s.selectedOptions[0]?.dataset.en||'';
  const params=new URLSearchParams(location.search);
  function restore(){
    if(!form)return;
    const ids=(params.get('refs')||'').split('.');
    for(const b of cards)b.setAttribute('aria-pressed',String(ids.includes(b.dataset.id)));
    for(const s of [pack,spec]){
      const v=params.get(s.dataset.choice);
      if(v && [...s.options].some(o=>o.value===v))s.value=v;
    }
    if(field('packaging').selectedIndex>0)fromForm();
    else toForm();
  }
  function fromForm(){pack.value=[...pack.options].find(o=>o.dataset.en===field('packaging').value)?.value||'';}
  function toForm(){if(form)field('packaging').value=choice(pack)||'Open to advice';}
  function update(){
    const picked=cards.filter(pressed);
    const ids=picked.map(b=>b.dataset.id);
    const labels=picked.map(b=>`${b.dataset.id} ${b.dataset.label}`);
    const parts=[labels.join('; '),spec.value?`${lip?'Fill':'Coverage'}: ${choice(spec)}`:'',pack.value?`Pack: ${choice(pack)}`:''].filter(Boolean);
    line.textContent=ids.length?`${ids.length} selected · ${ids.join(', ')}`:parts.length?'Preferences added':'No references selected';
    reset.hidden=!parts.length;
    const linkState={refs:ids.join('.'),spec:spec.value,pack:pack.value};
    const sync=url=>{for(const [k,v] of Object.entries(linkState))v?url.searchParams.set(k,v):url.searchParams.delete(k);return url.href;};
    if(!form){
      for(const a of destinations)a.href=sync(new URL(a.href));
      return;
    }
    const description=parts.join(' · ');
    form.dataset.samples=description?'Sample preferences (concepts only, not bulk quantities): '+description:'';
    review.hidden=!description;
    document.getElementById('vh-choose-link').hidden=!!description;
    review.querySelector('span').textContent=description;
    for(const [a,href] of contactLinks){
      const target=new URL(href), key=target.protocol==='mailto:'?'body':'text';
      const intro=target.searchParams.get(key)||`Hello Vanya Heart, I would like to discuss private label ${lip?'lip gloss':'liquid foundation'}.`;
      a.href=description?href.split('?')[0]+'?'+key+'='+encodeURIComponent(intro+'\nSample preferences: '+description):href;
    }
    if(location.protocol.startsWith('http')){
      try{const next=sync(new URL(location.href));if(next!==location.href)history.replaceState(history.state,'',next);}catch{}
    }
  }
  for(const b of cards){b.disabled=false;b.addEventListener('click',()=>{b.setAttribute('aria-pressed',String(!pressed(b)));update();});}
  spec.addEventListener('change',update);
  pack.addEventListener('change',()=>{toForm();update();});
  reset.addEventListener('click',()=>{for(const b of cards)b.setAttribute('aria-pressed','false');pack.value=spec.value='';toForm();update();cards[0].focus();});
  if(form){
    field('packaging').addEventListener('change',()=>{fromForm();update();});
    const changeRequest=()=>{
      const only=field('request').value==='Sample terms only';
      if(only&&!field('quantity').value)field('quantity').value='Need guidance';
      form.querySelector('[type=submit]').textContent=only?'Request sample terms →':field('request').value==='Quote only'?'Request a quote →':'Send my request →';
    };
    field('request').addEventListener('change',changeRequest);changeRequest();
    form.addEventListener('vh-sending',()=>controls.forEach(c=>c.disabled=true));
    form.addEventListener('vh-retry',()=>controls.forEach(c=>c.disabled=false));
    form.addEventListener('vh-complete',()=>{
      const result=document.getElementById('status');
      if(form.dataset.samples){const p=document.createElement('p');p.textContent=form.dataset.samples;result.append(p);}
      root.querySelector('.vh-next').textContent='View receipt →';
      line.textContent='Request sent';reset.hidden=true;
    });
  }
  restore();update();
  addEventListener('pageshow',e=>{if(e.persisted&&!form?.hidden){if(form)fromForm();update();}});
})();
