/* 首页：渲染甄选系列三张卡 */
(function () {
  function render() {
    var box = document.getElementById("homeProducts");
    if (!box || !window.SJ) return;
    box.innerHTML = SJ.data.products.map(function (p) { return SJ.cardHtml(p); }).join("");
    box.querySelectorAll(".rise").forEach(function (el) {
      requestAnimationFrame(function () { el.classList.add("in"); });
    });
    if (window.SJ.applyMoney) SJ.applyMoney();
  }
  document.addEventListener("sj:render", render);
})();
