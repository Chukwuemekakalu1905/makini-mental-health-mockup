(function () {
  "use strict";

  var navToggle = document.getElementById("nav-toggle");
  var siteNav = document.getElementById("site-nav");
  var formWrap = document.getElementById("form-wrap");
  var formSuccess = document.getElementById("form-success");
  var slides = document.querySelectorAll(".hero-slide");
  var dots = document.querySelectorAll(".hero-dot");
  var slideIndex = 0;
  var slideTimer = null;

  function setNavOpen(open) {
    if (!navToggle || !siteNav) return;
    siteNav.classList.toggle("is-open", open);
    navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    navToggle.setAttribute("aria-label", open ? (navToggle.getAttribute("data-label-close") || "Close menu") : (navToggle.getAttribute("data-label-open") || "Open menu"));
    document.body.classList.toggle("nav-open", open);
  }

  if (navToggle && siteNav) {
    navToggle.addEventListener("click", function () {
      setNavOpen(!siteNav.classList.contains("is-open"));
    });

    siteNav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        setNavOpen(false);
      });
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") setNavOpen(false);
    });
  }

  function showSlide(index) {
    if (!slides.length) return;
    slideIndex = (index + slides.length) % slides.length;
    slides.forEach(function (slide, i) {
      slide.classList.toggle("is-active", i === slideIndex);
    });
    dots.forEach(function (dot, i) {
      var active = i === slideIndex;
      dot.classList.toggle("is-active", active);
      dot.setAttribute("aria-selected", active ? "true" : "false");
    });
  }

  function startSlider() {
    stopSlider();
    if (slides.length < 2) return;
    slideTimer = window.setInterval(function () {
      showSlide(slideIndex + 1);
    }, 7000);
  }

  function stopSlider() {
    if (slideTimer) {
      window.clearInterval(slideTimer);
      slideTimer = null;
    }
  }

  if (slides.length) {
    showSlide(0);
    startSlider();
    dots.forEach(function (dot, i) {
      dot.addEventListener("click", function () {
        showSlide(i);
        startSlider();
      });
    });
  }

  // Referral type tabs (progressive enhancement: both forms stack if JS is off)
  var refTabs = document.querySelector("[data-ref-tabs]");
  if (refTabs) {
    var tabs = Array.prototype.slice.call(refTabs.querySelectorAll("[role=tab]"));
    var panels = Array.prototype.slice.call(document.querySelectorAll("[data-ref-panel]"));
    var selectRef = function (index, focus) {
      tabs.forEach(function (tab, i) {
        var on = i === index;
        tab.classList.toggle("is-active", on);
        tab.setAttribute("aria-selected", on ? "true" : "false");
        tab.setAttribute("tabindex", on ? "0" : "-1");
        if (panels[i]) panels[i].hidden = !on;
      });
      if (focus) tabs[index].focus();
    };
    refTabs.hidden = false;
    document.documentElement.classList.add("js-ref");
    tabs.forEach(function (tab, i) {
      tab.addEventListener("click", function () { selectRef(i, false); });
      tab.addEventListener("keydown", function (event) {
        var next = null;
        if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (i + 1) % tabs.length;
        if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = (i - 1 + tabs.length) % tabs.length;
        if (event.key === "Home") next = 0;
        if (event.key === "End") next = tabs.length - 1;
        if (next !== null) { event.preventDefault(); selectRef(next, true); }
      });
    });
    var hash = window.location.hash;
    selectRef(hash === "#panel-family" || hash === "#family" ? 1 : 0, false);
  }

  if (formWrap && formSuccess) {
    var params = new URLSearchParams(window.location.search);
    if (params.get("sent") === "1") {
      formWrap.hidden = true;
      formSuccess.hidden = false;
      formSuccess.focus();
    }
  }
})();
