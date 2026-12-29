(function () {
  "use strict";

  var root = document.documentElement;
  var readView = document.getElementById("read-view");
  var makeView = document.getElementById("make-view");
  var buttons = Array.prototype.slice.call(document.querySelectorAll("[data-mode-btn]"));
  var bar = document.querySelector(".progress__bar");
  var STORE = "ak-portfolio-mode";

  // Declared before setMode() runs: setMode calls revealScan() and updateProgress().
  var revealables = [];
  var io = null;

  function setMode(mode, opts) {
    var isMake = mode === "make";
    root.setAttribute("data-mode", mode);
    readView.hidden = isMake;
    if (makeView) makeView.hidden = !isMake;
    buttons.forEach(function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-mode-btn") === mode ? "true" : "false");
    });
    try { localStorage.setItem(STORE, mode); } catch (e) {}
    if (!opts || !opts.keepScroll) {
      window.scrollTo(0, 0);
    }
    revealScan();
    updateProgress();
  }

  buttons.forEach(function (b) {
    b.addEventListener("click", function () {
      setMode(b.getAttribute("data-mode-btn"));
    });
  });

  // Restore the last mode, or honour #make
  var saved = null;
  try { saved = localStorage.getItem(STORE); } catch (e) {}
  var params = new URLSearchParams(window.location.search);
  var initial = "read";
  if (window.location.hash === "#make" || params.get("mode") === "make") initial = "make";
  else if (params.get("mode") === "read") initial = "read";
  else if (saved === "make") initial = "make";
  if (!makeView) initial = "read";
  setMode(initial, { keepScroll: true });

  // ---------- reveal on scroll ----------
  function prepareReveals() {
    var sel = ".hero__grid, .stats, .section, .project, .make__intro, .chapter";
    revealables = Array.prototype.slice.call(document.querySelectorAll(sel));
    revealables.forEach(function (el) { el.classList.add("reveal"); });
  }

  if ("IntersectionObserver" in window) {
    io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
  }

  function revealScan() {
    if (!revealables || !revealables.length) return;
    revealables.forEach(function (el) {
      if (el.closest("[hidden]")) return;
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.92) {
        el.classList.add("in");
      } else if (io) {
        io.observe(el);
      } else {
        el.classList.add("in");
      }
    });
  }

  // ---------- scroll progress (make mode) ----------
  function updateProgress() {
    if (!bar) return;
    if (root.getAttribute("data-mode") !== "make") {
      bar.style.width = "0%";
      return;
    }
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    var pct = max > 0 ? (window.scrollY / max) * 100 : 0;
    bar.style.width = Math.min(100, Math.max(0, pct)) + "%";
  }

  prepareReveals();
  revealScan();

  var ticking = false;
  window.addEventListener("scroll", function () {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      updateProgress();
      ticking = false;
    });
  }, { passive: true });

  window.addEventListener("resize", function () {
    revealScan();
    updateProgress();
  });

  // Deep link: switching modes keeps #make meaningful
  window.addEventListener("hashchange", function () {
    if (makeView && window.location.hash === "#make") setMode("make");
  });
})();

/* ---------- the 97 responses: interactive grid ---------- */
(function () {
  "use strict";
  var panels = Array.prototype.slice.call(document.querySelectorAll("[data-survey]"));
  if (!panels.length) return;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var canObserve = "IntersectionObserver" in window;

  panels.forEach(function (panel) {
    var total = parseInt(panel.getAttribute("data-total"), 10) || 0;
    var lit = parseInt(panel.getAttribute("data-lit"), 10) || 0;
    var grid = panel.querySelector(".survey__grid");
    var btn = panel.querySelector("[data-survey-btn]");
    var fig = panel.querySelector("[data-survey-fig]");
    var cap = panel.querySelector("[data-survey-cap]");
    if (!grid || !total) return;

    var frag = document.createDocumentFragment();
    for (var i = 0; i < total; i++) {
      var cell = document.createElement("span");
      cell.className = "survey__cell";
      cell.style.setProperty("--d", Math.round(i * 7) + "ms");
      if (i < lit) cell.setAttribute("data-lit", "");
      frag.appendChild(cell);
    }
    grid.appendChild(frag);

    var on = false;
    var touched = false;
    var auto = null;

    function render() {
      if (on) panel.classList.add("is-lit");
      else panel.classList.remove("is-lit");
      if (btn) {
        btn.setAttribute("aria-pressed", on ? "true" : "false");
        btn.textContent = on ? "Show all " + total : "Show the 51% who named safety";
      }
      if (fig) fig.textContent = on ? "51%" : String(total);
      if (cap) cap.textContent = on ? "named safety as the barrier" : "responses collected";
    }

    function light() {
      if (touched) return;
      on = true;
      render();
    }

    if (btn) {
      btn.addEventListener("click", function () {
        touched = true;
        if (auto) window.clearTimeout(auto);
        on = !on;
        render();
      });
    }

    render();

    if (!canObserve) {
      grid.classList.add("in");
      light();
      return;
    }

    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("in");
        obs.unobserve(entry.target);
        if (reduce) light();
        else auto = window.setTimeout(light, 850);
      });
    }, { threshold: 0.15 });
    obs.observe(grid);
  });
})();
