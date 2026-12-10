(function () {
  var DEFAULT_SLIDES = [
    {
      src: "assets/images/hero-drone-himalayas-sunrise.webp",
      alt: "Professional drone flying over snow-capped Himalayan peaks at sunrise",
    },
    {
      src: "assets/images/hero-himalayas-dawn-drone.webp",
      alt: "Snow-capped Nepalese Himalayas at dawn with a professional drone in the foreground",
    },
    {
      src: "assets/images/hero-himalayan-peaks-drone.webp",
      alt: "Himalayan peaks with a drone hovering in the foreground",
    },
    {
      src: "assets/events/fdb-drone-training-2026.webp",
      alt: "FDB drone training session at Film Development Board, Kathmandu",
    },
    {
      src: "assets/events/nepal-drone-seminar-2026.webp",
      alt: "National panel discussion on Nepal's drone ecosystem",
    },
  ];

  var HERO_CONFIG = {
    home: {
      size: "full",
      align: "center",
      interval: 7000,
      slides: "default",
    },
    about: {
      size: "page",
      align: "center",
      interval: 6500,
      slides: [
        DEFAULT_SLIDES[1],
        DEFAULT_SLIDES[0],
        DEFAULT_SLIDES[4],
        { src: "assets/events/fpv-drone-training-2025.webp", alt: "FPV drone training workshop in Kathmandu" },
      ],
    },
    contact: {
      size: "page",
      align: "center",
      interval: 6500,
      slides: [DEFAULT_SLIDES[0], DEFAULT_SLIDES[2], DEFAULT_SLIDES[3]],
    },
    events: {
      size: "page",
      align: "center",
      interval: 6000,
      slides: [
        { src: "assets/events/fdb-drone-training-2026.webp", alt: "FDB 10-day drone training 2026" },
        { src: "assets/events/nepal-drone-seminar-2026.webp", alt: "Nepal drone seminar panel discussion" },
        { src: "assets/events/fpv-drone-training-2025.webp", alt: "FPV drone basic training workshop" },
        DEFAULT_SLIDES[2],
      ],
    },
    programs: {
      size: "page",
      align: "center",
      interval: 6500,
      slides: [
        {
          src: "assets/images/disaster-response-drone.webp",
          alt: "Drone supporting disaster response and emergency operations in mountainous Nepal",
        },
        { src: "assets/news/udaan-ndrrma-mou.webp", alt: "UDAAN and NDRRMA disaster management partnership signing" },
        DEFAULT_SLIDES[3],
        DEFAULT_SLIDES[0],
      ],
    },
    dmd: {
      size: "compact",
      align: "bottom",
      interval: 6500,
      slides: [
        { src: "assets/news/udaan-ndrrma-mou.webp", alt: "UDAAN disaster management partnership with NDRRMA" },
        {
          src: "assets/images/disaster-response-drone.webp",
          alt: "Disaster response drone operations in Nepal",
        },
        DEFAULT_SLIDES[0],
      ],
    },
    detail: {
      size: "compact",
      align: "bottom",
      interval: 8000,
      slides: "default",
    },
  };

  var SIZE_CLASSES = {
    full: "udaan-hero--size-full",
    page: "udaan-hero--size-page",
    compact: "udaan-hero--size-compact",
  };

  var ALIGN_CLASSES = {
    center: "udaan-hero--center",
    bottom: "udaan-hero--bottom",
  };

  // How long before a slide is shown its photo starts downloading (ms)
  var PRELOAD_LEAD = 3000;

  // Material Symbols "pause" / "play_arrow" as inline SVG (not in the subset icon font)
  var PAUSE_ICON =
    '<svg width="24" height="24" viewBox="0 -960 960 960" fill="currentColor" aria-hidden="true" focusable="false">' +
    '<path d="M560-200v-560h160v560H560Zm-320 0v-560h160v560H240Z"/></svg>';
  var PLAY_ICON =
    '<svg width="24" height="24" viewBox="0 -960 960 960" fill="currentColor" aria-hidden="true" focusable="false">' +
    '<path d="M320-200v-560l440 280-440 280Z"/></svg>';

  function resolveSlides(slides, basePath) {
    var list = slides === "default" ? DEFAULT_SLIDES : slides;
    return list.map(function (slide) {
      var src = slide.src;
      if (basePath && src.indexOf("http") !== 0 && src.indexOf("//") !== 0 && src.charAt(0) !== "/") {
        src = basePath + src;
      }
      var srcset = slide.srcset;
      if (srcset && basePath) {
        srcset = srcset
          .split(",")
          .map(function (candidate) {
            var c = candidate.trim();
            return c.indexOf("http") === 0 || c.charAt(0) === "/" ? c : basePath + c;
          })
          .join(", ");
      }
      return { src: src, alt: slide.alt, srcset: srcset };
    });
  }

  function resolveBasePath() {
    if (document.querySelector("base[href]")) {
      return "";
    }
    var scripts = document.getElementsByTagName("script");
    for (var i = 0; i < scripts.length; i++) {
      var src = scripts[i].getAttribute("src") || "";
      if (src.indexOf("hero.js") !== -1) {
        return src.replace(/js\/hero\.js.*$/, "");
      }
    }
    return "";
  }

  function prefersReducedMotion() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function sameImage(img, src) {
    if (!img || !src) return false;
    try {
      return new URL(img.getAttribute("src"), document.baseURI).href === new URL(src, document.baseURI).href;
    } catch (error) {
      return false;
    }
  }

  function setImageSource(img, src, srcset) {
    if (srcset) {
      img.srcset = srcset;
      img.sizes = "100vw";
    }
    img.src = src;
  }

  // Start downloading a slide's photo (no-op once it has started)
  function loadSlide(slideEl) {
    var img = slideEl && slideEl.querySelector("img[data-src]");
    if (!img) return;
    setImageSource(img, img.getAttribute("data-src"), img.getAttribute("data-srcset"));
    img.removeAttribute("data-src");
    img.removeAttribute("data-srcset");
  }

  function buildMedia(slides, existingImg) {
    var media = document.createElement("div");
    media.className = "udaan-hero__media";

    slides.forEach(function (slide, index) {
      var item = document.createElement("div");
      item.className = "udaan-hero__slide" + (index === 0 ? " is-active" : index === 1 ? " is-next" : "");
      item.setAttribute("data-slide-index", String(index));
      // Hidden slides are not read out by screen readers
      if (index > 0) item.setAttribute("aria-hidden", "true");

      // Reuse the hero <img> already in the HTML for the first slide, so the
      // browser keeps the image it has already painted (faster LCP).
      if (index === 0 && sameImage(existingImg, slide.src)) {
        existingImg.removeAttribute("class");
        item.appendChild(existingImg);
        media.appendChild(item);
        return;
      }

      var img = document.createElement("img");
      if (index === 0) {
        setImageSource(img, slide.src, slide.srcset);
        img.fetchPriority = "high";
      } else {
        // Later slides are downloaded only shortly before they are shown (loadSlide)
        img.setAttribute("data-src", slide.src);
        if (slide.srcset) img.setAttribute("data-srcset", slide.srcset);
      }
      img.alt = slide.alt;
      img.decoding = "async";
      // Same intrinsic size as the first hero image (all slides fill the same box)
      img.width = (existingImg && existingImg.getAttribute("width")) || 1280;
      img.height = (existingImg && existingImg.getAttribute("height")) || 720;

      item.appendChild(img);
      media.appendChild(item);
    });

    var overlay = document.createElement("div");
    overlay.className = "udaan-hero__overlay hero-overlay";
    overlay.setAttribute("aria-hidden", "true");
    media.appendChild(overlay);

    return media;
  }

  function buildControls(slideCount) {
    if (slideCount <= 1) return null;

    var controls = document.createElement("div");
    controls.className = "udaan-hero__controls";
    controls.setAttribute("role", "group");
    controls.setAttribute("aria-label", "Hero image slider");

    // Pause / play the automatic rotation (WCAG 2.2.2); label and icon set by setPaused()
    var pause = document.createElement("button");
    pause.type = "button";
    pause.className = "udaan-hero__nav-btn udaan-hero__pause";

    var prev = document.createElement("button");
    prev.type = "button";
    prev.className = "udaan-hero__nav-btn";
    prev.setAttribute("aria-label", "Previous slide");
    prev.innerHTML = '<span class="material-symbols-outlined" aria-hidden="true">chevron_left</span>';

    var dots = document.createElement("div");
    dots.className = "udaan-hero__dots";

    for (var i = 0; i < slideCount; i++) {
      var dot = document.createElement("button");
      dot.type = "button";
      dot.className = "udaan-hero__dot" + (i === 0 ? " is-active" : "");
      dot.setAttribute("aria-label", "Slide " + (i + 1) + " of " + slideCount);
      if (i === 0) dot.setAttribute("aria-current", "true");
      dot.setAttribute("data-slide-to", String(i));
      dots.appendChild(dot);
    }

    var next = document.createElement("button");
    next.type = "button";
    next.className = "udaan-hero__nav-btn";
    next.setAttribute("aria-label", "Next slide");
    next.innerHTML = '<span class="material-symbols-outlined" aria-hidden="true">chevron_right</span>';

    controls.appendChild(pause);
    controls.appendChild(prev);
    controls.appendChild(dots);
    controls.appendChild(next);

    return { controls: controls, pause: pause, prev: prev, next: next, dots: dots };
  }

  function initSlider(section, slides, interval) {
    if (slides.length <= 1) return;

    var media = section.querySelector(".udaan-hero__media");
    if (!media) return;

    var slideEls = media.querySelectorAll(".udaan-hero__slide");
    var ui = buildControls(slides.length);
    if (!ui) return;

    section.appendChild(ui.controls);

    var index = 0;
    var timer = null;
    var preloadTimer = null;
    // Rotation runs only while not paused by the visitor and not hovered or focused.
    // With "reduce motion" set, the slideshow starts paused (Play still works).
    var paused = false;
    var hovered = false;
    var focused = false;

    function setPaused(value) {
      paused = value;
      ui.pause.setAttribute("aria-label", paused ? "Play slideshow" : "Pause slideshow");
      ui.pause.innerHTML = paused ? PLAY_ICON : PAUSE_ICON;
    }

    function wrap(i) {
      return (i + slideEls.length) % slideEls.length;
    }

    function setSlide(nextIndex) {
      index = wrap(nextIndex);
      loadSlide(slideEls[index]);
      loadSlide(slideEls[wrap(index + 1)]);

      ui.dots.querySelectorAll(".udaan-hero__dot").forEach(function (dot, i) {
        dot.classList.toggle("is-active", i === index);
        if (i === index) dot.setAttribute("aria-current", "true");
        else dot.removeAttribute("aria-current");
      });

      // Keep the current photo on screen until the new one has downloaded
      var shown = index;
      var img = slideEls[shown].querySelector("img");
      if (img && !img.complete) {
        var show = function () {
          img.removeEventListener("load", show);
          img.removeEventListener("error", show);
          if (index === shown) showSlide(shown);
        };
        img.addEventListener("load", show);
        img.addEventListener("error", show);
      } else {
        showSlide(shown);
      }
    }

    function showSlide(shown) {
      slideEls.forEach(function (el, i) {
        el.classList.toggle("is-active", i === shown);
        el.classList.toggle("is-next", i !== shown && i === wrap(shown + 1));
        if (i === shown) el.removeAttribute("aria-hidden");
        else el.setAttribute("aria-hidden", "true");
      });
    }

    function nextSlide() {
      setSlide(index + 1);
    }

    function prevSlide() {
      setSlide(index - 1);
    }

    // (Re)start the timer if rotation is allowed right now, otherwise stop it
    function startAutoplay() {
      stopAutoplay();
      if (paused || hovered || focused) return;
      timer = window.setInterval(function () {
        // Photo still downloading (slow connection): keep this slide, try next time
        var img = slideEls[wrap(index + 1)].querySelector("img");
        if (img && (img.hasAttribute("data-src") || !img.complete)) {
          loadSlide(slideEls[wrap(index + 1)]);
          return;
        }
        nextSlide();
      }, interval);
      // Download the coming slide a few seconds before it is shown
      preloadTimer = window.setTimeout(function () {
        loadSlide(slideEls[wrap(index + 1)]);
      }, Math.max(0, interval - PRELOAD_LEAD));
    }

    function stopAutoplay() {
      if (timer) {
        window.clearInterval(timer);
        timer = null;
      }
      if (preloadTimer) {
        window.clearTimeout(preloadTimer);
        preloadTimer = null;
      }
    }

    ui.pause.addEventListener("click", function () {
      setPaused(!paused);
      // Play starts rotating at once, even with the pointer or focus on the button
      if (!paused) hovered = focused = false;
      startAutoplay();
    });

    ui.next.addEventListener("click", function () {
      nextSlide();
      startAutoplay();
    });

    ui.prev.addEventListener("click", function () {
      prevSlide();
      startAutoplay();
    });

    ui.dots.addEventListener("click", function (event) {
      var dot = event.target.closest("[data-slide-to]");
      if (!dot) return;
      setSlide(parseInt(dot.getAttribute("data-slide-to"), 10));
      startAutoplay();
    });

    // About to use the controls (arrows or any dot): fetch all slide photos
    function loadAll() {
      slideEls.forEach(loadSlide);
    }
    ui.controls.addEventListener("pointerenter", loadAll);
    ui.controls.addEventListener("focusin", loadAll);

    section.addEventListener("mouseenter", function () {
      hovered = true;
      stopAutoplay();
    });
    section.addEventListener("mouseleave", function () {
      hovered = false;
      startAutoplay();
    });
    section.addEventListener("focusin", function () {
      focused = true;
      stopAutoplay();
    });
    section.addEventListener("focusout", function (event) {
      if (section.contains(event.relatedTarget)) return;
      focused = false;
      startAutoplay();
    });

    setPaused(prefersReducedMotion());
    startAutoplay();
  }

  function slidesFromSection(section, config, basePath) {
    var custom = section.getAttribute("data-udaan-slides");
    if (custom) {
      try {
        return resolveSlides(JSON.parse(custom), basePath);
      } catch (error) {
        /* fall through to preset */
      }
    }
    return resolveSlides(config.slides, basePath);
  }

  function upgradeSection(section) {
    var key = section.getAttribute("data-udaan-hero");
    if (!key || !HERO_CONFIG[key]) return;

    var config = HERO_CONFIG[key];
    var basePath = resolveBasePath();
    var slides = slidesFromSection(section, config, basePath);

    section.classList.add("udaan-hero");
    Object.keys(SIZE_CLASSES).forEach(function (k) {
      section.classList.remove(SIZE_CLASSES[k]);
    });
    Object.keys(ALIGN_CLASSES).forEach(function (k) {
      section.classList.remove(ALIGN_CLASSES[k]);
    });
    section.classList.add(SIZE_CLASSES[config.size] || SIZE_CLASSES.page);
    section.classList.add(ALIGN_CLASSES[config.align] || ALIGN_CLASSES.center);

    var bg = section.querySelector(":scope > .absolute.inset-0.z-0");
    if (bg) {
      var existingImg = bg.querySelector("img");
      if (existingImg) existingImg.remove();
      bg.replaceWith(buildMedia(slides, existingImg));
    } else if (!section.querySelector(".udaan-hero__media")) {
      section.insertBefore(buildMedia(slides), section.firstChild);
    }

    var content = section.querySelector(":scope > .relative.z-10");
    if (content) {
      content.classList.add("udaan-hero__content");
    }

    initSlider(section, slides, config.interval || 6500);
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll("[data-udaan-hero]").forEach(upgradeSection);
  });
})();
