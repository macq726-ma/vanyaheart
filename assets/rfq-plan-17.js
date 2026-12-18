// The buyer chooses whether to carry quantities into a request. Never store contact details or costs.
(() => {
  'use strict';
  const form = document.getElementById('rfq');
  const box = document.getElementById('rf-summary');
  const field = key => form.elements.namedItem(key);
  const item = form?.dataset.product === 'Lip Gloss' ? 'gloss' : 'shade';
  const cache = 'vh-rfq-counts-17';
  const number = n => n.toLocaleString('en-US');
  const band = n => n<1000?'Under 1,000':n===1000?'1,000':n<10000?'1,001–9,999':'10,000+';
  const valid = (arr,kind) => Array.isArray(arr) && arr.length>0 && arr.length<=(kind==='gloss'?1:24) && arr.every(v=>Number.isInteger(v)&&v>0&&v<=9999999);
  function clear(){
    delete form.dataset.plan;
    box.hidden=true;
    box.querySelector('span').textContent='';
  }
  function apply(arr){
    if(!form || !box || !valid(arr,item) || form.hidden)return;
    const gloss=item==='gloss';
    const range=arr.every(n=>band(n)===band(arr[0]))?band(arr[0]):'Need guidance';
    const message=gloss?`Requested fill: ${number(arr[0])} tubes in total.`:`Requested bottles by shade: ${arr.map(number).join(' / ')}. Please check minimums.`;
    if ((field('quantity').value && field('quantity').value!==range && !form.dataset.plan) || (!gloss && field('shades').value && Number(field('shades').value)!==arr.length && !form.dataset.plan)){
      box.querySelector('span').textContent='Your form already has a different quantity or shade count. No changes made.';
      box.hidden=false;return;
    }
    field('quantity').value=range;
    if(!gloss)field('shades').value=String(arr.length);
    form.dataset.plan=message;
    box.querySelector('span').textContent=message;
    box.hidden=false;
  }
  if (form && box) {
    const intent=new URLSearchParams(location.search).get('intent');
    if(intent==='sample' && field('request').selectedIndex===0){
      field('request').value='Sample terms only';
      if(!field('quantity').value)field('quantity').value='Need guidance';
    }else if(item==='gloss' && (intent==='split'||intent==='print') && !field('notes').value){
      field('notes').value=intent==='split'?'Please check whether my order can be split across tints and quote the minimum for each tint.':'Please compare a shared logo print with separate tint labels against a different tube print for each tint.';
      form.querySelector('details').open=true;
    }else if(intent==='plan'){
      try{
        const stored=JSON.parse(sessionStorage.getItem(cache));
        sessionStorage.removeItem(cache);
        if(stored && stored.item===item && Date.now()-stored.time>=0 && Date.now()-stored.time<120000) apply(stored.counts);
      }catch{} // Storage is optional; normal quote entry always works.
    }
    box.querySelector('button').addEventListener('click',()=>{
      if(form.dataset.plan){field('quantity').value='';if(item==='shade')field('shades').value='';}
      clear();field('quantity').focus();
    });
    field('quantity').addEventListener('change',clear);
    if(item==='shade')field('shades').addEventListener('input',clear);
  }
  for(const a of document.querySelectorAll('a[data-rf-plan]')){
    const root=a.closest('.vt');
    if(!root)continue;
    const kind=a.dataset.rfPlan;
    const input=root.querySelector(kind==='gloss'?'[name=units]':'[name=mix]');
    const msg=root.querySelector('[role=status]');
    a.addEventListener('click',e=>{
      if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return;
      const values=input.value.trim().split(/\s+/);
      const counts=values.map(Number);
      if(!values.every(v=>/^\d{1,7}$/.test(v))||!valid(counts,kind)||root.querySelector('[data-result]').classList.contains('error')){
        e.preventDefault();msg.textContent='Check the highlighted calculation before using these quantities.';root.querySelector('[data-result]').scrollIntoView({block:'center'});return;
      }
      if(form){if(form.hidden) {e.preventDefault();document.getElementById('status')?.focus();return;}apply(counts);return;}
      try{
        sessionStorage.setItem(cache,JSON.stringify({counts,time:Date.now(),item:kind}));
        const next=new URL(a.href);next.searchParams.set('intent','plan');e.preventDefault();location.assign(next.href);
      }catch{ /* Follow the ordinary quote link without prefill. */ }
    });
  }
})();
