/* 购物车：读取 localStorage、改数量、删除、合计、演示付款码 */
(function () {
  function sizeText(size) {
    return SJ.state.lang === "en" ? "EU " + size : size + "码";
  }

  function rowHtml(it, idx) {
    var p = SJ.product(it.key);
    var num = it.num || 1;
    var sub = SJ.money(SJ.PRICE * num);
    return '' +
      '<div class="cart-row" data-idx="' + idx + '">' +
        '<a class="ph" href="' + p.page + '"><img src="assets/img/' + p.img + '" alt="' + SJ.pname(p) + '"></a>' +
        '<div class="info">' +
          '<div class="nm">' + SJ.pname(p) + "</div>" +
          '<div class="mt">' + SJ.psub(p) + "</div>" +
          '<button class="rm" data-rm="' + idx + '" type="button">✕ ' + (SJ.state.lang === "en" ? "Remove" : "移除") + "</button>" +
        "</div>" +
        '<div class="sz">' + sizeText(it.size) + "</div>" +
        '<div class="qty">' +
          '<div class="stepper">' +
            '<button type="button" data-step="-1" data-i="' + idx + '">−</button>' +
            "<span>" + num + "</span>" +
            '<button type="button" data-step="1" data-i="' + idx + '">+</button>' +
          "</div>" +
          '<span class="sub only-mobile">' + sub + "</span>" +
        "</div>" +
        '<div class="sub only-desktop">' + sub + "</div>" +
      "</div>";
  }

  function render() {
    var box = document.getElementById("cartBox");
    if (!box || !window.SJ) return;
    var list = SJ.cart.list();
    var totalNode = document.getElementById("sumTotal");
    var itemsNode = document.getElementById("sumItems");

    if (!list.length) {
      box.innerHTML = '<div class="cart-empty"><div class="big">' + SJ.t("cart.empty") + "</div>" +
        "<p>" + SJ.t("cart.emptyDesc") + "</p>" +
        '<a class="btn btn-solid" href="products.html">' + SJ.t("cart.goShop") + "</a></div>";
      if (totalNode) totalNode.textContent = SJ.money(0);
      if (itemsNode) itemsNode.textContent = "0";
      SJ.badge();
      return;
    }

    box.innerHTML = list.map(rowHtml).join("");
    var total = list.reduce(function (s, it) { return s + SJ.PRICE * (it.num || 1); }, 0);
    if (totalNode) totalNode.textContent = SJ.money(total);
    if (itemsNode) itemsNode.textContent = String(list.reduce(function (s, it) { return s + (it.num || 1); }, 0));
    SJ.badge();

    box.querySelectorAll("[data-step]").forEach(function (b) {
      b.addEventListener("click", function () {
        var i = +b.getAttribute("data-i"), d = +b.getAttribute("data-step");
        var arr = SJ.cart.list();
        arr[i].num = Math.max(1, (arr[i].num || 1) + d);
        SJ.cart.save(arr);
        render();
      });
    });
    box.querySelectorAll("[data-rm]").forEach(function (b) {
      b.addEventListener("click", function () {
        var i = +b.getAttribute("data-rm");
        var arr = SJ.cart.list();
        arr.splice(i, 1);
        SJ.cart.save(arr);
        render();
      });
    });
  }

  function openPay() {
    var list = SJ.cart.list();
    if (!list.length) { SJ.toast(SJ.t("cart.payEmpty")); return; }
    var total = list.reduce(function (s, it) { return s + SJ.PRICE * (it.num || 1); }, 0);
    var amt = SJ.money(total);
    document.getElementById("payAmt").textContent = amt;
    var payload = "SHANYEJI-DEMO-PAY|" + SJ.market().code + "|" + total + "|" + Date.now();
    var node = document.querySelector("[data-payqr]");
    if (node) node.innerHTML = SJ.qrSvg(payload);
    document.getElementById("payModal").classList.add("on");
    document.body.style.overflow = "hidden";
  }

  document.addEventListener("sj:render", render);
  document.addEventListener("sj:cart", render);

  document.addEventListener("DOMContentLoaded", function () {
    var clearBtn = document.getElementById("cartClear");
    if (clearBtn) clearBtn.addEventListener("click", function () { SJ.cart.clear(); render(); });
    var pay = document.getElementById("checkoutBtn");
    if (pay) pay.addEventListener("click", openPay);
    var close = document.getElementById("payClose");
    if (close) close.addEventListener("click", function () {
      document.getElementById("payModal").classList.remove("on");
      document.body.style.overflow = "";
    });
    var modal = document.getElementById("payModal");
    if (modal) modal.addEventListener("click", function (e) {
      if (e.target === modal) { modal.classList.remove("on"); document.body.style.overflow = ""; }
    });
    render();
  });
})();
