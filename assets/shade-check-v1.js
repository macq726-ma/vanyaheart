(()=>{
 const root=document.getElementById('shade-check');if(!root)return;
 const field=root.querySelector('input'), min=root.querySelector('select'), result=root.querySelector('output');
 const fmt=n=>n.toLocaleString('en-US');
 function check(){
 const raw=field.value.trim().split(/\s+/), m=Number(min.value);
 if(raw.length>24||raw.some(x=>!/^\d{1,7}$/.test(x)||Number(x)<1)) {result.textContent='Enter 1 to 24 positive whole numbers, separated by spaces. Example: 3000 2000 1000.';return;}
 const q=raw.map(Number),sum=q.reduce((a,b)=>a+b,0),flag=q.flatMap((n,i)=>n<m?['Shade '+(i+1)+': add '+fmt(m-n)]:[]),adjusted=q.reduce((a,b)=>a+Math.max(b,m),0);
 result.textContent=fmt(sum)+' planned units. '+(flag.length?flag.join('; ')+'. Keeping all other quantities, the revised total is '+fmt(adjusted)+' units.':'Every shade meets this planning threshold.')+' Confirm packaging separately.';
 }
 field.addEventListener('input',check);min.addEventListener('change',check);check();
})();