/* ==========================================================================
   山野集 · 站点配置 + 商品 / 场景 / 区域站点数据
   ========================================================================== */
window.SJ = window.SJ || {};

SJ.config = {
  /* 已发布到公网托管平台的地址（axxiu 项目）。
     填写后，电脑页面显示的手机版网址一律用它，手机在任何网络下都能打开；
     留空则退回局域网地址（需与电脑连同一 Wi-Fi / 热点）。 */
  PUBLIC_BASE: "https://www.axxiu.cn/project/imvhgE17",
  /* 电脑端显示的手机版访问网址。
     打开页面时若检测到 localhost / 127.0.0.1，就用这个地址显示网址；
     若页面本身已经通过局域网地址或公网地址访问，则直接使用当前地址。 */
  LAN_BASE: "http://172.20.10.3:8787",
  SITE_NAME: "山野集",
  EMAIL: "hello@shanyeji.com",
  /* IP 定位接口：按顺序尝试，全部失败时退回浏览器语言 / 时区 */
  GEO_APIS: [
    {
      url: "https://api.ip.sb/geoip",
      parse: function (d) {
        if (!d || !d.country) return null;
        return {
          ip: d.ip,
          country: d.country,
          countryName: d.country,
          region: d.region,
          city: d.city
        };
      }
    },
    {
      url: "https://ipwho.is/",
      parse: function (d) {
        if (!d || d.success === false) return null;
        return {
          ip: d.ip,
          country: d.country_code,
          countryName: d.country,
          region: d.region,
          city: d.city
        };
      }
    },
    {
      url: "https://ipinfo.io/json",
      parse: function (d) {
        if (!d || !d.country) return null;
        return {
          ip: d.ip,
          country: d.country,
          countryName: d.country,
          region: d.region,
          city: d.city
        };
      }
    }
  ]
};

SJ.data = {
  products: [
    {
      key: "blue",
      page: "detail.html",
      img: "shoe-blue.jpg",
      color: "#6b8e9b",
      badge: { "zh-CN": "主推", "zh-TW": "主推", en: "Bestseller" },
      name: {
        "zh-CN": "云游·山水间（天青色）",
        "zh-TW": "雲遊·山水間（天青色）",
        en: "Tour Landscape · Sky Cyan"
      },
      sub: {
        "zh-CN": "天然亚麻 · 居家外穿两用",
        "zh-TW": "天然亞麻 · 居家外穿兩用",
        en: "Natural linen · indoor & outdoor"
      },
      desc: {
        "zh-CN": "会呼吸的天然亚麻，把清凉穿在脚上。非遗盘金绣工艺将传统花卉纹样收进日常一双鞋，走一步，山色就松一分。",
        "zh-TW": "會呼吸的天然亞麻，把清涼穿在腳上。非遺盤金繡工藝將傳統花卉紋樣收進日常一雙鞋，走一步，山色就鬆一分。",
        en: "Breathable natural linen brings coolness to your feet. Gold-coil embroidery, an intangible cultural heritage craft, turns traditional floral motifs into an everyday pair of shoes."
      },
      specs: {
        "zh-CN": [["鞋面", "天然亚麻混纺"], ["鞋底", "轻量防滑 TPR"], ["工艺", "非遗盘金绣 · 手工定位"], ["尺码", "36 – 41 码"], ["重量", "单只约 148 g"], ["保养", "阴凉通风处晾干，避免暴晒"]],
        "zh-TW": [["鞋面", "天然亞麻混紡"], ["鞋底", "輕量防滑 TPR"], ["工藝", "非遺盤金繡 · 手工定位"], ["尺碼", "36 – 41 碼"], ["重量", "單隻約 148 g"], ["保養", "陰涼通風處晾乾，避免曝曬"]],
        en: [["Upper", "Natural linen blend"], ["Sole", "Lightweight anti-slip TPR"], ["Craft", "Hand-guided gold-coil embroidery"], ["Size", "EU 36 – 41"], ["Weight", "approx. 148 g each"], ["Care", "Air-dry in shade, avoid direct sun"]]
      }
    },
    {
      key: "beige",
      page: "detailbeige.html",
      img: "shoe-beige.jpg",
      color: "#dcceb4",
      badge: { "zh-CN": "极简", "zh-TW": "極簡", en: "Minimal" },
      name: {
        "zh-CN": "云游·山水间（米杏色）",
        "zh-TW": "雲遊·山水間（米杏色）",
        en: "Tour Landscape · Beige"
      },
      sub: {
        "zh-CN": "亲肤透气 · 静音防滑",
        "zh-TW": "親膚透氣 · 靜音防滑",
        en: "Soft, breathable · silent anti-slip"
      },
      desc: {
        "zh-CN": "素净米杏，配得上任何一间屋子。亚麻面透气吸汗，静音防滑的鞋底让清晨的厨房也安静下来。",
        "zh-TW": "素淨米杏，配得上任何一間屋子。亞麻面透氣吸汗，靜音防滑的鞋底讓清晨的廚房也安靜下來。",
        en: "A quiet beige that belongs in any room. Breathable linen keeps feet dry; the silent anti-slip sole makes early-morning kitchens calm."
      },
      specs: {
        "zh-CN": [["鞋面", "天然亚麻 · 素色织纹"], ["鞋底", "静音防滑 TPR"], ["工艺", "暗纹刺绣 + 手工包边"], ["尺码", "36 – 41 码"], ["重量", "单只约 145 g"], ["保养", "可轻柔手洗，阴凉处晾干"]],
        "zh-TW": [["鞋面", "天然亞麻 · 素色織紋"], ["鞋底", "靜音防滑 TPR"], ["工藝", "暗紋刺繡 + 手工包邊"], ["尺碼", "36 – 41 碼"], ["重量", "單隻約 145 g"], ["保養", "可輕柔手洗，陰涼處晾乾"]],
        en: [["Upper", "Natural linen, solid weave"], ["Sole", "Silent anti-slip TPR"], ["Craft", "Tonal embroidery, hand-finished edge"], ["Size", "EU 36 – 41"], ["Weight", "approx. 145 g each"], ["Care", "Gentle hand wash, air-dry in shade"]]
      }
    },
    {
      key: "red",
      page: "detailred.html",
      img: "shoe-red.jpg",
      color: "#9e3742",
      badge: { "zh-CN": "礼盒装", "zh-TW": "禮盒裝", en: "Gift box" },
      name: {
        "zh-CN": "云游·山水间（朱红色）",
        "zh-TW": "雲遊·山水間（朱紅色）",
        en: "Tour Landscape · Crimson"
      },
      sub: {
        "zh-CN": "提花缎布 · 立体盘金刺绣",
        "zh-TW": "提花緞布 · 立體盤金刺繡",
        en: "Jacquard satin · dimensional gold embroidery"
      },
      desc: {
        "zh-CN": "提花缎布上，盘金绣一朵开到八分的花。朱红不俗，配得上一身新衣，也配得上一盏深夜的茶。",
        "zh-TW": "提花緞布上，盤金繡一朵開到八分的花。朱紅不俗，配得上一身新衣，也配得上一盞深夜的茶。",
        en: "A flower embroidered in gold thread on jacquard satin. Crimson that suits a new dress, and a late cup of tea alike."
      },
      specs: {
        "zh-CN": [["鞋面", "提花缎布 · 真丝混纺"], ["鞋底", "防滑橡胶 + 亚麻中底"], ["工艺", "立体盘金绣 · 约 4,200 针"], ["尺码", "36 – 41 码"], ["重量", "单只约 162 g"], ["包装", "独立礼盒 + 棉麻收纳袋"]],
        "zh-TW": [["鞋面", "提花緞布 · 真絲混紡"], ["鞋底", "防滑橡膠 + 亞麻中底"], ["工藝", "立體盤金繡 · 約 4,200 針"], ["尺碼", "36 – 41 碼"], ["重量", "單隻約 162 g"], ["包裝", "獨立禮盒 + 棉麻收納袋"]],
        en: [["Upper", "Jacquard satin, silk blend"], ["Sole", "Anti-slip rubber with linen midsole"], ["Craft", "Dimensional gold embroidery, approx. 4,200 stitches"], ["Size", "EU 36 – 41"], ["Weight", "approx. 162 g each"], ["Packaging", "Gift box with cotton-linen pouch"]]
      }
    }
  ],

  /* 场景 / 内容卡片（原 content.html 的九组文案） */
  scenes: [
    {
      img: "2.jpg",
      title: { "zh-CN": "雅致蓝韵 · 国潮美学设计", "zh-TW": "雅致藍韻 · 國潮美學設計", en: "Elegant Blue · Oriental aesthetics" },
      desc: { "zh-CN": "以传统纹样为设计内核，古典刺绣融入现代居家拖鞋。淡雅蓝温柔静谧，精致花纹细腻生动。", "zh-TW": "以傳統紋樣為設計內核，古典刺繡融入現代居家拖鞋。淡雅藍溫柔靜謐，精緻花紋細膩生動。", en: "Traditional motifs at the core: classical embroidery translated into modern house shoes, in a muted blue that stays quiet." }
    },
    {
      img: "1.jpg",
      title: { "zh-CN": "居家闲趣 · 松弛生活场景", "zh-TW": "居家閒趣 · 鬆弛生活場景", en: "Home Leisure · A relaxed scene" },
      desc: { "zh-CN": "生活最好的状态，是自在松弛的居家时光。每一次归家，都能卸下疲惫，拥抱轻松惬意。", "zh-TW": "生活最好的狀態，是自在鬆弛的居家時光。每一次歸家，都能卸下疲憊，擁抱輕鬆愜意。", en: "The best state of life is relaxed time at home: every return means shedding the day and picking up ease." }
    },
    {
      img: "3.jpg",
      title: { "zh-CN": "匠心绣作 · 品牌匠心工艺", "zh-TW": "匠心繡作 · 品牌匠心工藝", en: "Craft · Gold-coil embroidery" },
      desc: { "zh-CN": "一针一线藏匠心，一花一纹是国风。鞋面刺绣工整饱满、纹理立体精致，传统手艺配现代审美。", "zh-TW": "一針一線藏匠心，一花一紋是國風。鞋面刺繡工整飽滿、紋理立體精緻，傳統手藝配現代審美。", en: "Every stitch carries intent. Full, dimensional embroidery sets traditional handwork beside a modern eye." }
    },
    {
      img: "linen-detail.jpg",
      title: { "zh-CN": "透气麻料 · 自然舒适感受", "zh-TW": "透氣麻料 · 自然舒適感受", en: "Linen · Natural comfort" },
      desc: { "zh-CN": "回归自然，松弛足下。天然亚麻透气亲肤、吸汗排汗，适配四季居家场景。", "zh-TW": "回歸自然，鬆弛足下。天然亞麻透氣親膚、吸汗排汗，適配四季居家場景。", en: "Back to nature. Natural linen is breathable and skin-friendly, absorbing and releasing moisture all year round." }
    },
    {
      img: "shoe-beige.jpg",
      title: { "zh-CN": "米杏 · 极简国风格调", "zh-TW": "米杏 · 極簡國風格調", en: "Beige · Minimal oriental tone" },
      desc: { "zh-CN": "素雅纯白干净温柔，简约大气不张扬。以纯粹配色搭配精致暗纹，适配各类家装风格。", "zh-TW": "素雅純白乾淨溫柔，簡約大氣不張揚。以純粹配色搭配精緻暗紋，適配各類家裝風格。", en: "Clean, gentle, unhurried. Pure colour with subtle tonal embroidery that fits any interior." }
    },
    {
      img: "shoe-blue.jpg",
      title: { "zh-CN": "天青 · 清新治愈氛围", "zh-TW": "天青 · 清新治癒氛圍", en: "Sky Cyan · A healing mood" },
      desc: { "zh-CN": "温柔湖蓝自带清新治愈气息，花色淡雅灵动、配色温柔耐看，让平淡居家生活有国风氛围。", "zh-TW": "溫柔湖藍自帶清新治癒氣息，花色淡雅靈動、配色溫柔耐看，讓平淡居家生活有國風氛圍。", en: "A soft lake blue that heals quietly, with light floral motifs that stay pleasant over time." }
    },
    {
      img: "shoe-red.jpg",
      title: { "zh-CN": "朱红 · 复古国风底蕴", "zh-TW": "朱紅 · 復古國風底蘊", en: "Crimson · Retro heritage" },
      desc: { "zh-CN": "复古绛红沉稳大气、韵味悠长，承载传统中式美学底蕴。自用送礼皆显高级质感。", "zh-TW": "復古絳紅沉穩大氣、韻味悠長，承載傳統中式美學底蘊。自用送禮皆顯高級質感。", en: "Deep crimson with a long aftertaste, carrying traditional Chinese aesthetics. For yourself, or as a gift." }
    },
    {
      img: "scene-chair.jpg",
      title: { "zh-CN": "松弛日常 · 温柔居家动态", "zh-TW": "鬆弛日常 · 溫柔居家動態", en: "Everyday ease · Gentle movement" },
      desc: { "zh-CN": "忙碌之外，需要温柔松弛的独处时光。一双柔软舒适的国风拖鞋，陪伴每一段治愈日常。", "zh-TW": "忙碌之外，需要溫柔鬆弛的獨處時光。一雙柔軟舒適的國風拖鞋，陪伴每一段治癒日常。", en: "Beyond the busy hours there is quiet time. A soft pair of house shoes accompanies it." }
    },
    {
      img: "model-portrait.jpg",
      title: { "zh-CN": "舒适承托 · 人本设计初心", "zh-TW": "舒適承托 · 人本設計初心", en: "Support · Human-centred design" },
      desc: { "zh-CN": "人体工学跟腱结构贴合足型、均匀受力，兼顾颜值、舒适与实用，适合长时间居家行走。", "zh-TW": "人體工學跟腱結構貼合足型、均勻受力，兼顧顏值、舒適與實用，適合長時間居家行走。", en: "An ergonomic heel structure follows the foot shape and spreads pressure, balancing looks, comfort and use." }
      }
  ],

  /* 区域站点：按 IP 归属地匹配文字、币种、配送与支付说明 */
  markets: {
    cn: {
      code: "cn",
      detect: ["CN"],
      name: { "zh-CN": "中国大陆站", "zh-TW": "中國大陸站", en: "Mainland China" },
      lang: "zh-CN",
      currency: { symbol: "¥", code: "CNY", rate: 1, decimals: 0 },
      lines: {
        "zh-CN": {
          ship: "顺丰速运 · 满 ¥99 免运费 · 48 小时内发出",
          pay: "微信支付 / 支付宝 / 银联",
          service: "客服 09:00–21:00（GMT+8）",
          promise: "7 天无理由退换 · 全国大部分地区 1–3 日送达"
        },
        "zh-TW": {
          ship: "順豐速運 · 滿 ¥99 免運費 · 48 小時內發出",
          pay: "微信支付 / 支付寶 / 銀聯",
          service: "客服 09:00–21:00（GMT+8）",
          promise: "7 天無理由退換 · 全國大部分地區 1–3 日送達"
        },
        en: {
          ship: "SF Express · free shipping over ¥99 · dispatch within 48h",
          pay: "WeChat Pay / Alipay / UnionPay",
          service: "Support 09:00–21:00 (GMT+8)",
          promise: "7-day returns · 1–3 days to most regions of China"
        }
      }
    },
    hkmo: {
      code: "hkmo",
      detect: ["HK", "MO", "TW"],
      name: { "zh-CN": "港澳台站", "zh-TW": "港澳台站", en: "Hong Kong, Macau & Taiwan" },
      lang: "zh-TW",
      currency: { symbol: "HK$", code: "HKD", rate: 1.09, decimals: 0 },
      lines: {
        "zh-CN": { ship: "港澳台本地宅配 · 满 HK$300 免运费 · 2–4 个工作日", pay: "轉數快 FPS / 八達通 / 信用卡", service: "客服 10:00–19:00（GMT+8）", promise: "港澳台地区 2–4 日送达 · 支持顺丰自取点 / 7-11 取貨" },
        "zh-TW": { ship: "港澳台本地宅配 · 滿 HK$300 免運費 · 2–4 個工作日", pay: "轉數快 FPS / 八達通 / 信用卡", service: "客服 10:00–19:00（GMT+8）", promise: "港澳台地區 2–4 日送達 · 支援順豐自取點 / 7-11 取貨" },
        en: { ship: "Local courier · free over HK$300 · 2–4 working days", pay: "FPS / Octopus / credit card", service: "Support 10:00–19:00 (GMT+8)", promise: "HK, Macau & Taiwan in 2–4 days · SF pickup points / 7-11 pickup" }
      }
    },
    my: {
      code: "my",
      detect: ["MY"],
      name: { "zh-CN": "马来西亚站", "zh-TW": "馬來西亞站", en: "Malaysia" },
      lang: "en",
      currency: { symbol: "RM", code: "MYR", rate: 0.59, decimals: 0 },
      lines: {
        "zh-CN": { ship: "Ninja Van / Pos Malaysia · 满 RM45 免运费 · 2–4 个工作日", pay: "信用卡 / FPX / Touch 'n Go / GrabPay", service: "Support 09:00–18:00 (GMT+8)", promise: "DDP 关税已含 · 巴生谷 1–2 日 · 全马 2–4 日送达" },
        "zh-TW": { ship: "Ninja Van / Pos Malaysia · 滿 RM45 免運費 · 2–4 個工作日", pay: "信用卡 / FPX / Touch 'n Go / GrabPay", service: "Support 09:00–18:00 (GMT+8)", promise: "DDP 關稅已含 · 巴生谷 1–2 日 · 全馬 2–4 日送達" },
        en: { ship: "Ninja Van / Pos Malaysia · free over RM45 · 2–4 working days", pay: "Credit card / FPX / Touch 'n Go / GrabPay", service: "Support 09:00–18:00 (GMT+8)", promise: "Duties included (DDP) · Klang Valley 1–2 days · Malaysia 2–4 days" }
      }
    }
  }
};
