/* ==========================================================================
   VANYA HEART — Formula Atelier
   Multi-category cosmetic customization engine (vanilla JS, no deps)
   ========================================================================== */
'use strict';

/* ---------- i18n ---------- */
const UI = {
  en: {
    brandSub: 'FORMULA ATELIER',
    navProducts: 'Products', navLab: 'Formula Lab', navProcess: 'Process', navContact: 'Contact',
    heroKicker: 'OEM · ODM · PRIVATE LABEL',
    heroTitle: 'Custom formulations for<br><em>your beauty brand.</em>',
    heroSub: 'Choose from 19 makeup and skincare categories. Select the texture, finish, desired benefits, shades and packaging. We confirm sample costs, shipping and lead times in writing.',
    heroMeta1: '19 categories', heroMeta2: 'MOQ from 1,000', heroMeta3: 'Timing by product',
    railTitle: 'Categories', groupBase: 'Base', groupColor: 'Colour', groupSkin: 'Skincare',
    steps: 'steps', step: 'Step',
    single: 'Choose one', multi: 'Choose any', shade: 'Choose several · screen preview only',
    briefTitle: 'Your formula specifications', briefEmpty: 'Choose your formula and packaging options.',
    completion: 'completed',
    sampleFee: 'Sample fee', moq: 'MOQ', leadTime: 'Production lead time', unit: 'pcs', days: 'days',
    deductible: 'On request',
    notesTitle: 'Formulation notes',
    contactTitle: 'Where should we send the quote?',
    name: 'Name', email: 'Email', whatsapp: 'WhatsApp', brand: 'Brand / Company', notes: 'Notes',
    send: 'Request a written quote →', copy: 'Copy', download: 'Download JSON', print: 'Print', reset: 'Reset',
    required: 'Please add your name and either email or WhatsApp.',
    copied: 'Specifications copied.', sent: 'Specifications ready to share on WhatsApp.',
    selectShade: 'No shade selected yet.',
    pricing: 'Starting MOQ is for a standard format. Selected options can raise it. Confirm packaging and pricing separately.',
    footnote: 'Request the production site and applicable quality documents for your specific order before approval.',
    langLabel: 'EN',
    msgTitle: 'CUSTOM FORMULA SPECIFICATIONS',
    msgCategory: 'Category',
    msgContact: 'Contact',
    msgNote: 'Sent from the Vanya Heart Formula Atelier.',
    printTitle: 'Formula specifications',
    pay: 'Request terms'
  },
  zh: {
    brandSub: '配方工坊',
    navProducts: '产品', navLab: '配方工坊', navProcess: '流程', navContact: '联系',
    heroKicker: 'OEM · ODM · 贴牌定制',
    heroTitle: '每一件化妆品，<br><em>都在这里调配。</em>',
    heroSub: '十九大品类，质地、妆效、功效、色号与包装逐项可选——打样费、运费和周期按需求书面确认。',
    heroMeta1: '19 个品类', heroMeta2: '1000 支起订', heroMeta3: '按品类确认样期',
    railTitle: '品类', groupBase: '底妆', groupColor: '色彩', groupSkin: '护肤',
    steps: '步', step: '第',
    single: '单选', multi: '多选', shade: '可多选 · 以实样为准',
    briefTitle: '配方需求单', briefEmpty: '选择选项后自动生成需求单。',
    completion: '已完成',
    sampleFee: '打样费', moq: '起订量', leadTime: '量产周期', unit: '支', days: '天',
    deductible: '按需报价',
    notesTitle: '配方要点',
    contactTitle: '留下联系方式，获取打样报价',
    name: '姓名', email: '邮箱', whatsapp: 'WhatsApp', brand: '品牌 / 公司', notes: '补充说明',
    send: '提交需求，获取报价 →', copy: '复制', download: '下载 JSON', print: '打印', reset: '重置',
    required: '请填写姓名，并至少填写邮箱或 WhatsApp。',
    copied: '需求单已复制。', sent: '需求单已生成，请在 WhatsApp 中发送。',
    selectShade: '尚未选择色号。',
    pricing: '标准款按基础数量起订，特殊选项可能提高起订量。包材和价格另行确认。',
    footnote: '生产确认前，请按本次订单核对实际生产场地及适用的质量文件。',
    langLabel: '中文',
    msgTitle: '定制配方需求单',
    msgCategory: '品类',
    msgContact: '联系方式',
    msgNote: '来自 Vanya Heart 配方工坊。',
    printTitle: '配方需求单',
    pay: '索取费用明细'
  }
};

const S = (en, zh) => ({ en, zh });
const L = (o) => (o && (o[lang] || o.en)) || '';

/* ---------- palettes ---------- */
const PALETTES = {
  skin: [
    ['#F5EDE4', 'Porcelain', '陶瓷白'], ['#F3E3D0', 'Ivory', '象牙白'],
    ['#F1D9C0', 'Vanilla', '香草色'], ['#E8CCAE', 'Nude', '裸色'],
    ['#DFC09B', 'Sand', '沙色'], ['#D2A87A', 'Buff', '浅驼色'],
    ['#C89C6B', 'Natural', '自然色'], ['#B8864C', 'Golden', '金麦色'],
    ['#A6743A', 'Honey', '蜜色'], ['#94632E', 'Caramel', '焦糖色'],
    ['#7D5230', 'Toffee', '太妃色'], ['#6B4226', 'Mocha', '摩卡色'],
    ['#5A3520', 'Chestnut', '栗色'], ['#492A18', 'Espresso', '浓咖色'],
    ['#3A2010', 'Ebony', '乌木色']
  ],
  lip: [
    ['#C9A08C', 'Nude Beige', '裸米'], ['#B98B84', 'Blush Nude', '奶杏'],
    ['#A8666B', 'Rosewood', '玫瑰木'], ['#C98688', 'Dusty Rose', '灰粉'],
    ['#E0745F', 'Coral', '珊瑚'], ['#B4242E', 'Classic Red', '正红'],
    ['#8A1B2B', 'Cherry', '车厘子'], ['#A5463A', 'Brick', '砖红'],
    ['#B4623F', 'Terracotta', '陶土'], ['#7A2E4E', 'Berry', '莓果'],
    ['#5C2A45', 'Plum', '李子'], ['#9A6A54', 'Brown Nude', '棕裸']
  ],
  blush: [
    ['#F0B8B4', 'Petal', '花瓣粉'], ['#F4C3A8', 'Peach', '蜜桃'],
    ['#E9A97F', 'Apricot', '杏色'], ['#E09398', 'Rose', '玫瑰'],
    ['#C46A79', 'Berry', '莓红'], ['#C58B9C', 'Mauve', '藕紫'],
    ['#C97E62', 'Terracotta', '赤陶'], ['#A9687B', 'Plum', '梅子']
  ],
  eye: [
    ['#E8D3B4', 'Champagne', '香槟'], ['#B07C4B', 'Bronze', '古铜'],
    ['#B46A45', 'Copper', '铜棕'], ['#A9927F', 'Taupe', '灰褐'],
    ['#7A5641', 'Cocoa', '可可'], ['#4A3128', 'Espresso', '深咖'],
    ['#D59C8D', 'Rose Gold', '玫瑰金'], ['#7A2E38', 'Burgundy', '勃艮第'],
    ['#5B3350', 'Plum', '紫李'], ['#6B6A45', 'Olive', '橄榄'],
    ['#5A626B', 'Slate', '石板灰'], ['#2F3644', 'Midnight', '午夜蓝']
  ],
  brow: [
    ['#8C7565', 'Soft Taupe', '浅灰棕'], ['#6E5C4F', 'Ash Brown', '亚麻棕'],
    ['#7A5237', 'Warm Brown', '暖棕'], ['#4F372A', 'Dark Brown', '深棕'],
    ['#3A2A21', 'Espresso', '浓咖'], ['#2B2420', 'Black Brown', '黑棕']
  ],
  liner: [
    ['#161616', 'Jet Black', '纯黑'], ['#3A2A22', 'Espresso', '浓咖'],
    ['#1E2A44', 'Navy', '深海蓝'], ['#4A1F2B', 'Bordeaux', '酒红']
  ],
  mascara: [
    ['#121212', 'Black', '纯黑'], ['#3B2A22', 'Brown', '深棕'],
    ['#1A2233', 'Blue Black', '蓝黑']
  ],
  tint: [
    ['#F7EDE6', 'Clear', '透明'], ['#F2C6C9', 'Milky Pink', '奶粉'],
    ['#D98A93', 'Rose', '玫瑰'], ['#F0A98E', 'Peach', '蜜桃'],
    ['#A94F6B', 'Berry', '莓果'], ['#6E2338', 'Wine', '酒渍']
  ]
};

/* ---------- shared steps ---------- */
const marketStep = () => ({
  id: 'market', type: 'multi', name: S('Target Market Compliance', '目标市场合规'),
  options: [
    { id: 'eu', mono: 'EU', name: S('EU · CPNP', '欧盟 CPNP'), desc: S('CPNP dossier + safety report', 'CPNP 备案 + 安全评估报告') },
    { id: 'us', mono: 'US', name: S('US · MoCRA / FDA', '美国 MoCRA / FDA'), desc: S('Facility registration, label review', '工厂注册，标签审核') },
    { id: 'gcc', mono: 'GCC', name: S('GCC · Halal', '中东 · Halal'), desc: S('Halal-certified line, Arabic label', 'Halal 产线，阿拉伯语标签') },
    { id: 'asean', mono: 'ASEAN', name: S('ASEAN · ACD', '东盟 ACD'), desc: S('ASEAN Cosmetic Directive notification', '东盟化妆品指令通报') },
    { id: 'cn', mono: 'CN', name: S('China · NMPA', '中国 NMPA'), desc: S('Non-special filing, SPF licence where needed', '非特备案，防晒需特证') },
    { id: 'jp', mono: 'JP', name: S('Japan · PMDA', '日本 PMDA'), desc: S('Import notification, JP label', '进口申报，日文标签') }
  ]
});

const packStep = (opts, label) => ({ id: 'pack', type: 'single', name: label || S('Packaging', '包装形式'), options: opts });

/* ---------- catalog ---------- */
const CATS = [
  /* ============ BASE ============ */
  {
    id: 'foundation-stick', group: 'base', mono: 'FS',
    name: S('Foundation Stick', '粉底棒'), blurb: S('Twist-up cream · Custom glide and coverage', '旋转膏体 · 定制延展与遮盖力'),
    sample: null, moq: null, leadBulk: null,
    steps: [
      { id: 'glide', type: 'single', name: S('Stick glide', '涂抹触感'), options: [
        { id: 'cream', mono: 'CR', name: S('Creamy', '柔滑'), desc: S('Broad swipes across cheeks', '大面积涂抹') },
        { id: 'firm', mono: 'FM', name: S('Firm', '紧实'), desc: S('Precise touch-ups', '局部补妆') }
      ] },
      { id: 'finish', type: 'single', name: S('Finish', '妆效'), options: [
        { id: 'satin', mono: 'SA', name: S('Satin', '缎光'), desc: S('Soft reflected light', '柔和光泽') },
        { id: 'matte', mono: 'MA', name: S('Soft matte', '柔雾'), desc: S('Low shine after blending', '抹开后低光泽') }
      ] },
      { id: 'cover', type: 'single', name: S('Coverage', '遮盖力'), options: [
        { id: 'medium', mono: 'MD', name: S('Medium', '中等遮盖'), desc: S('Blend across the face', '全脸推开') },
        { id: 'build', mono: 'BL', name: S('Buildable', '可叠加'), desc: S('Layer over specific areas', '局部叠加') }
      ] },
      { id: 'benefit', type: 'multi', name: S('Performance goals', '功效诉求'), options: [
        { id: 'drag', mono: 'GL', name: S('Low drag', '低摩擦'), desc: S('Smooth first swipe', '首笔顺滑') },
        { id: 'edge', mono: 'EV', name: S('Even edges', '均匀边缘'), desc: S('Soften visible streaks', '减少明显粉痕') }
      ] },
      { id: 'pack', type: 'single', name: S('Component', '包材'), options: [
        { id: 'wide', mono: 'WD', name: S('Wide twist-up', '宽头旋转管'), desc: S('All-over application', '全脸涂抹') },
        { id: 'narrow', mono: 'SL', name: S('Slim twist-up', '细头旋转管'), desc: S('Around the nose and eyes', '眼周和鼻翼') }
      ] }
    ]
  },

  {
    id: 'foundation', group: 'base', mono: 'FD',
    name: S('Liquid Foundation', '粉底液'), blurb: S('24 shade references · O/W & W/O', '24 个参考色 · 水包油/油包水'),
    sample: 20, moq: 1000, leadBulk: 25,
    steps: [
      {
        id: 'base', type: 'single', name: S('Formula Base', '剂型体系'),
        options: [
          { id: 'ow', mono: 'O/W', name: S('O/W Emulsion', 'O/W 水包油'), desc: S('Weightless, breathable, buildable', '轻盈透气，可叠加'), note: S('Water-phase gel emulsion; silicone-free option available', '水相凝胶乳化，可选无硅油') },
          { id: 'wo', mono: 'W/O', name: S('W/O Emulsion', 'W/O 油包水'), desc: S('Waterproof, humidity-proof, 12 h wear', '防水抗汗，12 小时持妆'), note: S('W/O Pickering emulsion with flexible film former', 'W/O Pickering 乳化 + 弹性成膜剂') },
          { id: 'serum', mono: 'SRM', name: S('Serum Foundation', '精华粉底'), desc: S('Skincare-infused, glass-skin glow', '养肤型，玻璃水光'), note: S('HA + niacinamide carrier, low pigment load', '透明质酸 + 烟酰胺载体，低粉体') },
          { id: 'cream', mono: 'CRM', name: S('Cream-to-Powder', '粉霜转粉'), desc: S('Rich cream sets to a satin veil', '滋润转缎面'), note: S('Volatile-oil set with high powder load', '挥发性油脂定妆，高粉体') }
        ]
      },
      {
        id: 'finish', type: 'single', name: S('Finish', '妆效'),
        options: [
          { id: 'matte', mono: 'MAT', name: S('Matte', '哑光'), desc: S('Oil-control, pore-blurring', '控油柔焦'), note: S('Silica microspheres + sebum-absorbing powder', '硅石微球 + 吸油粉体') },
          { id: 'satin', mono: 'SAT', name: S('Satin', '缎面'), desc: S('Natural skin-like radiance', '自然缎光'), note: S('Balanced oil phase with soft-focus pigments', '均衡油相 + 柔焦颜料') },
          { id: 'dewy', mono: 'DEW', name: S('Dewy', '水光'), desc: S('Hydrating, luminous', '水润透亮'), note: S('Hyaluronic acid + light-reflecting pearls', '玻尿酸 + 折光珠光') },
          { id: 'glass', mono: 'GLS', name: S('Glass Skin', '镜面水光'), desc: S('High-gloss, K-beauty finish', '高光泽，韩系镜面'), note: S('High-refractive emollient film, low powder', '高折光油脂膜，低粉量') },
          { id: 'blur', mono: 'BLR', name: S('Soft Blur', '柔焦雾面'), desc: S('Airbrushed, diffused', '磨皮柔焦'), note: S('Soft-focus powder blend, low sheen', '柔焦粉体复配，低光泽') }
        ]
      },
      {
        id: 'cover', type: 'single', name: S('Coverage', '遮瑕度'),
        options: [
          { id: 'sheer', mono: '01', name: S('Sheer', '轻薄'), desc: S('Bare-skin effect', '裸妆感') },
          { id: 'medium', mono: '02', name: S('Medium', '中等'), desc: S('Evens tone, daily wear', '均匀肤色，日常') },
          { id: 'full', mono: '03', name: S('Full', '高遮瑕'), desc: S('Conceals marks and redness', '遮盖痘印泛红'), note: S('Raised pigment load 18–22%, higher TiO2', '颜料含量 18–22%，提高钛白') },
          { id: 'build', mono: '04', name: S('Buildable', '可叠加'), desc: S('Layer without caking', '叠加不卡粉'), note: S('Thixotropic gel network', '触变性凝胶网络') }
        ]
      },
      {
        id: 'benefit', type: 'multi', name: S('Desired benefits', '功效诉求'),
        options: [
          { id: 'oil', mono: 'OIL', name: S('Oil Control', '控油'), desc: S('Regulates sebum through the day', '全天调节皮脂') },
          { id: 'hydra', mono: 'HA', name: S('Hydration', '保湿'), desc: S('Hyaluronic acid + glycerin', '玻尿酸 + 甘油') },
          { id: 'bright', mono: 'NIA', name: S('Brightening', '提亮'), desc: S('Niacinamide 2–5%', '烟酰胺 2–5%') },
          { id: 'soothe', mono: 'CICA', name: S('Soothing', '舒缓'), desc: S('Centella, panthenol', '积雪草、泛醇') },
          { id: 'age', mono: 'PEP', name: S('Anti-Aging', '抗老'), desc: S('Peptide complex, vitamin E', '胜肽复配、维 E') },
          { id: 'spf', mono: 'SPF', name: S('SPF 30', '防晒 SPF30'), desc: S('Mineral UV filters', '物理防晒剂'), note: S('Requires SPF testing and market licence', '需防晒检测与对应市场许可') },
          { id: 'barrier', mono: 'CER', name: S('Barrier Repair', '屏障修护'), desc: S('Ceramide + squalane', '神经酰胺 + 角鲨烷') },
          { id: 'transfer', mono: 'TRF', name: S('Transfer resistance', '抗蹭妆'), desc: S('Flexible film former', '弹性成膜技术') }
        ]
      },
      { id: 'shade', type: 'shade', palette: 'skin', name: S('Shade', '色号') },
      packStep([
        { id: 'glass', mono: '30', name: S('Glass bottle + pump', '玻璃瓶 + 泵头'), desc: S('30 ml, premium weight', '30ml 高克重'), moq: 0 },
        { id: 'airless', mono: 'AIR', name: S('Airless pump', '真空泵瓶'), desc: S('30 ml, oxidation-proof', '30ml 防氧化'), moq: 500, fee: 4 },
        { id: 'tube', mono: 'TBE', name: S('Squeeze tube', '软管'), desc: S('35 ml, travel-friendly', '35ml 便携'), moq: 0 },
        { id: 'dropper', mono: 'DRP', name: S('Dropper bottle', '滴管瓶'), desc: S('30 ml, serum-style', '30ml 精华感'), moq: 0 }
      ]),
      marketStep()
    ]
  },
  {
    id: 'cushion', group: 'base', mono: 'CS',
    name: S('Cushion Compact', '气垫'), blurb: S('Refillable · optional SPF target', '可替换芯 · 可选防晒目标'),
    sample: 25, moq: 1000, leadBulk: 28,
    steps: [
      {
        id: 'base', type: 'single', name: S('Formula Base', '剂型体系'),
        options: [
          { id: 'hydra', mono: 'HYD', name: S('Hydrating', '水润型'), desc: S('Dewy, comfortable', '水润服帖') },
          { id: 'matte', mono: 'MAT', name: S('Matte', '哑光型'), desc: S('Long-wear, humidity-proof', '持妆抗汗') },
          { id: 'serum', mono: 'SRM', name: S('Serum Cushion', '精华气垫'), desc: S('Skincare hybrid', '养肤型') },
          { id: 'glow', mono: 'GLS', name: S('Glow Cushion', '水光气垫'), desc: S('Luminous, glass-skin', '镜面水光') }
        ]
      },
      {
        id: 'cover', type: 'single', name: S('Coverage', '遮瑕度'),
        options: [
          { id: 'sheer', mono: '01', name: S('Sheer', '轻薄'), desc: S('Touch-up friendly', '适合补妆') },
          { id: 'medium', mono: '02', name: S('Medium', '中等'), desc: S('Everyday base', '日常底妆') },
          { id: 'full', mono: '03', name: S('High', '高遮瑕'), desc: S('Buildable full cover', '可叠加高遮瑕') }
        ]
      },
      {
        id: 'benefit', type: 'multi', name: S('Desired benefits', '功效诉求'),
        options: [
          { id: 'spf', mono: 'SPF', name: S('SPF 50+ / PA++++', 'SPF50+ / PA++++'), desc: S('Broad-spectrum in formula', '配方内广谱防晒') },
          { id: 'hydra', mono: 'HA', name: S('Hydration', '保湿'), desc: S('HA + trehalose', '玻尿酸 + 海藻糖') },
          { id: 'oil', mono: 'OIL', name: S('Oil Control', '控油'), desc: S('Powder-in-formula', '配方内控油粉体') },
          { id: 'bright', mono: 'NIA', name: S('Brightening', '提亮'), desc: S('Niacinamide', '烟酰胺') },
          { id: 'soothe', mono: 'CICA', name: S('Soothing', '舒缓'), desc: S('Centella, allantoin', '积雪草、尿囊素') },
          { id: 'cool', mono: 'COOL', name: S('Cooling', '清凉感'), desc: S('Menthol-free cooling agent', '无薄荷清凉剂') }
        ]
      },
      { id: 'shade', type: 'shade', palette: 'skin', name: S('Shade', '色号') },
      packStep([
        { id: 'std', mono: '15g', name: S('Standard compact 15 g', '标准气垫壳 15g'), desc: S('Round cushion compact with mirror', '圆形带镜'), moq: 0 },
        { id: 'refill', mono: 'REF', name: S('Cushion refill and compact', '替换芯 + 壳'), desc: S('Refillable system', '可替换结构'), moq: 1000, fee: 3 },
        { id: 'magnet', mono: 'MAG', name: S('Magnetic cushion compact', '磁吸气垫壳'), desc: S('Premium metal look', '金属质感'), moq: 1000, fee: 5 },
        { id: 'custom', mono: 'PRT', name: S('Custom-printed cushion compact', '定制印刷壳'), desc: S('Logo, colour, finish', 'Logo、颜色、工艺'), moq: 1000, fee: 6, lead: 7 }
      ]),
      marketStep()
    ]
  },
  {
    id: 'concealer', group: 'base', mono: 'CC',
    name: S('Concealer', '遮瑕'), blurb: S('Liquid, cream, pen', '液体 / 膏状 / 笔'),
    sample: 20, moq: 1000, leadBulk: 25,
    steps: [
      {
        id: 'form', type: 'single', name: S('Format', '质地'),
        options: [
          { id: 'liquid', mono: 'LIQ', name: S('Liquid', '液体'), desc: S('Brightening under-eye', '眼周提亮') },
          { id: 'cream', mono: 'CRM', name: S('Cream', '膏状'), desc: S('High coverage, spot', '高遮瑕点涂') },
          { id: 'pen', mono: 'PEN', name: S('Pen', '笔状'), desc: S('On-the-go touch-up', '便携补妆') },
          { id: 'mousse', mono: 'MSE', name: S('Mousse', '慕斯'), desc: S('Airy, soft-focus', '轻盈柔焦') }
        ]
      },
      {
        id: 'effect', type: 'single', name: S('Effect', '效果'),
        options: [
          { id: 'full', mono: 'FULL', name: S('Full Cover', '高遮瑕'), desc: S('Marks, melasma, redness', '痘印、色斑、泛红') },
          { id: 'bright', mono: 'BRT', name: S('Brightening', '提亮'), desc: S('Under-eye and highlight', '眼周与提亮') },
          { id: 'correct', mono: 'COR', name: S('Colour Correcting', '校色'), desc: S('Green, peach, lavender', '绿、蜜桃、紫') },
          { id: 'natural', mono: 'NAT', name: S('Natural', '自然'), desc: S('Invisible second skin', '伪素颜') }
        ]
      },
      {
        id: 'benefit', type: 'multi', name: S('Desired benefits', '功效诉求'),
        options: [
          { id: 'hydra', mono: 'HA', name: S('Hydrating', '保湿'), desc: S('No creasing under eyes', '眼周不卡纹') },
          { id: 'soothe', mono: 'CICA', name: S('Soothing', '舒缓'), desc: S('For sensitive skin', '敏感肌适用') },
          { id: 'age', mono: 'PEP', name: S('Anti-Aging', '抗老'), desc: S('Peptides, caffeine', '胜肽、咖啡因') },
          { id: 'water', mono: 'WP', name: S('Waterproof', '防水'), desc: S('Humidity and tears', '抗汗抗泪') },
          { id: 'spf', mono: 'SPF', name: S('SPF 25', '防晒 SPF25'), desc: S('Daily protection', '日常防护') }
        ]
      },
      { id: 'shade', type: 'shade', palette: 'skin', name: S('Shade', '色号') },
      packStep([
        { id: 'wand', mono: 'WND', name: S('Tube + doe-foot', '管 + 绒头刷'), desc: S('6 ml standard', '6ml 标准'), moq: 0 },
        { id: 'pen', mono: 'PEN', name: S('Twist-up concealer pen', '旋转笔'), desc: S('2 ml, brush tip', '2ml 刷头'), moq: 1000 },
        { id: 'pot', mono: 'POT', name: S('Pot / jar', '小罐'), desc: S('3 g cream', '3g 膏体'), moq: 0 },
        { id: 'palette', mono: 'PAL', name: S('Multi-shade palette', '多色盘'), desc: S('3–5 correcting shades', '3–5 色校色'), moq: 1000, fee: 3 }
      ]),
      marketStep()
    ]
  },
  {
    id: 'powder', group: 'base', mono: 'PW',
    name: S('Setting Powder', '散粉 / 蜜粉'), blurb: S('Loose, pressed, baked', '散粉 / 压粉 / 烘焙'),
    sample: 20, moq: 1000, leadBulk: 28,
    steps: [
      {
        id: 'form', type: 'single', name: S('Format', '形态'),
        options: [
          { id: 'loose', mono: 'LS', name: S('Loose powder', '散粉'), desc: S('Sieve jar, all-over set', '网筛罐，全脸定妆') },
          { id: 'pressed', mono: 'PR', name: S('Pressed powder', '压粉'), desc: S('Compact with mirror', '带镜粉盒') },
          { id: 'baked', mono: 'BK', name: S('Baked powder', '烘焙粉'), desc: S('Wet-baked, buttery', '湿法烘焙') },
          { id: 'pressed-spf', mono: 'SPF', name: S('Pressed + SPF', '防晒粉饼'), desc: S('Touch-up protection', '补妆防晒') }
        ]
      },
      {
        id: 'effect', type: 'single', name: S('Effect', '妆效'),
        options: [
          { id: 'blur', mono: 'BLR', name: S('Soft Blur', '柔焦'), desc: S('Poreless, diffused', '隐形毛孔') },
          { id: 'oil', mono: 'MAT', name: S('Oil Control', '控油'), desc: S('8-hour shine control', '8 小时控油') },
          { id: 'glow', mono: 'GLW', name: S('Glow', '微光'), desc: S('Light-diffusing pearls', '折光珠光') },
          { id: 'hydra', mono: 'HYD', name: S('Hydrating Set', '保湿定妆'), desc: S('Non-drying finish', '不拔干') }
        ]
      },
      {
        id: 'powderbase', type: 'single', name: S('Powder Base', '粉体基质'),
        options: [
          { id: 'talc', mono: 'TALC', name: S('Talc-based', '滑石粉基'), desc: S('Classic slip, low cost', '经典顺滑') },
          { id: 'mica', mono: 'MICA', name: S('Mica / silica', '云母 / 硅石'), desc: S('Light, transparent', '轻盈透明') },
          { id: 'starch', mono: 'STCH', name: S('Talc-free starch', '无滑石淀粉基'), desc: S('Clean-beauty positioning', '纯净美妆定位'), note: S('Rice or tapioca starch, anti-caking treated', '大米或木薯淀粉，防结块处理') },
          { id: 'hybrid', mono: 'HYB', name: S('Hybrid blur', '复合柔焦'), desc: S('Silica + mica + ester', '硅石+云母+酯类') }
        ]
      },
      { id: 'shade', type: 'shade', palette: 'skin', name: S('Tint', '色调') },
      packStep([
        { id: 'jar', mono: 'JAR', name: S('Sieve jar 8 g', '网筛罐 8g'), desc: S('Loose powder standard', '散粉标准'), moq: 0 },
        { id: 'compact', mono: 'CPT', name: S('Compact + mirror', '粉盒 + 镜'), desc: S('Pressed, refillable', '压粉可替换'), moq: 1000 },
        { id: 'puff', mono: 'PUF', name: S('Jar + velvet puff', '罐 + 绒面粉扑'), desc: S('Premium set', '高端套装'), moq: 0, fee: 2 }
      ]),
      marketStep()
    ]
  },
  {
    id: 'primer', group: 'base', mono: 'PR',
    name: S('Primer & Base', '妆前 / 隔离'), blurb: S('Blur, hydrate, colour-correct', '柔焦 / 保湿 / 校色'),
    sample: 20, moq: 1000, leadBulk: 25,
    steps: [
      {
        id: 'type', type: 'single', name: S('Primer Type', '类型'),
        options: [
          { id: 'silicone', mono: 'SIL', name: S('Silicone blur', '硅基柔焦'), desc: S('Fills pores and lines', '填补毛孔纹理'), note: S('Dimethicone crosspolymer matrix', '聚二甲基硅氧烷交联基质') },
          { id: 'water', mono: 'AQUA', name: S('Water-based hydrating', '水基保湿'), desc: S('Plumps, preps skin', '补水打底') },
          { id: 'oil', mono: 'OIL', name: S('Oil-control', '控油型'), desc: S('Mattifies before makeup', '妆前控油') },
          { id: 'tone', mono: 'TONE', name: S('Colour-correcting', '调色隔离'), desc: S('Neutralises redness or sallowness', '中和泛红或暗黄') }
        ]
      },
      {
        id: 'effect', type: 'single', name: S('Effect', '效果'),
        options: [
          { id: 'blur', mono: 'BLR', name: S('Pore Blur', '隐形毛孔'), desc: S('Soft-focus finish', '柔焦妆前') },
          { id: 'glow', mono: 'GLW', name: S('Luminous', '提亮'), desc: S('Lit-from-within base', '由内透光') },
          { id: 'matte', mono: 'MAT', name: S('Matte Grip', '哑光抓妆'), desc: S('Extends wear', '延长持妆') },
          { id: 'hydra', mono: 'HYD', name: S('Hydrating', '保湿'), desc: S('Dewy prep', '水润打底') }
        ]
      },
      {
        id: 'benefit', type: 'multi', name: S('Desired benefits', '功效诉求'),
        options: [
          { id: 'niacinamide', mono: 'NIA', name: S('Niacinamide', '烟酰胺'), desc: S('Tone evening over time', '长期改善肤色') },
          { id: 'spf', mono: 'SPF', name: S('SPF 30', '防晒 SPF30'), desc: S('Daily UV defence', '日常防晒') },
          { id: 'soothe', mono: 'CICA', name: S('Soothing', '舒缓'), desc: S('Redness-prone skin', '泛红肌') },
          { id: 'barrier', mono: 'CER', name: S('Barrier', '屏障'), desc: S('Ceramides, squalane', '神经酰胺、角鲨烷') },
          { id: 'blue', mono: 'BLU', name: S('Blue-light defence', '抗蓝光'), desc: S('Antioxidant screen', '抗氧化屏障') }
        ]
      },
      { id: 'shade', type: 'shade', palette: 'tint', name: S('Tint', '色调') },
      packStep([
        { id: 'pump', mono: '30', name: S('Pump bottle 30 ml', '泵瓶 30ml'), desc: S('Standard', '标准'), moq: 0 },
        { id: 'tube', mono: 'TBE', name: S('Tube 35 ml', '软管 35ml'), desc: S('Travel size', '便携'), moq: 0 },
        { id: 'airless', mono: 'AIR', name: S('Airless 30 ml', '真空瓶 30ml'), desc: S('For actives', '活性配方'), moq: 500, fee: 4 }
      ]),
      marketStep()
    ]
  },
  {
    id: 'sunscreen', group: 'base', mono: 'SPF',
    name: S('Sunscreen', '防晒'), blurb: S('Mineral, chemical, hybrid', '物理 / 化学 / 物化结合'),
    sample: 30, moq: 1000, leadBulk: 28,
    steps: [
      {
        id: 'system', type: 'single', name: S('UV System', '防晒体系'),
        options: [
          { id: 'mineral', mono: 'MIN', name: S('Mineral', '纯物理'), desc: S('Zinc oxide + TiO2, reef-friendly', '氧化锌 + 钛白，珊瑚友好') },
          { id: 'chemical', mono: 'CHM', name: S('Chemical', '纯化学'), desc: S('Lightweight, invisible', '轻薄隐形') },
          { id: 'hybrid', mono: 'HYB', name: S('Hybrid', '物化结合'), desc: S('Best texture-to-protection balance', '肤感与防护平衡') },
          { id: 'tinted', mono: 'TNT', name: S('Tinted mineral', '润色物理'), desc: S('Even tone + protection', '润色 + 防护') }
        ]
      },
      {
        id: 'spf', type: 'single', name: S('Protection Level', '防护等级'),
        options: [
          { id: 'spf30', mono: '30', name: S('SPF 30 / PA+++', 'SPF30 / PA+++'), desc: S('Daily urban', '日常通勤') },
          { id: 'spf50', mono: '50', name: S('SPF 50+ / PA++++', 'SPF50+ / PA++++'), desc: S('Outdoor, tropical', '户外、热带'), note: S('Requires in-vivo SPF and PA testing', '需人体 SPF / PA 检测') },
          { id: 'water', mono: 'WTR', name: S('SPF 50+ water-resistant', 'SPF50+ 防水'), desc: S('80-min water resistance', '80 分钟防水') }
        ]
      },
      {
        id: 'feel', type: 'single', name: S('Skin Feel', '肤感'),
        options: [
          { id: 'aqua', mono: 'AQUA', name: S('Aqua gel', '水感凝露'), desc: S('No white cast, no tack', '不泛白不黏') },
          { id: 'cream', mono: 'CRM', name: S('Light cream', '轻乳霜'), desc: S('Dry-skin comfort', '干皮友好') },
          { id: 'matte', mono: 'MAT', name: S('Matte fluid', '哑光乳液'), desc: S('Oil-control base', '控油打底') },
          { id: 'toneup', mono: 'TONE', name: S('Tone-up', '素颜提亮'), desc: S('Soft pink or beige tint', '粉调或米调') }
        ]
      },
      {
        id: 'benefit', type: 'multi', name: S('Desired benefits', '功效诉求'),
        options: [
          { id: 'antiox', mono: 'AOX', name: S('Antioxidant', '抗氧化'), desc: S('Vitamin C / E blend', '维 C / 维 E 复配') },
          { id: 'soothe', mono: 'CICA', name: S('Soothing', '舒缓'), desc: S('Centella, panthenol', '积雪草、泛醇') },
          { id: 'hydra', mono: 'HA', name: S('Hydration', '保湿'), desc: S('HA + glycerin', '玻尿酸 + 甘油') },
          { id: 'blue', mono: 'BLU', name: S('Blue-light', '抗蓝光'), desc: S('Urban pollution screen', '城市污染防护') },
          { id: 'reef', mono: 'REEF', name: S('Reef-safe', '珊瑚友好'), desc: S('Hawaii-compliant filters', '符合夏威夷法规') }
        ]
      },
      packStep([
        { id: 'tube', mono: '50', name: S('Tube 50 ml', '软管 50ml'), desc: S('Standard', '标准'), moq: 0 },
        { id: 'pump', mono: 'PMP', name: S('Pump 50 ml', '泵瓶 50ml'), desc: S('Fluid formulas', '流动质地'), moq: 0 },
        { id: 'stick', mono: 'STK', name: S('Stick', '防晒棒'), desc: S('15 g, on-the-go', '15g 便携'), moq: 1000, fee: 4 }
      ]),
      marketStep()
    ]
  },

  /* ============ COLOUR ============ */
  {
    id: 'lipstick', group: 'color', mono: 'LS',
    name: S('Lipstick', '口红'), blurb: S('Matte, satin, glossy, refillable', '哑光 / 缎面 / 水光'),
    sample: 20, moq: 1000, leadBulk: 25,
    steps: [
      {
        id: 'texture', type: 'single', name: S('Texture', '质地'),
        options: [
          { id: 'matte', mono: 'MAT', name: S('Velvet Matte', '丝绒哑光'), desc: S('Cushiony, non-drying', '绵密不拔干'), note: S('Wax blend + silicone elastomer, low oil', '蜡基 + 硅弹性体，低油') },
          { id: 'satin', mono: 'SAT', name: S('Satin', '缎面'), desc: S('Creamy, comfortable', '柔润舒适') },
          { id: 'glossy', mono: 'GLS', name: S('Glossy', '水光'), desc: S('Wet-look shine', '水润亮泽') },
          { id: 'sheer', mono: 'SHR', name: S('Sheer Balm', '润唇膏型'), desc: S('Tinted care', '有色润唇') },
          { id: 'liquid', mono: 'LIQ', name: S('Liquid Matte', '唇釉哑光'), desc: S('Transfer-resistant', '不沾杯') }
        ]
      },
      {
        id: 'effect', type: 'single', name: S('Effect', '效果'),
        options: [
          { id: 'pigment', mono: 'PIG', name: S('High pigment', '高显色'), desc: S('One-swipe colour', '一笔上色') },
          { id: 'soft', mono: 'SFT', name: S('Soft focus', '柔雾'), desc: S('Diffused, blurred lips', '雾面柔焦') },
          { id: 'glow', mono: 'GLW', name: S('Mirror shine', '镜面'), desc: S('Glass-lip finish', '玻璃唇') },
          { id: 'stain', mono: 'STN', name: S('Tint / stain', '染唇'), desc: S('Leaves a veil', '留下底色') },
          { id: 'plump', mono: 'PLM', name: S('Plumping', '丰唇'), desc: S('Peptide + micro-sphere', '胜肽 + 微球') }
        ]
      },
      {
        id: 'benefit', type: 'multi', name: S('Desired benefits', '功效诉求'),
        options: [
          { id: 'shea', mono: 'SHEA', name: S('Shea butter', '乳木果'), desc: S('Long-wear comfort', '长时间舒适') },
          { id: 'ha', mono: 'HA', name: S('Hyaluronic', '玻尿酸'), desc: S('Fills fine lines', '淡化唇纹') },
          { id: 'vitE', mono: 'VE', name: S('Vitamin E', '维 E'), desc: S('Antioxidant care', '抗氧化') },
          { id: 'spf', mono: 'SPF', name: S('SPF 15', '防晒 SPF15'), desc: S('Lip UV protection', '唇部防晒') },
          { id: 'vegan', mono: 'VGN', name: S('Vegan formula', '纯素配方'), desc: S('No animal-derived wax', '无动物蜡'), fee: 2 },
          { id: 'fragrance', mono: 'FRG', name: S('Fragrance-free', '无香精'), desc: S('Sensitive-lip safe', '敏感唇适用') }
        ]
      },
      { id: 'shade', type: 'shade', palette: 'lip', name: S('Shade', '色号') },
      packStep([
        { id: 'metal', mono: 'MTL', name: S('Metal lipstick tube', '金属壳'), desc: S('Weighted, magnetic', '高克重磁吸'), moq: 1000, fee: 4 },
        { id: 'plastic', mono: 'PLS', name: S('Frosted plastic', '磨砂塑料壳'), desc: S('Light, cost-efficient', '轻便经济'), moq: 0 },
        { id: 'slim', mono: 'SLM', name: S('Slim 2.5 g', '细管 2.5g'), desc: S('Precision lipstick tip', '精细膏体'), moq: 0 },
        { id: 'refill', mono: 'REF', name: S('Refillable core', '可替换芯'), desc: S('Sustainability story', '可持续概念'), moq: 1000, fee: 3 }
      ]),
      marketStep()
    ]
  },
  {
    id: 'lipgloss', group: 'color', mono: 'LG',
    name: S('Lip Gloss & Oil', '唇蜜 / 唇油'), blurb: S('20 tint references · mirror or jelly', '20 个参考色 · 镜面 / 果冻'),
    sample: 20, moq: 1000, leadBulk: 25,
    steps: [
      {
        id: 'type', type: 'single', name: S('Type', '类型'),
        options: [
          { id: 'gloss', mono: 'GLS', name: S('High-shine gloss', '高光唇蜜'), desc: S('Non-sticky mirror', '不黏镜面') },
          { id: 'oil', mono: 'OIL', name: S('Lip oil', '唇油'), desc: S('Nourishing, sheer', '滋养透亮') },
          { id: 'jelly', mono: 'JLY', name: S('Jelly gloss', '果冻唇釉'), desc: S('Plump, bouncy', '弹润果冻') },
          { id: 'tint', mono: 'TNT', name: S('Water tint', '水染唇液'), desc: S('Weightless stain', '轻薄染色') }
        ]
      },
      {
        id: 'effect', type: 'single', name: S('Effect', '效果'),
        options: [
          { id: 'mirror', mono: 'MIR', name: S('Mirror', '镜面'), desc: S('Glass-like reflection', '玻璃反光') },
          { id: 'shimmer', mono: 'SHM', name: S('Fine shimmer', '细腻闪片'), desc: S('Light-catching particles', '折光闪片') },
          { id: 'plump', mono: 'PLM', name: S('Plumping', '丰唇'), desc: S('Visible volume', '视觉丰盈') },
          { id: 'stain', mono: 'STN', name: S('Staining', '染色'), desc: S('Fades to a veil', '褪色留底') }
        ]
      },
      {
        id: 'benefit', type: 'multi', name: S('Desired benefits', '功效诉求'),
        options: [
          { id: 'jojoba', mono: 'JOJ', name: S('Jojoba + squalane', '霍霍巴 + 角鲨烷'), desc: S('Lightweight nourishment', '轻质滋养') },
          { id: 'ha', mono: 'HA', name: S('Hyaluronic', '玻尿酸'), desc: S('Smooths lip lines', '平滑唇纹') },
          { id: 'vitE', mono: 'VE', name: S('Vitamin E', '维 E'), desc: S('Antioxidant', '抗氧化') },
          { id: 'mint', mono: 'MNT', name: S('Mint cooling', '薄荷清凉'), desc: S('Subtle tingle', '轻微清凉') },
          { id: 'spf', mono: 'SPF', name: S('SPF 15', '防晒 SPF15'), desc: S('Day protection', '日间防护') }
        ]
      },
      { id: 'shade', type: 'shade', palette: 'tint', name: S('Shade', '色号') },
      packStep([
        { id: 'doefoot', mono: '4ml', name: S('Tube + doe-foot 4 ml', '管 + 绒头刷 4ml'), desc: S('Standard gloss', '标准唇蜜'), moq: 0 },
        { id: 'silicone', mono: 'SIL', name: S('Silicone applicator 6 ml', '硅胶刷头 6ml'), desc: S('Precision', '精细涂抹'), moq: 0 },
        { id: 'squeeze', mono: 'SQZ', name: S('Squeeze tube 10 ml', '挤压管 10ml'), desc: S('Lip oil format', '唇油常用'), moq: 0 }
      ]),
      marketStep()
    ]
  },
  {
    id: 'blush', group: 'color', mono: 'BL',
    name: S('Blush', '腮红'), blurb: S('Powder, cream, liquid', '粉 / 膏 / 液'),
    sample: 20, moq: 1000, leadBulk: 25,
    steps: [
      {
        id: 'form', type: 'single', name: S('Format', '形态'),
        options: [
          { id: 'powder', mono: 'PWD', name: S('Pressed powder', '粉质'), desc: S('Buildable, easy blend', '易晕染可叠加') },
          { id: 'cream', mono: 'CRM', name: S('Cream', '膏状'), desc: S('Skin-like, dewy', '融肤水润') },
          { id: 'liquid', mono: 'LIQ', name: S('Liquid', '液体'), desc: S('Natural flush', '自然透红') },
          { id: 'mousse', mono: 'MSE', name: S('Mousse', '慕斯'), desc: S('Airy, soft-focus', '轻盈柔雾') }
        ]
      },
      {
        id: 'effect', type: 'single', name: S('Effect', '效果'),
        options: [
          { id: 'natural', mono: 'NAT', name: S('Natural flush', '自然'), desc: S('Just-blushed look', '仿佛天生') },
          { id: 'pigment', mono: 'PIG', name: S('High pigment', '显色'), desc: S('Editorial intensity', '浓郁上色') },
          { id: 'glow', mono: 'GLW', name: S('Luminous', '水光'), desc: S('Glow-from-within', '透光感') },
          { id: 'matte', mono: 'MAT', name: S('Matte', '雾面'), desc: S('Soft-focus veil', '柔雾质地') }
        ]
      },
      {
        id: 'benefit', type: 'multi', name: S('Desired benefits', '功效诉求'),
        options: [
          { id: 'vitE', mono: 'VE', name: S('Vitamin E', '维 E'), desc: S('Antioxidant', '抗氧化') },
          { id: 'hydra', mono: 'HA', name: S('Hydrating', '保湿'), desc: S('Cream and liquid formats', '膏/液配方') },
          { id: 'soothe', mono: 'CICA', name: S('Soothing', '舒缓'), desc: S('Cheek redness', '舒缓颊部') },
          { id: 'spf', mono: 'SPF', name: S('SPF 20', '防晒 SPF20'), desc: S('Powder with UV filter', '粉体防晒') }
        ]
      },
      { id: 'shade', type: 'shade', palette: 'blush', name: S('Shade', '色号') },
      packStep([
        { id: 'pan', mono: 'PAN', name: S('Single pan', '单色盘'), desc: S('6 g, magnetic', '6g 磁吸'), moq: 0 },
        { id: 'duo', mono: 'DUO', name: S('Duo palette', '双色盘'), desc: S('Blush + highlight', '腮红 + 高光'), moq: 1000 },
        { id: 'tube', mono: 'TBE', name: S('Liquid tube', '液体管'), desc: S('10 ml', '10ml'), moq: 0 }
      ]),
      marketStep()
    ]
  },
  {
    id: 'eyeshadow', group: 'color', mono: 'ES',
    name: S('Eyeshadow', '眼影'), blurb: S('Single shadows & palettes', '单色与多色眼影盘'),
    sample: 30, moq: 1000, leadBulk: 30,
    steps: [
      {
        id: 'format', type: 'single', name: S('Palette Format', '盘型'),
        options: [
          { id: 'single', mono: '01', name: S('Single', '单色'), desc: S('1 pan, 1.5 g', '单色 1.5g') },
          { id: 'quad', mono: '04', name: S('Quad', '四色盘'), desc: S('4 pans, curated', '四色组合') },
          { id: 'nine', mono: '09', name: S('9-pan', '九色盘'), desc: S('Everyday range', '日常全配') },
          { id: 'twelve', mono: '12', name: S('12-pan', '十二色盘'), desc: S('Full collection', '完整系列'), moq: 1000, fee: 6 }
        ]
      },
      {
        id: 'texture', type: 'single', name: S('Texture', '质地'),
        options: [
          { id: 'pressed', mono: 'PRS', name: S('Pressed powder', '压粉'), desc: S('Classic, blendable', '经典好晕') },
          { id: 'baked', mono: 'BKD', name: S('Baked', '烘焙'), desc: S('Wet-baked, pearlescent', '湿法珠光') },
          { id: 'cream', mono: 'CRM', name: S('Cream', '膏状'), desc: S('Finger-friendly', '手指上妆') },
          { id: 'liquid', mono: 'LIQ', name: S('Liquid', '液体'), desc: S('Metallic shift', '金属变色') }
        ]
      },
      {
        id: 'effect', type: 'single', name: S('Finish', '妆效'),
        options: [
          { id: 'matte', mono: 'MAT', name: S('Matte', '哑光'), desc: S('Buildable definition', '结构感') },
          { id: 'shimmer', mono: 'SHM', name: S('Shimmer', '珠光'), desc: S('Fine pearlescence', '细腻珠光') },
          { id: 'metallic', mono: 'MET', name: S('Metallic', '金属'), desc: S('Reflective metallic finish', '金属反光') },
          { id: 'glitter', mono: 'GLT', name: S('Glitter topper', '闪片'), desc: S('Layering sparkle', '叠加闪片') }
        ]
      },
      {
        id: 'family', type: 'single', name: S('Colour Family', '色系'),
        options: [
          { id: 'neutral', mono: 'NEU', name: S('Warm neutral', '暖棕裸色'), desc: S('Everyday commercial', '日常通勤') },
          { id: 'rose', mono: 'ROS', name: S('Rose & mauve', '玫瑰藕粉'), desc: S('Soft romantic', '柔和气质') },
          { id: 'smoke', mono: 'SMK', name: S('Smoky', '烟熏'), desc: S('Evening impact', '晚宴浓妆') },
          { id: 'pastel', mono: 'PST', name: S('Pastel', '马卡龙'), desc: S('Spring collections', '春夏系列') },
          { id: 'metal', mono: 'MTL', name: S('Metallic jewel', '金属宝石'), desc: S('Editorial', '秀场质感') }
        ]
      },
      packStep([
        { id: 'card', mono: 'CRD', name: S('Paper palette', '纸质盘'), desc: S('Recyclable', '可回收'), moq: 0 },
        { id: 'magnet', mono: 'MAG', name: S('Magnetic compact', '磁吸盘'), desc: S('Refillable', '可替换'), moq: 1000, fee: 4 },
        { id: 'tin', mono: 'TIN', name: S('Metal tin', '金属盒'), desc: S('Premium', '高端'), moq: 1000, fee: 5 }
      ]),
      marketStep()
    ]
  },
  {
    id: 'eyeliner', group: 'color', mono: 'EL',
    name: S('Eyeliner', '眼线'), blurb: S('Liquid, gel, pencil', '液笔 / 胶笔 / 铅笔'),
    sample: 20, moq: 1000, leadBulk: 25,
    steps: [
      {
        id: 'type', type: 'single', name: S('Type', '类型'),
        options: [
          { id: 'liquid', mono: 'LIQ', name: S('Liquid pen', '液笔'), desc: S('Precision flick', '精准上扬') },
          { id: 'gel', mono: 'GEL', name: S('Gel pencil', '胶笔'), desc: S('Soft glide, smudge', '顺滑可晕') },
          { id: 'pot', mono: 'POT', name: S('Gel pot', '眼线膏'), desc: S('Pro brush application', '刷具上妆') },
          { id: 'pencil', mono: 'PCL', name: S('Wooden eyeliner pencil', '木杆铅笔'), desc: S('Classic kohl', '经典眼线') }
        ]
      },
      {
        id: 'effect', type: 'single', name: S('Effect', '效果'),
        options: [
          { id: 'water', mono: 'WP', name: S('Waterproof', '防水'), desc: S('Swim-proof, humidity-proof', '抗汗防水') },
          { id: 'ultra', mono: 'ULT', name: S('Ultra-fine', '极细'), desc: S('0.01 mm tip feel', '0.01mm 笔触') },
          { id: 'long', mono: 'LONG', name: S('16-hour wear', '16 小时持妆'), desc: S('Film former system', '成膜体系') },
          { id: 'smudge', mono: 'SMG', name: S('Smudgeable', '可晕染'), desc: S('Soft smoky line', '烟熏过渡') }
        ]
      },
      {
        id: 'benefit', type: 'multi', name: S('Desired benefits', '功效诉求'),
        options: [
          { id: 'sensitive', mono: 'SNS', name: S('Ophthalmologist tested', '眼科测试'), desc: S('Contact-lens friendly', '隐形眼镜友好') },
          { id: 'growth', mono: 'PEP', name: S('Lash-line care', '睫毛线养护'), desc: S('Peptide, panthenol', '胜肽、泛醇') },
          { id: 'quickdry', mono: 'DRY', name: S('Quick-dry', '速干'), desc: S('3-second set', '3 秒定型') }
        ]
      },
      { id: 'shade', type: 'shade', palette: 'liner', name: S('Shade', '色号') },
      packStep([
        { id: 'pen', mono: '0.5', name: S('Liquid pen 0.5 ml', '液笔 0.5ml'), desc: S('Felt or brush tip', '毛刷/毡头'), moq: 0 },
        { id: 'pencil', mono: '1.2', name: S('Pencil 1.2 g', '铅笔 1.2g'), desc: S('Sharpener or twist', '削或旋出'), moq: 0 },
        { id: 'pot', mono: '3g', name: S('Gel pot 3 g', '眼线膏 3g'), desc: S('With brush', '含刷'), moq: 0 }
      ]),
      marketStep()
    ]
  },
  {
    id: 'mascara', group: 'color', mono: 'MS',
    name: S('Mascara', '睫毛膏'), blurb: S('Length, volume, curl', '纤长 / 浓密 / 卷翘'),
    sample: 20, moq: 1000, leadBulk: 28,
    steps: [
      {
        id: 'effect', type: 'single', name: S('Effect', '效果'),
        options: [
          { id: 'length', mono: 'LEN', name: S('Lengthening', '纤长'), desc: S('Fibre-loaded', '纤维拉长') },
          { id: 'volume', mono: 'VOL', name: S('Volumising', '浓密'), desc: S('Wax-rich build', '高蜡增密') },
          { id: 'curl', mono: 'CRL', name: S('Curling', '卷翘'), desc: S('Lift-hold polymer', '卷翘定型') },
          { id: 'drama', mono: 'DRM', name: S('Dramatic', '浓长双效'), desc: S('Lash-multiplying', '倍增效果') }
        ]
      },
      {
        id: 'formula', type: 'single', name: S('Formula', '配方类型'),
        options: [
          { id: 'water', mono: 'WP', name: S('Waterproof', '防水'), desc: S('Humidity and tears', '抗汗抗泪') },
          { id: 'washable', mono: 'WSH', name: S('Washable', '温水可卸'), desc: S('Easy removal', '易卸除') },
          { id: 'tubing', mono: 'TUB', name: S('Tubing mascara', '管状包裹'), desc: S('Slides off with warm water', '温水成膜脱落') },
          { id: 'care', mono: 'CARE', name: S('Lash care', '养护型'), desc: S('Panthenol, peptides', '泛醇、胜肽') }
        ]
      },
      {
        id: 'brush', type: 'single', name: S('Brush', '刷头'),
        options: [
          { id: 'spiral', mono: 'SPR', name: S('Classic spiral', '经典螺旋'), desc: S('Even coating', '均匀包裹') },
          { id: 'curved', mono: 'CRV', name: S('Curved', '弧形'), desc: S('Lifts outer lashes', '提拉眼尾') },
          { id: 'taper', mono: 'TPR', name: S('Tapered', '锥形'), desc: S('Corner precision', '照顾眼角') },
          { id: 'dual', mono: 'DUAL', name: S('Double-sided', '双面'), desc: S('Volume + definition', '浓密+分明') }
        ]
      },
      { id: 'shade', type: 'shade', palette: 'mascara', name: S('Shade', '颜色') },
      packStep([
        { id: 'tube', mono: '8ml', name: S('Tube 8 ml', '管 8ml'), desc: S('Standard', '标准'), moq: 0 },
        { id: 'mini', mono: '5ml', name: S('Mini 5 ml', '迷你 5ml'), desc: S('Sampling and travel', '试用与便携'), moq: 0 },
        { id: 'metal', mono: 'MTL', name: S('Metal-look tube', '金属感管'), desc: S('Premium shelf appeal', '高端陈列'), moq: 1000, fee: 3 }
      ]),
      marketStep()
    ]
  },
  {
    id: 'brow', group: 'color', mono: 'BR',
    name: S('Brow makeup', '眉笔 / 眉膏'), blurb: S('Pencil, pomade, powder', '眉笔 / 眉膏 / 眉粉'),
    sample: 20, moq: 1000, leadBulk: 25,
    steps: [
      {
        id: 'type', type: 'single', name: S('Type', '类型'),
        options: [
          { id: 'micro', mono: 'MIC', name: S('Micro pencil', '极细眉笔'), desc: S('Hair-like strokes', '根根分明') },
          { id: 'pencil', mono: 'PCL', name: S('Standard pencil', '标准眉笔'), desc: S('Soft, blendable', '柔滑易晕') },
          { id: 'pomade', mono: 'POM', name: S('Pomade / gel', '眉膏'), desc: S('Sculpted definition', '塑形立体') },
          { id: 'powder', mono: 'PWD', name: S('Powder trio', '三色眉粉'), desc: S('Soft natural fill', '柔和填色') }
        ]
      },
      {
        id: 'effect', type: 'single', name: S('Effect', '效果'),
        options: [
          { id: 'natural', mono: 'NAT', name: S('Natural', '自然'), desc: S('Soft, diffused', '雾感') },
          { id: 'define', mono: 'DEF', name: S('Defined', '立体'), desc: S('Sharp architecture', '清晰轮廓') },
          { id: 'water', mono: 'WP', name: S('Waterproof', '防水'), desc: S('Sweat and humidity', '抗汗') },
          { id: 'tint', mono: 'TNT', name: S('Tinted gel', '染眉膏'), desc: S('Lightens and sets', '调浅定型') }
        ]
      },
      {
        id: 'benefit', type: 'multi', name: S('Desired benefits', '功效诉求'),
        options: [
          { id: 'castor', mono: 'CASTOR', name: S('Castor oil', '蓖麻油'), desc: S('Brow conditioning', '滋养眉毛') },
          { id: 'peptide', mono: 'PEP', name: S('Peptide', '胜肽'), desc: S('Brow density support', '支持浓密度') },
          { id: 'spf', mono: 'SPF', name: S('SPF 15', '防晒 SPF15'), desc: S('UV protection', '防晒') }
        ]
      },
      { id: 'shade', type: 'shade', palette: 'brow', name: S('Shade', '色号') },
      packStep([
        { id: 'dual', mono: 'DUAL', name: S('Dual-end + spoolie', '双头带刷'), desc: S('Pencil + brush', '笔 + 刷'), moq: 0 },
        { id: 'slim', mono: 'SLM', name: S('Slim twist pen', '细旋转笔'), desc: S('0.1 g refill', '0.1g 芯'), moq: 0 },
        { id: 'pot', mono: 'POT', name: S('Gel pot', '眉膏罐'), desc: S('3 g with brush', '3g 含刷'), moq: 0 }
      ]),
      marketStep()
    ]
  },

  /* ============ SKINCARE ============ */
  {
    id: 'serum', group: 'skin', mono: 'SR',
    name: S('Serum', '精华'), blurb: S('Actives-led, 30 ml', '活性物主导，30ml'),
    sample: 30, moq: 1000, leadBulk: 30,
    steps: [
      {
        id: 'concern', type: 'single', name: S('Primary Concern', '核心功效'),
        options: [
          { id: 'bright', mono: 'BRT', name: S('Brightening', '美白提亮'), desc: S('Tone, dark spots', '肤色、色斑') },
          { id: 'age', mono: 'AGE', name: S('Anti-Aging', '抗老紧致'), desc: S('Firmness, fine lines', '紧致、细纹') },
          { id: 'barrier', mono: 'BAR', name: S('Barrier Repair', '修护屏障'), desc: S('Sensitivity, redness', '敏感、泛红') },
          { id: 'acne', mono: 'ACN', name: S('Acne & Oil', '控油祛痘'), desc: S('Pores, blemishes', '毛孔、痘肌') },
          { id: 'hydra', mono: 'HYD', name: S('Deep Hydration', '深层保湿'), desc: S('Dehydration', '缺水') },
          { id: 'antiox', mono: 'AOX', name: S('Antioxidant', '抗氧化'), desc: S('Pollution, dullness', '环境压力、暗沉') }
        ]
      },
      {
        id: 'actives', type: 'multi', name: S('Active System', '活性体系'),
        options: [
          { id: 'nia', mono: 'NIA', name: S('Niacinamide 5%', '烟酰胺 5%'), desc: S('Sebum + tone', '控油+提亮') },
          { id: 'vitc', mono: 'VC', name: S('Vitamin C 10%', '维 C 10%'), desc: S('Antioxidant brightening', '抗氧化提亮') },
          { id: 'retinol', mono: 'RET', name: S('Retinol 0.3%', '视黄醇 0.3%'), desc: S('Renewal, lines', '更新、细纹'), note: S('Encapsulated, requires stability testing', '包裹型，需稳定性测试') },
          { id: 'ha', mono: 'HA', name: S('Multi-weight HA', '多重玻尿酸'), desc: S('5 molecular weights', '5 种分子量') },
          { id: 'peptide', mono: 'PEP', name: S('Peptide complex', '胜肽复配'), desc: S('Firmness signalling', '紧致信号') },
          { id: 'ceramide', mono: 'CER', name: S('Ceramide NP', '神经酰胺 NP'), desc: S('Barrier lipids', '屏障脂质') },
          { id: 'cica', mono: 'CICA', name: S('Centella 80%', '积雪草 80%'), desc: S('Calming', '舒缓') },
          { id: 'bha', mono: 'BHA', name: S('Salicylic 2%', '水杨酸 2%'), desc: S('Pore clearing', '疏通毛孔') },
          { id: 'txa', mono: 'TXA', name: S('Tranexamic acid', '传明酸'), desc: S('Melasma support', '色沉护理') }
        ]
      },
      {
        id: 'texture', type: 'single', name: S('Texture', '质地'),
        options: [
          { id: 'water', mono: 'AQUA', name: S('Water-light', '水感'), desc: S('Fast absorbing', '快速吸收') },
          { id: 'emul', mono: 'EML', name: S('Milky emulsion', '精华乳'), desc: S('Light moisture', '轻润') },
          { id: 'gel', mono: 'GEL', name: S('Gel', '凝胶'), desc: S('Oil-free', '无油') },
          { id: 'oil', mono: 'OIL', name: S('Oil serum', '精华油'), desc: S('Dry-skin ritual', '干皮护理') }
        ]
      },
      {
        id: 'benefit', type: 'multi', name: S('Supporting Claims', '辅助诉求'),
        options: [
          { id: 'fragrance', mono: 'FF', name: S('Fragrance-free', '无香精'), desc: S('Sensitive skin', '敏感肌') },
          { id: 'vegan', mono: 'VGN', name: S('Vegan', '纯素'), desc: S('No animal derivatives', '无动物来源') },
          { id: 'clean', mono: 'CLN', name: S('Clean formulation', '纯净配方'), desc: S('No parabens, no silicones', '无尼泊金、无硅油') },
          { id: 'clinical', mono: 'CLN2', name: S('Clinical testing', '临床测试'), desc: S('4-week efficacy panel', '4 周功效测评'), fee: 120, lead: 14 }
        ]
      },
      packStep([
        { id: 'dropper', mono: 'DRP', name: S('Dropper 30 ml', '滴管瓶 30ml'), desc: S('Standard serum', '标准精华'), moq: 0 },
        { id: 'airless', mono: 'AIR', name: S('Airless 30 ml', '真空瓶 30ml'), desc: S('For retinol / VC', '视黄醇/维 C'), moq: 500, fee: 5 },
        { id: 'ampoule', mono: 'AMP', name: S('Ampoule', '安瓶'), desc: S('Single-dose', '单次剂量'), moq: 1000, fee: 8 }
      ]),
      marketStep()
    ]
  },
  {
    id: 'cream', group: 'skin', mono: 'CR',
    name: S('Cream & Lotion', '面霜 / 乳液'), blurb: S('Light to rich textures', '从轻薄到丰润'),
    sample: 25, moq: 1000, leadBulk: 30,
    steps: [
      {
        id: 'texture', type: 'single', name: S('Texture', '质地'),
        options: [
          { id: 'lotion', mono: 'LTN', name: S('Light lotion', '轻薄乳液'), desc: S('Oily and humid climates', '油皮、湿热气候') },
          { id: 'gel', mono: 'GEL', name: S('Gel cream', '凝霜'), desc: S('Water-fresh', '水感清透') },
          { id: 'cream', mono: 'CRM', name: S('Classic cream', '经典霜'), desc: S('Balanced', '均衡滋润') },
          { id: 'rich', mono: 'RICH', name: S('Rich balm', '丰润霜'), desc: S('Dry and cold climates', '干皮、干冷气候') }
        ]
      },
      {
        id: 'benefit', type: 'single', name: S('Primary Function', '核心功效'),
        options: [
          { id: 'hydra', mono: 'HYD', name: S('Hydration', '保湿'), desc: S('Moisture retention', '锁水保湿') },
          { id: 'age', mono: 'AGE', name: S('Anti-Aging', '抗老'), desc: S('Firmness and lines', '紧致淡纹') },
          { id: 'barrier', mono: 'BAR', name: S('Barrier Repair', '修护'), desc: S('Ceramides, panthenol', '神经酰胺、泛醇') },
          { id: 'bright', mono: 'BRT', name: S('Brightening', '提亮'), desc: S('Niacinamide, liquorice', '烟酰胺、光果甘草') },
          { id: 'soothe', mono: 'SOT', name: S('Soothing', '舒缓'), desc: S('For reactive skin', '敏感肌') }
        ]
      },
      {
        id: 'actives', type: 'multi', name: S('Actives', '活性物'),
        options: [
          { id: 'ha', mono: 'HA', name: S('Hyaluronic', '玻尿酸'), desc: S('Multi-weight', '多重分子量') },
          { id: 'squalane', mono: 'SQ', name: S('Squalane', '角鲨烷'), desc: S('Biomimetic emollient', '仿生润肤') },
          { id: 'ceramide', mono: 'CER', name: S('Ceramide', '神经酰胺'), desc: S('Barrier lipids', '屏障脂质') },
          { id: 'peptide', mono: 'PEP', name: S('Peptides', '胜肽'), desc: S('Firmness', '紧致') },
          { id: 'retinol', mono: 'RET', name: S('Retinol', '视黄醇'), desc: S('Night renewal', '夜间更新') },
          { id: 'vitc', mono: 'VC', name: S('Vitamin C', '维 C'), desc: S('Brightening', '提亮') },
          { id: 'spf', mono: 'SPF', name: S('SPF 30', '防晒 SPF30'), desc: S('Day cream', '日霜') }
        ]
      },
      packStep([
        { id: 'jar', mono: 'JAR', name: S('Jar 50 g', '罐装 50g'), desc: S('Classic cream', '经典面霜'), moq: 0 },
        { id: 'tube', mono: 'TBE', name: S('Tube 50 ml', '软管 50ml'), desc: S('Hygienic', '卫生便携'), moq: 0 },
        { id: 'airless', mono: 'AIR', name: S('Airless 50 ml', '真空瓶 50ml'), desc: S('Actives protection', '保护活性'), moq: 500, fee: 6 }
      ]),
      marketStep()
    ]
  },
  {
    id: 'mask', group: 'skin', mono: 'MK',
    name: S('Mask', '面膜'), blurb: S('Sheet, wash-off, clay', '贴片 / 涂抹 / 泥膜'),
    sample: 25, moq: 1000, leadBulk: 30,
    steps: [
      {
        id: 'form', type: 'single', name: S('Format', '形态'),
        options: [
          { id: 'sheet', mono: 'SHT', name: S('Sheet mask', '贴片面膜'), desc: S('Single-use sachet', '单片包装') },
          { id: 'washoff', mono: 'WSH', name: S('Wash-off', '水洗面膜'), desc: S('Jar or tube', '罐装/管装') },
          { id: 'clay', mono: 'CLY', name: S('Clay mask', '泥膜'), desc: S('Pore purification', '清洁毛孔') },
          { id: 'sleep', mono: 'SLP', name: S('Sleeping mask', '睡眠面膜'), desc: S('Overnight gel', '夜间凝胶') },
          { id: 'peel', mono: 'PEL', name: S('Peel-off', '撕拉面膜'), desc: S('Lifting film', '成膜提拉') }
        ]
      },
      {
        id: 'benefit', type: 'single', name: S('Function', '功效'),
        options: [
          { id: 'hydra', mono: 'HYD', name: S('Hydrating', '补水'), desc: S('Immediate plumpness', '即时充盈') },
          { id: 'clear', mono: 'CLR', name: S('Clarifying', '清洁'), desc: S('Oil and pores', '控油净肤') },
          { id: 'bright', mono: 'BRT', name: S('Brightening', '提亮'), desc: S('Dullness', '改善暗沉') },
          { id: 'calm', mono: 'CALM', name: S('Calming', '舒缓'), desc: S('Redness relief', '缓解泛红') },
          { id: 'age', mono: 'AGE', name: S('Firming', '紧致'), desc: S('Elasticity', '弹性') }
        ]
      },
      {
        id: 'actives', type: 'multi', name: S('Actives', '活性物'),
        options: [
          { id: 'ha', mono: 'HA', name: S('Hyaluronic', '玻尿酸'), desc: S('Deep hydration', '深层补水') },
          { id: 'cica', mono: 'CICA', name: S('Centella', '积雪草'), desc: S('Soothing', '舒缓') },
          { id: 'niacinamide', mono: 'NIA', name: S('Niacinamide', '烟酰胺'), desc: S('Brightening', '提亮') },
          { id: 'kaolin', mono: 'KAO', name: S('Kaolin clay', '高岭土'), desc: S('Oil absorption', '吸油') },
          { id: 'enzyme', mono: 'ENZ', name: S('Papaya enzyme', '木瓜酶'), desc: S('Gentle exfoliation', '温和去角质') },
          { id: 'collagen', mono: 'COL', name: S('Collagen', '胶原'), desc: S('Film-forming', '成膜') }
        ]
      },
      packStep([
        { id: 'sachet', mono: '25g', name: S('Single sachet 25 g', '单片 25g'), desc: S('Sheet mask', '贴片'), moq: 0 },
        { id: 'jar', mono: 'JAR', name: S('Jar 100 g', '罐装 100g'), desc: S('Wash-off / clay', '水洗/泥膜'), moq: 0 },
        { id: 'tube', mono: 'TBE', name: S('Tube 75 ml', '软管 75ml'), desc: S('Gel mask', '凝胶膜') },
        { id: 'multipack', mono: 'SET', name: S('5-sheet box', '5 片礼盒'), desc: S('Retail set', '零售套装'), moq: 1000, fee: 3 }
      ]),
      marketStep()
    ]
  },
  {
    id: 'cleanser', group: 'skin', mono: 'CL',
    name: S('Cleanser', '洁面'), blurb: S('Amino acid, APG, soap', '氨基酸 / APG / 皂基'),
    sample: 20, moq: 1000, leadBulk: 25,
    steps: [
      {
        id: 'surfactant', type: 'single', name: S('Surfactant System', '表活体系'),
        options: [
          { id: 'amino', mono: 'AA', name: S('Amino acid', '氨基酸'), desc: S('Gentle, low-strip', '温和不紧绷') },
          { id: 'apg', mono: 'APG', name: S('APG', 'APG 糖苷'), desc: S('Ultra-mild, foaming', '极温和起泡') },
          { id: 'soap', mono: 'SOAP', name: S('Soap-based', '皂基'), desc: S('Deep clean, crisp', '清爽深洁') },
          { id: 'hybrid', mono: 'HYB', name: S('Amino + soap', '氨基酸复配皂基'), desc: S('Balance of clean and comfort', '清洁与温和平衡') }
        ]
      },
      {
        id: 'form', type: 'single', name: S('Format', '质地'),
        options: [
          { id: 'foam', mono: 'FM', name: S('Foaming gel', '泡沫洁面'), desc: S('Daily', '日常') },
          { id: 'cream', mono: 'CRM', name: S('Cleansing cream', '洁面乳'), desc: S('Dry skin', '干皮') },
          { id: 'powder', mono: 'PWD', name: S('Cleansing powder', '洁颜粉'), desc: S('Travel, enzyme', '便携、酵素') },
          { id: 'jelly', mono: 'JLY', name: S('Jelly wash', '啫喱'), desc: S('Fresh feel', '清爽') }
        ]
      },
      {
        id: 'benefit', type: 'multi', name: S('Desired benefits', '功效诉求'),
        options: [
          { id: 'hydra', mono: 'HYD', name: S('Moisture retention', '保湿不紧绷'), desc: S('Glycerin, betaine', '甘油、甜菜碱') },
          { id: 'oil', mono: 'OIL', name: S('Oil control', '控油'), desc: S('Zinc PCA', 'PCA 锌') },
          { id: 'acne', mono: 'ACN', name: S('Acne care', '痘肌'), desc: S('Salicylic 0.5–2%', '水杨酸 0.5–2%') },
          { id: 'soothe', mono: 'CICA', name: S('Soothing', '舒缓'), desc: S('Centella, allantoin', '积雪草、尿囊素') },
          { id: 'makeup', mono: '2IN1', name: S('Makeup removal', '卸妆二合一'), desc: S('Mild emulsifier boost', '温和乳化增强') }
        ]
      },
      packStep([
        { id: 'pump', mono: '150', name: S('Pump 150 ml', '泵瓶 150ml'), desc: S('Standard', '标准'), moq: 0 },
        { id: 'tube', mono: 'TBE', name: S('Tube 120 ml', '软管 120ml'), desc: S('Travel-friendly', '便携'), moq: 0 },
        { id: 'foamer', mono: 'FMR', name: S('Foamer bottle', '起泡瓶'), desc: S('Instant foam', '即出泡沫'), moq: 1000, fee: 2 }
      ]),
      marketStep()
    ]
  },
  {
    id: 'cleansing', group: 'skin', mono: 'CG',
    name: S('Makeup Remover', '卸妆'), blurb: S('Oil, balm, water, milk', '油 / 膏 / 水 / 乳'),
    sample: 20, moq: 1000, leadBulk: 25,
    steps: [
      {
        id: 'form', type: 'single', name: S('Format', '形态'),
        options: [
          { id: 'oil', mono: 'OIL', name: S('Cleansing oil', '卸妆油'), desc: S('Dissolves waterproof makeup', '溶解防水彩妆') },
          { id: 'balm', mono: 'BLM', name: S('Cleansing balm', '卸妆膏'), desc: S('Melts to oil', '遇肤化油') },
          { id: 'water', mono: 'WTR', name: S('Micellar water', '卸妆水'), desc: S('No-rinse', '免洗') },
          { id: 'milk', mono: 'MLK', name: S('Cleansing milk', '卸妆乳'), desc: S('Gentle for dry skin', '温和干皮') }
        ]
      },
      {
        id: 'performance', type: 'single', name: S('Performance', '性能取向'),
        options: [
          { id: 'speed', mono: 'SPD', name: S('Fast emulsify', '快速乳化'), desc: S('Rinses clean', '一冲即净') },
          { id: 'eyes', mono: 'EYE', name: S('Eye-safe', '眼唇可用'), desc: S('No blurring', '不糊眼') },
          { id: 'heavy', mono: 'HVY', name: S('Heavy makeup', '浓妆'), desc: S('Long-wear and waterproof', '持久与防水彩妆') },
          { id: 'sensitive', mono: 'SNS', name: S('Sensitive skin', '敏感肌'), desc: S('Fragrance-free', '无香精') }
        ]
      },
      {
        id: 'benefit', type: 'multi', name: S('Desired benefits', '功效诉求'),
        options: [
          { id: 'hydra', mono: 'HYD', name: S('No tightness', '不紧绷'), desc: S('Glycerin, squalane', '甘油、角鲨烷') },
          { id: 'soothe', mono: 'CICA', name: S('Soothing', '舒缓'), desc: S('Centella', '积雪草') },
          { id: 'antiox', mono: 'AOX', name: S('Antioxidant', '抗氧化'), desc: S('Vitamin E', '维 E') },
          { id: 'pores', mono: 'POR', name: S('Pore care', '毛孔护理'), desc: S('Mild BHA', '温和水杨酸') }
        ]
      },
      packStep([
        { id: 'pump', mono: '200', name: S('Pump 200 ml', '泵瓶 200ml'), desc: S('Oil / water', '油/水'), moq: 0 },
        { id: 'jar', mono: '100', name: S('Jar 100 g', '罐装 100g'), desc: S('Balm', '卸妆膏'), moq: 0 },
        { id: 'tube', mono: 'TBE', name: S('Tube 150 ml', '软管 150ml'), desc: S('Milk / gel', '乳/啫喱'), moq: 0 }
      ]),
      marketStep()
    ]
  }
];

/* ==========================================================================
   State
   ========================================================================== */
const previousPalettes={};
for(const c of CATS){
 const g=Tint21.groups(c.id==='foundation-stick'?'foundation':c.id==='cleansing'?'cleanser':c.id,'brief');
 if(g.shade){
  const old=c.steps.find(x=>x.type==='shade');previousPalettes[c.id]=old?PALETTES[old.palette]:[];
  PALETTES['new-'+c.id]=g.shade.map(o=>['#'+o.hex,o.code+' '+o.en,o.code+' '+o.zh]);
  c.steps=c.steps.filter(x=>x.type!=='shade');c.steps.unshift({id:'shade',type:'shade',palette:'new-'+c.id,name:S('Shade references','定制色号')});
 }
 let goal=c.steps.find(s=>s.id==='benefit');
 if(!goal){goal={id:'benefit',type:'multi',options:[]};c.steps.push(goal);}
 goal.name=S('Performance goals','功效诉求');goal.type='multi';
 for(const o of g.goals||[])if(!goal.options.some(x=>x.name.en.toLowerCase()===o.en.toLowerCase()||x.name.zh===o.zh))goal.options.push({id:'target'+o.id,mono:'P'+o.id,name:S(o.en,o.zh),desc:S('Verify on sample','实样验证')});
}
const STORE_KEY = 'vh_formula_v1';
let state = { cat: 'foundation', picks: {}, contact: {} };
try {
  const raw = localStorage.getItem(STORE_KEY);
  if (raw) {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') state = Object.assign(state, parsed);
  }
} catch (e) { /* storage unavailable — continue */ }
const lang = 'en';
if (!CATS.some(c => c.id === state.cat)) state.cat = 'foundation';
if (!state.picks) state.picks = {};
// Migrate saved swatches by code, preserving existing projects.
const old23={"e9bdbd": "f1bbc7", "dc9898": "d98694", "ca8a79": "d69a88", "ae7164": "a6525d", "b67377": "c57a88", "ab6376": "a15d80", "e2628e": "ec598a", "f1a382": "fba186", "e97a66": "f57168", "d45a39": "e95840", "b55039": "bd5846", "a73f34": "ab393d", "cb1e34": "d11438", "a21839": "b60f42", "92284b": "9d2457", "702d4b": "742451", "6c1c33": "741f3b", "915a4b": "a16153", "633b36": "643934", "f9e8dc": "fae8db", "f5e2cb": "f8e3cd", "f4d9b5": "f6dcb9", "f4d7cf": "f6d9ce", "f1d4ae": "f4d4af", "ebcdb5": "efcbb2", "e9c4ad": "e8c2a4", "e3c399": "e8bf90", "ddbf97": "dcb990", "deb399": "e2b09b", "d5ac8b": "d9ad8c", "d3a572": "d6a16d", "c59e72": "c8a275", "c59471": "c99371", "ba8860": "bf865d", "b07d60": "b47d60", "a97950": "af7448", "996945": "995b3b", "916545": "8f6344", "835342": "854a3f", "714832": "734430", "5f392f": "62372d", "492f24": "4b2b23", "36201d": "361f1d"};
for(const c of CATS){
 const k=c.id+':shade';const convert=id=>old23[id]||id;
 if(state.picks[k]&&!state.pigment23)state.picks[k]=Array.isArray(state.picks[k])?state.picks[k].map(convert):convert(state.picks[k]);
 const pal=PALETTES['new-'+c.id],saved=state.picks[c.id+':shade'];if(!pal||!saved)continue;
 for(const ref of previousPalettes[c.id]||[])if([saved].flat().includes(ref[0].slice(1).toLowerCase())&&!pal.some(r=>r[0]===ref[0]))pal.push(ref);
}
state.pigment23=true;
if (!state.contact) state.contact = {};

// deep link: /customize/?cat=lipstick
try {
  const q = new URLSearchParams(location.search);
  const qc = q.get('cat');
  if (qc && CATS.some(c => c.id === qc)) state.cat = qc;
} catch (e) { /* ignore */ }

const $ = (sel, root) => (root || document).querySelector(sel);
const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
const cat = () => CATS.find(c => c.id === state.cat) || CATS[0];
const pickKey = (stepId) => state.cat + ':' + stepId;
const esc = (s) => String(s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));

function save() {
  state.lang = lang;
  try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
}

/* ==========================================================================
   Render — category rail
   ========================================================================== */
const GROUPS = [
  ['base', 'groupBase'],
  ['color', 'groupColor'],
  ['skin', 'groupSkin']
];

function renderRail() {
  const rail = $('#rail');
  if (!rail) return;
  rail.innerHTML = GROUPS.map(([gid, labelKey]) => {
    const items = CATS.filter(c => c.group === gid);
    return `
      <div class="rail-group">
        <p class="rail-label">${esc(UI[lang][labelKey])}</p>
        <div class="rail-list">
          ${items.map(c => `
            <button class="rail-item${c.id === state.cat ? ' is-active' : ''}" data-cat="${c.id}" type="button">
              <span class="rail-mono">${esc(c.mono)}</span>
              <span class="rail-text">
                <span class="rail-name">${esc(L(c.name))}</span>
                <span class="rail-blurb">${esc(L(c.blurb))}</span>
              </span>
            </button>`).join('')}
        </div>
      </div>`;
  }).join('');
  $$('.rail-item', rail).forEach(btn => {
    btn.addEventListener('click', () => selectCat(btn.dataset.cat));
  });
}

function selectCat(id) {
  if (state.cat === id) return;
  state.cat = id;
  save();
  renderRail();
  renderStage();
  renderBrief();
  const stage = $('#stage');
  if (stage && window.matchMedia('(max-width:1080px)').matches) {
    stage.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

/* ==========================================================================
   Render — stage (steps)
   ========================================================================== */
function renderStage() {
  const stage = $('#stage');
  if (!stage) return;
  const c = cat();
  const lab=document.getElementById('lab');if(lab.dataset.slug!==c.id)lab.querySelectorAll('[data-part23]').forEach(i=>i.checked=false);lab.dataset.slug=c.id;lab.dataset.locale=lang;
  const singleSteps = c.steps.filter(s => s.type === 'single' || s.type === 'shade');

  stage.innerHTML = `
    <header class="spotlight" data-group="${esc(c.group)}">
      <div class="spot-orb"><span>${esc(c.mono)}</span></div>
      <div class="spot-copy">
        <p class="kicker">${esc(UI[lang].navLab)} · ${esc(UI[lang][c.group === 'base' ? 'groupBase' : c.group === 'color' ? 'groupColor' : 'groupSkin'])}</p>
        <h2 class="stage-title">${esc(L(c.name))}</h2>
        <p class="stage-sub">${esc(L(c.blurb))}</p>
      </div>
      <div class="stage-meta">
        <span class="chip">${esc(UI[lang].moq)} ${c.moq == null ? 'by quote' : 'from ' + minimumText(c, c.moq)}</span>
        <span class="chip">${esc(UI[lang].sampleFee)}: ${esc(UI[lang].deductible)}</span>
        <span class="chip">${timingText(c.leadBulk)}</span>
      </div>
    </header>
    <div class="steps">
      ${c.steps.map((step, i) => renderStep(step, i, singleSteps)).join('')}
    </div>`;

  $$('.opt', stage).forEach(btn => {
    btn.addEventListener('click', () => toggle(btn.dataset.step, btn.dataset.id, btn.dataset.type));
  });
  $$('.swatch', stage).forEach(btn => {
    btn.addEventListener('click', () => toggle(btn.dataset.step, btn.dataset.id, 'shade'));
  });
}

function renderStep(step, i, singleSteps) {
  const key = pickKey(step.id);
  const picked = state.picks[key];
  const num = String(i + 1).padStart(2, '0');
  const hint = step.type === 'multi' ? UI[lang].multi : step.type === 'shade' ? UI[lang].shade : UI[lang].single;

  let body = '';
  if (step.type === 'shade') {
    const pal = PALETTES[step.palette] || PALETTES.skin;
    body = `<div class="swatch-grid">${pal.map(([hex, en, zh]) => {
      const id = hex.replace('#', '').toLowerCase();
      const on = Array.isArray(picked)?picked.includes(id):picked===id;
      const nm = lang === 'zh' ? zh : en;
      return `<button class="swatch${on ? ' is-on' : ''}" data-step="${step.id}" data-id="${id}" type="button"
                title="${esc(nm)}" aria-pressed="${on}" style="--sw:${hex}">
                <span class="swatch-dot"></span>
                <span class="swatch-name">${esc(nm)}</span>
              </button>`;
    }).join('')}</div>`;
  } else {
    body = `<div class="opt-grid">${step.options.map(o => {
      const on = step.type === 'multi'
        ? (Array.isArray(picked)?picked.includes(o.id):picked===o.id)
        : picked === o.id;
      return `<button class="opt${on ? ' is-on' : ''}" data-step="${step.id}" data-id="${o.id}" data-type="${step.type}"
                type="button" aria-pressed="${on}">
                <span class="opt-mono">${esc(o.mono || o.id.slice(0, 3).toUpperCase())}</span>
                <span class="opt-body">
                  <span class="opt-name">${esc(L(o.name))}</span>
                  <span class="opt-desc">${esc(L(o.desc))}</span>
                </span>
                <span class="opt-tick" aria-hidden="true">✓</span>
              </button>`;
    }).join('')}</div>`;
  }

  return `
    <section class="step" aria-labelledby="step-${step.id}">
      <div class="step-head">
        <span class="step-no">${num}</span>
        <h3 id="step-${step.id}" class="step-title">${esc(L(step.name))}</h3>
        <span class="step-hint">${esc(hint)}</span>
      </div>
      ${body}
    </section>`;
}

function toggle(stepId, optId, type) {
  const key = pickKey(stepId);
  if (type === 'multi'||type==='shade') {
    const arr = Array.isArray(state.picks[key]) ? state.picks[key].slice() : state.picks[key]?[state.picks[key]]:[];
    const at = arr.indexOf(optId);
    if (at >= 0) arr.splice(at, 1); else arr.push(optId);
    state.picks[key] = arr;
  } else {
    state.picks[key] = state.picks[key] === optId ? null : optId;
  }
  save();
  // lightweight re-render of the touched group only
  const stage = $('#stage');
  const btn = stage && stage.querySelector(`[data-step="${stepId}"][data-id="${optId}"]`);
  const section = btn && btn.closest('.step');
  if (section) {
    const step = cat().steps.find(s => s.id === stepId);
    const i = cat().steps.indexOf(step);
    const tmp = document.createElement('div');
    tmp.innerHTML = renderStep(step, i, []);
    section.replaceWith(tmp.firstElementChild);
    const fresh = stage.querySelector(`.step[aria-labelledby="step-${stepId}"]`);
    if (fresh) {
      fresh.querySelectorAll('.opt').forEach(b => b.addEventListener('click', () => toggle(b.dataset.step, b.dataset.id, b.dataset.type)));
      fresh.querySelectorAll('.swatch').forEach(b => b.addEventListener('click', () => toggle(b.dataset.step, b.dataset.id, 'shade')));
    }
  }
  renderBrief();
}

/* ==========================================================================
   Brief computation
   ========================================================================== */
function selectedOptions(c) {
  const rows = [];
  c.steps.forEach(step => {
    const key = pickKey(step.id);
    const picked = state.picks[key];
    if (!picked || (Array.isArray(picked) && !picked.length)) return;

    if (step.type === 'shade') {
      const pal = PALETTES[step.palette] || PALETTES.skin;
      const ids=Array.isArray(picked)?picked:[picked];
      const entries=pal.filter(e=>ids.includes(e[0].slice(1).toLowerCase()));
      if(entries.length)rows.push({step,ids,label:L(step.name),values:entries.map(e=>lang==='zh'?e[2]:e[1]),hex:entries[0][0],notes:[]});
      return;
    }

    const ids = Array.isArray(picked) ? picked : [picked];
    const opts = ids.map(id => step.options.find(o => o.id === id)).filter(Boolean);
    if (!opts.length) return;
    rows.push({
      step, ids,
      label: L(step.name),
      values: opts.map(o => L(o.name)),
      notes: opts.map(o => L(o.note)).filter(Boolean)
    });
  });
  return rows;
}

function minimumText(c, amount) {
  return amount == null ? 'By quote' : amount.toLocaleString() + ' ' + esc(moqUnit(c));
}
function timingText(days) {
  return days == null ? 'By quote' : days + ' ' + esc(UI[lang].days);
}
function moqUnit(c) {
  if (['foundation','lipstick'].includes(c.id)) return lang === 'zh' ? '件/色' : 'pcs per shade';
  if (c.id === 'eyeshadow') return lang === 'zh' ? '盘' : 'palettes';
  return UI[lang].unit;
}
function totals(c) {
  let moq = c.moq, fee = c.sample, lead = c.leadBulk;
  if (moq == null) return { moq, fee, lead };
  if (c.id === 'brow' && ['micro', 'pencil'].includes(state.picks[pickKey('type')])) moq = 1000;
  c.steps.forEach(step => {
    const picked = state.picks[pickKey(step.id)];
    if (!picked || step.type === 'shade') return;
    const ids = Array.isArray(picked) ? picked : [picked];
    ids.forEach(id => {
      const o = step.options.find(x => x.id === id);
      if (!o) return;
      moq = c.moq;
      fee += o.fee || 0;
      lead += o.lead || 0;
    });
  });
  return { moq, fee, lead };
}

function completion(c) {
  const req = c.steps.filter(s => s.type === 'single' || s.type === 'shade');
  const done = req.filter(s => {
    const v = state.picks[pickKey(s.id)];
    return v && (!Array.isArray(v) || v.length);
  }).length;
  return { done, total: req.length, pct: Math.round((done / Math.max(req.length, 1)) * 100) };
}

function briefData() {
  const c = cat();
  const rows = selectedOptions(c);
  const t = totals(c);
  const notes = [];
  rows.forEach(r => r.notes.forEach(n => { if (n && !notes.includes(n)) notes.push(n); }));
  return { c, rows, t, notes, comp: completion(c) };
}

/* ==========================================================================
   Render — brief card
   ========================================================================== */
function renderBrief() {
  const box = $('#briefBody');
  if (!box) return;
  const { c, rows, t, notes, comp } = briefData();

  const rowsHtml = rows.length
    ? rows.map(r => `
        <div class="brow">
          <dt>${esc(r.label)}</dt>
          <dd>${r.hex ? `<i class="brow-dot" style="--c:${r.hex}"></i>` : ''}${esc(r.values.join(' · '))}</dd>
        </div>`).join('')
    : `<p class="brief-empty">${esc(UI[lang].briefEmpty)}</p>`;

  box.innerHTML = `
    <div class="brief-cat">
      <span class="brief-mono">${esc(c.mono)}</span>
      <div>
        <p class="brief-name">${esc(L(c.name))}</p>
        <p class="brief-sub">${esc(L(c.blurb))}</p>
      </div>
    </div>

    <div class="meter" role="progressbar" aria-valuenow="${comp.pct}" aria-valuemin="0" aria-valuemax="100">
      <span class="meter-fill" style="width:${comp.pct}%"></span>
    </div>
    <p class="meter-label"><span>${comp.pct}% ${esc(UI[lang].completion)}</span><span>${comp.done}/${comp.total}</span></p>

    <dl class="brows">${rowsHtml}</dl>

    ${notes.length ? `
      <details class="notes" ${rows.length && comp.pct === 100 ? 'open' : ''}>
        <summary>${esc(UI[lang].notesTitle)} <span>${notes.length}</span></summary>
        <ul>${notes.slice(0, 9).map(n => `<li>${esc(n)}</li>`).join('')}</ul>
      </details>` : ''}

    <div class="figures">
      <div class="fig">
        <span class="fig-k">${esc(UI[lang].moq)}${t.moq > c.moq ? (lang === 'zh' ? '（已选配置）' : ' · selected options') : ''}</span>
        <span class="fig-v">${minimumText(c, t.moq)}</span>
      </div>
      <div class="fig">
        <span class="fig-k">${esc(UI[lang].sampleFee)}</span>
        <span class="fig-v"><small>${esc(UI[lang].deductible)}</small></span>
      </div>
      <div class="fig">
        <span class="fig-k">${esc(UI[lang].leadTime)}</span>
        <span class="fig-v">${timingText(t.lead)}</span>
      </div>
    </div>
    <p class="pricing">${esc(UI[lang].pricing)}</p>
    <div class="print-contact" id="printContact"></div>`;

  fillPrintContact();

  const cForm = $('#contactForm');
  if (cForm) {
    cForm.classList.remove('is-hidden');
    fillContact();
  }
}

function fillPrintContact() {
  const box = document.getElementById('printContact');
  if (!box) return;
  const ct = state.contact || {};
  const rows = [];
  if (ct.name) rows.push(`<b>${esc(ct.name)}</b>`);
  if (ct.brand) rows.push(esc(ct.brand));
  if (ct.email) rows.push(esc(ct.email));
  if (ct.whatsapp) rows.push(esc(ct.whatsapp));
  if (ct.notes) rows.push(esc(ct.notes));
  box.innerHTML = rows.length ? `<p>${rows.join(' · ')}</p>` : '';
}

function fillContact() {
  ['name', 'email', 'whatsapp', 'brand', 'notes'].forEach(k => {
    const el = document.getElementById('c_' + k);
    if (el && state.contact[k] != null) el.value = state.contact[k];
  });
}

/* ==========================================================================
   Contact / export
   ========================================================================== */
function readContact() {
  ['name', 'email', 'whatsapp', 'brand', 'notes'].forEach(k => {
    const el = document.getElementById('c_' + k);
    if (el) state.contact[k] = el.value.trim();
  });
  save();
}

function scope23(){const parts=[...document.querySelectorAll('.q23 input:checked')].map(i=>i.dataset.part23).join(', ');return parts?'Price separately: '+parts:'';}
function buildText() {
  const { c, rows, t, notes } = briefData();
  const ct = state.contact;
  const L1 = (en, zh) => (lang === 'zh' ? zh : en);
  const lines = [];
  lines.push(`*${L1(UI.en.msgTitle, UI.zh.msgTitle)} — VANYA HEART*`);
  lines.push('');
  lines.push(`${L1(UI.en.msgCategory, UI.zh.msgCategory)}: ${L(c.name)}`);
  rows.forEach(r => lines.push(`${r.label}: ${r.values.join(', ')}`));
  lines.push('');
  if(scope23())lines.push(scope23());
  lines.push(`${UI[lang].moq}: ${t.moq == null ? 'By quote' : t.moq + ' ' + moqUnit(c)}`);
  lines.push(`${UI[lang].sampleFee}: ${UI[lang].deductible}`);
  lines.push(`${UI[lang].leadTime}: ${timingText(t.lead)}`);
  if (notes.length) {
    lines.push('');
    lines.push(L1('Formulation notes', '配方要点') + ':');
    notes.slice(0, 9).forEach(n => lines.push(`- ${n}`));
  }
  lines.push('');
  lines.push(`${UI[lang].msgContact}:`);
  if (ct.name) lines.push(`Name: ${ct.name}`);
  if (ct.brand) lines.push(`Brand: ${ct.brand}`);
  if (ct.email) lines.push(`Email: ${ct.email}`);
  if (ct.whatsapp) lines.push(`WhatsApp: ${ct.whatsapp}`);
  if (ct.notes) lines.push(`Notes: ${ct.notes}`);
  lines.push('');
  lines.push(UI[lang].msgNote);
  return lines.join('\n');
}

let sending22=false,last22='',id22='',received22='';
async function submit22(e){
 e.preventDefault();if(sending22)return;
 const form=e.currentTarget,info=$('#lab-status22'),button=$('#btnSend'),zh=lang==='zh';
 const say=(en,cn)=>{info.textContent=zh?cn:en;info.focus()};
 readContact();const {c,rows}=briefData(),ct=state.contact;
 if(!rows.length)return say('Select at least one preference first.','请先选择至少一项定制偏好。');
 if(!ct.name||!/^\S+@[^\s@]+\.[^\s@]{2,}$/.test(ct.email))return say('Enter your name and business email.','请填写姓名和企业邮箱。');
 if(ct.whatsapp&&(!/^\+?[\d ().-]+$/.test(ct.whatsapp)||!/^\d{7,15}$/.test(ct.whatsapp.replace(/\D/g,''))))return say('Check your WhatsApp number or leave it empty.','请检查 WhatsApp 号码或留空。');
 const brief=[...rows.map(r=>r.label+': '+r.values.join(', ')),scope23()].filter(Boolean).join('\n');
 const data={...ct,partial:false,product:c.name.en,brief,brief_email:1,source:'vanyaheart.com / design / Formula Atelier'};
 const sig=JSON.stringify(data);
 if(last22!==sig){id22=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');last22=sig;received22='';}
 if(received22)return say('Already received · '+received22,'已收到 · '+received22);
 const stop=new AbortController(),timer=setTimeout(()=>stop.abort(),15000);
 sending22=true;button.disabled=true;info.textContent=zh?'正在提交…':'Sending…';
 try{
  const res=await fetch('https://vanyaheart.com/api/inquiry',{method:'POST',credentials:'omit',referrerPolicy:'origin',signal:stop.signal,headers:{'Content-Type':'application/json'},body:JSON.stringify({...data,inquiry_id:id22,attribution:window.vhMeasure?.data()})});
  const ack=await res.json();if(!res.ok||!ack.success||ack.receipt!==id22.slice(-10))throw Error('not confirmed');
  received22=ack.receipt;say('Request received · '+received22+' · '+data.product,'需求已收到 · '+received22+' · '+c.name.zh);
  try{if(ack.confirmed===true)window.vhMeasure?.confirmed(id22)}catch{}
 }catch{say('Not confirmed. Your selections remain here. Retry or use WhatsApp.','未能确认，选项已保留。请重试或改用 WhatsApp。');}
 finally{clearTimeout(timer);sending22=false;button.disabled=false;}
}

function sendWhatsApp() {
  readContact();
  const { c } = briefData();
  if (!state.contact.name || (!state.contact.email && !state.contact.whatsapp)) {
    toast(UI[lang].required);
    return;
  }
  const msg = encodeURIComponent(buildText());
  try { window.vhMeasure?.chat(); } catch {}
  window.open(`https://wa.me/8613149392728?text=${msg}`, '_blank', 'noopener');
  toast(UI[lang].sent);
}

async function copyBrief() {
  readContact();
  const text = buildText();
  try {
    await navigator.clipboard.writeText(text);
  } catch (e) {
    const ta = document.createElement('textarea');
    ta.value = text; document.body.appendChild(ta); ta.select();
    document.execCommand('copy'); ta.remove();
  }
  toast(UI[lang].copied);
}

function downloadJSON() {
  readContact();
  const { c, rows, t, notes } = briefData();
  const payload = {
    generatedAt: new Date().toISOString(),
    category: c.id,
    categoryName: L(c.name),
    selections: rows.map(r => ({ step: r.step.id, values: r.values })),
    moq: t.moq,
    quoteScope: scope23(),
    bulkLeadTimeDays: t.lead,
    formulationNotes: notes,
    contact: state.contact
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `vanyaheart-brief-${c.id}-${Date.now()}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

function resetAll() {
  state.picks = {};
  state.contact = {};
  save();
  renderStage();
  renderBrief();
  const cForm = $('#contactForm');
  if (cForm) cForm.reset();
  toast(lang === 'zh' ? '已重置' : 'Reset');
}

/* ==========================================================================
   UI wiring
   ========================================================================== */
let toastTimer;
function toast(text) {
  const el = $('#toast');
  if (!el) return;
  el.textContent = text;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

function applyLang() {
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
  $$('[data-i18n]').forEach(el => {
    const k = el.dataset.i18n;
    if (UI[lang][k] != null) el.innerHTML = UI[lang][k];
  });
  const jumpText = $('#jumpText');
  if (jumpText) jumpText.textContent = lang === 'zh' ? '配方需求单已就绪' : 'Your formula specifications are ready';
  const jumpBtn = $('#btnJumpBrief');
  if (jumpBtn) jumpBtn.textContent = lang === 'zh' ? '查看需求单' : 'View selections';
  renderRail();
  renderStage();
  renderBrief();
  const cForm = $('#contactForm');
  if (cForm) {
    cForm.querySelectorAll('[data-ph-en]').forEach(el => {
      el.placeholder = lang === 'zh' ? (el.dataset.phZh||el.dataset.phEn) : el.dataset.phEn;
    });
    cForm.querySelectorAll('[data-label-en]').forEach(el => {
      el.textContent = lang === 'zh' ? (el.dataset.labelZh||el.dataset.labelEn) : el.dataset.labelEn;
    });
  }
}

function init() {
  applyLang();

  const send = $('#lab-wa22');
  if (send) send.addEventListener('click', sendWhatsApp);
  const copy = $('#btnCopy');
  if (copy) copy.addEventListener('click', copyBrief);
  const dl = $('#btnDownload');
  if (dl) dl.addEventListener('click', downloadJSON);
  const pr = $('#btnPrint');
  if (pr) pr.addEventListener('click', () => { readContact(); window.print(); });
  const rs = $('#btnReset');
  if (rs) rs.addEventListener('click', resetAll);

  const form = $('#contactForm');
  if (form) {
    form.addEventListener('input', () => { readContact(); fillPrintContact(); });
    form.addEventListener('submit', submit22);
  }

  // mobile: jump to brief
  const jump = $('#btnJumpBrief');
  if (jump) jump.addEventListener('click', () => {
    const brief = $('#brief');
    if (brief) brief.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  // nav smooth scroll
  $$('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const id = a.getAttribute('href').slice(1);
      const target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
