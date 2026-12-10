# Design System Master File

> **Start with [README.md](../../README.md).** It explains how the site is built, how to add news and events, and which files must not be edited by hand. Publishing is in [DEPLOY.md](../../DEPLOY.md).
>
> This file lists the design rules. It was corrected on 2026-12-10 to match the live site. The real values live in `tailwind.config.js` and `css/site.css`; if this file and those disagree, those files win.
> There are no per-page files (`design-system/pages/` does not exist): follow the rules below on every page.

---

**Project:** UDAAN
**Generated:** 2026-06-02 21:19:56
**Updated:** 2026-12-10 (corrected to match the live site)
**Category:** Non-profit association (Nepal drone association)

---

## Global Rules

### Color Palette

| Role | Hex | Tailwind name |
|------|-----|---------------|
| Primary (navy) | `#142C8D` | `primary` |
| Primary dark | `#0F2461` | `primary-dark` |
| Secondary | `#1E40AF` | `secondary` |
| CTA (red) | `#E22830` | `cta`, `primary-container` |
| Accent (amber, small labels only) | `#B45309` | `accent` |
| Background | `#F8FAFC` | `background`, `surface` |
| Text | `#0F172A` | `on-surface` |
| Muted text | `#475569` | `on-surface-variant` |
| Borders | `#E2E8F0` | `outline-variant` |
| Form field borders and placeholders | `#64748B` | `.contact-field` in `css/site.css` |

The colours are Tailwind names from `tailwind.config.js` (use them as classes, such as `bg-primary` or `text-on-surface-variant`). There are no `--color-*` CSS variables.

**Color Notes:** Navy and red, the colours of the UDAAN logo. Amber is used only for small uppercase section labels, a few icon tints and one stat box on the About page. It is never used for buttons.

### Typography

- **Heading Font:** Lexend
- **Body Font:** Source Sans 3
- **Mood:** corporate, trustworthy, accessible, readable, professional, clean
- **Google Fonts:** [Lexend + Source Sans 3](https://fonts.google.com/share?selection.family=Lexend:wght@300;400;500;600;700|Source+Sans+3:wght@300;400;500;600;700)

**Loading:** each page loads the fonts with a `<link>` in its `<head>` (not a CSS `@import`). `css/site.css` defines Arial-based fallback fonts sized to match, so text does not jump when the web fonts arrive. Badges (`.badge-trust`) set their own font and have their own Arial fallback for capital letters, so a font class added to a badge has no effect. These fallbacks do nothing on Android, which has no Arial.

**Type scale:** six sizes only (see `tailwind.config.js`): 12, 14, 16, 20, 24 and 36 px.

### Spacing

There are no spacing variables. Use Tailwind spacing classes (for example `p-6`, `gap-6`, `py-20 md:py-28` for sections). Page width and side margins come from `.site-container` and `.site-gutter` in `css/site.css`.

### Shadows

There are no shadow variables. Use the Tailwind shadows from `tailwind.config.js`:

| Class | Usage |
|-------|-------|
| `shadow-card` | Cards at rest |
| `shadow-card-hover` | Cards that are links, on hover |
| `shadow-nav` | The fixed header |

---

## Component Specs

### Buttons

Buttons are pill-shaped (`border-radius: 9999px`, Tailwind `rounded-full`). These are the rules in `css/site.css`:

```css
/* Primary button: red pill */
.btn-primary {
  background: #E22830;
  color: #fff;
  padding: 0.75rem 1.5rem;
  border-radius: 9999px;
  font-weight: 600;
  transition: background-color 200ms ease, box-shadow 200ms ease;
  cursor: pointer;
}

.btn-primary:hover {
  background: #C41E26;
  box-shadow: 0 4px 12px rgba(226, 40, 48, 0.25);
}

/* Secondary button: for dark (navy or photo) backgrounds */
.btn-secondary {
  background: transparent;
  color: #fff;
  border: 2px solid rgba(255, 255, 255, 0.35);
  padding: 0.75rem 1.5rem;
  border-radius: 9999px;
  font-weight: 600;
  transition: background-color 200ms ease, border-color 200ms ease;
  cursor: pointer;
}
```

On the navy call-to-action bands at the end of pages, the main button is a white pill (`bg-white text-primary rounded-full`) and the second one uses `.btn-outline-on-primary`.

### Cards

There is no `.card` class. Cards use Tailwind classes:

```html
<div class="bg-surface-bright rounded-2xl p-6 border border-outline-variant shadow-card">...</div>
```

`rounded-2xl` is 20px in this site's config. Cards do not move on hover. Only a card that is itself a link (`<a>`) gets the hover shadow and the pointer cursor (`.card-interactive`, or `hover:shadow-card-hover cursor-pointer`).

Card photos use the small `-640` file, plus `srcset` and `sizes` when more sizes exist (`imageSrcset` in `js/news.js` and `js/events.js`).

### Inputs

Form fields (see `contact.html`) use Tailwind classes plus `.contact-field` from `css/site.css`:

```html
<input class="w-full bg-surface border contact-field focus:border-primary focus:ring-2 focus:ring-primary/20 rounded-xl px-4 py-3 ..."/>
```

- 12px by 16px padding and a 16px radius (`rounded-xl` in this site's config).
- Border and placeholder text `#64748B` (4.76:1 on white, 4.55:1 on the field background).
- On focus: a navy (`#142C8D`) border, ring and outline.
- On error: a red `#B91C1C` border and a `.contact-field-error` message under the field.
- The form starts with "Fields marked * are required.", and the phone field has a help text under it.

### Modals

The site has no modals today. If one is ever needed, use the colours, radii and shadows above.

---

## Style Guidelines

**Style:** Trust & Authority

**Keywords:** Certificates/badges displayed, expert credentials, case studies with metrics, industry recognition

**Best For:** UDAAN's public pages (association, training, events, news)

**Key Effects:** Photo slideshow hero, smooth stat reveal (`.stat-reveal`), hover shadow on cards that are links

### Page Pattern

**Pattern Name:** Photo hero + content sections + navy CTA band

- **Hero:** a full-width photo slideshow (`js/hero.js`, set up with `data-udaan-hero` on the section) under a dark navy overlay, with white text, small badges and pill buttons. Highlighted words in the heading use red (`text-primary-container`). Its control bar has Pause/Play, previous, next and dot buttons. Any new slideshow must have a pause control. Later slides load only shortly before they show, and with "reduce motion" turned on the slideshow starts paused.
- **Social proof:** recognition and partner stories that link to the full news article. The site does not use personal testimonials or quotes.
- **CTA Placement:** "Become a Member" in the fixed header (and a fixed bar on phones), plus a navy CTA band at the end of most pages.
- **Home page order:** 1. Hero, 2. Problem statement, 3. Why join UDAAN, 4. Recognition and partnerships, 5. Membership tiers, 6. Core focus areas, 7. Major initiatives, 8. Recent events and latest news, 9. CTA band.

---

## Anti-Patterns (Do NOT Use)

- ❌ Generic content
- ❌ No credentials
- ❌ AI purple/pink gradients

### Additional Forbidden Patterns

- ❌ **Emojis as icons** — Use the Material Symbols Outlined icon font (`<span class="material-symbols-outlined" aria-hidden="true">icon_name</span>`). Social-media brand icons and the hero's Pause/Play icons (Material Symbols shapes) are inline SVGs.
- ❌ **Missing cursor:pointer** — All clickable elements must have cursor:pointer, and elements that are not clickable must not have it
- ❌ **Layout-shifting hovers** — Avoid scale transforms that shift layout
- ❌ **Low contrast text** — Maintain 4.5:1 minimum contrast ratio
- ❌ **Instant state changes** — Always use transitions (150-300ms)
- ❌ **Invisible focus states** — Focus states must be visible for a11y. Every page has a "Skip to main content" link (added by `js/nav.js`): a navy `#142C8D` box with white text and rounded corners, at the top left, shown only when it has keyboard focus.

---

## Pre-Delivery Checklist

Before delivering any UI code, verify:

- [ ] No emojis used as icons (use Material Symbols instead)
- [ ] All icons from consistent icon set (Material Symbols Outlined; inline SVG for social brands and the hero Pause/Play)
- [ ] `cursor-pointer` on all clickable elements
- [ ] Hover states with smooth transitions (150-300ms)
- [ ] Light mode: text contrast 4.5:1 minimum
- [ ] Focus states visible for keyboard navigation; "Skip to main content" still works (one `<main>` per page)
- [ ] Printing: new fixed bars and on-screen controls are hidden in the `@media print` block at the end of `css/site.css`
- [ ] `prefers-reduced-motion` respected
- [ ] Responsive: 375px, 768px, 1024px, 1440px
- [ ] No content hidden behind fixed navbars
- [ ] No horizontal scroll on mobile

---

## Print

Printed pages and PDFs use black text on white, with no menu bar, member bar, slider controls, share buttons or form. The rules are the `@media print` block at the end of `css/site.css`.

---

## UDAAN Content Rules

- **Real photos only for UDAAN activities.** Do not put stock pictures next to a UDAAN event, article or activity.
- **Event lifecycle.** An event starts as upcoming, with its registration link. After it has taken place, mark it completed (green "Completed" label) and remove every registration link and registration time. How to do this in `js/events.js` is in [README.md](../../README.md#add-an-event).
