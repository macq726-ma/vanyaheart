(function(){
'use strict';
var form=document.querySelector('form[data-brief-tool]');
if(!form||form.dataset.briefToolReady)return;
form.dataset.briefToolReady='1';
var product=form.dataset.product||document.body.dataset.product||'Cosmetic product';
var note=form.querySelector('textarea[name="notes"]'), submit=form.querySelector('[type="submit"]');
var box=document.createElement('section');
box.className='vh-brief-tools';
box.setAttribute('aria-labelledby','vh-brief-tools-title');
box.innerHTML='<div><b id="vh-brief-tools-title">Build your product brief</b><small>Download a copy or add one reference image before requesting a quote.</small></div><div class="vh-brief-actions"><label class="vh-file"><span>Upload reference image</span><input type="file" accept="image/jpeg,image/png,image/webp"></label><button type="button" class="vh-brief-download">Download brief .txt</button></div><div class="vh-file-meta" aria-live="polite">No reference image selected.</div><img class="vh-file-preview" alt="Reference product preview" hidden>';
(submit&&submit.parentElement||form).insertBefore(box,submit||null);
var input=box.querySelector('input[type=file]'),meta=box.querySelector('.vh-file-meta'),preview=box.querySelector('.vh-file-preview'),download=box.querySelector('.vh-brief-download'),file=null;
function clean(s){return String(s||'').replace(/\s+/g,' ').trim();}
function rows(){
 var out=['VANYA HEART PRODUCT BRIEF','Product: '+product,'Page: '+location.href,'Created: '+new Date().toISOString()];
 form.querySelectorAll('input,select,textarea').forEach(function(el){
  if(!el.name||el.type==='hidden'||el.type==='submit'||el.type==='button'||el.type==='file'||el.name==='honeypot')return;
  if(el.type==='checkbox'&&!el.checked)return;
  var label=(el.closest('label')&&el.closest('label').innerText||el.name).replace(/\s+/g,' ').trim();
  var value=el.type==='checkbox'?(el.dataset.part23||label):el.value;
  if(clean(value))out.push(label.replace(/[*:]/g,'').trim()+': '+clean(value));
 });
 var review=form.querySelector('#review22,#summary,.vh-review span');
 if(review&&clean(review.textContent))out.push('Selected brief:\n'+review.textContent.trim());
 if(file)out.push('Reference image: '+file.name+' ('+(file.type||'image')+', '+Math.ceil(file.size/1024)+' KB)');
 return out.join('\n');
}
function addFileNote(){
 if(!file||!note)return;
 var line='Reference image selected: '+file.name+' ('+(file.type||'image')+', '+Math.ceil(file.size/1024)+' KB).';
 if(note.value.indexOf('Reference image selected:')<0)note.value=(note.value?note.value.trim()+'\n':'')+line;
}
input.addEventListener('change',function(){
 file=input.files&&input.files[0]||null;
 if(!file){meta.textContent='No reference image selected.';preview.hidden=true;return;}
 if(!file.type.startsWith('image/')){input.value='';file=null;meta.textContent='Please choose a JPG, PNG or WebP image.';preview.hidden=true;return;}
 if(file.size>8*1024*1024){input.value='';file=null;meta.textContent='Please use an image under 8 MB.';preview.hidden=true;return;}
 meta.textContent=file.name+' · '+Math.ceil(file.size/1024)+' KB';
 preview.src=URL.createObjectURL(file);preview.hidden=false;addFileNote();
});
download.addEventListener('click',function(){
 var blob=new Blob([rows()+'\n'],{type:'text/plain;charset=utf-8'}),a=document.createElement('a');
 a.href=URL.createObjectURL(blob);a.download='vanya-heart-'+product.toLowerCase().replace(/[^a-z0-9]+/g,'-')+'-brief.txt';a.click();
 setTimeout(function(){URL.revokeObjectURL(a.href);},1000);
});
form.addEventListener('submit',addFileNote,true);
})();
