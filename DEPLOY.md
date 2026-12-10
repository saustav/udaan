# How the UDAAN website is published

The live site is <https://udaan.org.np>. It is hosted on a cPanel web server.
Nobody uploads files by hand. GitHub publishes the site automatically every time a change reaches the `main` branch.

How to edit the site itself: see [README.md](README.md).

## Contents

- [Publishing a change](#publishing-a-change)
- [What the deploy does, step by step](#what-the-deploy-does-step-by-step)
- [When the deploy fails](#when-the-deploy-fails)
- [The GitHub Pages copy](#the-github-pages-copy)
- [Secrets](#secrets)
- [Undoing a change (roll back)](#undoing-a-change-roll-back)

## Publishing a change

1. Make your change on a new branch, not on `main`.
2. Open a pull request on GitHub. A pull request is a proposed change that others can look at before it is accepted.
3. Merge the pull request into `main`.
4. GitHub starts the job **"Deploy to cPanel"** (file `.github/workflows/deploy-cpanel.yml`). It usually takes about 2 minutes.
5. Check the result: on GitHub, open the **Actions** tab and click the newest "Deploy to cPanel" run. A green tick means the live site now shows your change.

Notes:

- Only one deploy runs at a time. If you merge several pull requests quickly, the deploys wait for each other. A waiting deploy can be replaced by a newer one; GitHub then shows the older one as "cancelled". That is normal: the newest deploy publishes everything on `main`.
- You can also start a deploy by hand: **Actions** → **Deploy to cPanel** → **Run workflow** → branch `main` → **Run workflow**. It publishes the newest `main`. Leave **Use workflow from** on `main`: another branch would publish that branch to the live site.
- A second job, "Deploy to GitHub Pages", also runs on every merge. It does not touch udaan.org.np. See [The GitHub Pages copy](#the-github-pages-copy).

## What the deploy does, step by step

The job works on a fresh copy of `main`. Steps 3 to 7 change only that copy, never the files in the repository.

1. **Checkout.** Downloads `main` with its full history (the history is needed for the page dates).
2. **Set up Python.** Installs Python 3.12 for the scripts below.
   The checkout and Python steps use fixed versions (v7.0.1 and v7.1.0), pinned to exact commit IDs so they cannot change unnoticed.
3. **Subset the icon font.** `scripts/update-icon-font.py` finds every Material Symbols icon the site uses and changes each page's font link to load only those icons.
4. **Generate llms.txt.** `scripts/update-llms-txt.py` rebuilds `llms.txt` (a short summary of UDAAN for AI assistants) from `js/news.js` and `js/events.js`.
5. **Write the page dates.** `scripts/update-modified-dates.py` reads the git history and writes into each page the day its visible content last changed. The footer shows it as "Page last updated". It also rewrites `sitemap.xml`:
   - every entry becomes `<loc>` plus `<lastmod>` with that page's date (Privacy and Terms take theirs from the git history too);
   - `<priority>` and `<changefreq>` are dropped;
   - a public page missing from the sitemap is added; duplicate entries, deleted pages and `noindex` pages are removed;
   - a page without a `<link rel="canonical">` is left out, with a warning in the log.
6. **Pre-render.** Installs Playwright and a hidden Chromium browser, then `scripts/prerender.py` opens every page and saves the menu, footer, news lists, event lists and board into the HTML. Search engines then see this content without running JavaScript.
   Playwright is pinned to version 1.65.3 (Chromium build 1255). Change it only on purpose.
   This step also **stops the deploy** (nothing is uploaded) if a page's own script throws an error, or if a page's menu (`#site-nav`) or footer (`#site-footer`) comes out empty or without links. Errors from other sites' scripts are ignored.
7. **Cache busting.** Adds `?v=` plus the first 8 characters of the commit ID to every CSS and JavaScript link, for example `css/app.css?v=9643b674`. Browsers keep CSS and JavaScript for a year, so this new address makes them fetch the new version. The step fails if `index.html` did not get the new link.
8. **Upload.** Sends the files to the server over FTPS (encrypted FTP). Only files that changed since the last deploy are sent, and files deleted from the repository are deleted from the server too. For example, after the police emblem change, `assets/partners/nepal-police.webp` is gone from the server and its old address answers 404. Build and source files are left out: `.github/`, `scripts/`, `dist/`, `design-system/`, `data/`, `node_modules/`, `package.json`, `package-lock.json`, `tailwind.config.js`, `css/tailwind-src.css`, `css/tailwind.css`, `css/site.css`, `js/site-config.js`, `js/social.js`, `js/nav.js`, `js/footer.js`, `.cpanel.yml` and every `.md` file (so this file and the README are never on the server).
9. **Check the live site.** Loads <https://udaan.org.np/> up to 6 times, 10 seconds apart, until the page links to `app.css?v=` with this deploy's version. Then it checks that `https://udaan.org.np/api/contact.php` answers a normal page visit with code 405 ("only form posts allowed"). That shows the contact-form script is on the server and PHP runs. If either check fails, the job turns red.

The deploy does **not** run `npm run build`. It uploads `js/core.js` and `css/app.css` exactly as they are committed. See [README.md](README.md#files-you-must-not-edit-by-hand).

There is also a file `.cpanel.yml`. It is for cPanel's own "Git Version Control" feature and is not part of the normal process. It only copies files: it skips steps 3 to 7, so there is no cache busting, and it does not copy `llms.txt`. **Do not use it.**

## When the deploy fails

Open the red run in the **Actions** tab and click the red step to read the message.

**The rule: to try again, use "Run workflow". Never use "Re-run" on an old run.**

- **Run workflow** (Actions → Deploy to cPanel → Run workflow → `main`) publishes the newest version of the branch chosen under **Use workflow from**. Leave **Use workflow from** on `main`: another branch would publish that branch to the live site.
- **Re-run** on a run repeats that run with the code it had at the time. If other changes were merged since, a re-run of an older run puts the older version of the site back online.

What to do, by failed step:

| Failed step | Likely cause | What to do |
| --- | --- | --- |
| Check the live site after deploy, message "is not serving version ..." | The upload was slow or incomplete, or the server answered from an old copy. The log shows the page title and the `app.css` version the site gave. | Wait about 5 minutes. Open <https://udaan.org.np/> in a private window and check that your change is there. If it is not, use **Run workflow**. If it fails again, check in cPanel that the server is up, or ask the hosting company. |
| Check the live site after deploy, message about `api/contact.php` | The contact-form script is missing or PHP is not working. The contact form is broken until this is fixed. | Use **Run workflow** once. If it fails again, check in cPanel File Manager that `public_html/api/contact.php` exists, and ask the hosting company whether PHP works. |
| Deploy site files to cPanel | The server could not be reached, or the FTP login was refused. | If the log says the login failed, the FTP password or user name has changed: update the [secrets](#secrets). Otherwise wait a few minutes and use **Run workflow**. |
| Pre-render JavaScript content into the HTML, with messages such as `::error title=Pre-render check::<page>: JavaScript error: ... (at js/...)`, `#site-footer is missing or empty after the page's scripts ran` and `pre-render check failed: N problem(s) on M page(s)` | A page named in the message is broken: one of its scripts failed, or its menu or footer did not appear. Running again fails the same way. Nothing was uploaded, so the live site is unchanged. | Fix the named page in a new pull request. Preview it on your computer first and look for errors in the browser console. |
| Any other step before "Deploy site files to cPanel" | Usually a short outage of a download (Python, Playwright, Chromium). Nothing was uploaded, so the live site is unchanged. | Use **Run workflow**. If it fails the same way again, the error is probably in the latest change. |

Do not fix the live site by editing files in cPanel File Manager. GitHub does not know about those edits: the next deploy may overwrite them, or leave a stale file in place without anyone noticing.

## The GitHub Pages copy

A second job, **"Deploy to GitHub Pages"** (`.github/workflows/deploy-pages.yml`), runs on every merge to `main`.
It publishes a second copy of the repository on GitHub's free hosting. The address is shown under **Settings → Pages**.

This copy is not the real website:

- It is the whole repository, including build files.
- It is not pre-rendered and has no cache busting.
- It builds its own `css/tailwind.css` with `npm run build:css`.
- The contact form and the "Become a Member" links do not work there.

Its steps: checkout with history, write the page dates (this also rewrites `sitemap.xml`, as in the cPanel job), set up Node 20, `npm ci && npm run build:css`, then upload and publish.

**The "No artifacts" glitch.** Now and then the last step, "Deploy to GitHub Pages", fails with one of these errors:

```text
Error: No artifacts named "github-pages" were found for this workflow run.
Error: Multiple artifacts named "github-pages" were unexpectedly found for this workflow run.
```

This is a timing problem on GitHub's side. It does not affect udaan.org.np.
**Fix:** start a fresh run: Actions → **Deploy to GitHub Pages** → **Run workflow** → branch `main` → **Run workflow**. Do not use "Re-run failed jobs". The new run normally succeeds.

## Secrets

The cPanel job logs in to the server with three secrets stored in GitHub under **Settings → Secrets and variables → Actions**:

| Secret name | What it holds |
| --- | --- |
| `CPANEL_FTP_HOST` | The FTP server address. |
| `CPANEL_FTP_USERNAME` | The FTP user name. |
| `CPANEL_FTP_PASSWORD` | The FTP password. |

A fourth secret, `CPANEL_FTP_REMOTE_DIR`, is also stored, but today's workflow does not use it.

If the FTP password is changed in cPanel, update `CPANEL_FTP_PASSWORD` there too, or the next deploy fails at the upload step.
Never paste a secret's value into a file, an issue, a pull request or a chat.

The GitHub Pages job uses no secrets.

## Undoing a change (roll back)

If a merged change breaks the site, undo it with a new pull request. The deploy then publishes the old version again.

**On the GitHub website (easiest):**

1. Open **Pull requests** → **Closed** and open the pull request that caused the problem.
2. Click **Revert** near the bottom. GitHub makes a new branch that undoes the change and opens the "Open a pull request" form.
3. Click **Create pull request**. If GitHub says it cannot revert automatically, ask a developer for help.
4. Merge that pull request. "Deploy to cPanel" runs and publishes the fixed site.

**On the command line:**

```sh
git checkout main
git pull
git checkout -b revert-bad-change
git revert -m 1 <merge-commit-id>
git push -u origin revert-bad-change
```

Then open a pull request for `revert-bad-change` and merge it.
`<merge-commit-id>` is the ID of the merge commit, shown on the pull request page and in `git log`.

Do not roll back by re-running an old deploy, and do not upload old files by hand.
