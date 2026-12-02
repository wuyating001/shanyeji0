/* 穿搭场景：桌面横滑轮播（自动） / 手机竖向信息流 */
(function () {
  var timer = null;

  function cardHtml(s, i) {
    var t = s.title[SJ.state.lang] || s.title["zh-CN"];
    var d = s.desc[SJ.state.lang] || s.desc["zh-CN"];
    var idx = ("0" + (i + 1)).slice(-2);
    return '' +
      '<article class="scene-card">' +
        '<div class="ph"><img src="assets/img/' + s.img + '" alt="' + t + '"></div>' +
        '<div class="tx"><span class="idx">SCENE ' + idx + "</span>" +
        '<h3>' + t + "</h3><p>" + d + "</p></div>" +
      "</article>";
  }

  function render() {
    if (!window.SJ) return;
    var rail = document.getElementById("sceneRail");
    var feed = document.getElementById("sceneFeed");
    var html = SJ.data.scenes.map(cardHtml).join("");
    if (rail) {
      rail.innerHTML = html;
      rail.querySelectorAll(".scene-card").forEach(function (c) { c.style.flexBasis = "330px"; });
      bindRail(rail);
      startAuto(rail);
    }
    if (feed) feed.innerHTML = html;
  }

  function bindRail(rail) {
    var prev = document.getElementById("railPrev");
    var next = document.getElementById("railNext");
    if (prev && !prev.dataset.b) {
      prev.dataset.b = "1";
      prev.addEventListener("click", function () { rail.scrollBy({ left: -350, behavior: "smooth" }); });
      next.addEventListener("click", function () { rail.scrollBy({ left: 350, behavior: "smooth" }); });
    }
    if (!rail.dataset.b) {
      rail.dataset.b = "1";
      rail.addEventListener("mouseenter", function () { stopAuto(); });
      rail.addEventListener("mouseleave", function () { startAuto(rail); });
      rail.addEventListener("touchstart", function () { stopAuto(); }, { passive: true });
    }
  }

  function startAuto(rail) {
    if (!rail) return;
    stopAuto();
    timer = setInterval(function () {
      if (document.hidden) return;
      var w = rail.querySelector(".scene-card");
      if (!w) return;
      var step = w.offsetWidth + 18;
      if (rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 12) {
        rail.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        rail.scrollBy({ left: step, behavior: "smooth" });
      }
    }, 3600);
  }
  function stopAuto() {
    if (timer) { clearInterval(timer); timer = null; }
  }

  document.addEventListener("sj:render", render);
  document.addEventListener("visibilitychange", function () {
    var rail = document.getElementById("sceneRail");
    if (document.hidden) stopAuto(); else startAuto(rail);
  });
})();
