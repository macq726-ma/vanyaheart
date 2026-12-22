// Vanya Heart: design references, not stocked SKUs or test results.
(() => {
'use strict';
const parse=(s)=>s.trim().split('|').map(x=>x.split('/'));
const skin=parse(`F9E8DC/Porcelain/瓷白色/C|F5E2CB/Ivory/象牙白/N|F4D9B5/Warm Ivory/暖象牙白/W|F4D7CF/Rose Ivory/粉象牙白/C|F1D4AE/Vanilla/香草白/W|EBCDB5/Light Beige/浅米色/N|E9C4AD/Natural Beige/自然色/N|E3C399/Sand/沙色/W|DDBF97/Light Olive/浅橄榄色/O|DEB399/Rose Beige/粉调自然色/C|D5AC8B/Beige/米肤色/N|D3A572/Golden Beige/金调米色/W|C59E72/Olive Beige/橄榄米色/O|C59471/Warm Nude/暖裸色/W|BA8860/Honey/蜂蜜色/W|B07D60/Tan/小麦色/N|A97950/Amber/琥珀色/W|996945/Caramel/焦糖色/W|916545/Deep Olive/深橄榄色/O|835342/Chestnut/栗棕色/C|714832/Mocha/摩卡色/N|5F392F/Cocoa/可可色/C|492F24/Espresso/浓咖色/N|36201D/Ebony/乌木色/N`);
const lips=parse(`FFF9F6/Crystal Clear/水晶透明/Clear|E9BDBD/Milky Pink/奶油粉/Pink|DC9898/Nude Rose/裸玫瑰色/Nude|CA8A79/Nude Beige/奶茶裸色/Nude|AE7164/Rosewood/玫瑰木色/Nude|B67377/Dusty Rose/干枯玫瑰/Pink|AB6376/Mauve/豆沙紫/Pink|E2628E/Petal Pink/花瓣粉/Pink|F1A382/Peach/蜜桃色/Coral|E97A66/Soft Coral/柔珊瑚色/Coral|D45A39/Persimmon/柿子橘/Coral|B55039/Terracotta/陶土色/Red|A73F34/Brick/砖红色/Red|CB1E34/Classic Red/正红色/Red|A21839/Cherry/樱桃红/Red|92284B/Berry/莓果色/Berry|702D4B/Plum/梅子色/Berry|6C1C33/Merlot/红酒色/Berry|915A4B/Chestnut/栗棕色/Nude|633B36/Espresso/浓咖色/Nude`);
const powders=parse('F7F1E8/Translucent/透明色|F5DD99/Banana/香蕉黄|F3D3D1/Rose/柔粉色|E0D7F2/Lavender/薰衣草紫|D3E1CC/Mint/薄荷绿|E5B79B/Beige/自然色|BC8450/Honey/蜂蜜色|724730/Deep/深棕色');
const eye=parse('F4D9AF/Champagne/香槟金|D99185/Rose Gold/玫瑰金|B78045/Bronze/古铜色|BF6F4E/Copper/铜棕色|956D62/Taupe/灰褐色|855144/Cocoa/可可棕|502828/Burgundy/酒红色|916379/Mauve/藕紫色|6D4457/Plum/梅紫色|707052/Olive/橄榄绿|424963/Navy/海军蓝|241D2F/Noir/烟熏黑');
const brow=parse('171515/Black/纯黑色|494747/Charcoal/炭灰色|786050/Soft Brown/柔棕色|47342C/Dark Brown/深棕色|93806A/Taupe/灰褐色|695749/Ash Brown/亚麻棕|462A22/Chocolate/巧克力棕|2E211D/Black Brown/黑棕色');
const tone=parse('FFFFFA/Untinted/无色|F9DDDE/Rose/柔粉色|E7DCF8/Lavender/薰衣草紫|D6E9D1/Mint/薄荷绿|F6C6AA/Peach/蜜桃色|E1B997/Natural Beige/自然色');
const palette={foundation:skin,concealer:[...skin,...tone.slice(2,5)],cushion:skin,'bb-cream':skin,lipgloss:lips,lipstick:lips.slice(1),powder:powders,eyeshadow:eye,blush:parse('F2B2BB/Petal Pink/樱花粉|F3A083/Peach/蜜桃色|E38B6C/Apricot/杏橘色|E37972/Coral/珊瑚色|D46479/Rose/玫瑰色|BE6778/Berry/莓果色|B8859D/Mauve/藕紫色|BB6B4C/Terracotta/陶土色|965873/Plum/梅子色|9B5C53/Cinnamon/肉桂色'),brow,eyeliner:[...brow,...eye.slice(6,11)],mascara:[...brow,...eye.slice(8,11)],primer:tone,sunscreen:[tone[0],...skin.filter((_,i)=>[1,6,10,14,19,22].includes(i))]};
const face='Oil control/控油持妆|Hydration/保湿锁水|Less visible pores/柔焦隐匿毛孔|Transfer resistance/抗蹭妆|Shade stability/减少暗沉与色漂|Sweat resistance/抗汗持妆|Reduced creasing/减少卡纹|Even-looking tone/均匀肤色';
const care='Hydration/补水保湿|Barrier support/屏障护理|Soothing feel/舒缓肤感|Oil balance/水油平衡|Radiance/焕亮肤色|Fine-line smoothing/淡化干纹外观|Supple feel/柔嫩肤感';
const benefits={foundation:face,cushion:face,'bb-cream':face,primer:'Makeup adhesion/持妆贴合|Redness correction/修饰泛红|Less visible pores/毛孔柔焦|Shine control/控油哑光|Hydration/保湿打底|Radiance/提亮肤色',concealer:'Blemish coverage/遮盖瑕疵|Under-eye brightening/提亮眼下|Colour correction/校正肤色|Reduced creasing/抗卡纹|Water resistance/防水|Long wear/持久贴肤',powder:'Shine control/抑制油光|Soft focus/柔焦磨皮妆感|Low flashback/减少闪光泛白|Makeup setting/定妆持妆|Reduced creasing/减少卡纹|Oil absorption/吸附油脂',lipgloss:'Non-sticky feel/轻盈不黏腻|Moisture retention/保湿锁水|Lip smoothing/柔润淡化唇纹外观|Fuller-looking lips/视觉丰唇|Colour retention/持色|Less colour bleeding/减少溢色|Cushioned lip feel/弹润包裹感|Gloss retention/持久亮泽',lipstick:'Transfer resistance/抗沾杯|Intense lip colour/高显色|Moisture retention/保湿柔润|Less visible lip lines/柔焦唇纹|Long wear/长效持色|Less colour bleeding/减少溢色',eyeshadow:'High colour intensity/高显色|Minimal eyeshadow fallout/减少飞粉|Blendability/易晕染|Reduced creasing/抗积线|Long wear/持久显色',mascara:'Lengthening/纤长|Volumising/浓密|Curl retention/持久卷翘|Definition/根根分明|Smudge resistance/防晕染|Rinses off with warm water/温水易卸',eyeliner:'Precise lines/精准勾勒|Quick setting/速干成膜|Smudge resistance/抗晕染|Water resistance/防水|High opacity/浓黑显色|Smooth glide/顺滑易画',brow:'Hair-like brow strokes/仿生毛流|Blendability/自然晕染|Oil-resistant wear/抗油防晕|Long wear/持久定色|Water resistance/防水',blush:'Buildable colour/可叠加显色|Seamless blending/自然晕染|Soft focus/柔焦修饰|Colour retention/长效持色|Hydrating feel/水润肤感',sunscreen:'Minimal white cast/减少泛白|Minimal pilling/减少搓泥|Water resistance/耐水性|Matte touch/干爽控油|Moisturising/滋润保湿|Makeup compatibility/妆前兼容',serum:care,cream:care,mask:care,cleanser:'Makeup removal/卸妆力|Excess oil removal/净澈控油|Gentle cleansing/温和洁净|Less tightness after cleansing/洗后不紧绷|Easy rinsing/易冲洗|Soft skin after rinsing/柔润肤感'};
const family={N:'Neutral/中性调',W:'Warm/暖黄调',C:'Cool/冷粉调',O:'Olive/橄榄调',Clear:'Clear/透明',Pink:'Pink/粉调',Nude:'Nude/裸调',Coral:'Coral/珊瑚调',Red:'Red/红调',Berry:'Berry/莓果调'};
const names={sample:'Sample format/打样形式',test:'Sample testing priorities/样品验证重点',wand:'Applicator/刷头类型',wiper:'Gloss amount on applicator/内塞取料量',shade:'Shades/定制色号',look:'Finish/妆效',goals:'Desired benefits/功效诉求',skin:'Skin type/适用肤质',feel:'Formula texture/配方质地',pigment:'Colour intensity/显色度',custom:'Shade matching/专属调色',sensory:'Skin feel after use/使用肤感'};
const complexion='Natural/自然裸妆|Soft matte/柔雾哑光|Satin/缎光妆效|Dewy/水润光泽|Radiant/透亮光感|Velvet matte/丝绒雾面';
const look={foundation:complexion,lipgloss:'Mirror gloss/镜面水光|Glass shine/玻璃唇光|Pearlescent/细腻珠光|Micro-shimmer/微闪亮片|Milky gloss/奶油光泽',lipstick:'Velvet matte/丝绒雾面|Soft matte/柔雾哑光|Satin/缎光|High shine/亮泽|Sheer glow/透亮',eyeliner:'Matte/哑光|Satin/缎光|Vinyl shine/漆光|Metallic/金属光',brow:'Natural/自然毛流|Soft matte brow finish/雾感粉眉|Defined/立体精描',mascara:'Natural/自然纤细|Dramatic/浓密深邃|Glossy/光泽感',sunscreen:'Invisible/透明无痕|Soft matte/柔雾哑光|Luminous/水光|Tone-up/提亮修色'};
const texture={foundation:'Fluid emulsion/流动乳液|Serum-like/精华质地|Creamy liquid/奶油质地|Whipped mousse/轻盈慕斯',lipgloss:'Gel lip gloss/凝胶唇蜜|Lip oil/轻盈唇油|Jelly gloss/果冻唇蜜|Creamy lip gloss/乳霜唇彩',cushion:'Watery fluid/水感流体|Essence emulsion/精华乳液|Cream emulsion/乳霜质地',concealer:'Liquid/流体|Cream/乳霜|Balm/膏状',primer:'Gel/凝露|Lotion/乳液|Silky balm/丝滑膏体','bb-cream':'Light emulsion/轻盈乳液|Cream/乳霜|Gel cream/凝霜'};
function groups(slug,mode){
 const out={}; const colors=palette[slug];
 if(colors){out.shade=colors.map(([hex,en,zh,group],i)=>({id:'s'+(i+1),en,zh,hex,group,code:({foundation:'F',lipgloss:'G',lipstick:'L',cushion:'C',concealer:'K','bb-cream':'B',powder:'P',eyeshadow:'E',blush:'R',eyeliner:'I',mascara:'M',primer:'T',brow:'W',sunscreen:'U'})[slug]+String(i+1).padStart(2,'0')}));}
 function add(k,s){if(s)out[k]=parse(s).map(([en,zh],i)=>({en,zh,id:String(i+1)}));}
 if(mode!=='lab'){
  if(slug!=='lipstick')add('look',look[slug]);add('feel',texture[slug]);
  if(slug==='lipgloss')add('pigment','Sheer/透明显色|Buildable/可叠加显色|High pigment/浓郁显色');
  if(!colors)add('sensory','Fresh/清爽|Silky/丝滑|Soft and supple/柔嫩|Rich/丰润');
  if(!colors||['foundation','sunscreen'].includes(slug))add('skin','Normal/中性肌|Dry/干性肌|Oily/油性肌|Combination/混合肌|Sensitive/敏感肌|Mature/熟龄肌');
  add('goals',benefits[slug]);
  if(slug==='foundation')add('test','Shade before and after drying/湿样与干后色差|Wear and colour oxidation/持妆与氧化暗沉|White cast in flash photos/闪光灯下泛白|Pump output and leakage/泵头出料及密封|Batch-to-batch shade consistency/批次色差');
  if(slug==='lipgloss'){
   add('wand','Angled doe-foot applicator/斜切绒毛刷头|Large doe-foot applicator/大号绒毛刷头|Flat lip applicator/扁平刷头|Fine lip brush/细毛刷头');
   add('wiper','Small amount/少量取料|Moderate amount/适中取料|Generous amount/丰盈取料');
   add('test','Gloss stringing/拉丝情况|Applicator and insert fit/内塞与刷杆配合|Cap leakage/瓶盖渗漏|Shimmer particle settling/珠光沉降|Lip colour after wear/带妆后色泽');
  }
  add('sample','Formula only/仅配方样|Filled product sample/带包材灌装样|Branded packaging mock-up/印刷效果样|Compare sample costs/对比各类样品费用');
 }
 if(colors)add('custom','Match my sample colour/按实物调色|Match my colour reference/按指定色号打样');return out;
}
const multi=k=>['shade','goals','skin','test'].includes(k);
const label=(s)=>{const [en,zh]=s.split('/');return `<span lang="en">${en}</span><span lang="zh-CN">${zh}</span>`};
const choices=(slug,mode)=>Object.entries(groups(slug,mode));
function panel(slug,mode){
 const shades=palette[slug],tags=[...new Set(shades?.map(c=>c[3]).filter(Boolean))];
 const block=choices(slug,mode).map(([key,items])=>{
  const filters=key==='shade' && tags.length?`<div class="t-filters"><button type="button" data-filter="" aria-pressed="true">${label('All/全部')} ${items.length}</button>${tags.map(t=>`<button type="button" data-filter="${t}" aria-pressed="false">${label(family[t])}</button>`).join('')}</div>`:'';
  return `<div data-group="${key}" role="group" aria-labelledby="t-${key}"><div class="t-title"><b id="t-${key}">${label(names[key])}</b><small>${label(multi(key)?'Select several/可多选':'Choose one/单选')}</small></div>${filters}<div class="t-options">${items.map(o=>`<button type="button" data-tint="${o.id}" aria-pressed="false" data-family="${o.group||''}">${o.hex?`<i style="--pigment:#${o.hex}"></i><small>${o.code}${o.group && o.group.length===1?' · '+o.group:''}</small>`:''}${label(o.en+'/'+o.zh)}</button>`).join('')}</div></div>`;
 }).join('');
 return `<div class="tint21 notranslate" translate="no" data-palette="${slug}" data-mode="${mode}" data-lang="en" id="formula-studio"><div class="t-top"><b>VANYA HEART <em> / </em> ${shades?'COLOUR':'FORMULA'} LAB</b><button data-language type="button">中文</button></div><div class="t-summary"><div class="t-line" aria-live="polite"></div><button data-tint-reset type="button">${label('Clear/清空')}</button></div><div class="t-jumps">${Object.keys(groups(slug,mode)).filter(k=>["shade","look","goals","sample"].includes(k)).map(k=>`<a href="#t-${k}">${label(names[k])} ↓</a>`).join("")}</div>${block}<div class="t-foot">${label(shades?'Screen colours are references. Approve each physical shade and verify performance before production./色卡为屏幕示意，量产前请逐色确认实物样板并验证功效。':'Development targets only. Confirm formula, compatibility and claims through testing./选项为开发目标，配方、相容性和功效宣称需经测试确认。')}</div></div>`;
}
function read(slug,mode,params){
 const values={};
 for(const [k,items] of choices(slug,mode)){
  const raw=(params.get('vh_'+k)||'').split('.');
  const matched=items.filter(o=>raw.includes(o.id));values[k]=multi(k)?matched:matched.slice(0,1);
 }
 return values;
}
function describe(values,zh=false){
 const rows={};for(const [k,arr] of Object.entries(values))if(arr.length)rows[names[k].split('/')[+zh]]=arr.map(o=>(o.code?o.code+' ':'')+o[zh?'zh':'en']+(o.group?.length===1?' ('+family[o.group].split('/')[+zh]+')':'')).join(', ');return rows;
}
function sync(url,values){for(const [k,arr] of Object.entries(values)){const key='vh_'+k;arr.length?url.searchParams.set(key,arr.map(o=>o.id).join('.')):url.searchParams.delete(key);}return url;}
function mount(root,onChange,params=new URLSearchParams(location.search),language){
 const {palette:slug,mode}=root.dataset;let data=read(slug,mode,params);const opts=groups(slug,mode);
 let cn=(!language&&/^zh/i.test(navigator.language))||language==='zh'||(!language&&/^zh/i.test(document.documentElement.lang));
 if(!language)try{const pref=localStorage.getItem('vh-tint-lang');if(pref)cn=pref==='zh';}catch{}
 const q=s=>root.querySelector(s),all=s=>[...root.querySelectorAll(s)];
 function filter(key){for(const b of all('[data-filter]'))b.setAttribute('aria-pressed',String(b.dataset.filter===key));for(const b of all('[data-group=shade] [data-tint]'))b.hidden=!!key && b.dataset.family!==key;}
 function paint(){
  root.dataset.lang=cn?'zh':'en';q('[data-language]').textContent=cn?'EN':'中文';
  for(const b of all('[data-tint]'))b.setAttribute('aria-pressed',String(data[b.closest('[data-group]').dataset.group].some(x=>x.id===b.dataset.tint)));
  const selections=Object.values(data).flat();const n=data.shade?.length||0;
  const msg=n?`${n} ${cn?'色':'shade'+(n===1?'':'s')}`+(slug==='foundation'?` · ${(1000*n).toLocaleString('en-US')} ${cn?'瓶起（若全部量产）':'bottles at the minimum order per shade'}`:''):'';
  const line=q('.t-line');line.replaceChildren();
  if(n){const dots=document.createElement('div');dots.className='t-dots';for(const c of data.shade){const dot=document.createElement('i');dot.style.setProperty('--pigment','#'+c.hex);dots.append(dot)}line.append(dots);}
  line.append(msg|| (selections.length?`${selections.length} ${cn?'项已选':'selected'}`:cn?'选择打样偏好':'Choose your sample specifications'));
  if(selections.length){const list=document.createElement('small');list.textContent=selections.map(c=>(c.code?c.code+' ':'')+c[cn?'zh':'en']).join(' · ');line.append(list);}
  const scope=root.closest('.ser-steps,.vh-picker')||document.querySelector('.old-lab')?.parentNode;
  if(scope){
   const glossary={'Formula details':'配方细节','Skin type':'适用肤质','Finish':'妆效','Wear profile':'持妆诉求','Lip finish':'唇妆妆效','Texture':'质地','Coverage':'遮瑕力','Packaging':'包材','Order quantity':'订购数量','Undertone adjustment':'底调调整','Fill volume':'灌装容量','Application feel':'涂抹肤感','Decoration':'印刷工艺','Please advise':'请推荐','Neutral':'中性调','Warm':'暖黄调','Cool':'冷粉调','Olive':'橄榄调','Match my sample':'按实样匹配','Matte':'哑光','Satin':'缎光','Dewy':'水光','Soft-focus blur':'柔焦','Shimmer':'微闪','Glow':'光泽','Velvet Matte':'丝绒哑光','Glossy':'亮泽','Sheer Balm':'透色润唇膏','Metallic':'金属光泽','All Matte':'全哑光','All Shimmer':'全珠光','Mixed Matte + Shimmer':'哑光与珠光拼配','Sheer':'轻薄透肤','Medium':'中等遮瑕','Full':'高遮瑕','Buildable':'可叠加遮瑕','Combination':'混合肌','Dry':'干性肌','Oily':'油性肌','Sensitive':'敏感肌','Mature':'熟龄肌','Waterproof':'防水','Standard':'常规','Long-wear':'长效持妆','Smudge-proof':'防晕染','Retinol':'视黄醇','Ceramides':'神经酰胺','Hyaluronic Acid':'透明质酸','Niacinamide':'烟酰胺','Peptides':'多肽','Vitamin C':'维生素C','Lightweight':'轻盈','Cushiony':'弹润','Milky':'乳液','Gel':'凝胶','Balm':'膏体','Cream':'乳霜','Watery':'水感','Foam':'泡沫','Pressed Powder':'压粉','Loose Pigment':'散粉状色粉','Rich':'丰润','Oil':'油状','Essence':'精华','Use my reference':'按我的参考样品'};
   for(const el of scope.querySelectorAll('.ser-more summary,.ser-more legend,.ser-more button,.vh-config label,.vh-config option,.step-head h2,.step .opt b')){
    if(el.firstChild?.nodeType!==3)continue;
    const src=el.dataset.label21||el.firstChild.nodeValue.trim();if(!Object.hasOwn(glossary,src))continue;
    el.dataset.label21=src;el.firstChild.nodeValue=cn?glossary[src]:src;
   }
  }
  q('[data-tint-reset]').disabled=!selections.length;
 }
 function squeeze(active){
  for(const k of ['wand','wiper']){if(!opts[k])continue;
   const group=q(`[data-group=${k}]`);group.hidden=active;
   if(active)data[k]=[];
  }
  paint();
 }
 function reset(){data=read(slug,mode,new URLSearchParams());filter('');paint();}
 function pick(k,id){const o=opts[k].find(x=>x.id===id);if(!o)return;
  const had=data[k].some(x=>x.id===id);data[k]=had?data[k].filter(x=>x.id!==id):multi(k)?[...data[k],o]:[o];
  data[k].sort((a,b)=>opts[k].indexOf(a)-opts[k].indexOf(b));paint();onChange();}
 root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;
  if(b.hasAttribute('data-language')){cn=!cn;try{localStorage.setItem('vh-tint-lang',cn?'zh':'en')}catch{}paint();return;}
  if(b.hasAttribute('data-filter')){filter(b.dataset.filter);return;}
  if(b.hasAttribute('data-tint-reset')){reset();onChange();return;}
  if(b.dataset.tint)pick(b.closest('[data-group]').dataset.group,b.dataset.tint);
 });
 if(mode==='lab')q('[data-language]').hidden=true;
 if(mode!=='lab')new MutationObserver(()=>{if(/^zh/i.test(document.documentElement.lang)){cn=true;paint()}}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 paint();return {reset,pick,squeeze,rows:(zh=false)=>describe(data,zh),sync:url=>sync(url,data),lines:()=>Object.entries(describe(data)).map(([k,v])=>k+': '+v),get values(){return data}};
}
const studio={panel,groups,mount,describe,read,sync,benefits,parse};
if(typeof window!=='undefined')window.Tint21=studio;else module.exports=studio;
})();
