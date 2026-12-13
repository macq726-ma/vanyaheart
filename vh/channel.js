(() => {
  const q=new URLSearchParams(location.search);
  const routes=new Map([['google/cpc','google-cpc'],['linkedin/outreach','linkedin'],['email/outreach','email'],['instagram/social','instagram'],['chatgpt.com/referral','chatgpt']]);
  let tag=routes.get([q.get('utm_source'),q.get('utm_medium')].join('/')) || '';
  if(!tag && q.has('gclid')) tag='google-cpc';
  if(!tag && q.get('utm_source')==='chatgpt.com') tag='chatgpt';
  try{
    const ref=new URL(document.referrer).hostname.replace(/^www\./,'');
    if(!tag) tag=new Map([['google.com','google-search'],['bing.com','bing-search'],['chatgpt.com','chatgpt'],['perplexity.ai','perplexity'],['gemini.google.com','gemini']]).get(ref)||'';
  }catch{}
  const entry=location.pathname.match(/^\/(?:quote-|products\/|design\/)(serum|lipgloss)(?:\.html|\/)?$/);
  const allowed=['google-cpc','google-search','bing-search','chatgpt','perplexity','gemini','linkedin','email','instagram'];
  let cat=entry?entry[1]:'homepage';
  try{
    const k='vh-channel-v1',old=JSON.parse(sessionStorage.getItem(k)||'null');
    if(old && old.until>Date.now() && allowed.includes(old.tag) && ['lipgloss','serum','homepage'].includes(old.cat)){
      tag=old.tag;
      if(old.cat!=='homepage')cat=old.cat;
      if(cat!==old.cat)sessionStorage.setItem(k,JSON.stringify({tag,cat,until:old.until}));
    }else if(tag)sessionStorage.setItem(k,JSON.stringify({tag,cat,until:Date.now()+7200000}));
  }catch{}
  const el=document.querySelector('[data-quick]');
  if(el && tag && allowed.includes(tag))el.dataset.quick='vanyaheart.com / '+cat+' / '+tag;
})();
