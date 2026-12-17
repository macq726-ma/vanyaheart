(() => {
  'use strict';
  const $=id=>document.getElementById(id), fmt=n=>n.toLocaleString('en-US');
  const total=rows=>rows.reduce((a,b)=>a+b,0), minimum=n=>Math.max(n,2000);
  const variants={foundation:{title:'Liquid foundation',demo:[3000,2000,1000],sample:[7,10],bulk:[20,30]},lipgloss:{title:'Lip gloss',demo:[1200,800],sample:[5,7],bulk:[20,25]}};
  const form=$('brief'), submit=form.querySelector('button');
  let record=null,pending=false,done=false,key='',last='';
  function dateMinus(d,n){const date=new Date(d);date.setUTCDate(date.getUTCDate()-n);return date;}
  function labStart(d,n){
    let date=new Date(d);
    const weekend=()=>[0,6].includes(date.getUTCDay());
    while(weekend())date=dateMinus(date,1);
    while(n>0){date=dateMinus(date,1);if(!weekend())n--;}
    return date;
  }
  const pretty=d=>d.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
  function calendar(v,arrival,review,ship){
    const assumptions=`Lab: ${v.sample.join('–')} weekdays. Review: ${review} days. Bulk: ${v.bulk.join('–')} calendar days. Transit: ${ship} days.`;
    if(!arrival)return [assumptions,'Add your warehouse date to see when to confirm your reference.'];
    const due=new Date(arrival+'T00:00:00Z');
    const dispatch=dateMinus(due,ship),approval=v.bulk.map(n=>dateMinus(dispatch,n));
    const dates=approval.map((d,i)=>labStart(dateMinus(d,review),v.sample[i]));
    const today=new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Shanghai'});
    const early=dates[1].toISOString().slice(0,10),late=dates[0].toISOString().slice(0,10);
    const note=late<today?'Both start dates have passed. Recheck arrival before ordering.':early<today?'Only the faster schedule may still fit. Check availability now.':'Use the earlier date to allow for the longer run.';
    return [`${pretty(dates[1])} – ${pretty(dates[0])}`,note,`Approval & packs ready: ${pretty(approval[1])} – ${pretty(approval[0])}. Dispatch by ${pretty(dispatch)} for arrival ${pretty(due)}.`,assumptions,'Same timing model for both routes. No holidays or extra tooling. Not guaranteed.'];
  }
  function scenario(rows,pool,floor,shared){
    const demand=rows.map(r=>r.units),want=total(demand);
    const batches=pool?demand.map((v,i)=>v+(i===0?minimum(want)-want:0)):demand.map(minimum);
    const fills=total(batches);
    const packs=shared?Math.max(fills,floor):total(batches.map(n=>Math.max(n,floor)));
    return [want,fills,fills-want,packs,packs-fills];
  }
  function add(units=1000,on=false){
    if($('mix').children.length>=12)return;
    const row=document.createElement('div');row.className='edit-head item';
    row.innerHTML='<span></span><input type="number" min="1" max="1000000" inputmode="numeric" required><input type="checkbox"><button type="button">×</button>';
    row.children[1].value=units;row.children[2].checked=on;
    row.lastElementChild.onclick=()=>{row.remove();renumber();render();$('add').focus()};
    $('mix').append(row);renumber();
  }
  function renumber(){
    const list=[...$('mix').children];
    list.forEach((row,i)=>{
      const name='Colour '+String.fromCharCode(65+i);row.firstChild.textContent=name;
      row.children[1].setAttribute('aria-label',name+' target units');row.children[2].setAttribute('aria-label','Include '+name+' in wave 1');
      row.lastChild.setAttribute('aria-label','Remove '+name);row.lastChild.disabled=list.length<=1;
    });$('add').disabled=list.length>=12;
  }
  function fail(msg){
    record=null;$('warning').textContent=msg;$('warning').hidden=false;$('answer').hidden=true;$('request').hidden=true;
    $('attachment').textContent=$('memo').textContent='';submit.disabled=true;
  }
  function render(){
    if(pending||done)return;
    const kind=$('kind').value, v=variants[kind],gloss=kind==='lipgloss';
    const rows=[...$('mix').children].map(el=>({name:el.firstChild.textContent,units:el.children[1].valueAsNumber,on:el.children[2].checked}));
    const first=rows.filter(r=>r.on), shared=$('mode').value==='shared', floor=$('floor').valueAsNumber;
    const review=$('review').valueAsNumber,ship=$('ship').valueAsNumber,arrival=$('arrival').value;
    const valid=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
    if(!rows.every(r=>valid(r.units,1,1000000)))return fail('Enter whole units from 1 to 1,000,000 for each colour.');
    if(!first.length)return fail('Tick at least one colour for wave 1.');
    if(!valid(floor,0,10000000))return fail('Use a whole packaging minimum from 0 to 10,000,000.');
    if(!valid(review,0,365)||!valid(ship,0,365))return fail('Review and transit must each be 0–365 whole days.');
    if(!$('arrival').validity.valid)return fail('Enter a complete arrival date from 2020 through 2100, or clear the field.');
    $('warning').hidden=true;$('answer').hidden=false;$('request').hidden=false;submit.disabled=false;
    const calc=(list,pool)=>scenario(list,pool,floor,shared), full=calc(rows,false),wave=calc(first,false),deferred=full[0]-wave[0];
    $('headline').textContent=deferred?`${fmt(deferred)} units of demand deferred.`:'All colours in wave 1.';
    $('insight').textContent=deferred?'Compare the first run only. A later wave is a separate order.':'Untick a colour to see what changes if it launches later.';
    const table=$('comparison');table.replaceChildren();
    const fields=['Units requested','Units to fill','Extra fills','Packs to buy','Unused packs'];
    const memo=['VANYA HEART / LAUNCH REVIEW — '+v.title,rows.map(r=>r.name+': '+fmt(r.units)+(r.on?' [first]':' [later]')).join('; '),`${shared?'Shared design':'Print per colour'} · Pack minimum per run: ${fmt(floor)}`];
    const lines=[['Product',v.title],['Colour','Demand','Wave'],...rows.map(r=>[r.name,r.units,r.on?'First':'Later']),['Pack minimum',floor,shared?'Shared':'Per colour']];
    for(const pool of (gloss?[true,false]:[false])){
      const name=pool?'If tints can share 2,000':gloss?'If each tint needs 2,000':'2,000 per shade';
      const a=calc(rows,pool),b=calc(first,pool);
      table.insertAdjacentHTML('beforeend',`<table><caption>${name}</caption><thead><tr><th>First run</th><th>All colours</th><th>Wave 1</th></tr></thead><tbody>${fields.map((text,i)=>`<tr><th scope="row">${text}</th><td>${fmt(a[i])}</td><td>${fmt(b[i])}</td></tr>`).join('')}</tbody></table>`);
      memo.push(name+' — All / Wave 1',...fields.map((field,i)=>field+': '+fmt(a[i])+' / '+fmt(b[i])));
      lines.push([name,'All colours','Wave 1'],...fields.map((field,i)=>[field,a[i],b[i]]));
    }
    const condition=gloss?'Both tint routes need confirmation. If a pooled run is short, top-up goes to the first included tint in this example.':'Confirm the fill minimum and each printed component separately.';
    $('explain').textContent=condition;
    const schedule=calendar(v,arrival,review,ship);$('clock').replaceChildren();
    for(const line of schedule){const el=document.createElement('p');el.textContent=line;$('clock').append(el);}
    const note='Please check both options, tint or shade limits, ownership of unused packs, sample charges, freight and the production window.';
    memo.push(condition,...schedule,note);lines.push([condition],...schedule.map(t=>[t]),[note],['Planning only. Confirm with supplier.'],['https://vanyaheart.com/launch-planner/']);
    record={kind,product:v.title+' / Launch review',quantity:`Demand ${full[0]} total / ${wave[0]} wave 1`,brief:memo.join('\n'),lines};
    $('memo').textContent=$('attachment').textContent=record.brief;
    $('recap').textContent=`${v.title} · ${fmt(full[0])} units requested · ${fmt(wave[0])} in first-wave demand`;
  }
  function example(){
    const key=$('kind').value;
    $('mix').replaceChildren();variants[key].demo.forEach((n,i,a)=>add(n,i<a.length-1));
    $('rule').textContent=key==='foundation'?'Example: 6,000 bottles across three shades. Change the quantities to your forecast.':'Example: 2,000 tubes across two tints. A shared run is not guaranteed.';
    $('floor').value=key==='foundation'?5000:2000;$('mode').value='shared';render();
  }
  $('kind').value=location.hash==='#lipgloss'?'lipgloss':'foundation';
  const drafts=new Map();
  let current=$('kind').value;
  $('kind').onchange=()=>{
    drafts.set(current,{floor:$('floor').value,mode:$('mode').value,rows:[...$('mix').children].map(r=>[r.children[1].value,r.children[2].checked])});
    current=$('kind').value;example();
    const previous=drafts.get(current);
    if(previous){
      $('floor').value=previous.floor;$('mode').value=previous.mode;$('mix').replaceChildren();
      for(const [units,on] of previous.rows)add(units,on);
      render();
    }
  };
  $('settings').addEventListener('input',e=>{if(e.target!==$('kind'))render()});
  $('reset').onclick=()=>{$('arrival').value='';$('review').value=14;$('ship').value=21;example()};
  $('add').onclick=()=>{add();render();$('mix').lastElementChild.children[1].focus()};
  let opened=false;
  window.addEventListener('beforeprint',()=>{opened=$('summary').open;$('summary').open=true});
  window.addEventListener('afterprint',()=>{$('summary').open=opened});
  $('pdf').onclick=()=>window.print();
  $('csv').onclick=()=>{
    if(!record)return;
    const text=record.lines.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n');
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF'+text],{type:'text/csv;charset=utf-8'}));a.download='vanya-heart-'+record.kind+'-launch.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500);
  };
  form.addEventListener('submit',async e=>{
    e.preventDefault();if(!record||pending||done)return;
    const {product,quantity,brief}=record;
    const data={source:'vanyaheart.com / design / Launch planner',product,quantity,brief,partial:false};
    for(const name of ['email','country','notes'])data[name]=form.elements.namedItem(name).value.trim();
    const sig=JSON.stringify(data);
    if(sig!==last){key=Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('');last=sig;}
    const editors=[...document.querySelectorAll('#settings input,#settings select,#settings button'),...form.elements].filter(x=>!x.disabled);
    const state=$('status');pending=true;editors.forEach(x=>x.disabled=true);state.textContent='Sending…';
    const control=new AbortController(),timer=setTimeout(()=>control.abort(),15000);
    try{
      const res=await fetch('https://vanyaheart-leads.vanyaheart.workers.dev/',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'omit',referrerPolicy:'origin',signal:control.signal,keepalive:true,body:JSON.stringify({...data,inquiry_id:key,attribution:window.vhMeasure?.data()})});
      const reply=await res.json();if(!res.ok||!reply.success||reply.receipt!==key.slice(-10))throw Error('No receipt');
      done=true;form.hidden=true;state.textContent='Plan received. Reference: '+reply.receipt+'. We’ll reply by email within one business day. This is not an order.';
      $('answer').querySelector('.wide').textContent='View receipt ↓';
      try{if(reply.confirmed===true)window.vhMeasure?.confirmed(key)}catch{}
    }catch{state.textContent='Delivery not confirmed. Your plan and notes are still here. Retry or email chao@vanyaheart.com.';}
    finally{clearTimeout(timer);pending=false;if(!done)editors.forEach(x=>x.disabled=false);state.focus()}
  });
  example();$('planner').hidden=false;
  if(['#lipgloss','#foundation','#planner','#request'].includes(location.hash))$(location.hash==='#request'?'request':'planner').scrollIntoView();
})();
