(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const number = id => $(id).valueAsNumber;
  const cents = id => Math.round(number(id)*100);
  const fmt = new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'});
  const usd = amount => fmt.format(amount/100);
  const count = amount => amount.toLocaleString('en-US');
  const row = (label,value) => `<div class="line"><span>${label}</span><b>${value}</b></div>`;
  const top = (label,value) => `<div class="tag">${label}</div><strong>${value}</strong>`;
  function margin(){
    const price=cents('price'), fee=Math.round(price*cents('fees')/10000);
    const profit=price-cents('cost')-cents('freight')-fee-cents('fulfil')-cents('marketing');
    const fixed=cents('fixed'), sold=number('sold');
    const even=profit>0 ? count(Math.ceil(fixed/profit))+' units' :
      (profit===0 && !fixed ? 'Every volume' : 'No positive volume');
    return top('Contribution per sale',usd(profit))+
      row('Contribution margin',(profit*100/price).toFixed(1)+'%')+
      row('Sales to break even',even)+row(`After fixed costs at ${count(sold)} sold`,usd(profit*sold-fixed))+
      (profit<=0?'<p>No positive contribution. Check price and variable costs before increasing volume.</p>':'');
  }
  function budget(){
    const fixed=cents('other')+cents('reserve'), funds=cents('funds');
    const plans=[['1 gloss',1,0],['1 foundation',0,1],['1 gloss + 1 foundation',1,1],
      ['2 foundation shades',0,2],['1 gloss + 2 foundations',1,2],['3 foundation shades',0,3]]
      .map(([label,g,f])=>({label,n:g+f,total:fixed+(g+f)*cents('setup')+1000*(g*cents('lg')+f*cents('fd'))}));
    const best=plans.filter(x=>x.total<=funds).sort((a,b)=>b.n-a.n||a.total-b.total)[0];
    const least=Math.min(...plans.map(x=>x.total));
    return (best?top('Widest fit of six options',best.label)+`<p>${usd(funds-best.total)} left beyond your reserve.</p>`:
      top('No option fits',`${usd(least-funds)} short`))+
      plans.map(x=>row(x.label,usd(x.total)+(x.total<=funds?' · Fits':' · Over'))).join('');
  }
  function packaging(){
    const shades=number('shades'),qty=number('qty'),fills=shades*qty;
    const routes=['Stock + label','Shared print + label','Separate print'].map((label,i)=>{
      const runs=i===2?shades:1;
      const bought=Math.max(fills/runs,number('m'+i))*runs;
      const cost=bought*cents('c'+i)+runs*cents('s'+i)+(i===2?0:fills*cents('l'+i));
      return {label,cost,bought};
    });
    if(routes.some(x=>!Number.isSafeInteger(x.cost)))return 'Reduce the packaging cost or volume for an accurate comparison.';
    const ordered=routes.slice().sort((a,b)=>a.cost-b.cost);
    const low=ordered[0].cost;
    return top(`Lowest cost for ${count(fills)} fills`,ordered.filter(x=>x.cost===low).map(x=>x.label).join(' / '))+
      `<p>${usd(ordered[2].cost-low)} less than the most expensive route.</p>`+
      routes.map(x=>row(x.label,usd(x.cost))+`<small>${count(x.bought)} bought · ${count(x.bought-fills)} spare · ${usd(x.cost/fills)} per fill</small>`).join('');
  }
  const calculators={margin,budget,packaging};
  for(const [id,calc] of Object.entries(calculators)){
    const box=$(id), out=box.querySelector('.result');
    function update(){
      const invalid=box.querySelector('input:invalid');
      if(invalid){
        out.textContent=invalid.parentNode.textContent+': enter '+(invalid.step==='1'?'a whole number':'a value with up to two decimal places')+' from '+invalid.min+' to '+invalid.max+'.';
      }else out.innerHTML=calc();
    }
    box.addEventListener('input',update);
    window.addEventListener('pageshow',update);
    update();
  }
  const cards=Array.from($('market').querySelectorAll('details'));
  for(const card of cards){
    const progress=()=>{card.querySelector('span').textContent=card.querySelectorAll(':checked').length+' / '+card.querySelectorAll('input').length};
    card.addEventListener('change',progress);window.addEventListener('pageshow',progress);progress();
  }
  $('print').onclick=()=>{
    const bad=document.querySelector('main input:invalid');
    if(bad){bad.focus();bad.reportValidity();return;}
    window.print();
  };
  let closed=[];
  window.addEventListener('beforeprint',()=>{closed=cards.filter(x=>!x.open);closed.forEach(x=>x.open=true)});
  window.addEventListener('afterprint',()=>closed.forEach(x=>x.open=false));
})();
