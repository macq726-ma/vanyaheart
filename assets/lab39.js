(()=>{
'use strict';
const count=n=>n.toLocaleString('en-US');
for(const box of document.querySelectorAll('[data-lab39]')){
 const inputs=[...box.querySelectorAll('input')], out=box.querySelector('output');
 const calculate=()=>{
  const values=inputs.map(e=>!e.required && !e.value && !e.validity.badInput ? 0 : e.valueAsNumber);
  if(inputs.some((e,i)=>!e.validity.valid||!Number.isFinite(values[i]))){
   out.dataset.error='yes';
   out.textContent=box.dataset.lab39==='colour'?'Use L* from 0 to 100 and a*, b* from −150 to 150. Enter up to two decimal places.':'Check every input. Use whole units for quantities, non-negative costs and the ranges shown above.';return;
  }
  delete out.dataset.error;
  if(box.dataset.lab39==='gloss'){
   const [units,percent,extras,minimum]=values;
   const packs=Math.max(units+extras,minimum);
   const checks=Math.ceil(units*Math.round(percent*100)/10000);
   out.textContent=count(packs)+' component sets to order · '+count(units)+' sale units · '+count(extras)+' sets for trials · '+count(packs-units-extras)+' sets left. Inspect '+count(checks)+' finished units in this planning example. Inspection units are drawn from the sale run; add destructive tests to trial sets instead.';
  }else if(box.dataset.lab39==='foundation'){
   const [a,b,c,packMin,fill,pack,setup]=values;
   const q=[a,b,c], make=q.map(x=>x===0?0:Math.max(1000,x));
   const sum=arr=>arr.reduce((x,y)=>x+y,0);
   if(!sum(q)){out.textContent='Enter demand for at least one shade.';out.dataset.error='yes';return}
   const units=sum(make),active=make.filter(Boolean).length;
   const pooled=Math.max(units,packMin), byShade=sum(make.map(n=>n?Math.max(n,packMin):0));
   const result='Fill '+make.map(count).join(' / ')+' bottles ('+count(units)+' total; '+count(units-sum(q))+' above demand). Shared pack: '+count(pooled)+' sets. Separate print runs: '+count(byShade)+' sets, '+count(byShade-units)+' unused.';
   if(!inputs[4].value||!inputs[5].value){out.textContent=result+' Enter your own fill and pack prices to compare cash outlay.';return}
   const total=p=>units*fill+p*pack+active*setup;
   const money=n=>n.toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:2});
   out.textContent=result+' Shared: '+money(total(pooled))+' ('+money(total(pooled)/units)+' per filled bottle). Separate: '+money(total(byShade))+' ('+money(total(byShade)/units)+' per filled bottle). Difference: '+money((byShade-pooled)*pack)+'.';
  }else{
   const [l,a,b,x,y,z]=values;
   const delta=[x-l,y-a,z-b];
   const signed=n=>Math.abs(n)<.00001?'0.00':(n>0?'+':'−')+Math.abs(n).toFixed(2);
   out.textContent='ΔL* '+signed(delta[0])+' · Δa* '+signed(delta[1])+' · Δb* '+signed(delta[2])+' · ΔE*ab '+Math.hypot(...delta).toFixed(2)+'. Candidate minus reference, CIE76. No automatic pass or fail.';
  }
 };
 box.addEventListener('input',calculate);
 box.querySelector('button').addEventListener('click',()=>{inputs.forEach(e=>{e.value=e.defaultValue});calculate()});
 calculate();
}
})();
