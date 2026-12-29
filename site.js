(function () {
  var root = document.documentElement;
  var toggle = document.getElementById("theme-toggle");

  function apply(theme) {
    root.setAttribute("data-theme", theme);
    if (toggle) toggle.setAttribute("aria-label", theme === "dark" ? "Switch to light theme" : "Switch to dark theme");
  }
  apply(root.getAttribute("data-theme") || "light");

  if (toggle) {
    toggle.hidden = false;
    toggle.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      apply(next);
      try { localStorage.setItem("theme", next); } catch (e) {}
    });
  }

  var filters = document.getElementById("filters");
  if (filters) {
    filters.hidden = false;
    var buttons = filters.querySelectorAll("button");
    var cards = document.querySelectorAll(".project[data-tags]");
    buttons.forEach(function (button) {
      button.addEventListener("click", function () {
        var filter = button.dataset.filter;
        buttons.forEach(function (b) { b.setAttribute("aria-pressed", String(b === button)); });
        cards.forEach(function (card) {
          card.hidden = filter !== "all" && card.dataset.tags.split(" ").indexOf(filter) === -1;
        });
      });
    });
  }
})();
