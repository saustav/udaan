#!/usr/bin/env python3
"""Write each page's last-updated date (from git history) into the page.

- <meta property="og:updated_time"> on every page (read by the footer's
  "Page last updated" line in js/footer.js)
- <meta property="article:modified_time"> on article pages
- "dateModified" in any JSON-LD block that has "datePublished"

The date is the day (Nepal time) on which a change to the page's VISIBLE
content reached main:
- Walk main's first-parent history, newest first, so a GitHub merge commit
  counts as the day its pull request went live.
- For each commit that touched the page, compare the page's visible text with
  the commit's first parent: the <title>, the meta description and the text
  inside <main> (or <body>), without <script>/<style> blocks, comments and
  Material Symbols icon names. Markup, attributes (aria-hidden, classes,
  src/srcset...) and whitespace do not count, so invisible fixes keep the date.
- Pages whose lists are built by js/news.js, js/events.js or js/board.js
  (DATA_PAGES) also move when the visible data text in those files changes:
  the string values of DATA_FIELDS. Code and markup changes in those files do
  not count, nor do photo paths.
- The first commit that changed something gives the date: its commit time
  (%ct) as a date in Nepal time (UTC+5:45). For a pull request that is the
  merge (or squash/rebase) time; a commit pushed straight to main keeps the
  time it was committed, even if it was pushed later.
- Without usable history (shallow clone, no git) the page gets today's Nepal
  date and a GitHub Actions ::warning:: is printed; the deploy goes on.

Privacy and Terms keep their own hand-written "Last updated" date, so the
page itself is left alone (no og:updated_time, so the footer shows no second
date); 404.html is skipped.

sitemap.xml: each <url> entry is rewritten as just <loc> + <lastmod>, the
date above of the page whose <link rel="canonical"> is its <loc> (Privacy and
Terms included); other tags such as <priority> or <changefreq> are not kept.
A public page (not noindex) missing from the sitemap is added at the end. A
second copy of a URL, or a <loc> that no current public page claims (page
deleted or made noindex), is removed with a log line. XML comments are left
as they are. A public page without a canonical link gets a ::warning::,
since it cannot be listed.

Runs in the deploy workflows (needs full history: checkout fetch-depth: 0).
If you re-run scripts/update-social-meta.py locally, run this afterwards so
dateModified comes back; the deploy does that anyway.
"""
import datetime
import html
import json
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SKIP_DIRS = ("dist/", "node_modules/", "design-system/", ".git/")
SKIP_FILES = {"404.html"}
OWN_DATE_FILES = {"privacy.html", "terms.html"}  # dated in the sitemap only
SITEMAP = ROOT / "sitemap.xml"
NEPAL = datetime.timezone(datetime.timedelta(hours=5, minutes=45))

# List pages whose visible lists are rendered from these data files
DATA_PAGES = {
    "index.html": ["js/news.js", "js/events.js"],
    "news/index.html": ["js/news.js"],
    "events.html": ["js/events.js"],
    "about.html": ["js/board.js"],
}
# Fields of the news/events/board entries whose text visitors see
DATA_FIELDS = (
    "title", "titleFull", "date", "dateLabel", "dateDisplay", "dateGrid",
    "day", "month", "year", "description", "descriptionShort", "location",
    "badge", "tag", "cta", "scheduleNote", "registrationTime", "status",
    "category", "hashtags", "linkLabel", "name", "role", "roleNe",
)
DATA_RE = re.compile(
    r"\b(%s)\s*:\s*(\"(?:[^\"\\\n]|\\.)*\"|'(?:[^'\\\n]|\\.)*')" % "|".join(DATA_FIELDS)
)
ATTR_RE = re.compile(r"""([^\s=/>"']+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))""")
META_RE = re.compile(r"<meta\b[^>]*>", re.I)
LINK_RE = re.compile(r"<link\b[^>]*>", re.I)
# An XML comment (kept as it is) or one <url> entry with its indent and newline
URL_RE = re.compile(r"<!--.*?-->|[ \t]*<url\b[^>]*>(.*?)</url>[ \t]*\n?", re.S)
ICON_RE = re.compile(
    r"""<span\b[^>]*\bclass\s*=\s*["'][^"']*\bmaterial-symbols-[\w-]*[^"']*["'][^>]*>[^<]*</span>""", re.I
)


def git(*args):
    return subprocess.run(["git", *args], cwd=ROOT, capture_output=True, text=True, check=True).stdout


def show(commit, rel):
    try:
        return git("show", "%s:%s" % (commit, rel))
    except subprocess.CalledProcessError:
        return None  # file did not exist in that commit


def attrs(tag):
    return {m.group(1).lower(): next(v for v in m.groups()[1:] if v is not None) for m in ATTR_RE.finditer(tag)}


def visible_text(s):
    """Title + meta description + text of <main> (or <body>), normalised."""
    if s is None:
        return None
    parts = []
    m = re.search(r"<title\b[^>]*>(.*?)</title>", s, re.I | re.S)
    parts.append(m.group(1) if m else "")
    parts.append(next((attrs(t).get("content", "") for t in META_RE.findall(s)
                       if attrs(t).get("name", "").lower() == "description"), ""))
    m = re.search(r"<main\b[^>]*>(.*)</main>", s, re.I | re.S) or re.search(r"<body\b[^>]*>(.*)</body>", s, re.I | re.S)
    body = m.group(1) if m else s
    body = re.sub(r"<!--.*?-->|<(script|style)\b.*?</\1\s*>", "", body, flags=re.I | re.S)
    parts.append(ICON_RE.sub("", body))
    text = re.sub(r"""<(?:[^>"']|"[^"]*"|'[^']*')*>""", "", "\n".join(parts))  # tags, even with '>' in a quoted attribute
    return " ".join(html.unescape(text).split())


def data_text(s):
    return None if s is None else DATA_RE.findall(s)


def shallow_commits():
    try:
        path = git("rev-parse", "--git-path", "shallow").strip()
    except (subprocess.CalledProcessError, FileNotFoundError):
        return set()
    p = Path(path) if Path(path).is_absolute() else ROOT / path
    return set(p.read_text().split()) if p.exists() else set()


def content_date(rel, shallow):
    """Nepal date of the newest first-parent commit that changed what visitors
    see on the page, or None if the history cannot tell."""
    deps = DATA_PAGES.get(rel, [])
    log = git("log", "--first-parent", "--format=%H %P %ct", "--", rel, *deps)
    for line in log.splitlines():
        commit, *parents, ct = line.split()
        if commit in shallow:
            return None  # history cut off here: cannot compare with the parent
        parent = parents[0] if parents else None  # root commit: everything is new

        def at(c, read, path):
            return read(show(c, path)) if c else None

        changed = at(commit, visible_text, rel) != at(parent, visible_text, rel) or any(
            at(commit, data_text, d) != at(parent, data_text, d) for d in deps
        )
        if changed:
            return datetime.datetime.fromtimestamp(int(ct), NEPAL).date().isoformat()
    return None


def set_meta(s, prop, value):
    """Set <meta property=prop content=value>, whatever the existing tag's
    attribute order or quotes; extra copies are removed, never added."""
    tag = '<meta property="%s" content="%s"/>' % (prop, value)
    found = [m for m in META_RE.finditer(s) if attrs(m.group(0)).get("property") == prop]
    if not found:
        return s.replace("</head>", tag + "\n</head>", 1)
    for m in reversed(found[1:]):
        end = m.end() + 1 if s[m.end():m.end() + 1] == "\n" else m.end()
        s = s[:m.start()] + s[end:]
    m = found[0]
    return s[:m.start()] + tag + s[m.end():]


def set_ld_modified(s, value):
    def fix(m):
        try:
            data = json.loads(m.group(2))
        except ValueError:
            return m.group(0)
        if not isinstance(data, dict) or "datePublished" not in data:
            return m.group(0)
        published = str(data["datePublished"])[:10]
        data["dateModified"] = max(value, published)
        # same '<\/' escaping as scripts/update-social-meta.py
        body = json.dumps(data, ensure_ascii=False, indent=2).replace("</", "<\\/")
        return "%s\n%s\n</script>" % (m.group(1), body)

    return re.sub(r"""(<script\b[^>]*\btype\s*=\s*["']?application/ld\+json["']?[^>]*>)\s*(.*?)\s*</script>""",
                  fix, s, flags=re.S | re.I)


def sitemap_url(s, rel):
    """The page's canonical URL, or None if it is noindex or has none."""
    if any(attrs(t).get("name", "").lower() == "robots" and "noindex" in attrs(t).get("content", "").lower()
           for t in META_RE.findall(s)):
        return None
    url = next((attrs(t).get("href") for t in LINK_RE.findall(s)
                if attrs(t).get("rel", "").lower() == "canonical"), None)
    if not url:
        print("::warning file=%s::%s has no <link rel=\"canonical\">, so it is left out of sitemap.xml" % (rel, rel))
    return url


def update_sitemap(pages):
    """Set <lastmod> in sitemap.xml from pages ({canonical URL: date}); add
    missing pages, drop the others. Returns True if the file changed."""
    s = SITEMAP.read_text(encoding="utf-8")
    seen = set()

    def fix(m):
        if m.group(1) is None:
            return m.group(0)  # an XML comment
        loc = re.search(r"<loc>\s*(.*?)\s*</loc>", m.group(1), re.S)
        url = html.unescape(loc.group(1)) if loc else None
        if url not in pages:
            print("sitemap.xml: removing %s (no public page has this canonical URL)" % url)
            return ""
        if url in seen:
            print("sitemap.xml: removing second copy of %s" % url)
            return ""
        seen.add(url)
        return "  <url><loc>%s</loc><lastmod>%s</lastmod></url>\n" % (html.escape(url), pages[url])

    new = URL_RE.sub(fix, s)
    added = ""
    for url in sorted(set(pages) - seen):
        print("sitemap.xml: adding %s" % url)
        added += "  <url><loc>%s</loc><lastmod>%s</lastmod></url>\n" % (html.escape(url), pages[url])
    if added:
        end = new.rfind("</urlset>")
        new = new[:end] + added + new[end:]
    if new != s:
        SITEMAP.write_text(new, encoding="utf-8")
    return new != s


def main():
    today = datetime.datetime.now(NEPAL).date().isoformat()
    try:
        shallow = shallow_commits()
        git("rev-parse", "HEAD")
        has_git = True
    except (subprocess.CalledProcessError, FileNotFoundError):
        shallow, has_git = set(), False
    changed = 0
    pages = {}  # canonical URL -> date, for sitemap.xml
    for path in sorted(ROOT.rglob("*.html")):
        rel = path.relative_to(ROOT).as_posix()
        if rel.startswith(SKIP_DIRS) or rel in SKIP_FILES:
            continue
        date = content_date(rel, shallow) if has_git else None
        if date is None:
            print("::warning file=%s::no usable git history for %s (shallow clone or no git?); "
                  "using today's Nepal date %s" % (rel, rel, today))
            date = today
        s = path.read_text(encoding="utf-8")
        url = sitemap_url(s, rel)
        if url:
            pages[url] = date
        print("%-58s %s" % (rel, date))
        if rel in OWN_DATE_FILES:
            continue
        new = set_meta(s, "og:updated_time", date)
        if any(attrs(t).get("property") == "og:type" and attrs(t).get("content") == "article"
               for t in META_RE.findall(new)):
            new = set_meta(new, "article:modified_time", date)
        new = set_ld_modified(new, date)
        if new != s:
            path.write_text(new, encoding="utf-8")
            changed += 1
    changed += update_sitemap(pages)
    print("updated %d files" % changed)


if __name__ == "__main__":
    main()
