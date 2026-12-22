(() => {
  'use strict';
  const form=document.querySelector('#rfq'), status=document.querySelector('#status');
  const button=form.querySelector('button[type=submit]'), product=form.dataset.product;
  let pending=false, complete=false, signature='', id='';
  const field=k=>form.elements.namedItem(k), val=k=>field(k).value.trim();
  const box=form.querySelector('#mix22'),use=box.querySelector('#allocate22'),grid=box.querySelector('#rows22'),sum=box.querySelector('#total22');
  const lip=product==='Lip Gloss',preview=form.querySelector('#review22'),qty=field('quantity'),count=field('shades');
  const format=n=>n.toLocaleString('en-US'),unit=lip?'tubes':'bottles';
  let cache='',allocation='',original=null;
  function scope23(){const parts=[...document.querySelectorAll('.q23 input:checked')].map(i=>i.dataset.part23).join(', ');return parts?'Price separately: '+parts:'';}
  function details22(){
    const quantity=allocation?allocation.quantity:val('quantity')+(lip?' (total)':' (per shade)');
    const brief=[product+' — '+val('request'),'Destination market: '+(val('country')||'TBC'),'Units: '+quantity,
      'Production shade count: '+(val('shades')||'TBC'),allocation?allocation.lines:form.dataset.plan||'',form.dataset.samples||'',
      form.dataset.samples?.includes('Finish: ')?'':'Finish: '+val('finish'),form.dataset.samples?.includes('Packaging: ')?'':'Packaging: '+val('packaging'),
      val('delivery')?'Sample destination: '+val('delivery'):'',val('launch')?'Target launch: '+val('launch'):'',
      val('reference')?'Buyer reference: '+val('reference'):'',scope23()].filter(Boolean).join('\n');
    return {brief,quantity,summary:[brief,val('company')?'Brand / company: '+val('company'):'',val('notes')?'Notes: '+val('notes'):''].filter(Boolean).join('\n')};
  }
  function render22(){
    if(complete||pending)return;
    const codes=JSON.parse(form.dataset.shadeCodes||'[]');
    box.hidden=!codes.length||!!form.dataset.plan;
    if(box.hidden){use.checked=false;if(form.dataset.plan&&original){original=null;qty.disabled=count.disabled=false;}}
    const split=use.checked;
    grid.hidden=!split;qty.closest('label').hidden=split;count.closest('label').hidden=split;
    if(cache!==form.dataset.shadeCodes){
      const before=new Map([...grid.querySelectorAll('input')].map(i=>[i.dataset.shade,i.value]));
      grid.replaceChildren();cache=form.dataset.shadeCodes;
      for(const shade of codes){
        const label=document.createElement('label'),i=document.createElement('input');label.textContent=shade;
        i.type='number';i.min='0';i.max='9999999';i.step='1';i.inputMode='numeric';i.placeholder='0';i.autocomplete='off';i.dataset.shade=shade;i.value=before.get(shade)||'';
        label.append(i);grid.append(label);
      }
    }
    const inputs=[...grid.querySelectorAll('input')];
    for(const i of inputs){i.disabled=!split;i.setCustomValidity('');}
    allocation=null;sum.textContent='';
    if(split){
      if(!original)original=[qty.value,count.value];
      const amounts=inputs.map(i=>i.validity.valid?Number(i.value):0),active=amounts.filter(n=>n>0),total=active.reduce((a,n)=>a+n,0);
      const band=n=>n<1000?'Under 1,000':n===1000?'1,000':n<10000?'1,001–9,999':'10,000+';
      qty.value=!total?'Need guidance':lip?band(total):active.every(n=>band(n)===band(active[0]))?band(active[0]):'Need guidance';
      count.value=active.length||'';qty.disabled=true;count.disabled=true;
      const label=`${format(total)} ${unit} · ${active.length} production ${active.length===1?'shade':'shades'}`;
      const warn=lip?'Confirm tint split and packaging minimums.':active.some(n=>n<1000)?'Below 1,000 on at least one shade. Feasibility review needed.':'Check printed component minimums separately.';
      sum.textContent=total?label+'. '+warn:'Enter units for at least one shade or turn off Add split.';
      if(!total)inputs[0]?.setCustomValidity(sum.textContent);
      allocation={quantity:`${format(total)} ${unit} total (${active.length} ${active.length===1?'shade':'shades'})`,lines:'Planned allocation (not an order):\n'+codes.map((s,i)=>s+': '+(amounts[i]?format(amounts[i])+' '+unit:'sample only')).join('\n')+'\n'+warn};
    }else if(original){[qty.value,count.value]=original;qty.disabled=false;count.disabled=false;original=null;}
    box.querySelector('#hint22').textContent=split?'Blank or zero = sample only. Quantities are for planning, not a firm order.':'Optional. Separate sample colours from planned production.';
    preview.textContent=details22().summary;
  }
  for(const evt of ['vh-palette','change','input','vh-retry'])form.addEventListener(evt,render22);
  form.querySelector('.proof22').addEventListener('toggle',render22);
  render22();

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
    render22();if(!form.reportValidity())return;
    const {quantity,brief,summary}=details22();
    const fields={brief_email:1,partial:false,product,quantity,brief,email:val('email'),country:val('country'),
      company:val('company'),notes:val('notes'),honeypot:val('honeypot'),
      source:'vanyaheart.com / design / '+product+' RFQ'};
    const refFile=form.vhPhoto,current=JSON.stringify([fields,refFile?.sha]);
    if(signature!==current){
      id=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
      signature=current;
    }
    const controller=new AbortController(), timer=setTimeout(()=>controller.abort(),refFile?45000:15000);
    pending=true;
    form.dispatchEvent?.(new Event('vh-sending'));
    for(const item of form.elements)item.disabled=true;
    status.textContent='Sending…';
    try{
      const res=await fetch('https://vanyaheart.com/api/inquiry',{
        method:'POST',credentials:'omit',referrerPolicy:'origin',keepalive:!refFile,
        signal:controller.signal,headers:{'Content-Type':'application/json'},
        body:JSON.stringify({...fields,inquiry_id:(refFile?'ref:':'')+id,...(refFile?{reference_sha:refFile.sha,reference_jpeg:refFile.data}:{}),attribution:window.vhMeasure?.data()})
      });
      if(res.status===429)throw Error('Rate limited');
      const ack=await res.json();
      if(!res.ok||!ack.success||ack.receipt!==id.slice(-10)||(refFile&&ack.reference_sha!==refFile.sha))throw Error('Unconfirmed');
      complete=true;
      form.hidden=true;
      status.textContent='Request received. Reference: '+ack.receipt+(refFile?'. Reference photo received':'')+'. We’ll reply by email within one business day. No payment has been taken.';
      const copy=document.createElement('pre');copy.className='proof-copy';copy.textContent=summary;status.append(copy);
      form.dispatchEvent(new CustomEvent('vh-received',{detail:ack.receipt}));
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
