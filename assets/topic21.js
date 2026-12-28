(() => {
  'use strict';
  const topics = {
    "foundation": "Liquid Foundation",
    "foundation-stick": "Foundation Stick",
    "lipstick": "Lipstick",
    "lipgloss": "Lip Gloss",
    "cushion": "Cushion Foundation",
    "serum": "Face Serum",
    "mascara": "Mascara",
    "brow": "Eyebrow Pencil & Brow Powder",
    "primer": "Makeup Primer",
    "sunscreen": "Sunscreen",
    "eyeshadow": "Eyeshadow Palette",
    "eyeliner": "Eyeliner",
    "blush": "Blush",
    "bb-cream": "BB Cream & CC Cream",
    "cleanser": "Facial Cleanser",
    "micellar-water": "Private Label Micellar Water",
    "concealer": "Concealer",
    "cream": "Face Cream",
    "mask": "Face Mask",
    "powder": "Setting Powder"
};
  const params = new URLSearchParams(location.search);
  const slug = params.get('category');
  const review = params.get('review');
  const pairs = {lipgloss:'LG02 4 ml applicator tube vs squeeze tube', foundation:'FD02 30 ml airless pump vs glass pump bottle', serum:'30 ml dropper vs pump'};
  const has=(obj,k)=>Object.prototype.hasOwnProperty.call(obj,k);
  const site=review==='site';
  if (!site && !has(topics,slug))return;
  const pair=review==='pair' && has(pairs,slug);
  const study=review==='shade' && slug==='foundation' ? 'Shade matching · reference and dry-down samples' : review==='wand' && slug==='lipgloss' ? 'Lip applicator samples · narrow vs paddle tip' : '';
  const terms=review==='terms' && (slug==='foundation'||slug==='lipgloss');
  const topic=terms ? topics[slug]+' · Written sample terms' : site ? 'Factory address and document check' : topics[slug]+(pair?' · '+pairs[slug]+' · A/B sample costs and freight':study?' · '+study:'');
  const card=document.querySelector('[data-quick]'),line=document.getElementById('sample-topic');
  if (!card || !line)return;
  const wa=card.querySelector('a.direct'),mail=document.querySelector('main a[href^="mailto:"]');
  function setContactLinks(subject, request) {
    if (wa) wa.href = wa.href.split('?')[0] + '?text=' + encodeURIComponent('Hello Vanya Heart. ' + request);
    if (mail) mail.href = mail.href.split('?')[0] + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(request);
  }
  if (review === 'moq') {
    const units = params.get('units');
    const shades = params.get('shades');
    const quantity = card.querySelector('input[name="quantity"]');
    const valid = ['foundation', 'cushion', 'lipstick', 'lipgloss'].includes(slug) &&
      /^[1-9]\d{0,6}$/.test(units) && /^[1-9]\d?$/.test(shades) &&
      Number(shades) <= 24 && Number(units) >= Number(shades);
    card.dataset.product = topics[slug];
    line.textContent = topics[slug] + ' · Check minimum order';
    line.hidden = false;
    if (!valid || !quantity) {
      setContactLinks(line.textContent, 'Please confirm the minimum order for ' + topics[slug] + '.');
      return;
    }
    const unit = slug === 'lipgloss' ? 'tint' : 'shade';
    const plan = Number(units).toLocaleString('en-US') + ' units / ' + shades + ' ' + unit + (shades === '1' ? '' : 's');
    const brief = 'Please confirm the minimum per ' + unit + ', printing costs and sample options.';
    card.dataset.moqPlan = 'true';
    card.dataset.brief = brief;
    quantity.value = plan;
    const details = quantity.closest('details');
    if (details) details.open = true;
    // A free-text edit belongs only in the form. Share the original numbers only while they match.
    function updateLinks() {
      const suffix = quantity.value === plan ? ' — ' + plan : '';
      setContactLinks(line.textContent, topics[slug] + suffix + '. ' + brief);
    }
    quantity.addEventListener('input', updateLinks);
    updateLinks();
    return;
  }
  const menu={
  "foundation": {
    "spec": {
      "1": "Sheer",
      "2": "Medium",
      "3": "Full", "4": "Buildable"
    },
    "pack": {
      "1": "30 ml airless pump bottle",
      "2": "30 ml glass pump bottle",
      "3": "My own packaging"
    },
    "base": {
      "1": "Neutral",
      "2": "Warm",
      "3": "Cool",
      "4": "Olive",
      "5": "Match my sample"
    },
    "print": {
      "1": "Logo print",
      "2": "Foil stamping",
      "3": "Label",
      "4": "Compare options",
      "5": "Unbranded"
    },
    "tone": {
      "1": "Champagne gold",
      "2": "Ivory",
      "3": "Black"
    },
    "refs": {
      "FD01": "Light / Neutral",
      "FD02": "Medium / Warm",
      "FD03": "Deep / Neutral"
    }
  },
  "lipgloss": {
    "spec": {
      "1": "3 ml",
      "2": "4 ml",
      "3": "5 ml",
      "4": "6 ml"
    },
    "pack": {
      "1": "Tube with applicator, 3–6 ml",
      "2": "Squeeze tube",
      "3": "My own packaging"
    },
    "base": {
      "1": "Lightweight",
      "2": "Cushiony",
      "3": "Match my sample"
    },
    "print": {
      "1": "Logo print",
      "2": "Foil stamping",
      "3": "Label",
      "4": "Compare options",
      "5": "Unbranded"
    },
    "tone": {
      "1": "Champagne gold",
      "2": "Ivory",
      "3": "Black"
    },
    "refs": {
      "LG01": "Clear gloss / Untinted",
      "LG02": "Rose tint / Sheer rose",
      "LG03": "Shimmer / Peach pearl"
    }
  }
};
  const picks=[];
  if(!site && !pair && !study && has(menu,slug)){
    const options=menu[slug], refs=(params.get('refs')||'').split('.');
    for(const [code,name] of Object.entries(options.refs))if(refs.includes(code))picks.push(code+' '+name);
    const names={spec:slug==='foundation'?'Makeup coverage':'Fill volume',pack:'Packaging',base:slug==='foundation'?'Undertone':'Texture',tone:'Hardware finish',print:'Decoration'};
    for(const k of ['spec','pack','base','tone','print']){
      const val=params.get(k);
      if(k==='tone' && params.get('pack')==='3')continue;
      if(has(options[k],val))picks.push(names[k]+': '+options[k][val]);
    }
  }
  if(!site&&!pair&&!study&&!terms&&has(menu,slug))for(const [name,value] of Object.entries(Tint21.describe(Tint21.read(slug,'brief',params))))picks.push(name+': '+value);
  const selected=terms?'Please confirm the sample fee, included revisions, courier charges, bulk-order credit and dispatch estimate. Are coded swatches and factory documents available?':picks.length?'Sample preferences: '+picks.join(' · '):'';
  const subject=topic+(terms||site||pair||study?'':' · Samples & MOQ');
  card.dataset.product=topic;
  card.dataset.brief=selected;
  line.textContent=subject;
  if(selected){const extra=document.createElement('small');extra.textContent=selected;line.appendChild(extra);}
  line.hidden=false;
  const request=terms?topic+'. '+selected:site?'Please confirm your factory address and which documents apply to my project.':pair||study?'Please quote '+topic+'. Separate samples, revisions and freight, and confirm timing.':'Could you share sample options and minimum order quantities for '+topic+'?'+(selected?' '+selected:'');
  setContactLinks(subject,request);
})();
