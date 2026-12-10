#!/usr/bin/env python3
"""Social preview images + Google structured data for article, event and program pages.

For every page in news/, events/ and programs/:
  1. Builds a 1200x630 JPEG social card (assets/social/<page>.jpg) from the
     page's main photo, and points og:image / twitter:image at it with an
     absolute URL (Facebook and LinkedIn ignore relative image URLs).
  2. Writes JSON-LD structured data: NewsArticle for news/, Event for events/
     (dates, places and descriptions come from js/news.js and js/events.js).
Top-level pages keep the site-wide og-image.jpg, made absolute.

Run after adding or changing an article or event:
    python3 scripts/update-social-meta.py
Needs Pillow (pip install pillow). Safe to run repeatedly.
"""
import html
import json
import re
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SITE = "https://udaan.org.np"
SOCIAL_DIR = ROOT / "assets" / "social"
CARD_W, CARD_H = 1200, 630
ORG_NAME = "Nepal Unmanned Aircraft (Drone) Association — UDAAN"
ORG = {
    "@type": "Organization",
    "name": ORG_NAME,
    "alternateName": "UDAAN",
    "url": SITE + "/",
    "logo": {"@type": "ImageObject", "url": SITE + "/assets/udaan-logo-512.png", "width": 512, "height": 512},
}

# Pages whose hero is a stock photo or a slideshow: use a more representative
# image. focus = vertical position (0 top .. 1 bottom) kept when cropping.
OVERRIDES = {
    "news/drone-film-festival-2026.html": ("assets/news/drone-film-festival-2026-thanks.webp", 0.55),
    "news/farewell-dinesh-dc-film-development-board.html": ("assets/news/dinesh-dc-farewell-udaan.webp", 0.45),
    "news/udaan-meets-kmc-acting-mayor.html": ("assets/news/udaan-kmc-acting-mayor-2.webp", 0.4),
    "news/udaan-meets-minister-gupta.html": ("assets/images/udaan-meets-minister-gupta.webp", 0.2),
    "programs/dmd.html": ("assets/images/disaster-response-drone.webp", 0.5),
}
# Organiser for events UDAAN did not host itself (default: UDAAN).
EVENT_ORGANIZER = {
    "fdb-drone-training-2026": {"@type": "Organization", "name": "Film Development Board, Nepal"},
}


def js_items(path):
    """Parse the simple object literals in js/news.js or js/events.js."""
    text = (ROOT / path).read_text(encoding="utf-8")
    items = []
    for block in re.findall(r"\{\s*\n\s*id:[\s\S]*?\n\s*\},", text):
        item = {}
        for key, value in re.findall(r'(\w+):\s*\n?\s*"((?:[^"\\]|\\.)*)"', block):
            item.setdefault(key, value.replace('\\"', '"'))
        items.append(item)
    return items


def social_card(page, src, focus):
    out = SOCIAL_DIR / (page.replace("/", "-").replace(".html", ".jpg"))
    im = Image.open(ROOT / src).convert("RGB")
    target = CARD_W / CARD_H
    w, h = im.size
    if w / h > target:  # too wide: crop sides
        nw = round(h * target)
        left = (w - nw) // 2
        im = im.crop((left, 0, left + nw, h))
    else:  # too tall: crop top/bottom around the focus point
        nh = round(w / target)
        top = min(max(round(h * focus - nh / 2), 0), h - nh)
        im = im.crop((0, top, w, top + nh))
    im = im.resize((CARD_W, CARD_H), Image.LANCZOS)
    SOCIAL_DIR.mkdir(parents=True, exist_ok=True)
    im.save(out, "JPEG", quality=82, optimize=True, progressive=True)
    return out.relative_to(ROOT).as_posix()


def meta(s, attr, name):
    m = re.search(r'<meta %s="%s" content="([^"]*)"' % (attr, re.escape(name)), s)
    return html.unescape(m.group(1)) if m else ""


def set_image_meta(s, url, alt):
    s = re.sub(r'\n<meta property="og:image:(width|height|alt)" content="[^"]*"/>', "", s)
    s = re.sub(r'\n<meta name="twitter:image:alt" content="[^"]*"/>', "", s)
    s = re.sub(r'(<meta property="og:image" content=")[^"]*("/>)', r"\g<1>" + url + r"\2", s)
    s = re.sub(r'(<meta name="twitter:image" content=")[^"]*("/>)', r"\g<1>" + url + r"\2", s)
    alt = html.escape(alt, quote=True)
    extra = (
        '\n<meta property="og:image:width" content="%d"/>' % CARD_W
        + '\n<meta property="og:image:height" content="%d"/>' % CARD_H
        + '\n<meta property="og:image:alt" content="%s"/>' % alt
    )
    s = re.sub(r'(<meta property="og:image" content="[^"]*"/>)', lambda m: m.group(1) + extra, s, count=1)
    s = re.sub(
        r'(<meta name="twitter:image" content="[^"]*"/>)',
        lambda m: m.group(1) + '\n<meta name="twitter:image:alt" content="%s"/>' % alt,
        s,
        count=1,
    )
    return s


def set_jsonld(s, data):
    s = re.sub(r'\n?<script type="application/ld\+json" id="udaan-structured-data">[\s\S]*?</script>', "", s)
    if data is None:
        return s
    block = (
        '\n<script type="application/ld+json" id="udaan-structured-data">\n'
        + json.dumps(data, ensure_ascii=False, indent=2).replace("</", "<\\/")
        + "\n</script>"
    )
    return s.replace("\n</head>", block + "\n</head>", 1)


SHARE_START = "<!-- udaan-share:start -->"
SHARE_END = "<!-- udaan-share:end -->"


def share_block(url, title, label, dark=False, center=False):
    """Static share bar (works without JavaScript, so SEO checkers see it).
    Copy link and the native "More" sheet are enhanced by js/social.js."""
    from html import unescape
    from urllib.parse import quote

    title = unescape(title)
    u, t = quote(url, safe=""), quote(title, safe="")
    links = [
        ("Facebook", "https://www.facebook.com/sharer/sharer.php?u=" + u),
        ("WhatsApp", "https://wa.me/?text=" + t + "%20" + u),
        ("Viber", "viber://forward?text=" + t + "%20" + u),
        ("LinkedIn", "https://www.linkedin.com/sharing/share-offsite/?url=" + u),
        ("X", "https://twitter.com/intent/tweet?url=" + u + "&amp;text=" + t),
        ("Email", "mailto:?subject=" + t + "&amp;body=" + t + "%0A" + u),
    ]
    if dark:
        wrap, lab = "flex flex-wrap items-center justify-center gap-3 mt-10", "text-white/80 text-sm font-semibold"
        btn = "inline-flex items-center min-h-6 px-4 py-2 rounded-full border border-white/30 text-white text-sm font-semibold hover:bg-white hover:text-primary transition-colors duration-200 cursor-pointer"
    else:
        wrap = "flex flex-wrap items-center gap-3 " + ("justify-center" if center else "pt-8")
        lab = "text-on-surface text-sm font-semibold"
        btn = "inline-flex items-center min-h-6 px-4 py-2 rounded-full bg-surface-container border border-outline-variant text-primary text-sm font-semibold hover:bg-primary hover:text-white transition-colors duration-200 cursor-pointer"
    import json as _json
    icons = _json.loads((ROOT / "scripts" / "social-icons.json").read_text())

    def ic(key, name):
        brand = "" if dark else " share-ic-" + key
        return '<svg class="w-4 h-4 shrink-0%s" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="%s"/></svg>' % (brand, icons[key])

    btn = btn.replace("inline-flex items-center", "inline-flex items-center gap-2")
    items = ""
    for name, href in links:
        ext = href.startswith("https://")
        attrs = ' target="_blank" rel="nofollow noopener noreferrer"' if ext else ""
        key = {"Email": "mail"}.get(name, name.lower())
        items += '<a class="%s" href="%s"%s aria-label="Share on %s">%s<span>%s</span></a>' % (btn, href, attrs, name, ic(key, name), name)
    items += '<button type="button" class="%s" data-udaan-copy="%s" aria-label="Copy link to this page">%s<span data-label>Copy link</span></button>' % (btn, url, ic("link", "Copy"))
    items += '<button type="button" class="%s" data-udaan-native-share hidden aria-label="More sharing options">%s<span>More…</span></button>' % (btn, ic("share", "More"))
    items += '<span class="sr-only" aria-live="polite" data-udaan-share-status></span>'
    return '%s\n<div class="%s" data-udaan-share data-url="%s" data-title="%s"><span class="%s">%s</span>%s</div>\n%s' % (
        SHARE_START, wrap, url, title.replace('"', "&quot;"), lab, label, items, SHARE_END)


def set_share(s, block, anchor, before=True):
    s = re.sub(r"\n?" + re.escape(SHARE_START) + r"[\s\S]*?" + re.escape(SHARE_END), "", s)
    if anchor not in s:
        return s, False
    i = s.index(anchor)
    if not before:
        i += len(anchor)
    return s[:i] + "\n" + block + s[i:], True


def main():
    news = js_items("js/news.js")
    events = {e["id"]: e for e in js_items("js/events.js")}
    news_by_page = {}
    for item in news:
        news_by_page.setdefault(item.get("href", ""), item)
        news_by_page.setdefault("news/%s.html" % item.get("id", ""), item)

    pages = sorted(
        p.relative_to(ROOT).as_posix()
        for d in ("news", "events", "programs")
        for p in (ROOT / d).glob("*.html")
        if p.name != "index.html"
    )
    report = []
    for page in pages:
        path = ROOT / page
        s = path.read_text(encoding="utf-8")
        hero = re.search(r'<img[^>]*src="([^"]+)"[^>]*fetchpriority="high"', s) or re.search(
            r'<img[^>]*fetchpriority="high"[^>]*src="([^"]+)"', s
        )
        src, focus = OVERRIDES.get(page, (hero.group(1) if hero else "assets/og-image.jpg", 0.5))
        card = social_card(page, src, focus)
        url = SITE + "/" + card
        title = re.sub(r"\s*\|\s*UDAAN\s*$", "", html.unescape(re.search(r"<title>(.*?)</title>", s).group(1))).strip()
        desc = meta(s, "name", "description")
        canonical = SITE + "/" + page
        s = set_image_meta(s, url, title)

        data = None
        if page.startswith("news/"):
            item = news_by_page.get(page)
            if page.startswith("news/") and s.count('property="og:type" content="website"'):
                s = s.replace('property="og:type" content="website"', 'property="og:type" content="article"')
            data = {
                "@context": "https://schema.org",
                "@type": "NewsArticle",
                "headline": title[:110],
                "description": desc,
                "image": [url],
                "author": ORG,
                "publisher": ORG,
                "mainEntityOfPage": {"@type": "WebPage", "@id": canonical},
                "url": canonical,
                "inLanguage": "en",
            }
            if item and item.get("date"):
                data["datePublished"] = item["date"]
        elif page.startswith("events/"):
            ev = events.get(Path(page).stem)
            if ev:
                data = {
                    "@context": "https://schema.org",
                    "@type": "Event",
                    "name": ev.get("titleFull") or ev.get("title"),
                    "description": ev.get("description") or desc,
                    "startDate": ev["date"],
                    "eventStatus": "https://schema.org/EventScheduled",
                    "eventAttendanceMode": "https://schema.org/OfflineEventAttendanceMode",
                    "location": {
                        "@type": "Place",
                        "name": ev.get("location", "Kathmandu, Nepal"),
                        "address": {
                            "@type": "PostalAddress",
                            "streetAddress": ev.get("location", ""),
                            "addressLocality": "Kathmandu",
                            "addressCountry": "NP",
                        },
                    },
                    "image": [url],
                    "organizer": EVENT_ORGANIZER.get(ev["id"], ORG),
                    "url": canonical,
                }
        s = set_jsonld(s, data)
        label = "Share this article:" if page.startswith("news/") else "Share this page:"
        s, ok = set_share(s, share_block(canonical, title, label), '\n</div>\n<div class="md:col-span-5">')
        if not ok:
            report.append("  (no share row: layout anchor not found in %s)" % page)
        path.write_text(s, encoding="utf-8")
        report.append("%-58s %-40s %s" % (page, card.split("/")[-1], data["@type"] if data else "-"))

    # Homepage: share row under the closing call-to-action buttons
    home = ROOT / "index.html"
    s = home.read_text(encoding="utf-8")
    anchor = 'href="#membership">View Tiers</a>\n</div>'
    s, ok = set_share(s, share_block(SITE + "/", "UDAAN — Nepal Unmanned Aircraft (Drone) Association", "Share UDAAN:", dark=True), anchor, before=False)
    home.write_text(s, encoding="utf-8")
    report.append("%-58s %s" % ("index.html", "share row" if ok else "share row anchor NOT found"))

    # Other top-level pages: a share band at the end of <main>
    for page in ["about.html", "programs.html", "events.html", "contact.html", "news/index.html", "privacy.html", "terms.html"]:
        path = ROOT / page
        s = path.read_text(encoding="utf-8")
        canonical = re.search(r'<link rel="canonical" href="([^"]+)"', s).group(1)
        title = re.search(r"<title>([^<]+)</title>", s).group(1)
        block = share_block(canonical, title, "Share this page:", center=True)
        band = '<section class="py-10 border-t border-outline-variant bg-surface-bright"><div class="site-container">\n' + block + '\n</div></section>'
        s = re.sub(r'\n?<section class="py-10 border-t border-outline-variant bg-surface-bright"><div class="site-container">\n' + re.escape(SHARE_START) + r"[\s\S]*?" + re.escape(SHARE_END) + r"\n</div></section>", "", s)
        s = s.replace("\n</main>", "\n" + band + "\n</main>", 1)
        path.write_text(s, encoding="utf-8")
        report.append("%-58s %s" % (page, "share band"))

    # Top-level pages: keep the site-wide image, but as an absolute URL
    for page in sorted(p.name for p in ROOT.glob("*.html")):
        path = ROOT / page
        s = path.read_text(encoding="utf-8")
        new = s.replace('content="assets/og-image.jpg"', 'content="%s/assets/og-image.jpg"' % SITE)
        if new != s:
            path.write_text(new, encoding="utf-8")
            report.append("%-58s %s" % (page, "og-image.jpg (absolute URL)"))
    print("\n".join(report))


if __name__ == "__main__":
    main()
