(function () {
  var root = document.documentElement;
  root.classList.add("js");

  var header = document.querySelector("[data-header]");
  if (header) {
    var onScroll = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 40);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  document.querySelectorAll("[data-compare]").forEach(initCompare);

  var reveals = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    reveals.forEach(function (el) { el.classList.add("is-visible"); });
    return;
  }

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });

  document.querySelectorAll(".coming-card").forEach(function (el, i) {
    el.style.transitionDelay = i * 0.08 + "s";
  });

  reveals.forEach(function (el) { observer.observe(el); });

  function initCompare(el) {
    var handle = el.querySelector(".compare-handle");
    var pos = 50;
    var dragging = false;

    function set(value) {
      pos = Math.min(100, Math.max(0, value));
      var rounded = Math.round(pos);
      el.style.setProperty("--pos", pos + "%");
      handle.setAttribute("aria-valuenow", rounded);
      handle.setAttribute("aria-valuetext", rounded + "% today, " + (100 - rounded) + "% the vision");
    }

    function fromPointer(e) {
      var rect = el.getBoundingClientRect();
      set(((e.clientX - rect.left) / rect.width) * 100);
    }

    el.addEventListener("pointerdown", function (e) {
      if (e.button !== 0) return;
      dragging = true;
      el.classList.add("is-dragging");
      el.setPointerCapture(e.pointerId);
      fromPointer(e);
    });

    el.addEventListener("pointermove", function (e) {
      if (dragging) fromPointer(e);
    });

    function stop() {
      if (!dragging) return;
      dragging = false;
      el.classList.remove("is-dragging");
      handle.focus({ preventScroll: true });
    }
    el.addEventListener("pointerup", stop);
    el.addEventListener("pointercancel", stop);

    handle.addEventListener("keydown", function (e) {
      var step = e.shiftKey ? 10 : 2;
      var next = {
        ArrowLeft: pos - step,
        ArrowDown: pos - step,
        ArrowRight: pos + step,
        ArrowUp: pos + step,
        PageDown: pos - 10,
        PageUp: pos + 10,
        Home: 0,
        End: 100
      }[e.key];
      if (next === undefined) return;
      e.preventDefault();
      set(next);
    });
  }
})();
