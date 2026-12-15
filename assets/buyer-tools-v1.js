(()=>{
'use strict';
const num=n=>n.toLocaleString('en-US'),money=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(n/100);
function table(label,rows){const wrap=document.createElement('div');wrap.className='vt-scroll';wrap.tabIndex=0;wrap.setAttribute('role','region');wrap.setAttribute('aria-label',label);const t=document.createElement('table');t.className='vt-table';t.createCaption().textContent=label;const head=t.createTHead(),body=t.createTBody();rows.forEach((r,i)=>{const tr=(i?body:head).insertRow();r.forEach((x,j)=>{const c=document.createElement(i&&j?'td':'th');if(!i||!j)c.scope=i?'row':'col';c.textContent=x;tr.append(c)})});wrap.append(t);return wrap}
for(const b of document.querySelectorAll('[data-cite], [data-copy]')) b.addEventListener('click',async()=>{const t=b.dataset.cite||document.getElementById('vt-brief').textContent;try{await navigator.clipboard.writeText(t);b.nextElementSibling.textContent=' Copied.'}catch{b.nextElementSibling.textContent=' Copy manually: '+t}});
for(const root of document.querySelectorAll('.vt[data-which]')){
 const q=s=>root.querySelector(s),field=n=>q(`[name="${n}"]`),val=n=>field(n).value.trim(),result=q('[data-result]'),button=q('[data-export]'),status=q('[role=status]');let data=[];
 const say=(s,tag='p')=>{let p=document.createElement(tag);p.textContent=s;result.append(p)};
 function int(n,min=0){const v=val(n);if(!/^\d{1,7}$/.test(v)||+v<min)throw Error('Enter whole counts from '+min+' to 9,999,999 without commas.');return +v}
 function usd(n){const v=val(n);if(!/^(?:\d{1,6}(?:\.\d{1,2})?|\.\d{1,2})$/.test(v))throw Error('Enter each USD amount from 0 to 999999.99, with up to two decimal places. Use 0 for excluded costs.');return Math.round(Number(v)*100)}
 function shade(){
 const list=val('mix').split(/\s+/);if(list.length>24||list.some(x=>!/^\d{1,7}$/.test(x)||+x<1))throw Error('Enter 1–24 positive whole numbers, separated by spaces. For example: 3000 2000 1000.');
 const m=int('floor',1),order=int('order'),pack=int('pack'),pool=val('art')==='pool',units=list.map(Number),sum=a=>a.reduce((s,v)=>s+v,0),fill=units.map(n=>Math.max(m,n)),base=sum(fill),target=Math.max(order,base),delta=target-sum(units);
 say(`${num(target)} fills required · ${num(delta)} extra`,'strong');say(`Original total: ${num(sum(units))}. ${num(base-sum(units))} extra to meet shade minimums.`);
 const rows=[['Shade','Planned','Add','After shade MOQ'],...units.map((n,i)=>[i+1,n,fill[i]-n,fill[i]])];result.append(table('Before any extra order minimum',rows.map(r=>r.map(v=>typeof v==='number'?num(v):v))));
 data=[['Foundation split','Planning example only'],['Minimum per shade',m],['Order minimum',order],['Carton MOQ',pack],['Design',pool?'Shared':'By shade'],...rows,['Total filled required',target],['Unallocated',target-base]];
 if(target>base){say(`Allocate ${num(target-base)} more units across shades and update the plan above before comparing cartons.`);return}
 const shared=Math.max(target,pack),separate=sum(fill.map(v=>Math.max(pack,v))),chosen=pool?shared:separate;
 say(`${num(chosen)} cartons · ${num(chosen-target)} unused`,'strong');say(`One shared artwork: ${num(shared)}. Separate artwork: ${num(separate)}. Difference: ${num(separate-shared)} cartons.`);
 data.push(['Selected cartons',chosen],['Unused cartons',chosen-target],['Shared design',shared],['Separate designs',separate],['Shade','Separate cartons','Surplus per shade'],...fill.map((v,i)=>[i+1,Math.max(v,pack),Math.max(pack-v,0)]));
 }
 function quote(){
 const units=int('units',1),hold=int('held'),sell=units-hold,reuse=val('reuse')==='yes';if(sell<1)throw Error('Keep at least one sellable unit per run.');
 const offers=['A','B'].map(i=>{
 const fill=usd(i+'fill'),tube=usd(i+'tube'),min=int(i+'initial'),again=int(i+'again'),setup=usd(i+'setup'),extra=usd(i+'other'),later=usd(i+'next');
 if(!fill)throw Error(`Offer ${i}: enter a positive fill price.`);if(!tube&&(min||again))throw Error(`Offer ${i}: set both tube minimums to zero for included tubes, or enter the separate tube price.`);
 const buy=tube?Math.max(min,units):0,left=tube?buy-units:0,avail=reuse?left:0,short=tube?Math.max(units-avail,0):0,buy2=short?Math.max(again,short):0,remain=tube?avail+buy2-units:0;
 const first=units*fill+buy*tube+setup+extra,second=units*fill+buy2*tube+later,total=first+second;
 if(!Number.isSafeInteger(total)||total>1e13)throw Error('Please use smaller counts or prices. Maximum combined cost is USD 100 billion.');
 return {first,second,total,buy,left,buy2,remain,avail};});
 const [a,b]=offers;const compare=k=>{const d=a[k]-b[k];return d?`${d>0?'B':'A'} needs ${money(Math.abs(d))} less`:'Same cash for both'};
 say('First run: '+compare('first')+'.','strong');say('Two runs: '+compare('total')+'.','strong');say(`${num(sell)} sellable units per run. Costs below are cash paid, with no credit for leftover stock.`);
 const metrics=[['First tube purchase',a=>a.buy,false],['First cash',a=>a.first,true],['First / sellable unit',a=>a.first/sell,true],['Empty tubes left',a=>a.left,false],['Usable empties',a=>a.avail,false],['Repeat tube purchase',a=>a.buy2,false],['Repeat cash',a=>a.second,true],['Two runs',a=>a.total,true],['Two runs / sellable unit',a=>a.total/(2*sell),true],['Available empties at end',a=>a.remain,false]];
 const head=['Measure','A','B'];result.append(table('Two runs · USD',[head,...metrics.map(([k,f,c])=>[k,...offers.map(a=>c?money(f(a)):num(f(a)))])]));
 data=[['Lip gloss comparison','USD','Not a quotation'],['Fills per run',units],['Not for sale',hold],['Reusable tubes',val('reuse')],['Input','A','B'],...Array.from(root.querySelectorAll('.vt-offers > div')).slice(1).map(el=>[el.firstElementChild.textContent,...Array.from(el.querySelectorAll('input')).map(v=>Number(v.value))]),head,...metrics.map(([k,f,c])=>[k,...offers.map(a=>c?(f(a)/100).toFixed(2):f(a))])];
 }
 function deposit(){const checks=Array.from(root.querySelectorAll('input[type=checkbox]')),n=checks.filter(c=>c.checked).length;say(`${n} of ${checks.length} reviewed · ${checks.length-n} open`,'strong');data=[['Review item','Status','Owner','Evidence reference','Due date'],...checks.map(c=>[c.parentElement.textContent,c.checked?'Reviewed':'Open','','',''])]}
 function render(){result.replaceChildren();result.classList.remove('error');button.disabled=false;status.textContent='';data=[];try{({shade,quote,deposit})[root.dataset.which]()}catch(e){button.disabled=true;result.classList.add('error');result.textContent=e.message}}
 root.addEventListener('input',render);root.addEventListener('change',render);q('[data-reset]').onclick=()=>{for(const el of root.querySelectorAll('input,select')){if(el.type==='checkbox')el.checked=false;else if(el.tagName==='SELECT')el.selectedIndex=0;else el.value=el.defaultValue}render()};
 button.onclick=()=>{render();if(button.disabled)return;const csv=data.concat([['Source',location.origin+location.pathname+'#'+root.id]]).map(row=>row.map(cell=>'"'+String(cell).replace(/"/g,'""')+'"').join(',')).join('\r\n');const link=document.createElement('a');link.href=URL.createObjectURL(new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8'}));link.download='vanya-heart-'+root.dataset.which+'.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000);status.textContent=' CSV prepared.'};render();
}
})();
