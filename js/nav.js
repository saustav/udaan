(function () {
  var LINKS = [
    { id: "home", label: "Home", href: "index.html" },
    { id: "about", label: "About Us", href: "about.html" },
    {
      id: "programs",
      label: "Programs",
      href: "programs.html",
      children: [
        {
          label: "DMD — Disaster Mitigating Drone",
          href: "programs/dmd.html",
        },
        {
          label: "Rasuwa–Nuwakot Disaster Response",
          href: "news/flood-response-drone-pilots-2083.html",
        },
      ],
    },
    { id: "events", label: "Events", href: "events.html" },
    { id: "news", label: "News", href: "news/" },
    { id: "contact", label: "Contact", href: "contact.html" },
  ];

  var MEMBER_JOIN_URL = "/join/";
  var MEMBER_LOGIN_URL = "/member-login/";

  function getBasePath() {
    if (document.querySelector("base[href]")) {
      return "";
    }
    var path = window.location.pathname;
    if (
      path.indexOf("/events/") !== -1 ||
      path.indexOf("/news/") !== -1 ||
      path.indexOf("/programs/") !== -1
    ) {
      return "../";
    }
    return "";
  }

  function resolveActivePage() {
    var path = window.location.pathname;
    var file = path.split("/").pop() || "index.html";

    if (file === "about.html") return "about";
    if (file === "contact.html") return "contact";
    if (file === "events.html" || path.indexOf("/events/") !== -1) return "events";
    if (path.indexOf("/news/") !== -1) return "news";
    if (file === "programs.html" || path.indexOf("/programs/") !== -1) return "programs";
    return "home";
  }

  function renderDropdown(link, isActive, base) {
    var triggerClass = isActive
      ? "text-primary font-semibold"
      : "text-on-surface-variant hover:text-primary transition-colors duration-200";
    var childLinks = link.children
      .map(function (child) {
        return (
          '<a class="block px-4 py-3 text-sm text-on-surface-variant hover:text-primary hover:bg-surface-container transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg mx-1" href="' +
          base +
          child.href +
          '">' +
          child.label +
          "</a>"
        );
      })
      .join("");

    return (
      '<div class="nav-dropdown relative group">' +
      '<a class="' +
      triggerClass +
      ' flex items-center gap-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg px-1 py-1" href="' +
      base +
      link.href +
      '"' +
      (isActive ? ' aria-current="page"' : "") +
      ">" +
      link.label +
      '<span class="material-symbols-outlined text-base leading-none transition-transform duration-200 motion-reduce:transition-none group-hover:rotate-180" aria-hidden="true">expand_more</span>' +
      "</a>" +
      '<div class="absolute top-full left-0 pt-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible group-focus-within:opacity-100 group-focus-within:visible transition-all duration-200 z-50 motion-reduce:transition-none">' +
      '<div class="bg-surface-bright rounded-xl shadow-card-hover border border-outline-variant py-2 min-w-[260px] overflow-hidden">' +
      childLinks +
      "</div></div></div>"
    );
  }

  function renderNavLinks(base, activePage, forMobile) {
    return LINKS.map(function (link) {
      var isActive = link.id === activePage;

      if (link.children && !forMobile) {
        return renderDropdown(link, isActive, base);
      }

      var className = isActive
        ? "text-primary font-semibold"
        : "text-on-surface-variant hover:text-primary transition-colors duration-200";

      var mobileClass = forMobile
        ? " mobile-nav-link py-3 px-4 rounded-xl hover:bg-surface-container "
        : " ";

      var dropdownChildren = "";
      if (link.children && forMobile) {
        dropdownChildren = link.children
          .map(function (child) {
            return (
              '<a class="mobile-nav-sublink py-2 pl-8 pr-4 text-sm text-on-surface-variant hover:text-primary transition-colors duration-200 cursor-pointer" href="' +
              base +
              child.href +
              '">' +
              child.label +
              "</a>"
            );
          })
          .join("");
      }

      return (
        '<a class="' +
        className +
        mobileClass +
        'cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg" href="' +
        base +
        link.href +
        '"' +
        (isActive ? ' aria-current="page"' : "") +
        ">" +
        link.label +
        "</a>" +
        dropdownChildren
      );
    }).join(forMobile ? "" : "");
  }

  function renderMemberActions(forMobile) {
    var loginClass = forMobile
      ? "mobile-nav-link py-3 px-4 rounded-xl text-on-surface-variant hover:text-primary hover:bg-surface-container transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      : "hidden lg:inline-flex items-center whitespace-nowrap text-sm font-semibold text-primary border border-primary/30 hover:bg-primary/5 px-4 py-2 rounded-full transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary";
    var joinClass = forMobile
      ? "mobile-nav-cta mt-2 text-center bg-cta hover:bg-primary-container text-on-primary px-5 py-3 rounded-full font-semibold transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      : "hidden lg:inline-flex items-center whitespace-nowrap text-sm font-semibold bg-cta hover:bg-primary-container text-on-primary px-4 py-2 rounded-full transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-cta";

    return (
      '<a class="' +
      loginClass +
      '" href="' +
      MEMBER_LOGIN_URL +
      '">Member Login</a>' +
      '<a class="' +
      joinClass +
      '" href="' +
      MEMBER_JOIN_URL +
      '">Become a Member</a>'
    );
  }

  function renderNav(container) {
    var base = getBasePath();
    var activePage = container.dataset.page || resolveActivePage();
    var desktopLinks = renderNavLinks(base, activePage, false);
    var mobileLinks = renderNavLinks(base, activePage, true);

    container.innerHTML =
      '<nav class="fixed z-50 inset-x-0 site-gutter" aria-label="Main navigation">' +
      '<div class="mobile-menu-backdrop" aria-hidden="true"></div>' +
      '<div class="site-nav-bar flex justify-between items-center bg-surface-bright/90 backdrop-blur-md shadow-nav rounded-2xl border border-outline-variant/60 px-4 sm:px-6 w-full max-w-7xl">' +
      '<a class="flex items-center shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg" href="' +
      base +
      'index.html" aria-label="UDAAN home">' +
      '<img class="h-11 sm:h-16 w-auto object-contain" width="487" height="512" src="' +
      base +
      'assets/udaan-logo.svg" alt="Nepal Unmanned Aircraft (Drone) Association — UDAAN official logo"/>' +
      "</a>" +
      '<div class="hidden lg:flex items-center gap-8">' +
      desktopLinks +
      "</div>" +
      '<div class="flex items-center gap-2 sm:gap-3">' +
      renderMemberActions(false) +
      '<button type="button" id="mobile-menu-btn" class="lg:hidden flex items-center justify-center min-w-[44px] min-h-[44px] p-2 rounded-xl text-on-surface hover:bg-surface-container transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary" aria-expanded="false" aria-controls="mobile-menu">' +
      '<span class="sr-only">Toggle menu</span>' +
      '<span class="material-symbols-outlined text-2xl" id="menu-icon-open" aria-hidden="true">menu</span>' +
      "</button></div></div>" +
      '<div id="mobile-menu" class="hidden lg:hidden mt-2 bg-surface-bright/95 backdrop-blur-md rounded-2xl border border-outline-variant/60 shadow-nav overflow-hidden">' +
      '<div class="mobile-menu-inner flex flex-col px-4 py-3">' +
      '<div class="mobile-menu-links flex flex-col">' +
      mobileLinks +
      "</div>" +
      '<div class="mobile-menu-actions mt-2 flex flex-col">' +
      renderMemberActions(true) +
      "</div>" +
      "</div></div></nav>";
  }

  function setMobileMenuOpen(container, open) {
    var btn = container.querySelector("#mobile-menu-btn");
    var menu = container.querySelector("#mobile-menu");

    if (!btn || !menu) return;

    menu.classList.toggle("hidden", !open);
    btn.setAttribute("aria-expanded", String(open));
    updateMobileMenuScrollHint(menu);
    document.body.classList.toggle("mobile-menu-open", open);

    var memberBar = document.getElementById("mobile-member-bar");
    if (memberBar) {
      memberBar.classList.toggle("mobile-member-bar--hidden", open);
    }
  }

  // Mark the open phone menu when its link list is taller than the box and scrolls,
  // and while more links are hidden below
  function updateMobileMenuScrollHint(menu) {
    var links = menu.querySelector(".mobile-menu-links");
    if (!links) return;
    var scrolls = !menu.classList.contains("hidden") && links.scrollHeight > links.clientHeight + 1;
    menu.classList.toggle("mobile-menu--scrolls", scrolls);
    menu.classList.toggle(
      "mobile-menu--more",
      scrolls && links.scrollTop + links.clientHeight < links.scrollHeight - 1
    );
  }

  // Desktop Programs dropdown: Escape hides it (even while hovered) and returns
  // focus to "Programs"; it opens again when the pointer or focus comes back
  function setupDropdowns(container) {
    container.querySelectorAll(".nav-dropdown").forEach(function (group) {
      var trigger = group.querySelector("a");

      group.addEventListener("mouseenter", function () {
        group.classList.remove("nav-dropdown--dismissed");
      });

      group.addEventListener("focusin", function (event) {
        if (!event.relatedTarget || !group.contains(event.relatedTarget)) {
          group.classList.remove("nav-dropdown--dismissed");
        }
      });

      document.addEventListener("keydown", function (event) {
        if (event.key !== "Escape") return;
        var hasFocus = group.contains(document.activeElement);
        if (!hasFocus && !group.matches(":hover")) return;
        group.classList.add("nav-dropdown--dismissed");
        if (hasFocus) trigger.focus();
      });
    });
  }

  // "Skip to main content": first stop for keyboard users, shown only when focused.
  // Added outside #site-nav so the pre-rendered HTML never holds a second copy.
  function addSkipLink() {
    var main = document.querySelector("main");
    if (!main || document.querySelector(".skip-link")) return;

    if (!main.id) main.id = "main";

    var link = document.createElement("a");
    link.className = "skip-link";
    // Full path: pages in subfolders use <base href="../">, so a bare "#main" would open the home page
    link.href = window.location.pathname + window.location.search + "#" + main.id;
    link.textContent = "Skip to main content";
    // <main> is focusable only while the skip link sends focus there, so clicks
    // on page text don't move the Tab starting point back to the top
    link.addEventListener("click", function (event) {
      event.preventDefault();
      if (!main.hasAttribute("tabindex")) {
        main.setAttribute("tabindex", "-1");
        main.addEventListener(
          "blur",
          function () {
            main.removeAttribute("tabindex");
          },
          { once: true }
        );
      }
      main.focus({ preventScroll: true });
      main.scrollIntoView();
    });

    document.body.insertBefore(link, document.body.firstChild);
  }

  function renderMobileMemberBar(activePage) {
    if (activePage === "contact") return;

    var existing = document.getElementById("mobile-member-bar");
    if (existing) existing.remove();

    var bar = document.createElement("div");
    bar.id = "mobile-member-bar";
    bar.className = "mobile-member-bar lg:hidden";
    bar.setAttribute("role", "region");
    bar.setAttribute("aria-label", "Membership call to action");
    bar.innerHTML =
      '<a class="mobile-member-bar__link" href="' +
      MEMBER_JOIN_URL +
      '">' +
      '<span class="mobile-member-bar__label">Become a Member</span>' +
      '<span class="material-symbols-outlined mobile-member-bar__icon" aria-hidden="true">arrow_forward</span>' +
      "</a>";

    document.body.appendChild(bar);
  }

  function setupMobileMenu(container) {
    var btn = container.querySelector("#mobile-menu-btn");
    var menu = container.querySelector("#mobile-menu");

    if (!btn || !menu) return;

    btn.addEventListener("click", function () {
      setMobileMenuOpen(container, menu.classList.contains("hidden"));
    });

    var menuLinks = menu.querySelector(".mobile-menu-links");
    if (menuLinks) {
      menuLinks.addEventListener("scroll", function () {
        updateMobileMenuScrollHint(menu);
      });
    }

    menu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        setMobileMenuOpen(container, false);
      });
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !menu.classList.contains("hidden")) {
        var active = document.activeElement;
        setMobileMenuOpen(container, false);
        if (!active || active === document.body || container.contains(active)) {
          btn.focus();
        }
      }
    });

    // Tabbing out of the header while the menu is open closes it (focus stays where it went)
    container.addEventListener("focusout", function (event) {
      if (menu.classList.contains("hidden")) return;
      if (event.relatedTarget && !container.contains(event.relatedTarget)) {
        setMobileMenuOpen(container, false);
      }
    });

    // Tapping or clicking anywhere outside the open menu (incl. the backdrop) closes it
    document.addEventListener("click", function (event) {
      if (menu.classList.contains("hidden")) return;
      if (menu.contains(event.target) || btn.contains(event.target)) return;
      setMobileMenuOpen(container, false);
    });

    window.addEventListener("resize", function () {
      if (window.matchMedia("(min-width: 1024px)").matches) {
        setMobileMenuOpen(container, false);
      } else {
        updateMobileMenuScrollHint(menu);
      }
    });
  }

  // Icons stay blank until Google's icon font has loaded (for good if it is
  // blocked). Mark the page meanwhile so CSS can draw the menu button and the
  // slider arrows instead.
  function watchIconFont() {
    var fonts = document.fonts;
    if (!fonts || !fonts.forEach || !fonts.addEventListener) return;
    var root = document.documentElement;

    function update() {
      var loaded = false;
      fonts.forEach(function (face) {
        if (face.status === "loaded" && face.family.replace(/["']/g, "") === "Material Symbols Outlined") {
          loaded = true;
        }
      });
      if (!loaded) return;
      root.classList.remove("icon-font-pending");
      fonts.removeEventListener("loadingdone", update);
      window.removeEventListener("load", update);
    }

    root.classList.add("icon-font-pending");
    fonts.addEventListener("loadingdone", update);
    window.addEventListener("load", update);
    update();
  }

  watchIconFont();

  document.addEventListener("DOMContentLoaded", function () {
    var container = document.getElementById("site-nav");
    if (!container) return;

    var activePage = container.dataset.page || resolveActivePage();

    addSkipLink();
    renderNav(container);
    setupMobileMenu(container);
    setupDropdowns(container);
    renderMobileMemberBar(activePage);

    container.addEventListener("click", function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var link = e.target.closest('a[href$="index.html"]');
      if (!link) return;
      var norm = function (p) { return p.replace(/index\.html$/, ""); };
      if (norm(new URL(link.href, window.location.href).pathname) !== norm(window.location.pathname)) return;
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });
})();
