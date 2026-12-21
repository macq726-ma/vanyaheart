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
    '<b id="vh-brief-tools-title">Your product brief</b>' +
    '<div class="vh-brief-actions"><button class="vh-brief-download" type="button">Download brief</button>' +
    '<button class="vh-preview-btn" type="button">Preview a photo</button>' +
    '<input type="file" hidden accept="image/jpeg,image/png,image/webp" aria-label="Preview a reference photo"></div>' +
    '<small>Photos stay on this device. After submitting, use your inquiry number to email a photo as an attachment.</small>' +
    '<div class="vh-file-meta" role="status"></div><img hidden class="vh-file-preview" alt="Your reference preview">' +
    '<button hidden class="vh-remove" type="button">Remove preview</button>';
  const button=form.querySelector('[type="submit"]');
  const anchor=form.querySelector('#briefStatus') || button.closest('.actions') || button;
  anchor.before(box);
  const input=box.querySelector('input'), meta=box.querySelector('.vh-file-meta');
  const preview=box.querySelector('img'), remove=box.querySelector('.vh-remove');
  let file=null;
  function reset(message=''){
    if(preview.hasAttribute('src')) URL.revokeObjectURL(preview.src);
    preview.removeAttribute('src');
    preview.hidden=remove.hidden=true;
    input.value='';
    file=null;
    meta.textContent=message;
  }
  remove.onclick=()=>reset();
  box.querySelector('.vh-preview-btn').onclick=()=>input.click();
  preview.onerror=()=>reset('The photo could not be displayed. Choose a different image.');
  input.addEventListener('change',()=>{
    const next=input.files[0];
    reset();
    if(!next)return;
    if(!['image/jpeg','image/png','image/webp'].includes(next.type) || next.size>8*1024*1024)
      return reset('Choose a JPG, PNG or WebP up to 8 MB.');
    file=next;
    meta.textContent=file.name+' · preview only';
    preview.src=URL.createObjectURL(file);
    preview.hidden=remove.hidden=false;
  });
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
    if(file)out.push('Photo (local preview only, send separately): '+file.name);
    return out.join('\n')+'\n';
  }
  box.querySelector('.vh-brief-download').onclick=()=>{
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([rows()],{type:'text/plain;charset=utf-8'}));
    a.download='vanya-heart-'+product.toLowerCase().replace(/[^a-z0-9]+/g,'-')+'-brief.txt';
    document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(a.href),12000);
  };
  form.addEventListener('vh-received',e=>{
    const target=document.getElementById('doneSummary') || document.getElementById('status');
    if(!target || !/^[a-f0-9]{10}$/.test(e.detail))return;
    const tip=document.createElement('span'), link=document.createElement('a');
    tip.className='vh-photo-followup';
    link.href='mailto:chao@vanyaheart.com?subject='+encodeURIComponent(product+' reference | Inquiry '+e.detail);
    link.textContent='Email a reference photo';
    tip.append(link,document.createTextNode(file?' — attach '+file.name+' in your email app. The form did not send the photo.':' — attach your file in the email app. Your inquiry number is in the subject.'));
    target.append(tip);
    const oldMail=document.getElementById('mailLink');
    if(oldMail)oldMail.style.display='none';
  });
})();
