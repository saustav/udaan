(function () {
  var NEWS_DATA = {
    items: [
      {
        id: "udaan-talks-drone-talk-series-1",
        date: "2026-12-08",
        dateDisplay: "8 December 2026",
        category: "Events",
        title: "UDAAN Talks – Drone Talk Series 1 Held in Kathmandu",
        description:
          "Winners of Nepal's first Drone Film Festival shared their aerial filmmaking journeys at the first UDAAN Talks, with sessions on drone insurance and flight safety.",
        href: "news/udaan-talks-drone-talk-series-1.html",
        linkLabel: "Read More",
        image: "assets/news/udaan-talks-1-panel-640.webp",
        imageAlt: "Panel discussion at UDAAN Talks Drone Talk Series 1, Hotel Yellow Pagoda, Kathmandu",
        hashtags: "#UDAANTalks #DroneTalkSeries #DroneFilmFestival #AerialCinematography #FlySafeNepal",
      },
      {
        id: "udaan-meets-kmc-acting-mayor",
        date: "2026-11-06",
        dateDisplay: "6 November 2026",
        category: "Government Engagement",
        title: "UDAAN Meets KMC Acting Mayor Sunita Dangol",
        description:
          "The UDAAN team held an in-depth conversation with Kathmandu Metropolitan City Acting Mayor Sunita Dangol on supporting and joining hands with KMC on unmanned aircraft technology.",
        href: "news/udaan-meets-kmc-acting-mayor.html",
        linkLabel: "Read More",
        image: "assets/news/udaan-kmc-acting-mayor-2-768.webp",
        imageAlt: "UDAAN team with Kathmandu Metropolitan City Acting Mayor Sunita Dangol at the KMC office",
        imagePosition: "center 30%",
        hashtags: "#UDAAN #KathmanduMetropolitanCity #DroneTechnology",
      },
      {
        id: "flood-response-drone-pilots-2083",
        date: "2026-09-06",
        dateDisplay: "September 2026",
        category: "Disaster Response",
        title: "Thank You, Drone Pilots: Flood Emergency Response",
        description:
          "UDAAN thanks its drone pilots for their courage and focus during the Bhotekoshi–Trishuli flood response, coordinated with NDRRMA under strict flight-permission rules.",
        href: "news/flood-response-drone-pilots-2083.html",
        linkLabel: "Read More",
        image: "assets/images/disaster-response-drone.webp",
        imageSrcset: "assets/images/disaster-response-drone-320.webp 320w, assets/images/disaster-response-drone.webp 512w",
        imageAlt: "Drone supporting disaster response operations in Nepal",
        hashtags: "#UDAAN #DroneRescue #DisasterResponse #Nepal",
      },
      {
        id: "farewell-dinesh-dc-film-development-board",
        date: "2026-08-27",
        dateDisplay: "27 August 2026",
        category: "Recognition",
        title: "Farewell to FDB Chairman Dinesh DC",
        description:
          "UDAAN honoured outgoing Film Development Board Chairman Dinesh DC with a plaque of appreciation for the platform and support that helped pave the way for UDAAN's formation.",
        href: "news/farewell-dinesh-dc-film-development-board.html",
        linkLabel: "Read More",
        image: "assets/news/dinesh-dc-farewell-plaque-640.webp",
        imageSrcset: "assets/news/dinesh-dc-farewell-plaque-400.webp 400w, assets/news/dinesh-dc-farewell-plaque-640.webp 640w",
        imageAlt: "Engraved plaque of appreciation from UDAAN to Film Development Board Chairman Dinesh DC",
        imagePosition: "center 20%",
        hashtags: "#UDAAN #FilmDevelopmentBoard #Gratitude",
      },
      {
        id: "drone-film-festival-2026",
        date: "2026-07-25",
        dateDisplay: "25 July 2026",
        category: "Partnership",
        title: "Partner of Nepal's First Drone Film Festival 2026",
        description:
          "UDAAN partnered with the Drone Film Festival 2026, Nepal's first festival of drone filmmaking, held at Gokarna Forest Resort. The organisers thanked UDAAN for its support and trust.",
        href: "news/drone-film-festival-2026.html",
        linkLabel: "Read More",
        image: "assets/news/drone-film-festival-2026-thanks-640.webp",
        imageSrcset: "assets/news/drone-film-festival-2026-thanks-400.webp 400w, assets/news/drone-film-festival-2026-thanks-640.webp 640w",
        imageAlt: "Drone Film Festival 2026 thank-you poster featuring the UDAAN logo",
        imagePosition: "center 55%",
        hashtags: "#UDAAN #DroneFilmFestival #AerialCinematography #Nepal",
      },
      {
        id: "drone-competency-certificates-2082",
        date: "2026-04-07",
        dateDisplay: "April 2026 (Chaitra 2082 BS) · Film Development Board",
        category: "Training & Education",
        title: "Drone Competency Certificate & Scholarship Distribution 2082",
        description:
          "25 talented participants received drone competency certificates at a ceremony organized at the Film Development Board — empowering Nepal's next generation of drone professionals.",
        href: "news/drone-competency-certificates-2082.html",
        linkLabel: "Read More",
        image:
          "assets/events/fdb-drone-training-2026-640.webp",
        imageAlt:
          "Drone competency certificate and scholarship distribution ceremony at Film Development Board organized by UDAAN",
        hashtags: "#UDAAN #DroneTraining #YouthEmpowerment",
      },
      {
        id: "fdb-drone-training-2026-news",
        date: "2026-04-06",
        dateDisplay: "6 April 2026",
        category: "Technical Supervision",
        title: "FDB 10-Day Drone Training 2026",
        description:
          "UDAAN technically supervised the Film Development Board's 10-day drone training for 25 trainees — ensuring professional standards and safety protocols for Nepal's film industry.",
        href: "events/fdb-drone-training-2026.html",
        linkLabel: "Read More",
        image:
          "assets/events/fdb-drone-training-2026-640.webp",
        imageAlt: "FDB 10-day drone training session with instructor presenting to trainees at Film Development Board",
        hashtags: "#UDAAN #TechnicalSupervision #FilmDevelopmentBoard #DroneStandards #NepalCinema #AviationSafety",
      },
      {
        id: "udaan-1st-anniversary-2026",
        date: "2026-04-05",
        dateDisplay: "5 April 2026",
        category: "1st Anniversary",
        title: "Celebrating 1 Year of UDAAN with the Team!",
        description:
          "Great energy at today's meeting as we reflected on our journey — from advanced drone training plans to decentralizing programs across Nepal. Membership forms are now out!",
        href: "news/udaan-1st-anniversary-2026.html",
        linkLabel: "Read More",
        image:
          "assets/images/udaan-1st-anniversary-2026-640.webp",
        imageAlt: "UDAAN team celebrating first anniversary at members meetup in Kathmandu",
        hashtags: "#UDAAN #1stAnniversary #DroneCommunity #Nepal #FlightPath #MembersMeetup #DroneInnovation",
      },
      {
        id: "udaan-ndrrma-mou",
        date: "2026-03-15",
        dateDisplay: "March 2026",
        category: "Official MoU Signed",
        title: "UDAAN × NDRRMA — Disaster Management Partnership",
        description:
          "UDAAN officially signed a Memorandum of Understanding with the National Disaster Risk Reduction & Management Authority (NDRRMA) for disaster management and emergency rescue operations.",
        href: "news/udaan-ndrrma-mou.html",
        linkLabel: "Read More",
        image:
          "assets/news/udaan-ndrrma-mou-640.webp",
        imageAlt: "UDAAN and NDRRMA officials at MoU signing ceremony for emergency rescue and disaster management partnership",
        imagePosition: "top center",
        hashtags: "#UDAAN #NDRRMA #MoU #DisasterManagement",
      },
      {
        id: "udaan-meets-minister-gupta",
        date: "2025-12-01",
        dateDisplay: "Late 2025",
        category: "Government Engagement",
        title: "UDAAN Meets Minister Gupta",
        description:
          "UDAAN delegation held a key meeting with Youth & Sports Minister Bablu Gupta, raising concerns on unregulated drone and pilotless sports activities in Nepal.",
        href: "news/udaan-meets-minister-gupta.html",
        linkLabel: "Read Full Story",
        image:
          "assets/images/udaan-meets-minister-gupta-640.webp",
        imageAlt: "UDAAN delegation meeting with government officials to discuss drone sports regulation in Nepal",
        imagePosition: "top center",
        hashtags: "",
      },
      {
        id: "drone-registration-fee-concern-2025",
        date: "2025-04-13",
        dateDisplay: "13 April 2025",
        category: "Policy Alert",
        title: "Concern Over 400-Fold Drone Registration Fee Increase",
        description:
          "UDAAN wrote to the Ministry of Culture, Tourism and Civil Aviation about a roughly 400-fold increase in drone registration fees, made without consulting stakeholders, and requested a meeting.",
        href: "news/drone-registration-fee-concern-2025.html",
        linkLabel: "Read More",
        image: "assets/images/drone-registration-fee-policy-640.webp",
        imageSrcset: "assets/images/drone-registration-fee-policy-480.webp 480w, assets/images/drone-registration-fee-policy-640.webp 640w",
        imageAlt: "UDAAN representatives meeting with government officials about drone registration policy",
        imagePosition: "top center",
        hashtags: "#UDAAN #DroneRegistration #PolicyAdvocacy #Nepal",
      },
      {
        id: "fpv-drone-training-2025",
        date: "2025-07-24",
        dateDisplay: "24 July 2025",
        category: "FPV Training",
        title: "FPV Drone Training by UDAAN – Successfully Completed!",
        description:
          "The FPV Drone Basic Training Workshop on 19 July 2025 was a resounding success — from FPV systems to hands-on simulator practice with GarudX expert trainers.",
        href: "events/fpv-drone-training-2025.html",
        linkLabel: "Read More",
        image:
          "assets/events/fpv-drone-training-2025-640.webp",
        imageAlt: "FPV drone frame being assembled with motors, flight controller, and tools during UDAAN hands-on training workshop",
        hashtags:
          "#UDAAN #FPVTraining #DroneNepal #FPVWorkshop #GarudXTeam #DroneCommunity #NepalDrone #TechForChange #LearningWithDrones",
      },
      {
        id: "south-asia-drone-forum-2025",
        date: "2025-04-10",
        dateDisplay: "9–11 April 2025",
        category: "Regional Recognition",
        title: "UDAAN at South Asia Drone Forum 2025",
        description:
          "Team UDAAN actively participated in the South Asia Drone Forum 2025 (9–11 April, Kathmandu) — co-organized by Government of Nepal, World Bank & KWPF — representing Nepal's drone innovation community.",
        href: "news/south-asia-drone-forum-2025.html",
        linkLabel: "Read More",
        image:
          "assets/images/south-asia-drone-forum-2025-640.webp",
        imageAlt: "UDAAN team at South Asia Drone Forum 2025 in Kathmandu with regional aviation delegates",
        imagePosition: "top center",
        hashtags: "#UDAAN #SouthAsiaDroneForum #DroneNepal",
      },
    ],
  };

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function sortByLatest(items) {
    return items.slice().sort(function (a, b) {
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    });
  }

  // Rendered width of a card photo at each layout (sizes attribute): one
  // column below 768px, two from 768px, three on /news/ from 1024px.
  var NEWS_PAGE_SIZES =
    "(min-width: 1344px) 404px, (min-width: 1024px) calc(33.3vw - 44px), (min-width: 768px) calc(50vw - 42px), (min-width: 640px) calc(100vw - 50px), calc(100vw - 34px)";
  var HOME_SIZES =
    "(min-width: 1344px) 622px, (min-width: 1024px) calc(50vw - 50px), (min-width: 768px) calc(50vw - 42px), (min-width: 640px) calc(100vw - 50px), calc(100vw - 34px)";

  // options.sizes: sizes attribute; options.eager: card is in the first row
  // on screen, so load it at once; options.priority: also fetch it first.
  function renderNewsCard(item, options) {
    options = options || {};
    if (item.compact) {
      var compactInner =
        '<p class="text-lg font-bold leading-tight group-hover:text-primary transition-colors duration-200">' +
        escapeHtml(item.title) +
        "</p>" +
        '<p class="text-on-surface-variant text-sm mt-2 line-clamp-2">' +
        escapeHtml(item.description) +
        "</p>" +
        '<p class="text-xs text-on-surface-variant mt-2">' +
        escapeHtml(item.dateDisplay) +
        "</p>";

      if (item.href) {
        return (
          '<a class="group block cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xl" href="' +
          escapeHtml(item.href) +
          '">' +
          compactInner +
          "</a>"
        );
      }

      return '<article class="group">' + compactInner + "</article>";
    }

    var hashtagsHtml = item.hashtags
      ? '<p class="text-on-surface-variant text-xs mt-2 leading-relaxed line-clamp-2">' +
        escapeHtml(item.hashtags) +
        "</p>"
      : "";

    var categoryHtml = item.category
      ? '<span class="text-primary font-label uppercase text-xs font-black tracking-widest">' +
        escapeHtml(item.category) +
        "</span>"
      : "";

    var imagePositionAttr = item.imagePosition
      ? ' style="object-position: ' + escapeHtml(item.imagePosition) + ';"'
      : "";

    var srcsetAttr =
      item.imageSrcset && options.sizes
        ? ' srcset="' + escapeHtml(item.imageSrcset) + '" sizes="' + options.sizes + '"'
        : "";

    var loadingAttr = options.eager ? (options.priority ? ' fetchpriority="high"' : "") : ' loading="lazy"';

    var cardInner =
      '<div class="h-48 rounded-t-2xl overflow-hidden border-b border-outline-variant">' +
      '<img width="640" height="384" class="w-full h-full object-cover group-hover:opacity-95 transition-opacity duration-300 motion-reduce:transition-none" alt="' +
      escapeHtml(item.imageAlt) +
      '" src="' +
      escapeHtml(item.image) +
      '"' +
      srcsetAttr +
      loadingAttr +
      imagePositionAttr +
      "/></div>" +
      '<div class="p-6">' +
      categoryHtml +
      '<p class="text-lg font-bold mt-2 leading-tight group-hover:text-primary transition-colors duration-200">' +
      escapeHtml(item.title) +
      "</p>" +
      '<p class="text-on-surface-variant text-sm mt-2 line-clamp-3">' +
      escapeHtml(item.description) +
      "</p>" +
      (item.href
        ? '<span class="inline-flex items-center gap-1 text-primary-dark font-bold text-sm mt-3 group-hover:underline">' +
          escapeHtml(item.linkLabel || "Read More") +
          ' <span class="material-symbols-outlined text-sm" aria-hidden="true">arrow_forward</span></span>'
        : "") +
      hashtagsHtml +
      '<p class="text-xs text-on-surface-variant mt-2">' +
      escapeHtml(item.dateDisplay) +
      "</p></div>";

    if (item.href) {
      return (
        '<a class="group block bg-surface-bright rounded-2xl border border-outline-variant shadow-card hover:shadow-card-hover transition-shadow duration-200 overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary card-interactive" href="' +
        escapeHtml(item.href) +
        '">' +
        cardInner +
        "</a>"
      );
    }

    return '<article class="group">' + cardInner + "</article>";
  }

  var HOME_LIMIT = 6;

  function renderHomeNews(container, items) {
    var sorted = sortByLatest(items);
    container.innerHTML = sorted
      .slice(0, HOME_LIMIT)
      .map(function (item) {
        return renderNewsCard(item, { sizes: HOME_SIZES });
      })
      .join("");
  }

  function renderNewsPage(container, items) {
    var sorted = sortByLatest(items);
    var count = document.getElementById("news-count");
    if (count) count.textContent = String(sorted.length);
    // The first row (up to three cards) is on screen when the page opens.
    container.innerHTML = sorted
      .map(function (item, index) {
        return renderNewsCard(item, { sizes: NEWS_PAGE_SIZES, eager: index < 3, priority: index === 0 });
      })
      .join("");
  }

  document.addEventListener("DOMContentLoaded", function () {
    var pageList = document.getElementById("news-page-list");
    if (pageList && NEWS_DATA.items && NEWS_DATA.items.length) {
      renderNewsPage(pageList, NEWS_DATA.items);
    }

    var container = document.getElementById("home-news-list");
    if (!container) return;

    try {
      if (!NEWS_DATA.items || !NEWS_DATA.items.length) {
        throw new Error("No news items found");
      }
      renderHomeNews(container, NEWS_DATA.items);
    } catch (error) {
      container.innerHTML =
        '<p class="text-sm text-on-surface-variant">Unable to load news. Please try again later.</p>';
    }
  });
})();
