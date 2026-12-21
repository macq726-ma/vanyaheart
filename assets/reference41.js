(() => {
 'use strict';
 const form=document.querySelector('form#briefForm,form#rfq');
 if(!form||form.querySelector('.vh-ref'))return;
 const box=document.createElement('section');
 box.className='vh-ref wide';
 box.innerHTML='<b>Reference photo <small>Optional</small></b><div>One JPG, PNG or WebP · up to 8 MB. We send a compressed copy to our team with your inquiry. Keep personal details out of the image.</div><div class="vh-picker"><img hidden alt="Selected reference preview"><button type="button">Add photo</button><button type="button" hidden>Remove</button></div><input type="file" accept="image/jpeg,image/png,image/webp" hidden aria-label="Reference photo"><div role="status" tabindex="-1"></div>';
 const anchor=form.querySelector('.vh-brief-tools,.q23,#briefStatus,.ser-status,.actions') || form.querySelector('[type=submit]');
 anchor.before(box);
 const input=box.querySelector('input'), [add,remove]=box.querySelectorAll('button'),preview=box.querySelector('img'),status=box.querySelector('[role=status]');
 let revision=0,blocked=false;
 function reset(){
   ++revision;blocked=false;form.vhPhoto=null;input.value='';preview.removeAttribute('src');
   preview.hidden=remove.hidden=true;add.textContent='Add photo';status.textContent='';
   box.removeAttribute('data-error');
 }
 form.vhClearPhoto=reset;
 form.addEventListener('reset',reset);
 form.addEventListener('submit',e=>{
   if(!blocked)return;
   e.preventDefault();e.stopImmediatePropagation();status.focus();
 },true);
 remove.onclick=reset;add.onclick=()=>input.click();
 input.addEventListener('change',async()=>{
   const file=input.files[0];if(!file)return;
   reset();const job=revision;
   blocked=true;remove.hidden=false;add.textContent='Replace';
   status.textContent='Preparing photo on this device…';
   let url;
   try{
     if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>8388608)throw Error();
     const img=new Image();url=URL.createObjectURL(file);img.src=url;
     await img.decode();if(job!==revision)return;
     const w=img.naturalWidth,h=img.naturalHeight;
     if(!w||!h||w*h>50000000)throw Error();
     let scale=Math.min(1,1800/Math.max(w,h));
     const canvas=document.createElement('canvas');
     for(let step=0;step<6;step++,scale*=.78){
       if(job!==revision)return;
       canvas.width=Math.max(1,Math.round(w*scale));canvas.height=Math.max(1,Math.round(h*scale));
       const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);
       ctx.drawImage(img,0,0,canvas.width,canvas.height);
       const jpeg=canvas.toDataURL('image/jpeg',step?.85:.9);
       if(!jpeg.startsWith('data:image/jpeg;base64,'))throw Error();
       const data=jpeg.split(',')[1];if(data.length>780000)continue;
       const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0));
       const hash=await crypto.subtle.digest('SHA-256',bytes);
       if(job!==revision)return;
       const sha=Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('');
       form.vhPhoto={data,sha,name:file.name};
       preview.src=jpeg;preview.hidden=false;blocked=false;
       status.textContent='Ready to send · '+Math.ceil(bytes.length/1024)+' KB';return;
     }
     throw Error();
   }catch{
     if(job===revision){box.dataset.error='1';status.textContent='Photo not ready. Choose a valid JPG, PNG or WebP up to 8 MB, or remove it to continue.';}
   }finally{if(url)URL.revokeObjectURL(url);}
 });
})();
