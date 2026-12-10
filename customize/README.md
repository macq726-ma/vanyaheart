# Formula Atelier — 全品类化妆品定制器

纯静态、零依赖、零构建。`customize/` 目录直接上传即可访问 `https://vanyaheart.com/customize/`。

## 文件

| 文件 | 作用 |
| --- | --- |
| `index.html` | 页面骨架、SEO meta、JSON-LD、需求单联系表单 |
| `style.css` | 液态玻璃视觉系统（毛玻璃、镜面高光、暖色环境光、打印样式） |
| `app.js` | 18 个品类数据 + 选项引擎 + 需求单计算 + 导出 |

## 部署

1. 把整个 `customize/` 目录上传到站点根目录，保持相对路径（`./style.css`、`./app.js`）。
2. 访问 `/customize/` 自测：切换品类、选项、色号，右侧需求单应实时更新。
3. 首页导航加入口（现网 `#navLinks` 内，插在 FAQ 之后）：

```html
<li><a href="/customize/" data-i18n="nav-customize">Customize</a></li>
```

如需中文切换，在 `i18n` 对象里补一条：

```js
'nav-customize': 'Customize',   // en
'nav-customize': '在线定制',     // zh
```

4. 首页首屏主按钮改指向新页面（把 `href="#builder"` 换成 `/customize/`）：

```html
<a href="/customize/" class="btn-primary" data-i18n="hero-btn1">Start Custom Order</a>
```

5. 旧粉底液定制器（`#builder`）可保留做快速下单，也可整段替换为引导块：

```html
<div class="builder-wrap" id="builder" style="text-align:center;">
  <p class="section-tag">Formula Atelier</p>
  <h2 class="section-title">18 categories. One configurator.</h2>
  <p class="section-subtitle" style="margin:0 auto 28px;">
    Foundation, cushion, lipstick, blush, eyeshadow, serum, cream, mask and more —
    build the brief and get MOQ, sample fee and lead time instantly.
  </p>
  <a href="/customize/" class="btn-primary">Open the Formula Atelier →</a>
</div>
```

6. `sitemap.xml` 增加一行：

```xml
<url><loc>https://vanyaheart.com/customize/</loc><changefreq>monthly</changefreq><priority>0.9</priority></url>
```

## 已覆盖品类（18）

底妆：粉底液、气垫、遮瑕、散粉/蜜粉、妆前/隔离、防晒
色彩：口红、唇蜜/唇油、腮红、眼影、眼线、睫毛膏、眉笔/眉膏
护肤：精华、面霜/乳液、面膜、洁面、卸妆

每个品类的步骤不同：剂型/质地 → 妆效/效果 → 遮瑕或功效 → 活性物/色号 → 包装 → 目标市场合规。

## 需求单输出

- **WhatsApp**：结构化文本，直接发到 `8613149392728`
- **复制**：同文本进剪贴板
- **下载 JSON**：品类、选择项、MOQ、打样费、周期、配方要点、联系人
- **打印**：A4 单页，只输出需求单，自动带联系方式
- **PayPal 打样费**：金额随品类与加价项实时计算，`$20–$60`

## 改参数

| 要改的东西 | 位置 |
| --- | --- |
| 品类起订量 / 打样费 / 量产天数 | `app.js` 每个品类的 `moq` `sample` `leadBulk` |
| 单个选项加价 / 加起订 / 加天数 | 选项里的 `fee` `moq` `lead` |
| 色号 | `app.js` 顶部 `PALETTES` |
| WhatsApp 号码 | `sendWhatsApp()` 与 `index.html` 页脚 |
| PayPal 收款邮箱 | `renderBrief()` 里的 `business=` |
| 文案中英文 | 顶层 `UI` 对象 + 每个选项的 `S(en, zh)` |

## 加一个品类

```js
{
  id: 'setting-spray', group: 'base', mono: 'SS',
  name: S('Setting Spray', '定妆喷雾'), blurb: S('Fine mist, 100 ml', '细雾 100ml'),
  sample: 25, moq: 3000, leadBulk: 25,
  steps: [
    { id: 'base', type: 'single', name: S('Base', '体系'), options: [
      { id: 'water', mono: 'AQUA', name: S('Water-based', '水基'), desc: S('Light hold', '轻定型') },
      { id: 'film',  mono: 'FILM', name: S('Film-forming', '成膜型'), desc: S('16-hour lock', '16 小时锁妆') }
    ]},
    // ... 其余步骤
    marketStep()
  ]
}
```

放进 `CATS` 数组即可，导航、需求单、导出全部自动生效。`group` 取 `base` / `color` / `skin`。

## 说明

- 字体走 Google Fonts（Cormorant Garamond + Inter），被墙或断网时自动回落到 Georgia / 系统无衬线，版式不塌。
- 选择状态存 `localStorage`（键 `vh_formula_v1`），刷新不丢；「Reset」清空。
- 页面无后端，报价逻辑只输出 MOQ / 打样费 / 周期，大货单价按确认后的配方单独报——这是代工厂常规做法，也避免公开报价被压价。
