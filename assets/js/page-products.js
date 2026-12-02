/* 产品列表页：三色卡 + 桌面端标签筛选 */
(function () {
  var current = "all";
  var TAGS = { blue: ["linen", "craft"], beige: ["linen"], red: ["craft"] };

  function render() {
    var box = document.getElementById("productGrid");
    if (!box || !window.SJ) return;
    var list = SJ.data.products.filter(function (p) {
      if (current === "all") return true;
      return (TAGS[p.key] || []).indexOf(current) > -1;
    });
    box.innerHTML = list.map(function (p) { return SJ.cardHtml(p); }).join("");
    box.querySelectorAll(".rise").forEach(function (el) { el.classList.add("in"); });
    if (SJ.applyMoney) SJ.applyMoney();
  }

  document.addEventListener("sj:render", function () {
    render();
    var bar = document.getElementById("filterBar");
    if (bar && !bar.dataset.bound) {
      bar.dataset.bound = "1";
      bar.querySelectorAll("[data-filter]").forEach(function (b) {
        b.addEventListener("click", function () {
          current = b.getAttribute("data-filter");
          bar.querySelectorAll("[data-filter]").forEach(function (x) { x.classList.toggle("on", x === b); });
          render();
        });
      });
    }
  });
})();
