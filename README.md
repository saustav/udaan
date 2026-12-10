# UDAAN website

This is the public website of UDAAN, the Nepal Unmanned Aircraft (Drone) Association.
It is live at <https://udaan.org.np>.

The site is plain HTML pages, one CSS file and a few small JavaScript files.
There is no database and no content system.
You change the site by editing files here and merging the change into the `main` branch.
You do that with a pull request: a proposed change on GitHub that others can look at before it is accepted (merged).
GitHub then publishes it automatically. [DEPLOY.md](DEPLOY.md) explains how.

## Contents

- [Folder layout](#folder-layout)
- [Preview the site on your computer](#preview-the-site-on-your-computer)
- [Files you must not edit by hand](#files-you-must-not-edit-by-hand)
- [Add a news article](#add-a-news-article)
- [Add an event](#add-an-event)
- [Photos and images](#photos-and-images)
- [Change the menu, footer or styles](#change-the-menu-footer-or-styles)
- [What the deploy does for you](#what-the-deploy-does-for-you)
- [The dist folder](#the-dist-folder)
- [Tools you need](#tools-you-need)

## Folder layout

| Path | What it is |
| --- | --- |
| `index.html`, `about.html`, `programs.html`, `events.html`, `contact.html`, `privacy.html`, `terms.html`, `404.html` | The main pages. |
| `news/` | One HTML file per news article. `news/index.html` is the list of all news. |
| `events/` | One HTML file per event that has its own page. |
| `programs/` | Program pages, for example `programs/dmd.html`. |
| `js/news.js` | The list of news articles. The home page and the news page build their news cards from it. |
| `js/events.js` | The list of events. The home page and the events page build their event cards from it. |
| `js/board.js` | The board members shown on the About page. |
| `js/hero.js` | The photo slideshow at the top of most pages (22 of the 26), with its Pause/Play, previous, next and dot buttons. Later photos are downloaded only shortly before they are shown. |
| `js/contact.js` | The contact form. It checks the fields with the same rules as `api/contact.php` (message at least 5 characters; phone, if given, 6 to 40 digits, spaces, `+`, `-` or brackets). Change both files together. |
| `js/nav.js`, `js/footer.js`, `js/social.js`, `js/site-config.js` | The menu, the footer, the share buttons and site-wide settings. They are joined into `js/core.js`. `js/nav.js` also adds the "Skip to main content" link for keyboard users. |
| `css/site.css` | The site's own styles. |
| `css/tailwind-src.css`, `tailwind.config.js` | The input for the Tailwind style framework. They are turned into `css/tailwind.css`. |
| `css/app.css` | The one style file every page loads. It is built from `css/tailwind.css` and `css/site.css`. |
| `assets/` | Images. `assets/news/` and `assets/events/` hold article and event photos. `assets/social/` holds the share pictures. |
| `api/contact.php` | Sends contact-form messages by email. It only works on the real server. |
| `sitemap.xml`, `robots.txt`, `llms.txt`, `ads.txt` | Files for search engines and AI assistants. |
| `.htaccess` | Server settings: redirects, caching, security headers. |
| `scripts/` | Helper scripts. Some run during the deploy. They are not uploaded. |
| `.github/workflows/` | The two automatic publishing jobs. See [DEPLOY.md](DEPLOY.md). |
| `dist/` | An older copy of the site files. See [The dist folder](#the-dist-folder). |
| `data/` | Old JSON copies of the board and events. The site does not read them. |
| `design-system/udaan/MASTER.md` | Colours, fonts and component rules. |

Pages inside `news/`, `events/` and `programs/` have `<base href="../"/>` in their `<head>`.
So every link and image path in them is written from the top folder, for example `assets/news/photo.webp`, not `../assets/news/photo.webp`.

## Preview the site on your computer

You need Python 3 (macOS and Linux have it).
Open a terminal in this folder and run:

```sh
python3 -m http.server 8000
```

Then open <http://localhost:8000/> in your browser.
Press `Ctrl+C` in the terminal to stop it.
If it says the address is already in use, pick another number, for example `8080`, and use it in both places.

Open the site through this address, not by double-clicking the HTML files.
The pages in sub-folders need it.

Some things only work on the real server:

- The contact form (it needs `api/contact.php` and PHP).
- The "Become a Member" and member login links (`/join/` and `/member-login/` are server redirects).
- The "Page last updated" line in the footer may be missing or out of date. The deploy fills in the real date.
- A Material Symbols icon you have just added may show as a word instead of an icon. See [What the deploy does for you](#what-the-deploy-does-for-you).

## Files you must not edit by hand

These files are built from other files. Your change would be lost at the next build.

| Do not edit | Edit this instead | Then run |
| --- | --- | --- |
| `js/core.js` | `js/site-config.js`, `js/social.js`, `js/nav.js`, `js/footer.js` | `npm run build:js` |
| `css/app.css` | `css/site.css` | `npm run build:css` |
| `css/tailwind.css` | Nothing. It is made from `css/tailwind-src.css`, `tailwind.config.js` and the classes used in the pages. | `npm run build:css` |

`npm run build` runs both commands.

**Commit the built files.**
The deploy does not run these commands.
It uploads `js/core.js` and `css/app.css` exactly as they are in the repository.
If you edit `js/nav.js` and forget `npm run build:js`, nothing changes on the live site.

The other JavaScript files (`js/news.js`, `js/events.js`, `js/board.js`, `js/hero.js`, `js/contact.js`) are loaded directly. Edit them as they are; no build is needed.

## Add a news article

Example: a new article called "UDAAN at the Drone Expo". Pick a short file name in lowercase with dashes, such as `udaan-drone-expo-2027`. This name is used in several places below.

1. **Copy an existing article.**
   Pick one whose layout you like. `news/udaan-talks-drone-talk-series-1.html` has a photo slideshow at the top and photos in the text.

   ```sh
   cp news/udaan-talks-drone-talk-series-1.html news/udaan-drone-expo-2027.html
   ```

2. **Change the text in the new file.**
   - In the `<head>`: the `<title>`, `<meta name="description">`, `og:title`, `og:description`, `og:url`, `twitter:title`, `twitter:description` and `<link rel="canonical">`. `og:url` and the canonical link must both end in `news/udaan-drone-expo-2027.html`.
   - The top section (the hero): the photo list in `data-udaan-slides`, the `<img>` with `fetchpriority="high"` (its `src`, `srcset` and `alt`), the badges, the heading and the short text. The first photo in `data-udaan-slides` must be the same photo as that `<img>`, or visitors download it twice.
   - The article text in `<main>`. Put `lang="ne"` on any element that holds Nepali text, so screen readers and search engines read it as Nepali.
   - Keep `<div id="site-nav" data-page="news">`, `<div id="site-footer">` and the `<script>` lines. They load the menu and footer.
   - Keep exactly one `<main>`. The "Skip to main content" link jumps to it (the link is added by `js/nav.js` when the page loads; it is not in the HTML).
   - Do not worry about `og:image`, `twitter:image`, the share buttons or the `<script type="application/ld+json">` block. Step 6 rewrites them.

3. **Add the photos.** See [Photos and images](#photos-and-images). Put them in `assets/news/`.

4. **Add the article to `js/news.js`.**
   Copy the first entry in the `items` list, paste it above it and change every value:

   ```js
   {
     id: "udaan-drone-expo-2027",
     date: "2027-01-15",
     dateDisplay: "15 January 2027",
     category: "Events",
     title: "UDAAN at the Drone Expo",
     description: "One or two sentences for the news card.",
     href: "news/udaan-drone-expo-2027.html",
     linkLabel: "Read More",
     image: "assets/news/udaan-drone-expo-2027-640.webp",
     imageSrcset: "assets/news/udaan-drone-expo-2027-400.webp 400w, assets/news/udaan-drone-expo-2027-640.webp 640w",
     imageAlt: "What the photo shows",
     hashtags: "#UDAAN #DroneNepal",
   },
   ```

   - `id` is the file name without `.html`.
   - `date` is `YYYY-MM-DD`. Cards are sorted by it, newest first. It is also the publish date given to Google.
   - `dateDisplay` is the date people see. Write it as "15 January 2027".
   - `image` is the small `-640` photo (640 pixels wide or less). The first 3 cards on the news page load at once, so keep the newest card photo small.
   - `imageSrcset` (optional) lists more sizes of the card photo. With it, the card gets `srcset` and `sizes`, and phones load the smallest one that fits. Leave the line out if there is only one size.
   - `imagePosition` (optional, for example `"center 30%"`) moves the crop of the card photo.
   - The home page shows the 6 newest articles. The news page shows all of them.

5. **The sitemap (optional).** The deploy adds any missing public page to `sitemap.xml` by itself, as long as the page has its `<link rel="canonical">`. You can also add the line yourself, before `</urlset>`:

   ```xml
     <url><loc>https://udaan.org.np/news/udaan-drone-expo-2027.html</loc><lastmod>2027-01-15</lastmod></url>
   ```

6. **Make the share picture and Google data.**
   The script needs the Pillow image library. A plain `pip install` is often refused (for example with Homebrew's Python on a Mac), so the first time only, install it into its own folder (a "virtual environment"):

   ```sh
   python3 -m venv ~/udaan-tools
   ~/udaan-tools/bin/pip install pillow
   ```

   Then run:

   ```sh
   ~/udaan-tools/bin/python scripts/update-social-meta.py
   ```

   For your page the script:
   - makes `assets/social/news-udaan-drone-expo-2027.jpg` (1200 × 630) from the hero photo;
   - points `og:image` and `twitter:image` at it;
   - writes the Google data block, with the date from `js/news.js`;
   - rebuilds the row of share buttons.

   It also rewrites the same parts of every other article and event page. Those changes are harmless (the deploy writes the page dates back). To keep your pull request small, undo them with `git restore <file>` for each page you did not touch. Keep your new page and your new picture in `assets/social/`.

   If the script stops with an error, do not merge. The new page would still share the old article's picture and Google data.

7. **Preview** (see above), then commit and open a pull request. If you follow the [dist convention](#the-dist-folder), also copy `js/news.js`, `js/events.js` and `sitemap.xml` into `dist/`. When it is merged, the site updates by itself. See [DEPLOY.md](DEPLOY.md).

You do not need to update `llms.txt`, the page dates or the icon font. The deploy does that.

## Add an event

An event appears on the home page and on the events page.
It can link to its own page in `events/`, or to a news article.

1. **If the event has its own page,** copy an existing one:

   ```sh
   cp events/udaan-talks-series-1.html events/drone-expo-2027.html
   ```

   Change it the same way as a news article (step 2 above). Use `assets/events/` for its photos.
   Keep `data-page="events"` on its `<div id="site-nav">`, so the menu marks Events as the current section.

2. **Add the event to `js/events.js`.** Copy the first entry in the `events` list, paste it above it and change every value. The main fields:

   | Field | What to put |
   | --- | --- |
   | `id` | A short name. If the event has its own page, use the page's file name without `.html`, for example `drone-expo-2027`. The Google event data is matched by this name. |
   | `title`, `titleFull` | Short and full name. |
   | `date` | `YYYY-MM-DD`. Events are sorted by it. |
   | `dateLabel`, `dateGrid`, `dateShort` | The date as people see it, for example `"Friday, 15 January 2027"`, `"15 January 2027"` and `{ day: "15", month: "Jan", year: "2027" }`. |
   | `location` | Where it is held. |
   | `description`, `descriptionShort` | Long and short text for the cards. |
   | `href` | `events/drone-expo-2027.html` or a news article. |
   | `image` | A photo in `assets/`. |
   | `imageSrcset` | Optional. More sizes of the same photo for the events page cards, as in `js/news.js`. |
   | `badge`, `tag`, `tagStyle` | The small labels. Use `tagStyle: "green"` with `tag: "Completed"`. |
   | `status` | `"upcoming"` or `"completed"`. |
   | `registerUrl` | Optional. A registration link. The "Register" button only shows while `status` is not `"completed"`. |
   | `registrationTime`, `scheduleNote` | Optional short notes shown with the time icon. |
   | `cta` | Button text, for example `"Event Details"`. Completed events show "View Recap" on the events page. |
   | `accent` | `"primary"` (navy) or `"secondary"` (blue). |
   | `category` | `"workshop"`, `"summit"` or `"advocacy"` (these have filter buttons on the events page). `"response"` is also used, and shows under "All Events" only. |
   | `featured` | Optional. `true` pins this event as the big card on the home page. Without it, the newest event is shown there. |

3. **After the event is over:** set `status: "completed"`, `tag: "Completed"`, `tagStyle: "green"`, add "· Completed" to `badge`, and delete `registerUrl` and `registrationTime`. Also change the event page so it reads as a past event, and remove any registration links from it.

4. Run `~/udaan-tools/bin/python scripts/update-social-meta.py`, preview, commit and open a pull request, as for a news article (steps 6 and 7 above). The sitemap is optional, as in step 5.

## Photos and images

- **Format:** WebP.
- **Two sizes for each photo:** a large one 1280 pixels wide, `name.webp`, and a small one 640 pixels wide, `name-640.webp`. The cards in `js/news.js` use the small one. Page photos use both, with `srcset`, so phones load the small one:

  ```html
  <img src="assets/news/name.webp" srcset="assets/news/name-640.webp 640w, assets/news/name.webp 1280w" sizes="100vw" alt="What the photo shows" width="1280" height="854"/>
  ```

  Set `width` and `height` to the real size of the large file.
- **How to make them:** the `cwebp` tool does both sizes (on a Mac: `brew install webp`).

  ```sh
  cwebp -q 72 -resize 1280 0 photo.jpg -o assets/news/name.webp
  cwebp -q 72 -resize 640 0 photo.jpg -o assets/news/name-640.webp
  ```

  For a card photo you may also make a 400-pixel `name-400.webp` (`-resize 400 0`) and list it in `imageSrcset`.

- **Replacing a photo:** give the new photo a **new file name**. Browsers keep images for a year (see `.htaccess`), so a file with the same name would keep showing the old picture.
- **Use real UDAAN photos** next to UDAAN activities. Do not put stock pictures beside a UDAAN event or article.
- Every photo needs an `alt` text that says what it shows.

## Change the menu, footer or styles

- **Menu:** edit `js/nav.js`, then run `npm run build:js`.
- **Footer:** edit `js/footer.js`, then run `npm run build:js`.
- **Social media links, and the web address the contact form sends to (`formEndpoint`):** `js/site-config.js`, then `npm run build:js`.
- **The e-mail address that receives contact-form messages:** `RECIPIENT` in `api/contact.php`. No build is needed.
- **Styles:** edit `css/site.css`, then run `npm run build:css`.
- **Printing:** the print rules are the `@media print` block at the end of `css/site.css`. If you add a new fixed bar or on-screen control, add it to the list of things that block hides.
- **Tailwind classes** (like `text-primary` or `rounded-full`) work in the HTML only if they are in `css/tailwind.css`. If you use a class the site has not used before, run `npm run build:css`. It scans the pages and adds the class.
- Commit both the file you edited and the built file (`js/core.js` or `css/app.css`, and `css/tailwind.css` if it changed).
- Colours, fonts and button styles: see [design-system/udaan/MASTER.md](design-system/udaan/MASTER.md).

## What the deploy does for you

When a change reaches `main`, the deploy works on a temporary copy of the site and then uploads it.
These steps change only that copy, not the files in this repository:

- **Icon font:** keeps only the Material Symbols icons the site uses (`scripts/update-icon-font.py`). A new icon works on the live site without any step from you, if it is written as `<span class="material-symbols-outlined">name</span>` or as `icon: "name"` in a JavaScript list. Icon names that a script sets while the page runs are not found. That is why the hero's Pause/Play icons are drawn as inline SVG.
- **llms.txt:** rebuilds the summary for AI assistants from `js/news.js` and `js/events.js` (`scripts/update-llms-txt.py`).
- **Dates and sitemap:** writes each page's "last updated" date, taken from the git history (`scripts/update-modified-dates.py`). The footer shows it. The same script rewrites `sitemap.xml`: one `<loc>` and `<lastmod>` per public page; it adds missing pages and removes deleted, duplicate or `noindex` ones.
- **Pre-render:** opens every page in a hidden browser and saves the menu, footer, news lists, event lists and board into the HTML, so search engines see them (`scripts/prerender.py`). It also stops the deploy, before anything is uploaded, if a page's own script throws an error or a page's menu or footer comes out empty.
- **Cache busting:** adds `?v=` and the first 8 characters of the commit to every CSS and JavaScript link, so visitors get the new files at once.

You can run these scripts yourself to preview their result, but they change many files (for example, `scripts/update-icon-font.py` rewrites the font link in all 26 pages). That is harmless: commit the changes or undo them with `git restore`, because the deploy does them again anyway.
`scripts/update-modified-dates.py` also rewrites `sitemap.xml`.
To run `scripts/prerender.py`, install the same Playwright version as the deploy into a virtual environment: `~/udaan-tools/bin/pip install playwright==1.65.3`, then `~/udaan-tools/bin/python -m playwright install chromium`.
Do not commit the result of `scripts/prerender.py`: it writes the finished menu, footer and lists into every HTML file, and the pages would stop being easy to edit.

Full details: [DEPLOY.md](DEPLOY.md).

## The dist folder

`dist/` is an older full copy of the site files.
It is **not** uploaded and the live site does not use it.
By convention, when you change a file that also exists in `dist/`, copy it there too:

```sh
cp js/news.js dist/js/news.js
```

Do not add new pages to `dist/`.
`dist/` is not fully up to date today: some files differ from the main copy, and the two UDAAN Talks pages are not in it.
Do not run `npm run build:dist`: it deletes and rebuilds the whole folder, and also runs `npm run build`.

## Tools you need

| Task | Tool |
| --- | --- |
| Preview the site | Python 3 |
| `npm run build:css`, `npm run build:js` | Node.js 18 or newer (the GitHub Pages job uses 20). Run `npm ci` once, to install the Tailwind tool into `node_modules/`. |
| `scripts/update-social-meta.py` | Python 3 with Pillow, in its own folder: `python3 -m venv ~/udaan-tools`, then `~/udaan-tools/bin/pip install pillow`. Run the script with `~/udaan-tools/bin/python`. |
| Making WebP photos | `cwebp` (`brew install webp` on a Mac) |
| Publishing | A GitHub account with access to this repository |

Publishing, checking the live site and undoing a bad change: see [DEPLOY.md](DEPLOY.md).
