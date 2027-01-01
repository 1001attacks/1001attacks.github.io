# 1001attacks | WRESTLING MEDIA

Лёгкий статический сайт борцовского медиа-проекта **1001attacks**. Минималистичный, строгий, быстрый: статьи, официальные документы UWW, живой поиск.

Контакты: **1001attacks@gmail.com**

Built for GitHub Pages — pure HTML/CSS/JS, no build step, no framework. Brand font: League Spartan (Google Fonts).

## Files

| File | Purpose |
|---|---|
| `index.html` | Homepage: brand bar, nav (Главная / Статьи / Документы / Контакты), live search, article feed, documents, contacts footer |
| `article.html` | Reader view (`article.html?id=<slug>`): distraction-free long-read typography, share, video embeds |
| `style.css` | Mobile-first light sport design (#F4F6FB mist / #04003F navy monoliths / #F58220 orange accent; League Spartan + Inter) |
| `app.js` | Feed rendering, generated brand posters, live search over articles + documents, documents archive, article loader (sticky ToC, copy-heading links, related articles, reading-time pill), tournament deadline badges, click-to-load video facades |
| `articles.json` | **All article content lives here — edit this file to publish** |
| `documents.json` | Documents archive (PDF rules / circulars): title, description, source, date, file, size |
| `regulations.json` | Tournament regulations & invitations: title, dates, city, country, style, age group, PDF file |
| `docs/` | PDF files served from `documents.json` (downloaded locally so «Открыть» / «Скачать» work offline of the source site) |
| `images/` | Optional folder for article cover photos (compressed `.webp` / `.jpg`) |

## Deploy to GitHub Pages

1. Create a GitHub repository (e.g. `1001attacks-site`).
2. Upload **all files (including `articles.json`, `documents.json`, the `docs/` and `images/` folders) + this README** to the repository root (or to a `/docs` folder — note the folder name clash is harmless, but `/ (root)` is simpler).
3. Repository → **Settings → Pages** → Source: `Deploy from a branch` → Branch: `main` → Folder: `/ (root)` → Save.
4. Your site goes live in a minute or two at `https://<username>.github.io/<repo>/`.

Update flow: edit `articles.json` / `documents.json` / `regulations.json`, push. Done — no HTML to touch.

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
- `category` — `technical` | `news` | `story` | `analytics`. The label on the rubric chip comes from the `categories` array at the top of the file (rename labels freely; there are no category filters — the feed is a single editorial stream, only the header search narrows it).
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

## How to add a document (edit `documents.json` only)

Append to the `documents` array:

```json
{
  "id": "doc-slug",
  "title": "Название документа",
  "description": "Короткое описание для поиска и превью.",
  "source": "United World Wrestling",
  "date": "2026-01-01",
  "lang": "en",
  "file": "docs/my-document.pdf",
  "size": "350 КБ"
}
```

Put the PDF into the `docs/` folder. Each row gets «Открыть» (preview in a new tab) and «Скачать» buttons. Live search matches `title`, `description` and `source`.

## Features

- **Minimalist redesign** — no promo blocks, no stats, no extra CTAs: a one-line hero («1001 attacks — проект, созданный для популяризации спортивной борьбы.»), articles, tournament regulations, documents, contacts.
- **Live search** — one input in the header filters articles (title, excerpt, full text), tournament regulations (title, city, country, dates, style, age group, description) and documents (title, description, source) in real time; on the article page it hands the query over to the homepage via `index.html?q=…`.
- **Tournament regulations** — «Положения о соревнованиях» fed by `regulations.json`: each card shows the tournament title, dates, city, country, style and age group, with «Открыть положение» / «Скачать PDF» buttons and a note for organizers (send invitations to `1001attacks@gmail.com`).
- **Editorial policy & view counter** — the footer contains the fixed «Редакционная политика» text and a lightweight live view counter (VerCount, `events.vercount.one`, CORS-friendly POST) starting from a hardcoded baseline «14 791 просмотров сайта»; only if the network request completely fails, the baseline stays.
- **Mobile navigation** — a hamburger button (≤767px) opens the five-item menu as a vertical list; ≥768px shows the horizontal row. All touch targets are 44px, zero horizontal scroll at 360px.
- **Mobile-first** — everything fits 360px screens with zero horizontal scrolling, 44px touch targets, all four nav items on one line.
- **Google Translate built in** — a compact selector in the header translates the entire site — UI, feed, full articles — into any Google Translate language (English, Persian, Turkish, Japanese, Georgian, French, Spanish…). The default top banner frame is suppressed via CSS so it never shifts the layout. The site's own UI language is **Russian** (`pageLanguage: "ru"`).
- **Auto-translate notice** — while a translation is active, a subtle bar above the article list / article title says "Автоматический перевод Google Translate." with a «Показать оригинал» button that resets the site to the original Russian.
- **Documents archive** — «Документы» section fed by `documents.json` with Preview («Открыть») and Download («Скачать») for each PDF.
- **Brand & fonts** — League Spartan (600/700/800, Google Fonts) for the masthead, headings and display elements; Inter (400/600/700) for body text and UI.
- **Reading experience** — the reader view adds a sticky table of contents built from the article's `<h2>` (desktop sidebar, highlight follows the scroll), «#» copy-link buttons on every section heading, a «Читайте также» block (related by rubric + title words) after prev/next navigation, an orange reading-progress bar and a floating «~N мин чтения» pill while scrolling on mobile.
- **Share** — native share sheet on mobile, clipboard fallback on desktop.
- **Cover photos** — optional `"image"` field per article: editorial cover on the feed card and at the top of the reader, cropped to a uniform 16:9, loaded lazily so off-screen covers never cost bandwidth. Articles without a photo get a generated brand poster (navy 16:9 block with a mat pattern that varies by rubric, a giant issue number and the diagonal orange ribbon) — add your own photo to the article at any time via the same `"image"` field.
- **Performance** — zero frameworks; the only web fonts are League Spartan + Inter; cover photos lazy-load (`loading="lazy"`), video players load on click only.
