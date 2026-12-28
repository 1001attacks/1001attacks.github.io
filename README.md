# 1001 ATTACKS — Global Wrestling Media & Technical Archive

A lightweight, framework-free editorial website for the international wrestling media project **1001 ATTACKS** — Global Wrestling Media & Technical Archive. Long-form articles that go far beyond a short post caption: technical breakdowns, tournament news, interviews & stories.

Contact / story submissions: **1001attacks@gmail.com**

Built for GitHub Pages — pure HTML/CSS/JS, no build step, no dependencies, system fonts only.

## Files

| File | Purpose |
|---|---|
| `index.html` | Homepage: masthead, hero, category-filtered article feed, about, footer |
| `article.html` | Reader view (`article.html?id=<slug>`): distraction-free long-read typography, share, video embeds |
| `style.css` | Mobile-first editorial design (#FAFAFA / #111111 / navy / crimson) |
| `app.js` | Feed rendering, category filters, article loader, click-to-load video facades |
| `articles.json` | **All article content lives here — edit this file to publish** |
| `images/` | Optional folder for article cover photos (compressed `.webp` / `.jpg`) |

## Deploy to GitHub Pages

1. Create a GitHub repository (e.g. `1001attacks-site`).
2. Upload **all files (including `articles.json` and the `images/` folder) + this README** to the repository root (or to a `/docs` folder).
3. Repository → **Settings → Pages** → Source: `Deploy from a branch` → Branch: `main` → Folder: `/ (root)` (or `/docs` if you used it) → Save.
4. Your site goes live in a minute or two at `https://<username>.github.io/<repo>/`.

Update flow: edit `articles.json`, push. Done — no HTML to touch.

> Note: `fetch()` does not work from `file://`. To preview locally, run `python3 -m http.server` in this folder and open `http://localhost:8000`.

## How to add a new article (edit `articles.json` only)

Append an object to the `articles` array:

```json
{
  "id": "my-new-article-slug",
  "category": "technical",
  "date": "2027-01-10",
  "readTime": 9,
  "image": "images/my-photo.webp",
  "video": null,
  "title": "…",
  "excerpt": "…",
  "body": ["<p>…</p>", "<h2>…</h2>", "<blockquote>…</blockquote>"]
}
```

Rules and options:

- `id` — URL slug, lowercase letters/numbers/hyphens; must be unique. The article URL becomes `article.html?id=my-new-article-slug`.
- `category` — `technical` | `news` | `story`. Tabs and their labels come from the `categories` array at the top of the file (rename labels freely, or add a new category and it appears as a new tab automatically).
- `date` — `YYYY-MM-DD`; the feed sorts by date, newest first. The first card in the list is rendered as the large "lead" card.
- `readTime` — integer minutes, shown in the meta line.
- `title` / `excerpt` / `body` — **write in ONE language, any language** (Russian, English, Persian, Georgian — whichever you drafted in). No translation pairs needed: the built-in Google Translate selector translates the whole site, these texts included, for every visitor. `body` is an array of HTML block strings (`<p>`, `<h2>`, `<h3>`, `<ul>/<li>`, `<ol>`, `<blockquote>`, `<strong>`, `<em>`, `<a href>`). Rendered as-is, so keep it to these tags. Long reads of 5,000–15,000 characters are what the reader view is designed for.
- Legacy bilingual format still works: an article with an `i18n: { en: {...}, ru: {...} }` object instead of flat `title/excerpt/body` renders its English version (Russian as fallback). New articles don't need it.
- `image` — optional cover photo: a short path like `"images/my-photo.webp"` pointing to a file inside the repo's `images/` folder. It renders full-width at the top of the reader view (with the title as alt text) and as a 16:9 cover on the feed card. Compress covers to 200–300 KB, `.webp` or quality-tuned `.jpg`, ideally ≥1200px wide. If the file is missing or the path has a typo, the image is skipped silently — the card/article stays clean. Omit the field for text-only articles.
- **Embedded video (bandwidth-saving):** instead of an `<iframe>` in the body, set a structured video field:

```json
"video": { "provider": "youtube", "id": "VIDEO_ID", "caption": "…" }
```

  `provider` is `youtube` or `rutube`. `caption` is a plain string in your language (a legacy `{ "en": "…", "ru": "…" }` object also still works). The reader shows a lightweight play facade and loads the player only when clicked. For RuTube, `id` is the UUID part of a `rutube.ru/video/<uuid>/` link. Leave `video: null` for text-only articles.

## Features

- **Mobile-first** — 95% of the audience reads on smartphones: single-column layout, horizontally scrollable filter tabs, readable 17–18px serif long-read typography, no fixed widths.
- **Google Translate built in** — a compact selector in the header (on both pages) translates the entire site — UI, feed, full articles — into any Google Translate language (English, Persian, Turkish, Japanese, Georgian, French, Spanish…). The default top banner frame is suppressed via CSS so it never shifts the layout; the header stays put. The site's own UI language is **Russian**: write articles in Russian, visitors pick any other language in the selector (`pageLanguage: "ru"` in both HTML files).
- **Category filters** — Все / Технические разборы / Новости турниров / Интервью и истории, driven entirely by `articles.json`; deep links like `index.html?cat=news#articles` work for sharing.
- **Share** — native share sheet on mobile, clipboard fallback on desktop.
- **Cover photos** — optional `"image"` field per article: editorial cover on the feed card and at the top of the reader, cropped to a uniform 16:9, loaded lazily so off-screen covers never cost bandwidth.
- **Auto-translate notice** — while a translation is active, a subtle bar above the article list / article title says "Автоматический перевод Google Translate." with a «Показать оригинал» button that resets the site to the original Russian.
- **Brand & fonts** — League Spartan (600/700/800, Google Fonts) for the «1001attacks | WRESTLING MEDIA» masthead (single line even on 360px phones next to the language selector).
- **Contact / Submit Story** — the header button, the hero and the footer, plus a "Contact / Submit Story" action under every article, all point to the editorial desk at `1001attacks@gmail.com` (plain `mailto:` links — no third-party widgets).
- **Performance** — zero frameworks, zero web fonts; cover photos lazy-load (`loading="lazy"`), video players load on click only.
