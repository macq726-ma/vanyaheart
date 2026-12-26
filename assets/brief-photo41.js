(() => {
  'use strict';
  const form = document.querySelector('form[data-brief-tool]');
  if (!form || form.dataset.briefToolReady) return;
  form.dataset.briefToolReady = '1';
  const product = form.dataset.product;
  const box = document.createElement('section');
  box.className = 'vh-brief-tools wide';
  box.setAttribute('aria-labelledby', 'vh-brief-tools-title');
  box.innerHTML =
    '<b id="vh-brief-tools-title">Your product specifications</b>' +
    '<div class="vh-brief-actions"><button class="vh-brief-download" type="button">Download specifications</button>' +
    '</div>';
  const button=form.querySelector('[type="submit"]');
  const anchor=form.querySelector('#briefStatus, [data-spec-download]') || button.closest('.actions') || button;
  anchor.before(box);
  function rows(){
    const out=['VANYA HEART / '+product,'Created: '+new Date().toISOString(),location.origin+location.pathname,''];
    const field=k=>form.elements.namedItem(k)?.value.trim();
    for(const [key,title] of [['name','Name'],['email','Email'],['country','Market']])
      if(field(key))out.push(title+': '+field(key));
    const review=form.querySelector('#review22');
    if(review){
      form.dispatchEvent(new Event('input'));
      out.push('',review.textContent.trim());
    }else{
      const summary=document.getElementById('summary');
      const copy=summary.cloneNode(true);
      copy.querySelectorAll('br').forEach(br=>br.replaceWith('\n'));
      out.push('',copy.textContent.trim());
      const parts=[...form.querySelectorAll('[data-part23]:checked')].map(el=>el.dataset.part23);
      if(parts.length)out.push('Price separately: '+parts.join(', '));
      if(field('brand'))out.push('Brand: '+field('brand'));
      if(field('notes'))out.push('Notes: '+field('notes'));
    }
    if(form.vhPhoto)out.push('Selected reference photo: '+form.vhPhoto.name);
    return out.join('\n')+'\n';
  }
  box.querySelector('.vh-brief-download').onclick=()=>{
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([rows()],{type:'text/plain;charset=utf-8'}));
    a.download='vanya-heart-'+product.toLowerCase().replace(/[^a-z0-9]+/g,'-')+'-brief.txt';
    document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(a.href),12000);
  };
})();
