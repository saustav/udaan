(function () {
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

  // Date in <meta property="og:updated_time"> (set at deploy from git history
  // by scripts/update-modified-dates.py), read as text so the visitor's
  // timezone cannot shift the day; null if missing or not a real date.
  function pageUpdated() {
    var meta = document.querySelector('meta[property="og:updated_time"]');
    var m = /^(\d{4})-(\d{2})-(\d{2})(?!\d)/.exec((meta && meta.getAttribute("content")) || "");
    if (!m) return null;
    var y = +m[1], mo = +m[2], d = +m[3];
    var check = new Date(Date.UTC(y, mo - 1, d));
    if (check.getUTCFullYear() !== y || check.getUTCMonth() !== mo - 1 || check.getUTCDate() !== d) return null;
    return { y: y, m: mo, d: d, iso: m[1] + "-" + m[2] + "-" + m[3] };
  }

  // "Page last updated" line; nothing on pages without the meta (Privacy and
  // Terms keep their own date, 404)
  function lastUpdatedLine(u) {
    if (!u) return "";
    var months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    return '<p class="text-white/60 text-xs mt-1">Page last updated: <time datetime="' + u.iso + '">' + u.d + " " + months[u.m - 1] + " " + u.y + "</time></p>";
  }

  function renderSocialIconLink(href, label, icon, className) {
    return (
      '<a class="' +
      className +
      '" href="' +
      href +
      '" rel="noopener noreferrer" target="_blank" aria-label="' +
      label +
      '">' +
      (window.UDAAN_SOCIAL && window.UDAAN_SOCIAL.icon(icon, "w-5 h-5") ||
        '<span class="material-symbols-outlined text-xl leading-none" aria-hidden="true">' + icon + "</span>") +
      "</a>"
    );
  }

  function renderFooterSocialBlocks() {
    if (!window.UDAAN_SOCIAL) return { profiles: "", share: "" };

    var iconClass =
      "inline-flex items-center justify-center shrink-0 w-10 h-10 rounded-full bg-white text-primary hover:bg-primary-container hover:text-white transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white";
    var shareIconClass =
      "inline-flex items-center justify-center shrink-0 w-9 h-9 rounded-full bg-white text-primary hover:bg-primary-container hover:text-white transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white";

    var profiles = window.UDAAN_SOCIAL.profileList()
      .map(function (item) {
        return renderSocialIconLink(item.href, "Follow UDAAN on " + item.label, item.icon, iconClass);
      })
      .join("");

    profiles +=
      renderSocialIconLink(
        getBasePath() + "contact.html",
        "Email UDAAN",
        "mail",
        iconClass
      ).replace("<a ", '<a data-u="info" data-d="udaan.org.np" ');

    var share = window.UDAAN_SOCIAL.shareList()
      .map(function (item) {
        return renderSocialIconLink(item.href, item.label, item.icon, shareIconClass);
      })
      .join("");

    return { profiles: profiles, share: share };
  }

  function renderFooter(container) {
    var base = getBasePath();
    var social = renderFooterSocialBlocks();
    var updated = pageUpdated();
    // never earlier than the page's own date or 2026, even if the visitor's clock is wrong
    var endYear = Math.max(new Date().getFullYear(), updated ? updated.y : 0, 2026);

    container.innerHTML =
      '<footer class="bg-primary text-white w-full mt-16" id="contact">' +
      '<div class="site-container">' +
      '<div class="grid grid-cols-1 md:grid-cols-4 gap-8 py-14 w-full">' +
      '<div class="md:col-span-1">' +
      '<a class="inline-block mb-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-lg" href="' +
      base +
      'index.html" aria-label="UDAAN home">' +
      '<img class="h-20 w-auto object-contain brightness-0 invert" width="487" height="512" src="' +
      base +
      'assets/udaan-logo.svg" alt="UDAAN logo" loading="lazy"/>' +
      "</a>" +
      '<p class="font-semibold text-sm leading-snug mb-1">Nepal Unmanned Aircraft (Drone) Association</p>' +
      '<p class="text-white/70 text-sm leading-relaxed mb-1" lang="ne">नेपाल मानव रहित विमान (ड्रोन) संघ</p>' +
      '<p class="text-white/60 text-sm leading-relaxed mb-3">Promoting safe, responsible, and sustainable unmanned aircraft operations across Nepal.</p>' +
      '<p class="text-white/70 text-xs leading-relaxed">Reg. No. 207 · 2081/12/22 BS <span class="whitespace-nowrap">(4 April 2025)</span><br/>Sanstha Darta Ain, 2034, Dafa 4</p>' +
      '<p class="text-white/60 text-xs font-semibold uppercase tracking-widest mt-6 mb-3">Follow UDAAN</p>' +
      '<div class="flex flex-wrap gap-3">' +
      social.profiles +
      "</div>" +
      "</div>" +
      "<div>" +
      '<p class="font-semibold text-white mb-5 font-headline">Quick Links</p>' +
      '<ul class="space-y-3 text-sm">' +
      '<li><a class="text-white/70 hover:text-white transition-colors duration-200 cursor-pointer" href="' +
      base +
      'index.html">Home</a></li>' +
      '<li><a class="text-white/70 hover:text-white transition-colors duration-200 cursor-pointer" href="' +
      base +
      'about.html">About Us</a></li>' +
      '<li><a class="text-white/70 hover:text-white transition-colors duration-200 cursor-pointer" href="' +
      base +
      'programs.html">Programs &amp; Initiatives</a></li>' +
      '<li><a class="text-white/70 hover:text-white transition-colors duration-200 cursor-pointer" href="' +
      base +
      'events.html">Events</a></li>' +
      '<li><a class="text-white/70 hover:text-white transition-colors duration-200 cursor-pointer" href="' +
      base +
      'news/">News</a></li>' +
      '<li><a class="text-white/70 hover:text-white transition-colors duration-200 cursor-pointer" href="' +
      base +
      'index.html#membership">Membership Tiers</a></li>' +
      '<li><a class="text-white/70 hover:text-white transition-colors duration-200 cursor-pointer" href="/join/">Become a Member</a></li>' +
      "</ul></div>" +
      "<div>" +
      '<p class="font-semibold text-white mb-5 font-headline">Office</p>' +
      '<ul class="space-y-4 text-sm text-white/70">' +
      '<li class="flex items-start gap-3"><span class="material-symbols-outlined text-accent text-lg shrink-0" aria-hidden="true">location_on</span><address class="not-italic">Ward No. 29, Kathmandu Metropolitan City<br/>Kathmandu, Bagmati Province, Nepal</address></li>' +
      '<li class="flex items-start gap-3"><span class="material-symbols-outlined text-accent text-lg shrink-0" aria-hidden="true">account_balance</span><span>Registered with:<br/>District Administration Office<br/>Babarmahal, Kathmandu</span></li>' +
      '<li class="flex items-center gap-3"><span class="material-symbols-outlined text-accent text-lg shrink-0" aria-hidden="true">call</span><a class="hover:text-white transition-colors duration-200 cursor-pointer" href="tel:+977145369808">Phone: 01-4536-9808</a></li>' +
      '<li class="flex items-center gap-3"><span class="material-symbols-outlined text-accent text-lg shrink-0" aria-hidden="true">alternate_email</span><a class="hover:text-white transition-colors duration-200 cursor-pointer" href="' + base + 'contact.html" data-u="info" data-d="udaan.org.np" aria-label="Email UDAAN (info at udaan dot org dot np)"><span class="udaan-email-text" data-u="info" data-d="udaan.org.np" aria-hidden="true"></span></a></li>' +
      "</ul></div>" +
      "<div>" +
      '<p class="font-semibold text-white mb-5 font-headline">Stay Updated</p>' +
      '<p class="text-white/70 text-sm leading-relaxed mb-4">Regulatory updates, events and news from UDAAN. Follow UDAAN on Facebook and LinkedIn for the latest posts.</p>' +
      '<ul class="space-y-3 text-sm">' +
      '<li><a class="text-white/70 hover:text-white transition-colors duration-200 cursor-pointer" href="' + base + 'news/">Latest news</a></li>' +
      '<li><a class="text-white/70 hover:text-white transition-colors duration-200 cursor-pointer" href="' + base + 'events.html">Upcoming events</a></li>' +
      '<li><a class="text-white/70 hover:text-white transition-colors duration-200 cursor-pointer" href="' + base + 'contact.html">Contact UDAAN</a></li>' +
      "</ul>" +
      "</div></div></div></div>" +
      '<div class="site-container">' +
      '<div class="py-6 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-4 w-full">' +
      '<div class="text-center md:text-left">' +
      '<p class="text-white/70 text-sm">© 2025–' + endYear + ' Nepal Unmanned Aircraft (Drone) Association — UDAAN. Reg. No. 207, District Administration Office, Kathmandu.</p>' +
      lastUpdatedLine(updated) +
      "</div>" +
      '<div class="flex gap-6">' +
      '<a class="text-white/70 text-sm hover:text-white transition-colors duration-200 cursor-pointer" href="' + base + 'privacy.html">Privacy Policy</a>' +
      '<a class="text-white/70 text-sm hover:text-white transition-colors duration-200 cursor-pointer" href="' + base + 'terms.html">Terms of Use</a>' +
      "</div></div></div></footer>";
  }

  document.addEventListener("DOMContentLoaded", function () {
    var container = document.getElementById("site-footer");
    if (container) renderFooter(container);
  });
})();
