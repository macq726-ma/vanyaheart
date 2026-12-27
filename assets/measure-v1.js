(() => {
  'use strict';
  if (!['vanyaheart.com','www.vanyaheart.com'].includes(location.hostname) || window.vhMeasure) return;
  const base='https://inquiries.vanyaheart.com/vh/';
  const pref='vh-measure-v1', key='vh-entry-v1';
  const read=(k)=>{try{return JSON.parse(sessionStorage.getItem(k))}catch{return null}};
  const write=(k,v)=>{try{sessionStorage.setItem(k,JSON.stringify(v))}catch{}};
  const gpc=navigator.globalPrivacyControl===true;
  let active=false, record=null, tags=null, queue=[];
  const lastClick=new Map();
  const strip=(s)=>/^\/[a-z0-9.\/_-]{0,130}$/i.test(s)?s:'/';
  const page=strip(location.pathname);
  const clickIds = ['gclid', 'gbraid', 'wbraid', 'msclkid'];
  const googleLanding = new URL(location.origin + page);
  const internalTest = source => source.utm_source === 'internal_qa' && source.utm_medium === 'test';
  const videoKey = 'vh-foundation-video';
  function entry(){
    const previous=read(key);
    const a={landing:page,time:Date.now()},params=new URLSearchParams(location.search);
    for(const k of ['utm_source','utm_medium','utm_campaign','utm_term','utm_content','utm_id','adgroup','device','network']){
      const v=(params.get(k)||'').trim();
      if(/^[\p{L}\p{N} ._~+():|/-]{1,100}$/u.test(v) && !(k==='utm_term'&&/(?:\d[ -]?){10,}/.test(v))) a[k]=v;
    }
    // Only include validated Google click IDs on the actual entry page after opt-in.
    for(const k of clickIds){
      const value=params.get(k)||'';
      if(!/^[A-Za-z0-9._~-]{4,256}$/.test(value)) continue;
      a[k]=value;
      if(k!=='msclkid') googleLanding.searchParams.set(k,value);
    }
    if(previous?.landing && a.time-previous.time<7200000){
      const newClick=clickIds.some(k=>a[k] && a[k]!==previous[k]);
      const newCampaign=a.utm_medium==='cpc' && ['utm_source','utm_campaign','utm_id']
        .some(k=>a[k] && a[k]!==previous[k]);
      const testChanged = a.utm_source && internalTest(a) !== internalTest(previous);
      if(!newClick && !newCampaign && !testChanged) return [previous,false];
    }
    try{const host=new URL(document.referrer).hostname;if(!/(^|\.)vanyaheart\.com$/.test(host))a.referrer=host;}catch{}
    write(key,a);return [a,true];
  }
  function data(){return active&&record?{...record,consent:true,submit_page:page}:undefined;}
  function counter(event){
    if(!active)return;
    const attribution={consent:true,landing:record.landing,referrer:record.referrer,utm_source:record.utm_source,utm_medium:record.utm_medium,utm_campaign:record.utm_campaign,utm_id:record.utm_id};
    for(const k of clickIds)if(record[k])attribution[k]='present';
    fetch(base+'event',{method:'POST',body:JSON.stringify({event,attribution}),headers:{'Content-Type':'application/json'},keepalive:true,credentials:'omit',referrerPolicy:'origin'}).catch(()=>{});
  }
  function gtag(){window.dataLayer.push(arguments);}
  function event(name,placement,details){
    if(!active)return;
    if(!tags){
      queue.push([name,placement,details]);
      ensureGoogle();
      return;
    }
    // Keep explicit QA runs out of production key events and Ads conversions.
    const testing = internalTest(record);
    if(tags.ga){
      const params={send_to:tags.ga,...details};
      if(placement)params.contact_placement=placement;
      if(page === '/products/foundation/' || page === '/quote/foundation/'){
        const playback = read(videoKey);
        if(playback?.session === record.time)params.foundation_video = playback.state;
      }
      gtag('event',testing ? 'qa_' + name : name,params);
    }
    if(!testing&&tags.ads&&name==='generate_lead'){
      const transaction=Array.from(crypto.getRandomValues(new Uint8Array(16)),byte=>byte.toString(16).padStart(2,'0')).join('');
      gtag('event','conversion',{send_to:tags.ads,transaction_id:'vh-'+transaction});
    }
  }
  function grantConsent(mode){
    const ads=tags.ads.split('/')[0];
    // The opt-in covers ad measurement through GA4 imports as well as a direct Ads tag.
    const adMeasurement = tags.ga || ads ? 'granted' : 'denied';
    if(mode==='update'){
      for(const id of [tags.ga,ads])if(id)window['ga-disable-'+id]=false;
    }
    gtag('consent',mode,{
      analytics_storage:tags.ga?'granted':'denied',
      ad_storage:adMeasurement,
      ad_user_data:adMeasurement,
      ad_personalization:'denied'
    });
  }
  let loading=null;
  function ensureGoogle(){
    if(!active||loading===record)return;
    const session=record;
    loading=session;
    startGoogle(session).catch(()=>{}).finally(()=>{
      if(loading===session)loading=null;
    });
  }
  window.addEventListener('online',()=>{
    if(!tags&&queue.length)ensureGoogle();
  });
  async function startGoogle(session){
    if(tags){
      if(tags.ga||tags.ads)grantConsent('update');
      return;
    }
    // Keep early clicks and receipts queued during a transient configuration failure.
    let c;
    for(let attempt=0;attempt<2 && record===session;attempt++){
      try{
        const r=await fetch(base+'tags',{
          credentials:'omit',referrerPolicy:'origin',cache:'no-store',
          signal:AbortSignal.timeout?.(5000)
        });
        if(r.ok){c=await r.json();break;}
      }catch{}
    }
    if(!active||record!==session||!c)return;
    tags={ga:/^G-[A-Z0-9]{6,20}$/.test(c.ga)?c.ga:'',ads:/^AW-\d{6,16}\/[a-zA-Z0-9_-]{4,100}$/.test(c.ads)?c.ads:''};
    const aw=tags.ads.split('/')[0],id=tags.ga||aw;
    if(!id){queue=[];return;}
    window.dataLayer=window.dataLayer||[];window.gtag=gtag;
    // Only called after opt-in. Initialize once with the allowed destinations.
    grantConsent('default');
    gtag('js',new Date());
    const settings={allow_ad_personalization_signals:false,allow_enhanced_conversions:false,page_location:googleLanding.href,page_referrer:record.referrer?'https://'+record.referrer+'/':''};
    if(tags.ga){
      for(const k of ['source','medium','term','content','id','campaign'])if(record['utm_'+k])settings['campaign_'+(k==='campaign'?'name':k)]=record['utm_'+k];
      // Static pages: config sends the single page_view, never send a second event.
      gtag('config',tags.ga,settings);
    }
    if(aw)gtag('config',aw,{send_page_view:false,allow_ad_personalization_signals:false,allow_enhanced_conversions:false});
    queue.splice(0).forEach(args=>event(...args));
    const tag=document.createElement('script');tag.async=true;tag.referrerPolicy='origin';tag.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(id);document.head.appendChild(tag);
  }
  const leadKey='vh-counted-leads-v1';
  const seen=new Set();
  // Fixed values only. Link text, prefilled WhatsApp messages and form values stay out of GA4.
  function placement(element){
    if(page==='/'){
      if(element?.closest('#vh-contact-popup'))return 'home_popup';
      if(element?.closest('[data-quick]'))return 'home_inline';
      return 'home_header';
    }
    if(page.startsWith('/quote/')){
      if(!element)return 'quote_form';
      return element.matches('a.plain')?'quote_intro':'quote_contact';
    }
    if(page==='/customize/')return element?'customize_link':'customize_brief';
    if(page==='/products/' && element?.closest('#first-order'))return 'moq_planner';
    if(page==='/contact/' && element?.closest('[data-moq-plan]'))return 'moq_planner';
    if(page==='/products/lipgloss/')return 'lipgloss_product';
    if(page==='/products/foundation/')return 'foundation_product';
    if(page==='/contact/')return 'contact_page';
    if(page==='/launch-planner/')return 'launch_planner';
    if(page.startsWith('/blog/geo-guides/'))return 'formulation_guide';
    if(page.startsWith('/blog/'))return 'buyer_guide';
    if(page.startsWith('/design/'))return 'design_tool';
    if(page.startsWith('/products/'))return 'product_page';
    return 'other';
  }
  function confirmed(id,card){
    if(!active||!id||seen.has(id))return;
    // Only opaque request IDs are kept in this tab. No receipt or form fields go to GA4.
    const recent=read(leadKey);
    const ids=Array.isArray(recent)?recent:[];
    if(ids.includes(id))return;
    seen.add(id);
    write(leadKey,[...ids.slice(-49),id]);
    event('generate_lead',placement(card));
  }
  function click(type,link){
    const now=Date.now();
    if(!active||now-(lastClick.get(type)||0)<600)return;
    lastClick.set(type,now);
    counter(type);
    event(type+'_click',placement(link));
  }
  window.vhMeasure={data,confirmed,chat:()=>click('whatsapp')};
  function trackContact(e){
    if(e.type==='auxclick'&&e.button!==1)return;
    const link=e.target.closest?.('a[href]');if(!link||!e.isTrusted)return;
    if(/^(?:https:\/\/(?:wa\.me|(?:api|web)\.whatsapp\.com)\/|whatsapp:)/i.test(link.href))click('whatsapp',link);
    else if(/^mailto:/i.test(link.href))click('email',link);
  }
  document.addEventListener('click',trackContact,true);
  document.addEventListener('auxclick',trackContact,true);
  // Analytics only. Never collect field contents or count intent as a submitted lead.
  const rf=page.match(/^\/quote\/(lipgloss|foundation)\/$/);
  if(rf){
    let started=false;
    document.getElementById('rfq')?.addEventListener('input',e=>{
      if(active && !started && e.isTrusted){started=true;event('rfq_start_'+rf[1]);}
    });
  }
  document.addEventListener('click',e=>{
    if(!active||!e.isTrusted)return;
    const a=e.target.closest?.('a[href]');if(!a||a.origin!==location.origin)return;
    if(page.startsWith('/blog/') && a.pathname==='/products/foundation/' && a.hash==='#choose-samples'){
      event('foundation_customize',placement(a));
    }
    const path=a.pathname.match(/^\/quote\/(lipgloss|foundation)\/$/);
    if(path && !rf && a.hash==='#quote'){
      const type=new URLSearchParams(a.search).get('intent')==='sample'?'sample':'quote';
      event('rfq_'+type+'_'+path[1]);
    }
  },true);
  const selector=document.querySelector('#choose-samples');
  selector?.addEventListener('click',e=>{
    if(!active || !e.isTrusted)return;
    const option=e.target.closest('button[aria-pressed=true]');
    if(option?.matches('[data-id]') || (selector.dataset.kind==='foundation' && option?.matches('[data-group=shade] [data-tint]'))){
      event('sample_select_'+selector.dataset.kind,placement(option));
    }
  });
  const film = document.querySelector('#shade-study .study-film');
  const video = document.querySelector('#study-viewer video');
  if(film && video){
    let playbackSession = null;
    let halfway = false;
    function trackVideo(name, percent){
      event(name, 'foundation_product', {
        video_title: 'Liquid foundation shade matching',
        video_provider: 'self_hosted',
        video_url: film.href,
        video_duration: Math.round(video.duration),
        video_current_time: Math.floor(video.currentTime),
        video_percent: percent
      });
    }
    function resetVideo(){
      playbackSession = null;
      halfway = false;
    }
    video.addEventListener('playing', () => {
      if(!active || playbackSession === record)return;
      playbackSession = record;
      halfway = false;
      write(videoKey, {session:record.time, state:'started'});
      trackVideo('video_start', 0);
    });
    video.addEventListener('timeupdate', () => {
      if(active && playbackSession === record && !halfway && !video.seeking && video.currentTime >= video.duration / 2){
        halfway = true;
        trackVideo('video_progress', 50);
      }
    });
    video.addEventListener('ended', () => {
      if(active && playbackSession === record){
        write(videoKey, {session:record.time, state:'completed'});
        trackVideo('video_complete', 100);
      }
      resetVideo();
    });
    video.closest('dialog').addEventListener('close', resetVideo);
    window.addEventListener('pagehide', resetVideo);
  }
  function start(){if(active||gpc)return;const [a,first]=entry();record=a;active=true;counter(first?'arrival':'view');ensureGoogle();}
  const host=document.createElement('div');host.id='vh-privacy-controls';document.body.prepend(host);
  const ui=host.attachShadow({mode:'open'});
  ui.innerHTML=`<style>
    :host{display:block;clear:both;color:#192f49;font:14px/1.45 system-ui,sans-serif;text-align:center}
    *{box-sizing:border-box} [hidden]{display:none!important}
    section{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:6px 24px;background:#f3ede6;border-bottom:1px solid #dbcbbf;padding:9px 3%;text-align:left;color:#453832}
    p{margin:0;font-size:13px}a,button{color:#4d3228}button{font:600 13px system-ui;cursor:pointer;border:1px solid #a58b79;border-radius:3px;padding:8px 16px;background:#fffdf9}button:hover{background:#eee0d1}
    div{display:flex;gap:8px}div button{flex:1}@media print{:host{display:none}}@media(max-width:760px){section{justify-content:space-between;padding:10px 5%}div{width:100%}p{font-size:12px}}
  </style><section role="region" aria-label="Measurement choices" hidden>
  <p>Allow Google Analytics and Google Ads to use cookies and click IDs to measure visits and inquiries? Quotes work either way. <a href="/contact-privacy.html">Privacy</a></p>
  <div><button id="no" type="button">Decline</button><button id="yes" type="button">Allow</button></div></section>`;
  const box=ui.querySelector('section');
  const prefs=document.createElement('button');prefs.type='button';prefs.textContent='Privacy choices';prefs.id='vh-prefs';
  prefs.style.cssText='display:block;margin:8px auto;padding:12px;border:0;background:white;color:#54372e;font:14px Arial;text-decoration:underline;cursor:pointer';
  if(document.getElementById('briefForm'))prefs.style.marginBottom='120px';
  document.body.appendChild(prefs);
  const close=()=>{box.hidden=true;if(prefs.dataset.open){delete prefs.dataset.open;prefs.focus();}};
  const saved=read(pref);
  if(gpc){ui.querySelector('p').textContent='Optional measurement is off because your browser sends a privacy signal.';ui.querySelector('#yes').hidden=true;ui.querySelector('#no').textContent='Close';}
  else if(saved==='yes')start();else if(saved!=='no')box.hidden=false;
  prefs.onclick=()=>{prefs.dataset.open='yes';box.hidden=false;host.scrollIntoView();ui.querySelector('#no').focus();};
  ui.querySelector('#yes').onclick=()=>{close();write(pref,'yes');start();};
  ui.querySelector('#no').onclick=()=>{
    close();write(pref,'no');write(key,null);record=null;queue=[];active=false;
    write(leadKey,[]);write(videoKey,null);lastClick.clear();
    if(tags?.ga||tags?.ads){
      for(const id of [tags.ga,tags.ads.split('/')[0]])if(id)window['ga-disable-'+id]=true;
      gtag('consent','update',{ad_storage:'denied',analytics_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
      for(const item of document.cookie.split(';')){const k=item.trim().split('=')[0];if(/^_(ga|gid|gcl)(_|$)/.test(k))for(const domain of ['','; Domain=vanyaheart.com'])document.cookie=k+'=; Max-Age=0; Path=/'+domain;}
    }
  };
})();
