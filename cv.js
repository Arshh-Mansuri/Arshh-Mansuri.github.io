(function () {
  var bar = document.getElementById("viewer-bar");
  var controls = document.getElementById("controls");
  var pdfView = document.getElementById("pdf-view");
  var textView = document.getElementById("text-view");
  var stage = document.getElementById("cv-stage");
  var stack = document.getElementById("cv-pages");
  var pages = Array.prototype.slice.call(stack.querySelectorAll("img"));
  var viewButtons = bar.querySelectorAll("[data-view]");
  var prev = document.getElementById("prev-page");
  var next = document.getElementById("next-page");
  var label = document.getElementById("page-label");
  var zoomOut = document.getElementById("zoom-out");
  var zoomIn = document.getElementById("zoom-in");
  var zoomReset = document.getElementById("zoom-reset");

  var levels = [0.75, 1, 1.25, 1.5, 2, 2.5];
  var zoom = 1;
  var current = 0;
  var view = "pdf";

  function offset() { return bar.getBoundingClientRect().bottom + 12; }

  function setPage(i) {
    current = i;
    label.textContent = (i + 1) + " / " + pages.length;
    label.setAttribute("aria-label", "Page " + (i + 1) + " of " + pages.length);
    prev.disabled = i === 0;
    next.disabled = i === pages.length - 1;
  }

  function goTo(i) {
    i = Math.max(0, Math.min(pages.length - 1, i));
    var barBottom = parseFloat(getComputedStyle(bar).top) + bar.offsetHeight + 12;
    window.scrollTo({ top: pages[i].getBoundingClientRect().top + window.scrollY - barBottom });
    setPage(i);
  }

  function track() {
    if (view !== "pdf") return;
    var line = offset() + (window.innerHeight - offset()) / 3;
    var i = 0;
    pages.forEach(function (page, n) { if (page.getBoundingClientRect().top <= line) i = n; });
    var atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    if (atEnd && window.scrollY > 0) i = pages.length - 1;
    if (i !== current) setPage(i);
  }

  function setZoom(index) {
    var anchor = pages[current];
    var before = anchor.getBoundingClientRect();
    var ratio = (offset() - before.top) / before.height;
    var centre = (stage.scrollLeft + stage.clientWidth / 2) / stage.scrollWidth;
    zoom = Math.max(0, Math.min(levels.length - 1, index));
    stack.style.setProperty("--zoom", levels[zoom]);
    zoomReset.textContent = Math.round(levels[zoom] * 100) + "%";
    zoomReset.setAttribute("aria-label", "Zoom " + zoomReset.textContent + ". Reset to fit width");
    zoomOut.disabled = zoom === 0;
    zoomIn.disabled = zoom === levels.length - 1;
    stage.scrollLeft = centre * stage.scrollWidth - stage.clientWidth / 2;
    if (ratio > 0 || current > 0) {
      var after = anchor.getBoundingClientRect();
      window.scrollTo({ top: window.scrollY + after.top + Math.max(0, ratio) * after.height - offset(), behavior: "instant" });
    }
  }

  function setView(name) {
    view = name === "text" ? "text" : "pdf";
    pdfView.hidden = view !== "pdf";
    controls.hidden = view !== "pdf";
    textView.hidden = view !== "text";
    viewButtons.forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.view === view)); });
    var url = new URL(location.href);
    if (view === "text") url.searchParams.set("view", "text"); else url.searchParams.delete("view");
    try { history.replaceState(null, "", url); } catch (e) {}
    track();
  }

  function switchView(name) {
    var top = document.getElementById("viewer").getBoundingClientRect().top + window.scrollY - parseFloat(getComputedStyle(bar).top);
    setView(name);
    if (window.scrollY > top) window.scrollTo({ top: top, behavior: "instant" });
  }

  viewButtons.forEach(function (b) { b.addEventListener("click", function () { switchView(b.dataset.view); }); });
  document.getElementById("hint-text").addEventListener("click", function () { switchView("text"); });
  prev.addEventListener("click", function () { goTo(current - 1); });
  next.addEventListener("click", function () { goTo(current + 1); });
  zoomOut.addEventListener("click", function () { setZoom(zoom - 1); });
  zoomIn.addEventListener("click", function () { setZoom(zoom + 1); });
  zoomReset.addEventListener("click", function () { setZoom(1); });
  window.addEventListener("scroll", track, { passive: true });
  window.addEventListener("resize", track);
  document.addEventListener("keydown", function (e) {
    if (view !== "pdf" || e.ctrlKey || e.metaKey || e.altKey) return;
    var canPan = stage.scrollWidth > stage.clientWidth + 1;
    if (e.key === "+" || e.key === "=") setZoom(zoom + 1);
    else if (e.key === "-") setZoom(zoom - 1);
    else if (e.key === "0") setZoom(1);
    else if (!canPan && e.key === "ArrowRight") goTo(current + 1);
    else if (!canPan && e.key === "ArrowLeft") goTo(current - 1);
  });

  bar.hidden = false;
  document.getElementById("mobile-hint").hidden = false;
  setPage(0);
  setZoom(1);
  setView(new URLSearchParams(location.search).get("view"));
})();
