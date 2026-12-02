/* 产品详情：按 body[data-key] 渲染三色详情页 */
(function () {
  var key = document.body.getAttribute("data-key") || "blue";
  var SEL = { size: null, num: 1 };
  var GALLERY = {
    blue: ["shoe-blue.jpg", "linen-detail.jpg", "scene-chair.jpg"],
    beige: ["shoe-beige.jpg", "linen-detail.jpg", "1.jpg"],
    red: ["shoe-red.jpg", "model-portrait.jpg", "3.jpg"]
  };

  function sizeLabel(n) {
    return SJ.state.lang === "en" ? "EU " + n : n + (SJ.state.lang === "zh-TW" ? "碼" : "码");
  }

  function render() {
    if (!window.SJ) return;
    var p = SJ.product(key);

    document.title = "山野集 | " + SJ.pname(p);
    document.getElementById("crumbName").textContent = SJ.pname(p);
    document.getElementById("dTitle").textContent = SJ.pname(p);
    document.getElementById("dSub").textContent = SJ.psub(p);
    document.getElementById("dDesc").textContent = SJ.pdesc(p);
    document.getElementById("dPrice").textContent = SJ.money(SJ.PRICE);
    document.getElementById("barPrice").textContent = SJ.money(SJ.PRICE);

    var main = document.getElementById("mainImg");
    main.src = "assets/img/" + p.img;
    main.alt = SJ.pname(p);

    var thumbs = document.getElementById("thumbs");
    var imgs = GALLERY[key] || [p.img];
    thumbs.innerHTML = imgs.map(function (f, i) {
      return '<button type="button" data-src="' + f + '" class="' + (i === 0 ? "on" : "") + '"><img src="assets/img/' + f + '" alt=""></button>';
    }).join("");
    thumbs.querySelectorAll("button").forEach(function (b) {
      b.addEventListener("click", function () {
        main.src = "assets/img/" + b.getAttribute("data-src");
        thumbs.querySelectorAll("button").forEach(function (x) { x.classList.toggle("on", x === b); });
      });
    });

    var sizes = document.getElementById("sizes");
    sizes.innerHTML = [36, 37, 38, 39, 40, 41].map(function (n) {
      return '<label><input type="radio" name="size" value="' + n + '"><span>' + sizeLabel(n) + "</span></label>";
    }).join("");
    sizes.querySelectorAll("input").forEach(function (inp) {
      inp.addEventListener("change", function () { SEL.size = inp.value; });
    });

    document.getElementById("perks").innerHTML = SJ.t("detail.perks").map(function (pr) {
      return '<div class="perk"><span class="k">' + pr[0] + '</span><span class="v">' + pr[1] + "</span></div>";
    }).join("");

    var specs = SJ.pspecs(p);
    document.getElementById("specTable").innerHTML =
      '<div class="label" style="margin-top:0">' + SJ.t("detail.specTitle") + "</div>" +
      specs.map(function (row) { return '<dl class="spec-row"><dt>' + row[0] + "</dt><dd>" + row[1] + "</dd></dl>"; }).join("");

    var rec = SJ.data.products.filter(function (x) { return x.key !== key; });
    document.getElementById("recGrid").innerHTML = rec.map(function (x) { return SJ.cardHtml(x); }).join("");
    document.getElementById("recGrid").querySelectorAll(".rise").forEach(function (el) { el.classList.add("in"); });

    var specTitle = document.querySelector('[data-i18n="detail.specTitle"]');
    if (specTitle) specTitle.textContent = SJ.t("detail.specTitle");    if (SJ.applyMoney) SJ.applyMoney();
    SJ.badge();
  }

  function addToCart(silent) {
    if (!SEL.size) { SJ.toast(SJ.t("detail.needSize")); return false; }
    SJ.cart.add(key, SEL.size, SEL.num);
    if (!silent) SJ.toast(SJ.t("detail.added"));
    return true;
  }

  document.addEventListener("sj:render", render);

  document.addEventListener("DOMContentLoaded", function () {
    var qn = document.getElementById("qNum");
    document.getElementById("qMinus").addEventListener("click", function () {
      SEL.num = Math.max(1, SEL.num - 1); qn.textContent = SEL.num;
    });
    document.getElementById("qPlus").addEventListener("click", function () {
      SEL.num = Math.min(9, SEL.num + 1); qn.textContent = SEL.num;
    });
    document.getElementById("addCart").addEventListener("click", function () { addToCart(false); });
    document.getElementById("buyNow").addEventListener("click", function () {
      if (addToCart(true)) location.href = "cart.html";
    });
    document.getElementById("barAdd").addEventListener("click", function () {
      if (SEL.size) { if (addToCart(true)) location.href = "cart.html"; return; }
      var bar = document.getElementById("buyBar");
      var sizes = document.getElementById("sizes");
      sizes.scrollIntoView({ behavior: "smooth", block: "center" });
      sizes.querySelectorAll("label").forEach(function (l) {
        l.style.borderColor = "var(--cinnabar)";
        setTimeout(function () { l.style.borderColor = ""; }, 1400);
      });
    });
  });
})();
