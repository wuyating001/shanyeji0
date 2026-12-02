/* ==========================================================================
   山野集 · 站点引擎
   1) 多语言文案 2) IP 归属地 → 站点/币种/配送文案 3) 桌面端二维码
   4) 导航 / 抽屉 / 区域切换弹层 / 购物车 / 提示
   ========================================================================== */
(function () {
  var SJ = window.SJ;
  var LSK = { lang: "sj_lang_manual", region: "sj_region_manual", cart: "sj_cart", geo: "sj_geo_cache_v2" };

  /* ---------- 基础工具 ---------- */
  function lsGet(k, d) {
    try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; }
  }
  function lsSet(k, v) {
    try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {}
  }
  function ssGet(k, d) {
    try { var v = sessionStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; }
  }
  function ssSet(k, v) {
    try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) {}
  }
  function isMobileLayout() {
    return window.matchMedia("(max-width: 820px)").matches;
  }

  SJ.state = {
    lang: "zh-CN",
    region: "cn",
    geo: null,
    manualLang: false,
    manualRegion: false
  };

  /* ---------- 文案 ---------- */
  SJ.t = function (key, params) {
    var d = SJ.i18n.dict[SJ.state.lang] || SJ.i18n.dict["zh-CN"];
    var cn = SJ.i18n.dict["zh-CN"];

    function own(obj, k) {
      return Object.prototype.hasOwnProperty.call(obj, k) ? obj[k] : undefined;
    }

    function deep(prefix, depth) {
      var hit = own(d, prefix);
      if (hit !== undefined) return hit;
      hit = own(cn, prefix);
      if (hit !== undefined) return hit;
      if ((depth || 0) > 4) return undefined;
      var arr = [];
      for (var i = 0; i < 12; i++) {
        var child = deep(prefix + "." + i, (depth || 0) + 1);
        if (child === undefined) break;
        arr.push(child);
      }
      return arr.length ? arr : undefined;
    }

    var v = deep(key, 0);
    if (v === undefined) return key;
    if (typeof v === "string" && params) {
      Object.keys(params).forEach(function (p) {
        v = v.replace(new RegExp("\\{" + p + "\\}", "g"), params[p]);
      });
    }
    return v;
  };

  SJ.market = function () {
    return SJ.data.markets[SJ.state.region] || SJ.data.markets.cn;
  };
  SJ.marketLines = function () {
    var m = SJ.market();
    return m.lines[SJ.state.lang] || m.lines["zh-CN"];
  };
  SJ.marketName = function (code) {
    var m = SJ.data.markets[code || SJ.state.region] || SJ.data.markets.cn;
    return m.name[SJ.state.lang] || m.name["zh-CN"];
  };
  SJ.cur = function () { return SJ.market().currency; };

  /* 价格：数据以人民币 129 为基准，按站点币种换算展示 */
  SJ.money = function (cny, opts) {
    var c = SJ.cur();
    var v = cny * c.rate;
    var d = (opts && opts.decimals !== undefined) ? opts.decimals : c.decimals;
    var s = v.toFixed(d);
    if (d === 0) s = String(Math.round(v));
    else s = s.replace(/\.0$/, "");
    return c.symbol + s;
  };

  /* ---------- 站点匹配（仅三站：中国大陆 / 港澳台 / 马来西亚） ---------- */
  function regionFromCountry(code) {
    if (!code) return "cn";
    var up = String(code).toUpperCase();
    var hit = null;
    Object.keys(SJ.data.markets).forEach(function (k) {
      var m = SJ.data.markets[k];
      if (m.detect && m.detect.indexOf(up) > -1) hit = k;
    });
    return hit || "cn";
  }
  function regionFromBrowser() {
    var navLang = (navigator.language || "zh-CN").toLowerCase();
    var tz = "";
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) {}
    if (/zh-(tw|hk|mo|hant)/.test(navLang) || /Taipei|Hong_Kong|Macau/.test(tz)) return "hkmo";
    if (/^zh/.test(navLang) || /Shanghai|Chongqing|Urumqi|Harbin/.test(tz)) return "cn";
    if (/Kuala_Lumpur|^ms/.test(tz + " " + navLang)) return "my";
    return "cn";
  }
  function langFromBrowser() {
    var l = (navigator.language || "zh-CN").toLowerCase();
    if (/zh-(tw|hk|mo|hant)/.test(l)) return "zh-TW";
    if (/^zh/.test(l)) return "zh-CN";
    return "en";
  }

  /* ---------- IP 定位 ---------- */
  function fetchJson(url, ms) {
    return new Promise(function (resolve, reject) {
      var ctrl = (typeof AbortController !== "undefined") ? new AbortController() : null;
      var done = false;
      var timer = setTimeout(function () {
        if (done) return;
        done = true;
        if (ctrl) { try { ctrl.abort(); } catch (e) {} }
        reject(new Error("timeout"));
      }, ms);
      var opt = { cache: "no-store" };
      if (ctrl) opt.signal = ctrl.signal;
      fetch(url, opt).then(function (r) {
        if (!r.ok) throw new Error("http " + r.status);
        return r.json();
      }).then(function (d) {
        if (done) return;
        done = true; clearTimeout(timer); resolve(d);
      }).catch(function (e) {
        if (done) return;
        done = true; clearTimeout(timer); reject(e);
      });
    });
  }

  function detectGeo(force) {
    var cached = force ? null : ssGet(LSK.geo, null);
    if (cached && cached.ts && (Date.now() - cached.ts < 3 * 60 * 1000)) {
      return Promise.resolve(cached.data);
    }
    /* 优先同源接口（由 server.py 在服务端查询，避开 IPv6 定位偏差与跨域限制） */
    var apis = [{ url: "api/geo" + (force ? "?fresh=1" : ""), parse: function (d) {
      if (!d || !d.country) return null;
      return { ip: d.ip, city: d.city, region: d.region, country: d.country, countryName: d.countryName };
    } }].concat(SJ.config.GEO_APIS || []);
    var i = 0;
    return new Promise(function (resolve) {
      function next() {
        if (i >= apis.length) { resolve(null); return; }
        var api = apis[i++];
        fetchJson(api.url, 7000).then(function (d) {
          var g = api.parse(d);
          if (g && g.country) {
            ssSet(LSK.geo, { ts: Date.now(), data: g });
            resolve(g);
          } else next();
        }).catch(function () { next(); });
      }
      next();
    });
  }

  var lastGeoAt = 0;

  function applyGeo(geo) {
    SJ.state.geo = geo;
    SJ.state.geoReady = true;
    lastGeoAt = Date.now();
    if (geo && !SJ.state.manualRegion) {
      var r = regionFromCountry(geo.country);
      if (r && SJ.data.markets[r]) {
        SJ.state.region = r;
        if (!SJ.state.manualLang) SJ.state.lang = SJ.data.markets[r].lang;
      }
    }
    applyAll();
    buildRegionList();
    syncDrawerRegions();
    renderUrl();
  }

  /* 换网（Wi-Fi ⇄ 热点）后重新查一次出口 IP，避免沿用旧地址的定位 */
  function refreshGeo(silent) {
    return detectGeo(true).then(function (geo) {
      if (!geo) { if (!silent) SJ.toast(SJ.t("geo.refreshFail")); return; }
      applyGeo(geo);
      if (!silent) {
        var place = [geo.city, geo.region].filter(Boolean).join(" · ") || geo.countryName || geo.country || "";
        SJ.toast(SJ.t("geo.refreshed", { city: place }));
      }
    }).catch(function () { if (!silent) SJ.toast(SJ.t("geo.refreshFail")); });
  }

  function maskIp(ip) {
    if (!ip) return "—";
    if (ip.indexOf(":") > -1) {
      var g = ip.split(":");
      return g.slice(0, 2).join(":") + ":***";
    }
    var p = ip.split(".");
    if (p.length === 4) return p[0] + "." + p[1] + ".*." + p[3];
    return ip;
  }

  /* ---------- 应用文案与站点 ---------- */
  function applyI18n() {
    document.documentElement.lang = SJ.state.lang === "en" ? "en" : (SJ.state.lang === "zh-TW" ? "zh-Hant" : "zh-Hans");
    var els = document.querySelectorAll("[data-i18n]");
    for (var i = 0; i < els.length; i++) {
      var key = els[i].getAttribute("data-i18n");
      var val = SJ.t(key);
      if (typeof val === "string") els[i].textContent = val;
    }
  }

  function applyRegionText() {
    var m = SJ.market();
    var lines = SJ.marketLines();
    var els = document.querySelectorAll("[data-region]");
    for (var i = 0; i < els.length; i++) {
      var k = els[i].getAttribute("data-region");
      var v = null;
      if (k === "market") v = m.name[SJ.state.lang] || m.name["zh-CN"];
      else if (k === "currency") v = m.currency.code;
      else if (k === "currencySymbol") v = m.currency.symbol;
      else if (k === "footer") v = SJ.t("footer.region", { market: (m.name[SJ.state.lang] || m.name["zh-CN"]), currency: m.currency.symbol + " " + m.currency.code });
      else if (k === "marketShort") v = (m.name[SJ.state.lang] || m.name["zh-CN"]);
      else v = lines[k];
      if (v) els[i].textContent = v;
    }
    /* 按 ip 匹配的 geo 说明条 */
    var geoLines = document.querySelectorAll("[data-geo-msg]");
    for (var j = 0; j < geoLines.length; j++) {
      geoLines[j].innerHTML = geoMessageHtml();
    }
  }

  function geoMessageHtml() {
    var g = SJ.state.geo;
    var mname = SJ.marketName();
    if (!SJ.state.geoReady) {
      return '<span class="geo-loading">' + SJ.t("geo.detecting") + "</span>";
    }
    if (!g) {
      return SJ.t("geo.fallback", { market: mname });
    }
    var place = [g.city, g.region].filter(Boolean).join(" · ");
    if (SJ.state.manualRegion && place) {
      return SJ.t("geo.manual", { market: mname, city: place }) + ' <span class="muted">（' + SJ.t("geo.ipNote", { ip: maskIp(g.ip) }) + "）</span>";
    }
    var base = place
      ? SJ.t("geo.matched", { city: place, market: mname })
      : SJ.t("geo.matchedNoCity", { country: g.countryName || g.country, market: mname });
    return base + ' <span class="muted">（' + SJ.t("geo.ipNote", { ip: maskIp(g.ip) }) + "）</span>";
  }

  function applyMoney() {
    var els = document.querySelectorAll("[data-money]");
    for (var i = 0; i < els.length; i++) {
      var cny = parseFloat(els[i].getAttribute("data-money"));
      if (!isNaN(cny)) els[i].textContent = SJ.money(cny);
    }
  }

  function applyAll() {
    applyI18n();
    applyRegionText();
    applyMoney();
    syncLangControls();
    SJ.badge();
    document.dispatchEvent(new CustomEvent("sj:render"));
  }

  /* ---------- 二维码 ---------- */
  function mobileUrl() {
    var path = location.pathname;
    var file = path.substring(path.lastIndexOf("/") + 1) || "index.html";
    var host = location.hostname;
    var local = location.protocol === "file:" || host === "localhost" || host === "127.0.0.1" || host === "0.0.0.0" || host === "[::1]";
    /* 固定公网地址（已发布到托管平台时填写）；一旦填写，手机版网址一律用它，任何网络都能打开 */
    var pub = String(SJ.config.PUBLIC_BASE || "").replace(/\/$/, "");
    if (pub) return pub + "/" + file + (location.search || "");
    if (local) {
      /* 启动脚本会写入 assets/js/lan.js（本机局域网地址 + 端口），优先使用 */
      var base = String(window.SJ_LAN || SJ.config.LAN_BASE || "").replace(/\/$/, "");
      return base + "/" + file + (location.search || "");
    }
    return location.origin + path + (location.search || "");
  }

  function qrSvg(text) {
    if (typeof qrcode !== "function" || !text) return "";
    for (var t = 2; t <= 40; t++) {
      try {
        var q = qrcode(t, "M");
        q.addData(text);
        q.make();
        /* scalable: true → 自带 viewBox 且不带固定宽高，可自适应容器 */
        return q.createSvgTag({ cellSize: 8, margin: 16, scalable: true });
      } catch (e) { /* 容量不够，换更大的版本 */ }
    }
    return "";
  }

  /* 手机版网址：电脑页面上直接显示这段地址，手机手动输入即可打开 */
  function renderUrl() {
    var url = mobileUrl();
    var nodes = document.querySelectorAll("[data-url]");
    for (var i = 0; i < nodes.length; i++) nodes[i].textContent = url;
  }

  /* ---------- 换网自适应：局域网地址变化时自动换手机版网址 ---------- */
  function syncLan() {
    var local = location.protocol === "file:" || /^(localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\])$/.test(location.hostname);
    if (!local || !window.fetch) return;
    fetchJson("api/lan", 4000).then(function (d) {
      if (!d || !d.base) return;
      var cur = String(window.SJ_LAN || "").replace(/\/$/, "");
      if (d.base !== cur) {
        window.SJ_LAN = d.base;
        renderUrl();
        if (SJ.toast) SJ.toast(SJ.t("qr.lanChanged"));
        refreshGeo(true);
      }
    }).catch(function () {});
  }

  /* ---------- 购物车 ---------- */
  SJ.cart = {
    list: function () {
      try { return JSON.parse(lsGet(LSK.cart, "[]")) || []; } catch (e) { return []; }
    },
    save: function (arr) {
      lsSet(LSK.cart, JSON.stringify(arr));
      SJ.badge();
    },
    add: function (key, size, num) {
      var arr = SJ.cart.list();
      var hit = null;
      arr.forEach(function (it) { if (it.key === key && it.size === size) hit = it; });
      if (hit) hit.num += num;
      else arr.push({ key: key, size: size, num: num });
      SJ.cart.save(arr);
      document.dispatchEvent(new CustomEvent("sj:cart"));
    },
    count: function () {
      return SJ.cart.list().reduce(function (s, it) { return s + (it.num || 0); }, 0);
    },
    clear: function () { SJ.cart.save([]); document.dispatchEvent(new CustomEvent("sj:cart")); }
  };

  SJ.product = function (key) {
    var list = SJ.data.products;
    for (var i = 0; i < list.length; i++) if (list[i].key === key) return list[i];
    return list[0];
  };
  SJ.pname = function (p) { return p.name[SJ.state.lang] || p.name["zh-CN"]; };
  SJ.psub = function (p) { return p.sub[SJ.state.lang] || p.sub["zh-CN"]; };
  SJ.pdesc = function (p) { return p.desc[SJ.state.lang] || p.desc["zh-CN"]; };
  SJ.pspecs = function (p) { return p.specs[SJ.state.lang] || p.specs["zh-CN"]; };
  SJ.PRICE = 129;

  SJ.badge = function () {
    var n = SJ.cart.count();
    var els = document.querySelectorAll("[data-cart-count]");
    for (var i = 0; i < els.length; i++) {
      els[i].textContent = n;
      if (els[i].classList.contains("cnt")) els[i].classList.toggle("on", n > 0);
    }
  };

  /* ---------- 轻提示 ---------- */
  SJ.toast = function (msg) {
    var el = document.querySelector("[data-toast]");
    if (!el) {
      el = document.createElement("div");
      el.setAttribute("data-toast", "");
      el.style.cssText = "position:fixed;left:50%;bottom:96px;transform:translate(-50%,10px);background:rgba(44,53,49,.94);color:#f6f1e6;padding:11px 20px;border-radius:999px;font-size:13px;letter-spacing:.06em;z-index:200;opacity:0;transition:all .3s;pointer-events:none;box-shadow:0 10px 28px rgba(0,0,0,.2);max-width:82vw;text-align:center;line-height:1.6";
      document.body.appendChild(el);
    }
    el.textContent = msg;
    requestAnimationFrame(function () {
      el.style.opacity = "1";
      el.style.transform = "translate(-50%,0)";
    });
    clearTimeout(el._t);
    el._t = setTimeout(function () {
      el.style.opacity = "0";
      el.style.transform = "translate(-50%,10px)";
    }, 2000);
  };

  /* ---------- 页面框架（顶栏 / 抽屉 / 底栏 / 页脚 / 二维码） ---------- */
  function navLinks() {
    return [
      { page: "index", href: "index.html", key: "nav.home" },
      { page: "products", href: "products.html", key: "nav.series" },
      { page: "brand", href: "about.html", key: "nav.brand" },
      { page: "scene", href: "content.html", key: "nav.scene" },
      { page: "cart", href: "cart.html", key: "nav.cart" }
    ];
  }
  function currentPage() {
    return document.body.getAttribute("data-page") || "index";
  }
  function navHtml(cls) {
    var cur = currentPage();
    return navLinks().map(function (l) {
      var on = (l.page === cur) || (cur === "detail" && l.page === "products") ? " active" : "";
      return '<a class="' + (cls || "") + on + '" href="' + l.href + '" data-i18n="' + l.key + '"></a>';
    }).join("");
  }

  var ICONS = {
    home: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 11 12 4l8 7"/><path d="M6 10v9h12v-9"/></svg>',
    series: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="4" y="4" width="7" height="7"/><rect x="13" y="4" width="7" height="7"/><rect x="4" y="13" width="7" height="7"/><rect x="13" y="13" width="7" height="7"/></svg>',
    scene: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="5" width="18" height="14"/><path d="M3 15l5-4 4 3 3-2 6 5"/></svg>',
    cart: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M6 8h12l-1 11H7z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>'
  };

  function chromeTop() {
    return '' +
      '<header class="topbar">' +
        '<a class="brand" href="index.html"><span class="brand-name">山野集</span><span class="brand-sub">Shanye Ji</span></a>' +
        '<nav class="nav">' + navHtml() + "</nav>" +
        '<div class="topbar-actions">' +
          '<button class="region-chip" id="regionChip" type="button"><span class="dot"></span><b data-region="market"></b><span class="sep">/</span><span data-region="currencySymbol"></span></button>' +
          '<div class="lang-box"><select class="lang-select" id="langSelect">' +
            '<option value="zh-CN">简体中文</option><option value="zh-TW">繁體中文</option><option value="en">English</option>' +
          "</select></div>" +
          '<a class="cart-link" href="cart.html"><span data-i18n="nav.cart"></span><span class="badge" data-cart-count>0</span></a>' +
        "</div>" +
      "</header>" +
      '<header class="mobar">' +
        '<a class="mobrand" href="index.html">山野集</a>' +
        '<div class="moactions">' +
          '<button class="region-chip small" id="regionChipM" type="button"><span class="dot"></span><span data-region="market"></span></button>' +
          '<button class="burger" id="burger" type="button" aria-label="menu"><span></span><span></span><span></span></button>' +
        "</div>" +
      "</header>" +
      '<div class="geo-strip"><div class="geo-strip-inner"><span class="geo-dot"></span><span data-geo-msg></span><button class="geo-change" id="geoChange" type="button"></button></div></div>' +
      '<div class="scrim" id="scrim"></div>' +
      '<aside class="drawer" id="drawer" aria-hidden="true">' +
        '<div class="drawer-head"><span class="drawer-title">山野集</span><button class="drawer-close" id="drawerClose" type="button">✕</button></div>' +
        '<nav class="drawer-nav">' + navHtml() + "</nav>" +
        '<div class="drawer-section"><h4 data-i18n="ui.lang"></h4><div class="drawer-langs" id="drawerLangs">' +
          '<button class="pill" data-lang="zh-CN">简体中文</button><button class="pill" data-lang="zh-TW">繁體中文</button><button class="pill" data-lang="en">English</button>' +
        "</div></div>" +
        '<div class="drawer-section"><h4 data-i18n="ui.regionTag"></h4><div class="drawer-langs" id="drawerRegions"></div></div>' +
      "</aside>";
  }

  function chromeBottom() {
    return '' +
      '<footer class="footer"><div class="wrap">' +
        '<div class="footer-top">' +
          '<div class="fbrand"><div class="name">山野集</div><div class="slog">SHANYE JI · 2026</div><p data-i18n="footer.desc"></p></div>' +
          '<div class="fcol"><h5 data-i18n="footer.colShop"></h5>' +
            '<a href="products.html" data-i18n="footer.l1"></a><a href="products.html" data-i18n="footer.l2"></a><a href="cart.html" data-i18n="footer.l3"></a></div>' +
          '<div class="fcol"><h5 data-i18n="footer.colHelp"></h5>' +
            '<a href="products.html" data-i18n="footer.l4"></a><a href="about.html" data-i18n="footer.l5"></a><a href="about.html" data-i18n="footer.l6"></a></div>' +
          '<div class="fcol"><h5 data-i18n="footer.colBrand"></h5>' +
            '<a href="about.html" data-i18n="footer.l7"></a><a href="content.html" data-i18n="footer.l8"></a><a href="about.html" data-i18n="footer.l9"></a></div>' +
        "</div>" +
        '<div class="fmeta"><span data-i18n="footer.copyright"></span><span class="region-line" data-region="footer"></span><span data-i18n="footer.tip"></span></div>' +
      "</div></footer>" +
      '<aside class="url-dock" data-url-dock id="urlDock" role="button" tabindex="0">' +
        '<span class="tag" data-i18n="qr.dockTitle"></span>' +
        '<span class="u" data-url></span>' +
        '<span class="cp" data-i18n="qr.copyBtn"></span>' +
      "</aside>" +
      '<div class="sheet" id="regionSheet"><div class="sheet-panel">' +
        '<div class="sheet-head"><div><div class="sheet-title" data-i18n="ui.changeRegion"></div><div class="sheet-sub" data-geo-msg></div></div>' +
          '<button class="sheet-close" id="regionSheetClose" type="button">✕</button></div>' +
        '<div class="sheet-list" id="regionList"></div>' +
        '<div class="sheet-sub" style="margin-top:14px" data-i18n="geo.tip"></div>' +
      "</div></div>" +
      '<nav class="bottomnav">' +
        '<a href="index.html" data-bn="index">' + ICONS.home + '<span data-i18n="mo.tabHome"></span></a>' +
        '<a href="products.html" data-bn="products">' + ICONS.series + '<span data-i18n="mo.tabSeries"></span></a>' +
        '<a href="content.html" data-bn="scene">' + ICONS.scene + '<span data-i18n="mo.tabScene"></span></a>' +
        '<a href="cart.html" data-bn="cart">' + ICONS.cart + '<span class="cnt" data-cart-count>0</span><span data-i18n="mo.tabCart"></span></a>' +
      "</nav>";
  }

  function buildRegionList() {
    var box = document.getElementById("regionList");
    if (!box) return;
    var html = '<button class="sheet-item" data-region-pick="auto"><span><span class="t" data-i18n="ui.autoRegion"></span><span class="d" data-geo-msg></span></span><span class="r">IP</span></button>';
    Object.keys(SJ.data.markets).forEach(function (k) {
      var m = SJ.data.markets[k];
      var on = (k === SJ.state.region) ? " on" : "";
      html += '<button class="sheet-item' + on + '" data-region-pick="' + k + '">' +
        '<span><span class="t">' + (m.name[SJ.state.lang] || m.name["zh-CN"]) + '</span>' +
        '<span class="d">' + m.lines[SJ.state.lang].ship + "</span></span>" +
        '<span class="r">' + m.currency.symbol + " " + m.currency.code + "</span></button>";
    });
    box.innerHTML = html;
    box.querySelectorAll("[data-region-pick]").forEach(function (b) {
      b.addEventListener("click", function () {
        var v = b.getAttribute("data-region-pick");
        if (v === "auto") {
          SJ.state.manualRegion = false;
          lsSet(LSK.region, null);
          if (SJ.state.geo) SJ.state.region = regionFromCountry(SJ.state.geo.country);
          else SJ.state.region = regionFromBrowser();
        } else {
          SJ.state.manualRegion = true;
          lsSet(LSK.region, v);
          SJ.state.region = v;
          if (!SJ.state.manualLang) {
            SJ.state.lang = SJ.data.markets[v].lang;
            lsSet(LSK.lang, null);
          }
        }
        applyAll();
        buildRegionList();
        syncDrawerRegions();
        closeSheet();
      });
    });
  }

  function syncDrawerRegions() {
    var box = document.getElementById("drawerRegions");
    if (!box) return;
    var html = Object.keys(SJ.data.markets).map(function (k) {
      var m = SJ.data.markets[k];
      return '<button class="pill' + (k === SJ.state.region ? " on" : "") + '" data-drawer-region="' + k + '">' + (m.name[SJ.state.lang] || m.name["zh-CN"]) + "</button>";
    }).join("");
    box.innerHTML = html;
    box.querySelectorAll("[data-drawer-region]").forEach(function (b) {
      b.addEventListener("click", function () {
        SJ.state.manualRegion = true;
        SJ.state.region = b.getAttribute("data-drawer-region");
        lsSet(LSK.region, SJ.state.region);
        if (!SJ.state.manualLang) SJ.state.lang = SJ.data.markets[SJ.state.region].lang;
        applyAll(); buildRegionList(); syncDrawerRegions();
      });
    });
  }

  function syncLangControls() {
    var sel = document.getElementById("langSelect");
    if (sel && sel.value !== SJ.state.lang) sel.value = SJ.state.lang;
    var pills = document.querySelectorAll("[data-lang]");
    for (var i = 0; i < pills.length; i++) {
      pills[i].classList.toggle("on", pills[i].getAttribute("data-lang") === SJ.state.lang);
    }
  }

  function setLang(lang, manual) {
    SJ.state.lang = lang;
    if (manual) { SJ.state.manualLang = true; lsSet(LSK.lang, lang); }
    applyAll();
    buildRegionList();
    syncDrawerRegions();
  }

  function openDrawer() {
    var d = document.getElementById("drawer");
    if (!d) return;
    d.classList.add("on");
    d.setAttribute("aria-hidden", "false");
    document.getElementById("scrim").classList.add("on");
    document.body.style.overflow = "hidden";
  }
  function closeDrawer() {
    var d = document.getElementById("drawer");
    if (!d) return;
    d.classList.remove("on");
    d.setAttribute("aria-hidden", "true");
    document.getElementById("scrim").classList.remove("on");
    document.body.style.overflow = "";
  }
  function openSheet() {
    var s = document.getElementById("regionSheet");
    if (!s) return;
    buildRegionList();
    s.classList.add("on");
    document.body.style.overflow = "hidden";
  }
  function closeSheet() {
    var s = document.getElementById("regionSheet");
    if (!s) return;
    s.classList.remove("on");
    document.body.style.overflow = "";
  }
  function copyUrl() {
    var url = mobileUrl();
    var done = function () { SJ.toast(SJ.t("qr.copied")); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(done).catch(fallbackCopy);
    } else fallbackCopy();
    function fallbackCopy() {
      try {
        var ta = document.createElement("textarea");
        ta.value = url;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
        done();
      } catch (e) { SJ.toast(url); }
    }
  }

  function bindChrome() {
    document.querySelectorAll("[data-bn]").forEach(function (a) {
      var page = a.getAttribute("data-bn");
      var cur = currentPage();
      if (page === cur || (cur === "detail" && page === "products")) a.classList.add("on");
    });

    var bug = document.getElementById("burger");
    if (bug) bug.addEventListener("click", openDrawer);
    var dc = document.getElementById("drawerClose");
    if (dc) dc.addEventListener("click", closeDrawer);
    var sc = document.getElementById("scrim");
    if (sc) sc.addEventListener("click", closeDrawer);

    ["regionChip", "regionChipM"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener("click", function (e) { e.preventDefault(); openSheet(); });
    });
    var gc = document.getElementById("geoChange");
    if (gc) gc.addEventListener("click", openSheet);
    var rsc = document.getElementById("regionSheetClose");
    if (rsc) rsc.addEventListener("click", closeSheet);
    var sheet = document.getElementById("regionSheet");
    if (sheet) sheet.addEventListener("click", function (e) { if (e.target === sheet) closeSheet(); });

    var sel = document.getElementById("langSelect");
    if (sel) sel.addEventListener("change", function () { setLang(this.value, true); });
    document.querySelectorAll("[data-lang]").forEach(function (b) {
      b.addEventListener("click", function () { setLang(b.getAttribute("data-lang"), true); closeDrawer(); });
    });

    var dock = document.getElementById("urlDock");
    if (dock) {
      dock.addEventListener("click", copyUrl);
      dock.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); copyUrl(); } });
    }
    document.querySelectorAll("[data-url-copy]").forEach(function (b) {
      b.addEventListener("click", copyUrl);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { closeDrawer(); closeSheet(); }
    });

    /* 滚动渐入 */
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
        });
      }, { threshold: 0.12 });
      document.querySelectorAll(".rise").forEach(function (el) { io.observe(el); });
    } else {
      document.querySelectorAll(".rise").forEach(function (el) { el.classList.add("in"); });
    }
  }

  /* ---------- 启动 ---------- */
  function init() {
    var manualLang = lsGet(LSK.lang, null);
    var manualRegion = lsGet(LSK.region, null);

    if (manualLang && SJ.i18n.dict[manualLang]) {
      SJ.state.lang = manualLang;
      SJ.state.manualLang = true;
    } else {
      SJ.state.lang = langFromBrowser();
    }
    if (manualRegion && SJ.data.markets[manualRegion]) {
      SJ.state.region = manualRegion;
      SJ.state.manualRegion = true;
    } else {
      SJ.state.region = regionFromBrowser();
    }
    /* 语言跟随站点：未手动选语言时，按 IP 匹配到的站点自动切对应语言 */
    if (!SJ.state.manualLang) {
      var mktLang = (SJ.data.markets[SJ.state.region] || {}).lang;
      if (mktLang && SJ.i18n.dict[mktLang]) SJ.state.lang = mktLang;
    }

    document.body.insertAdjacentHTML("afterbegin", chromeTop());
    var main = document.querySelector("main");
    if (main) main.insertAdjacentHTML("afterend", chromeBottom());
    else document.body.insertAdjacentHTML("beforeend", chromeBottom());

    bindChrome();
    syncDrawerRegions();
    applyAll();
    renderUrl();
    syncLan();
    setInterval(syncLan, 20000);
    detectGeo().then(applyGeo).catch(function () {
      SJ.state.geoReady = true;
      applyAll();
    });

    /* 网络变化 / 切回前台时静默重新定位（换 Wi-Fi、开热点都会触发一次） */
    window.addEventListener("online", function () { refreshGeo(true); });
    window.addEventListener("offline", function () { refreshGeo(true); });
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden && Date.now() - lastGeoAt > 120000) refreshGeo(true);
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();

  /* ---------- 通用商品卡 ---------- */
  SJ.cardHtml = function (p) {
    var badge = (p.badge && (p.badge[SJ.state.lang] || p.badge["zh-CN"])) || "";
    var c = SJ.cur();
    var amount = SJ.money(SJ.PRICE);
    var note = (c.code === "CNY")
      ? (SJ.state.lang === "en" ? "tax incl." : "含税价")
      : SJ.t("common.priceRef");
    return '' +
      '<a class="card rise" href="' + p.page + '">' +
        '<div class="thumb">' +
          (badge ? '<span class="badge-c">' + badge + "</span>" : "") +
          '<img src="assets/img/' + p.img + '" alt="' + SJ.pname(p) + '">' +
        "</div>" +
        '<div class="body">' +
          '<span class="name">' + SJ.pname(p) + "</span>" +
          '<span class="sub">' + SJ.psub(p) + "</span>" +
          '<span class="foot">' +
            '<span class="price">' + amount + "<small>" + note + "</small></span>" +
            '<span class="go">' + SJ.t("products.view") + "</span>" +
          "</span>" +
        "</div>" +
      "</a>";
  };

  /* 供页面脚本调用的公开方法 */
  SJ.qrSvg = qrSvg;
  SJ.renderUrl = renderUrl;
  SJ.applyMoney = applyMoney;
  SJ.applyAll = applyAll;
  SJ.setLang = setLang;
  SJ.mobileUrl = mobileUrl;
  SJ.isMobileLayout = isMobileLayout;
  SJ.copyUrl = copyUrl;
  SJ.refreshGeo = refreshGeo;
  SJ.goDetail = function (key) {
    var p = SJ.product(key);
    location.href = p.page;
  };
})();

