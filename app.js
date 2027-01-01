/* ============================================================
   1001attacks | WRESTLING MEDIA — app.js
   Article feed, live search, documents archive,
   article reader. Vanilla JS, no dependencies. Video embeds are
   click-to-load facades so nothing streams until the reader asks for it.
   Site language: Russian UI + Google Translate widget for every
   other language (see index.html / article.html footer scripts).
   Articles are authored in ONE language (flat title/excerpt/body);
   the legacy bilingual `i18n` object is still supported.
   ============================================================ */
(function () {
  "use strict";

  var PAGE = document.body.dataset.page || "home";

  /* ---------------- helpers ---------------- */

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  /* Article text accessor. New format: flat fields in one language —
     { title, excerpt, body }. Legacy format: i18n.{en,ru} (en preferred,
     ru as fallback so old entries keep working whatever they contain). */
  function tr(a) {
    if (a.title != null) {
      return { title: a.title, excerpt: a.excerpt || "", body: a.body || [] };
    }
    var i = a.i18n || {};
    return i.en || i.ru || { title: a.id, excerpt: "", body: [] };
  }

  /* Caption accessor: plain string in any language, or legacy {en,ru}. */
  function caption(c) {
    if (c == null) return "";
    return typeof c === "string" ? c : (c.en || c.ru || "");
  }

  /* Visitor's own locale → month names follow whatever language
     Google Translate is (or is not) applying. */
  function fmtDate(iso) {
    try {
      return new Date(iso + "T12:00:00").toLocaleDateString(
        undefined,
        { day: "numeric", month: "long", year: "numeric" }
      );
    } catch (e) { return iso; }
  }

  function catLabel(id) {
    if (!DATA) return id;
    for (var i = 0; i < DATA.categories.length; i++) {
      if (DATA.categories[i].id === id) {
        var lbl = DATA.categories[i].label;
        return typeof lbl === "string" ? lbl : (lbl.en || id);
      }
    }
    return id;
  }

  function articleUrl(id) {
    return "article.html?id=" + encodeURIComponent(id);
  }

  /* ================= theme toggle ("night mat") =================
     Choice persists in localStorage; the inline <head> script in
     index.html / article.html applies it before first paint. */

  function initTheme() {
    var btn = document.getElementById("theme-toggle");
    if (!btn) return;
    var rootEl = document.documentElement;
    var sync = function () {
      var dark = rootEl.getAttribute("data-theme") === "dark";
      btn.setAttribute("aria-pressed", String(dark));
      btn.setAttribute("aria-label", dark ? "Светлая тема" : "Тёмная тема");
      btn.setAttribute("title", dark ? "Светлая тема" : "Тёмная тема");
      var meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute("content", dark ? "#08111E" : "#0B192C");
    };
    sync();
    btn.addEventListener("click", function () {
      var dark = rootEl.getAttribute("data-theme") === "dark";
      if (dark) rootEl.removeAttribute("data-theme");
      else rootEl.setAttribute("data-theme", "dark");
      try { localStorage.setItem("theme", dark ? "light" : "dark"); } catch (e) {}
      sync();
    });
  }

  /* ================= bookmarks («Сохранённое», localStorage) ================= */

  var BM_KEY = "bm";

  function getBookmarks() {
    try {
      var raw = JSON.parse(localStorage.getItem(BM_KEY) || "[]");
      return Array.isArray(raw) ? raw.filter(function (x) { return typeof x === "string"; }) : [];
    } catch (e) { return []; }
  }

  function setBookmarks(list) {
    try { localStorage.setItem(BM_KEY, JSON.stringify(list)); } catch (e) {}
  }

  function isBookmarked(id) { return getBookmarks().indexOf(id) !== -1; }

  function toggleBookmark(id) {
    var list = getBookmarks();
    var i = list.indexOf(id);
    if (i === -1) list.unshift(id); else list.splice(i, 1);
    setBookmarks(list);
    return i === -1;
  }

  var BM_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h12v18l-6-4.5L6 21z"/></svg>';

  function makeBookmarkBtn(a) {
    var btn = el("button", "bm-btn");
    btn.type = "button";
    btn.dataset.id = a.id;
    btn.innerHTML = BM_SVG;
    var syncBtn = function () {
      var on = isBookmarked(a.id);
      btn.classList.toggle("is-on", on);
      btn.setAttribute("aria-pressed", String(on));
      btn.setAttribute("aria-label", on ? "Убрать из сохранённого" : "Сохранить статью");
      btn.title = btn.getAttribute("aria-label");
    };
    btn.addEventListener("click", function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      var added = toggleBookmark(a.id);
      toast(added ? "Статья сохранена" : "Убрано из сохранённого");
      syncBtn();
      if (PAGE === "home") renderSaved();
    });
    syncBtn();
    return btn;
  }

  /* minimal card for the «Сохранённое» rail (text only, links to the article) */
  function savedCard(a) {
    var card = el("article", "card card--no-cover card--saved");
    var bm = makeBookmarkBtn(a);
    card.appendChild(bm);
    var h3 = el("h3", "card-title");
    var link = el("a", null, tr(a).title);
    link.href = articleUrl(a.id);
    h3.appendChild(link);
    card.appendChild(h3);
    var meta = el("div", "card-meta");
    meta.appendChild(el("span", "chip", catLabel(a.category)));
    meta.appendChild(document.createTextNode(fmtDate(a.date)));
    card.appendChild(meta);
    return card;
  }

  function renderSaved() {
    var rail = document.getElementById("saved");
    var grid = document.getElementById("saved-grid");
    if (!rail || !grid || !DATA) return;
    grid.textContent = "";
    var ids = getBookmarks();
    var found = [];
    ids.forEach(function (id) {
      for (var i = 0; i < DATA.articles.length; i++) {
        if (DATA.articles[i].id === id) { found.push(DATA.articles[i]); break; }
      }
    });
    if (!found.length) { rail.hidden = true; return; }
    found.forEach(function (a) { grid.appendChild(savedCard(a)); });
    rail.hidden = false;
  }

  /* Articles are shown strictly in the order they appear in articles.json:
     the first element of the array is the newest article. No automatic
     sorting by date — new articles must be prepended to the array. */
  function orderedArticles() {
    return DATA.articles.slice();
  }

  var toastTimer = null;
  function toast(msg) {
    var elx = document.getElementById("toast");
    if (!elx) return;
    elx.textContent = msg;
    elx.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { elx.hidden = true; }, 2400);
  }

  /* ---------------- data ---------------- */

  var DATA = null;
  var DATA_PROMISE = null;

  /* Every DOM id the renderers rely on. A single missing element used to
     throw a raw TypeError deep inside the render path, which the promise
     .catch() then surfaced as «Не удалось загрузить ленту статей» even
     though articles.json itself loaded fine. We validate once up front
     and fail with an explicit, console-logged message instead. */
  var REQUIRED_IDS = {
    home: ["feed-status", "feed-grid"],
    article: ["article-status", "article-root"]
  };

  function missingRequiredIds() {
    var ids = REQUIRED_IDS[PAGE] || [];
    var missing = [];
    for (var i = 0; i < ids.length; i++) {
      if (!document.getElementById(ids[i])) missing.push("#" + ids[i]);
    }
    return missing;
  }

  /* Shared loader: validates the response shape AND that the page has the
     containers the renderers need, so failures are always explainable. */
  function loadData() {
    if (!DATA_PROMISE) {
      DATA_PROMISE = fetch("articles.json", { cache: "no-cache" })
        .then(function (r) {
          if (!r.ok) throw new Error("articles.json HTTP " + r.status);
          return r.json();
        })
        .then(function (json) {
          if (!json || !Array.isArray(json.articles)) throw new Error("Bad JSON shape in articles.json");
          DATA = json;
          var missing = missingRequiredIds();
          if (missing.length) {
            throw new Error("Missing DOM containers on this page: " + missing.join(", "));
          }
        })
        .catch(function (err) {
          DATA_PROMISE = null; /* allow a retry button to re-fetch */
          throw err;
        });
    }
    return DATA_PROMISE;
  }

  function statusBox(container, message, opts) {
    container.hidden = false;
    container.textContent = "";
    container.appendChild(el("p", null, message));
    if (opts && opts.hint) container.appendChild(el("p", null, opts.hint));
    if (opts && opts.retry) {
      var btn = el("button", "btn", opts.retryLabel || "Повторить");
      btn.type = "button";
      btn.addEventListener("click", opts.retry);
      container.appendChild(btn);
    }
  }

  /* ---------------- video facade (click-to-load) ---------------- */

  function embedSrc(provider, id) {
    if (provider === "youtube") {
      return "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(id) + "?autoplay=1&rel=0";
    }
    if (provider === "rutube") {
      return "https://rutube.ru/play/embed/" + encodeURIComponent(id) + "?autoplay=1";
    }
    return null;
  }

  function buildVideo(video, captionText) {
    var provider = video.provider === "rutube" ? "rutube" : "youtube";
    var wrap = el("div", "video-facade");
    wrap.setAttribute("role", "button");
    wrap.setAttribute("tabindex", "0");
    wrap.setAttribute("aria-label", "Смотреть видео — " + provider);
    wrap.appendChild(el("span", "video-facade__provider", provider === "rutube" ? "RuTube" : "YouTube"));

    var play = el("button", "video-facade__play");
    play.type = "button";
    play.setAttribute("aria-hidden", "true");
    play.tabIndex = -1;
    wrap.appendChild(play);

    function activate() {
      var src = embedSrc(provider, video.id);
      if (!src) return;
      var frame = document.createElement("iframe");
      frame.src = src;
      frame.title = captionText || "video";
      frame.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
      frame.setAttribute("allowfullscreen", "");
      frame.referrerPolicy = "strict-origin-when-cross-origin";
      wrap.replaceChildren(frame);
    }
    wrap.addEventListener("click", activate);
    wrap.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); activate(); }
    });

    var fig = document.createElement("figure");
    fig.className = "video-figure";
    fig.style.margin = "0";
    fig.appendChild(wrap);
    if (captionText) fig.appendChild(el("figcaption", "video-caption", captionText));
    return fig;
  }

  /* ---------------- share ---------------- */

  function copyText(text, done) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { legacyCopy(text, done); });
    } else {
      legacyCopy(text, done);
    }
  }

  function legacyCopy(text, done) {
    try {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand("copy");
      document.body.removeChild(ta);
      if (ok) done();
      else toast("Не удалось скопировать — скопируйте адрес из строки браузера");
    } catch (e) {
      toast("Не удалось скопировать — скопируйте адрес из строки браузера");
    }
  }

  function shareArticle(article, title) {
    var url = location.href;
    if (navigator.share) {
      navigator.share({ title: title, url: url }).catch(function () { /* user cancelled */ });
    } else {
      copyText(url, function () { toast("Ссылка скопирована в буфер обмена"); });
    }
  }

  /* ---------------- article cover helpers ----------------
     Articles may carry an optional "image" field pointing to a real photo
     file. We show a cover ONLY when that field contains a non-empty path —
     no generated SVG/CSS placeholder posters are rendered anywhere (feed
     cards or article headers). If the referenced photo fails to load, the
     whole cover block is removed via the onerror handler, so the layout
     collapses gracefully to pure typography. */
  function hasCover(a) {
    return typeof a.image === "string" && a.image.trim() !== "";
  }

  /* ================= HOME PAGE ================= */

  var lastHomeError = false;

  function initHome() {
    var status = document.getElementById("feed-status");
    if (!status) return; /* nothing to render into — bail out quietly */
    status.hidden = false;
    status.classList.add("is-loading");
    status.textContent = "Загружаем архив…";

    loadData()
      .then(function () {
        lastHomeError = false;
        try {
          renderFeed();
          renderSaved();
        } catch (err) {
          /* a renderer exception must never leave the spinner spinning */
          if (window.console) console.error("renderFeed failed:", err);
          throw err;
        }
        status.classList.remove("is-loading");
        status.hidden = true; /* spinner off as soon as content is on screen */
        /* the feed grew after the browser's own hash jump — re-anchor
           so #articles / #about land below the sticky app bar */
        if (location.hash) {
          var target = document.getElementById(location.hash.slice(1));
          if (target) target.scrollIntoView({ behavior: "instant", block: "start" });
        }
      })
      .catch(function (err) {
        if (window.console) console.error("loadData failed:", err);
        lastHomeError = true;
        showHomeError();
      });
  }

  function showHomeError() {
    var status = document.getElementById("feed-status");
    if (!status) return;
    status.classList.remove("is-loading"); /* stop the spinner in every case */
    statusBox(status, "Не удалось загрузить ленту статей.", {
      hint: "Если страница открыта как локальный файл, запустите папку через любой статический сервер (например python3 -m http.server) и попробуйте снова. Подробности — в консоли браузера (F12).",
      retry: function () {
        DATA_PROMISE = null;
        var st = document.getElementById("feed-status");
        if (!st) return;
        st.hidden = false;
        st.classList.add("is-loading");
        st.textContent = "Загружаем архив…";
        loadData().then(function () {
          lastHomeError = false;
          renderFeed();
          renderSaved();
          st.classList.remove("is-loading");
          st.hidden = true;
        }).catch(function (err) {
          if (window.console) console.error("retry failed:", err);
          lastHomeError = true;
          showHomeError();
        });
      }
    });
  }

  function renderFeed() {
    var grid = document.getElementById("feed-grid");
    if (!grid || !DATA) return; /* article page has no feed */
    grid.textContent = "";

    var list = orderedArticles().filter(matchesQuery);

    if (!list.length) {
      grid.appendChild(el("p", "status-box", query
        ? "По запросу «" + query + "» статьи не найдены."
        : "Статьи пока не добавлены."));
      return;
    }

    list.forEach(function (a, i) {
      var card = el("article", "card" + (i === 0 ? " card--lead" : ""));
      card.dataset.cat = a.category;
      card.appendChild(makeBookmarkBtn(a)); /* «Сохранённое» bookmark */

      /* cover: only a real photo from the "image" field is rendered; when
         the field is empty/null (or the file 404s) no cover block appears
         at all — the card stays purely typographic */
      if (hasCover(a)) {
        var cover = el("a", "card-img-link");
        cover.href = articleUrl(a.id);
        var img = document.createElement("img");
        img.className = "card-img";
        img.loading = "lazy"; /* native lazy-loading: nothing downloads until near the viewport */
        img.decoding = "async";
        img.alt = "";
        img.addEventListener("error", function () {
          /* broken path → drop the whole cover, no placeholder */
          if (cover.parentNode) cover.parentNode.removeChild(cover);
        });
        img.src = a.image;
        cover.appendChild(img);
        card.appendChild(cover);
      }

      var meta = el("div", "card-meta");
      meta.appendChild(el("span", "chip", catLabel(a.category)));
      meta.dataset.cat = a.category;
      meta.appendChild(document.createTextNode(fmtDate(a.date)));
      meta.appendChild(document.createTextNode(" · " + a.readTime + " мин чтения"));
      card.appendChild(meta);

      var h3 = el("h3", "card-title");
      var link = el("a", null, tr(a).title);
      link.href = articleUrl(a.id);
      h3.appendChild(link);
      card.appendChild(h3);

      card.appendChild(el("p", "card-excerpt", tr(a).excerpt));

      var more = el("a", "card-link");
      more.href = articleUrl(a.id);
      more.innerHTML = "Читать статью <span class='arrow'>→</span>";
      card.appendChild(more);

      grid.appendChild(card);
    });
    observeReveals(grid);
  }

  /* ================= ARTICLE PAGE ================= */

  var currentArticle = null;
  var lastArticleError = null;

  function initArticle() {
    var params = new URLSearchParams(location.search);
    var id = params.get("id");

    var status = document.getElementById("article-status");
    if (!status) return; /* page skeleton missing — nothing we can render */
    status.hidden = false;
    status.classList.add("is-loading");
    status.textContent = "Загружаем архив…";

    loadData()
      .then(function () {
        var a = null;
        if (id) {
          for (var i = 0; i < DATA.articles.length; i++) {
            if (DATA.articles[i].id === id) { a = DATA.articles[i]; break; }
          }
        }
        if (!a) {
          lastArticleError = { notFound: true };
          showArticleError(true);
          return;
        }
        lastArticleError = null;
        currentArticle = a;
        try {
          renderArticle(a);
        } catch (err) {
          /* any unexpected renderer exception must still hide the spinner —
             otherwise the page hangs on «Загружаем архив…» forever */
          if (window.console) console.error("renderArticle failed:", err);
          lastArticleError = { notFound: false, cause: err };
          showArticleError(false);
        }
      })
      .catch(function (err) {
        if (window.console) console.error("loadData failed:", err);
        lastArticleError = { notFound: false, cause: err };
        showArticleError(false);
      });
  }

  function showArticleError(notFound) {
    var root = document.getElementById("article-root");
    var status = document.getElementById("article-status");
    if (root) { root.hidden = true; }
    if (!status) return;
    status.classList.remove("is-loading"); /* spinner off in every case */
    status.hidden = false;
    status.textContent = "";
    status.appendChild(el("p", null, notFound ? "Статья не найдена." : "Не удалось загрузить ленту статей."));
    if (notFound) status.appendChild(el("p", null, "Возможно, она была переименована. Посмотрите архив:"));
    var back = el("a", "btn", "← Ко всем статьям");
    back.href = "index.html#articles";
    status.appendChild(back);
  }

  function renderArticle(a) {
    var txt = tr(a);
    var root = document.getElementById("article-root");
    var status = document.getElementById("article-status");
    if (!root) throw new Error("renderArticle: #article-root is missing on this page");
    root.textContent = "";
    root.classList.remove("article--no-cover"); /* fresh state on every render */
    root.hidden = false;
    if (status) {
      status.classList.remove("is-loading");
      status.hidden = true;
    }

    document.title = txt.title + " — 1001attacks | WRESTLING MEDIA";
    var md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute("content", txt.excerpt);

    /* dynamic canonical + Open Graph / Twitter meta for link previews */
    var canon = document.querySelector('link[rel="canonical"]');
    var pageUrl = location.origin + location.pathname;
    if (canon) canon.setAttribute("href", pageUrl + "?id=" + encodeURIComponent(a.id));
    function setMeta(attr, key, content) {
      var sel = 'meta[' + attr + '="' + key + '"]';
      var m = document.querySelector(sel);
      if (!m) {
        m = document.createElement("meta");
        m.setAttribute(attr, key);
        document.head.appendChild(m);
      }
      m.setAttribute("content", content);
    }
    setMeta("property", "og:title", txt.title + " — 1001attacks | WRESTLING MEDIA");
    setMeta("property", "og:description", txt.excerpt);
    setMeta("property", "og:url", pageUrl + "?id=" + encodeURIComponent(a.id));
    setMeta("name", "twitter:title", txt.title + " — 1001attacks | WRESTLING MEDIA");
    setMeta("name", "twitter:description", txt.excerpt);
    if (hasCover(a)) setMeta("property", "og:image", new URL(a.image, location.href).href);

    var back = el("a", "back-link", "← Ко всем статьям");
    back.href = "index.html#articles";
    root.appendChild(back);

    /* cover photo — rendered only when "image" holds a real path; if the
       file fails to load we remove the whole figure (no poster fallback),
       so the article starts straight with rubric badge, title and text. */
    if (hasCover(a)) {
      var cover = el("figure", "article-cover");
      var img = document.createElement("img");
      img.src = a.image;
      img.alt = txt.title;
      img.decoding = "async";
      img.addEventListener("error", function () {
        if (cover.parentNode) cover.parentNode.removeChild(cover);
      });
      cover.appendChild(img);
      var coverCap = caption(a.imageCaption);
      if (coverCap) cover.appendChild(el("figcaption", "image-caption", coverCap));
      root.appendChild(cover);
    }

    var head = el("div", "article-head");
    var headMeta = el("div", "card-meta");
    var chip = el("span", "chip", catLabel(a.category));
    chip.dataset.cat = a.category;
    headMeta.appendChild(chip);
    head.appendChild(headMeta);
    var h1 = el("h1", null, txt.title);
    head.appendChild(h1);
    root.appendChild(head);

    var meta = el("div", "article-meta");
    meta.appendChild(document.createTextNode(fmtDate(a.date)));
    meta.appendChild(document.createTextNode(" · " + a.readTime + " мин чтения"));
    /* optional source badge: "Источник: ... · Перевод редакции" */
    if (typeof a.source === "string" && a.source.trim()) {
      var srcBadge = el("span", "source-badge");
      srcBadge.appendChild(document.createTextNode("Источник: " + a.source.trim() + " · Перевод редакции"));
      meta.appendChild(srcBadge);
    }
    root.appendChild(meta);

    root.appendChild(el("p", "standfirst", txt.excerpt));

    /* optional "summary" block («Коротко / Суть») — array of theses */
    var sumBlock = buildSummary(a.summary);
    if (sumBlock) root.appendChild(sumBlock);

    if (a.video) {
      root.appendChild(buildVideo(a.video, caption(a.video.caption)));
    }

    var body = el("div", "article-body");
    body.innerHTML = txt.body.join("\n"); // trusted content from our own articles.json
    /* body + sticky table of contents (two columns on wide screens) */
    var layout = el("div", "article-layout");
    layout.appendChild(body);
    var toc = buildToc(body);
    if (toc) layout.appendChild(toc);
    root.appendChild(layout);

    /* optional «Два взгляда на событие» comparison card ("perspectives") */
    var perspBlock = buildPerspectives(a.perspectives);
    if (perspBlock) root.appendChild(perspBlock);

    /* optional entity tags («Ключевые фигуры / турниры / страны») —
       each tag opens the home page with a live search for that term */
    var entBlock = buildEntities(a.entities);
    if (entBlock) root.appendChild(entBlock);

    var actions = el("div", "article-actions");
    var shareBtn = el("button", "btn btn-ghost", "Поделиться");
    shareBtn.type = "button";
    shareBtn.addEventListener("click", function () { shareArticle(a, txt.title); });
    actions.appendChild(shareBtn);
    /* bookmark button (same localStorage store as the home feed) */
    var bmBtn = makeBookmarkBtn(a);
    bmBtn.appendChild(document.createTextNode(isBookmarked(a.id) ? "В сохранённом" : "Сохранить"));
    var syncLabel = function () {
      var on = isBookmarked(a.id);
      while (bmBtn.lastChild && bmBtn.lastChild.nodeName === "#text") bmBtn.removeChild(bmBtn.lastChild);
      bmBtn.appendChild(document.createTextNode(on ? "В сохранённом" : "Сохранить"));
    };
    bmBtn.addEventListener("click", syncLabel);
    actions.appendChild(bmBtn);
    /* print-friendly link — see @media print rules in style.css */
    var printBtn = el("a", "btn btn-ghost no-print", "Печать / PDF");
    printBtn.href = "#";
    printBtn.addEventListener("click", function (ev) { ev.preventDefault(); window.print(); });
    actions.appendChild(printBtn);
    root.appendChild(actions);

    /* prev / next by date — recompute the ordered list and this article's
       position locally (the old globals `idx`/`list` were removed together
       with the poster code; referencing them threw ReferenceError and left
       the reader stuck on the loading spinner) */
    var ordered = orderedArticles();
    var idx2 = -1;
    for (var oi = 0; oi < ordered.length; oi++) {
      if (ordered[oi].id === a.id) { idx2 = oi; break; }
    }
    var nav = el("nav", "article-next");
    var newer = idx2 > 0 ? ordered[idx2 - 1] : null;
    var older = idx2 >= 0 && idx2 < ordered.length - 1 ? ordered[idx2 + 1] : null;
    [newer, older].forEach(function (nb, k) {
      if (!nb) return;
      var card = el("a", "next-card");
      card.href = articleUrl(nb.id);
      card.appendChild(el("span", "dir", k === 0 ? "← Предыдущая статья" : "Следующая статья →"));
      card.appendChild(el("span", "ntitle", tr(nb).title));
      nav.appendChild(card);
    });
    if (nav.childNodes.length) root.appendChild(nav);

    /* «Читайте также» — related by rubric + shared title words */
    var related = relatedArticles(a, ordered, idx2);
    if (related.length) {
      var rel = el("section", "related");
      rel.appendChild(el("h2", "related__title", "Читайте также"));
      var relGrid = el("div", "related-grid");
      related.forEach(function (rb) {
        var rc = el("a", "next-card");
        rc.href = articleUrl(rb.id);
        rc.appendChild(el("span", "dir", catLabel(rb.category)));
        rc.appendChild(el("span", "ntitle", tr(rb).title));
        relGrid.appendChild(rc);
      });
      rel.appendChild(relGrid);
      root.appendChild(rel);
    }
  }

  /* optional "summary" field → «Коротко / Суть» theses plate */
  function buildSummary(summary) {
    var items = [];
    if (Array.isArray(summary)) items = summary.filter(function (s) { return typeof s === "string" && s.trim(); });
    else if (typeof summary === "string" && summary.trim()) items = [summary];
    if (!items.length) return null;
    var box = el("aside", "summary-box");
    box.appendChild(el("p", "summary-box__title", "Главное за 10 секунд"));
    var ul = document.createElement("ul");
    items.forEach(function (t) { ul.appendChild(el("li", null, t.trim())); });
    box.appendChild(ul);
    return box;
  }

  /* optional "perspectives" object → «Два взгляда на событие» card:
     navy header plate + teal left column (white text) + ivory right one.
     Missing / incomplete object → nothing is rendered (full back-compat). */
  function buildPerspectives(p) {
    if (!p || typeof p !== "object") return null;
    var lt = typeof p.leftText === "string" ? p.leftText.trim() : "";
    var rt = typeof p.rightText === "string" ? p.rightText.trim() : "";
    if (!lt && !rt) return null;
    var wrap = el("section", "perspectives");
    var top = el("div", "perspectives__head");
    top.appendChild(el("p", "perspectives__kicker", "Два взгляда на событие"));
    top.appendChild(el("h2", "perspectives__title",
      (typeof p.title === "string" && p.title.trim()) ? p.title.trim() : "Две версии одной истории"));
    wrap.appendChild(top);

    var grid = el("div", "perspectives__grid");
    var left = el("div", "perspectives__col perspectives__col--left");
    left.appendChild(el("h3", null,
      (typeof p.leftTitle === "string" && p.leftTitle.trim()) ? p.leftTitle.trim() : "Первая точка зрения"));
    left.appendChild(el("p", null, lt || "—"));
    grid.appendChild(left);

    var right = el("div", "perspectives__col perspectives__col--right");
    right.appendChild(el("h3", null,
      (typeof p.rightTitle === "string" && p.rightTitle.trim()) ? p.rightTitle.trim() : "Вторая точка зрения"));
    right.appendChild(el("p", null, rt || "—"));
    grid.appendChild(right);

    wrap.appendChild(grid);
    return wrap;
  }

  /* optional "entities" array → clickable tag plates that jump to the
     home page live search (?q=...). Accepts strings or {type,label} pairs. */
  function buildEntities(entities) {
    if (!Array.isArray(entities) || !entities.length) return null;
    var ICONS = { country: "📍", person: "👤", athlete: "👤", tournament: "🏆", org: "🏢", organization: "🏢", document: "📄" };
    var tags = [];
    entities.forEach(function (e) {
      if (typeof e === "string" && e.trim()) tags.push({ type: "", label: e.trim() });
      else if (e && typeof e.label === "string" && e.label.trim()) {
        tags.push({ type: String(e.type || "").toLowerCase(), label: e.label.trim() });
      }
    });
    if (!tags.length) return null;
    var sec = el("section", "entities");
    sec.appendChild(el("h2", "entities__title", "Ключевые фигуры и события"));
    var row = el("div", "entities__row");
    tags.forEach(function (t) {
      var aTag = el("a", "entity-tag");
      aTag.href = "index.html?q=" + encodeURIComponent(t.label);
      aTag.appendChild(document.createTextNode((ICONS[t.type] || "🔎") + " " + t.label));
      row.appendChild(aTag);
    });
    sec.appendChild(row);
    return sec;
  }

  /* related: same rubric + shared significant title words, top 2 */
  function relatedArticles(a, list, idx) {
    var words = tr(a).title.toLowerCase().match(/[а-яёa-z0-9]{4,}/g) || [];
    var scored = [];
    for (var i = 0; i < list.length; i++) {
      var x = list[i];
      if (x.id === a.id) continue;
      var score = (x.category === a.category ? 2 : 0);
      var t = tr(x).title.toLowerCase();
      for (var w = 0; w < words.length; w++) { if (t.indexOf(words[w]) !== -1) score += 1; }
      scored.push({ a: x, s: score, i: i });
    }
    scored.sort(function (p, q) { return q.s - p.s || p.i - q.i; });
    var out = [];
    for (var k = 0; k < scored.length && out.length < 2; k++) {
      if (scored[k].s >= 2) out.push(scored[k].a);
    }
    /* fallback: fill with the nearest by date so the block never dies */
    for (var n = 0; n < list.length && out.length < 2; n++) {
      var base = idx < 0 ? 0 : idx;
      var cand = list[base + 1 + n] || list[base - 1 - n];
      if (cand && cand.id !== a.id && out.indexOf(cand) === -1) out.push(cand);
    }
    return out;
  }

  /* ---------------- sticky table of contents + «copy link» anchors ---------------- */

  function buildToc(body) {
    var heads = body.querySelectorAll("h2");
    if (heads.length < 2) return null;
    var aside = el("aside", "toc");
    aside.appendChild(el("p", "toc__title", "Содержание"));
    var nav = el("nav");
    for (var i = 0; i < heads.length; i++) addHeading(heads[i], i, nav);
    aside.appendChild(nav);

    /* highlight the section currently on screen */
    if ("IntersectionObserver" in window) {
      var links = nav.querySelectorAll("a");
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          for (var k = 0; k < links.length; k++) {
            links[k].classList.toggle("is-active", links[k].getAttribute("href") === "#" + en.target.id);
          }
        });
      }, { rootMargin: "-15% 0px -70% 0px" });
      for (var j = 0; j < heads.length; j++) io.observe(heads[j]);
    }
    return aside;
  }

  function addHeading(h, i, nav) {
    var id = "sec-" + (i + 1);
    h.id = id;
    /* wrap the heading so the anchor button rides the same row */
    var row = el("div", "h2-row");
    h.parentNode.insertBefore(row, h);
    row.appendChild(h);
    var btn = el("button", "h-anchor");
    btn.type = "button";
    btn.setAttribute("aria-label", "Скопировать ссылку на раздел");
    btn.textContent = "#";
    btn.addEventListener("click", function () {
      var url = location.origin + location.pathname +
        (currentArticle ? "?id=" + currentArticle.id : "") + "#" + id;
      history.replaceState(null, "", "#" + id);
      copyText(url, function () { toast("Ссылка на раздел скопирована"); });
    });
    row.appendChild(btn);
    var link = el("a", null, h.textContent);
    link.href = "#" + id;
    nav.appendChild(link);
  }

  /* ---------------- floating «remaining reading time» pill ---------------- */

  function initReadRemain() {
    var pill = document.getElementById("read-remain");
    if (!pill || PAGE !== "article") return;
    var update = function () {
      var doc = document.documentElement;
      var total = doc.scrollHeight - window.innerHeight;
      var pct = total > 0 ? Math.min(1, Math.max(0, (window.scrollY || doc.scrollTop) / total)) : 0;
      if (pct < 0.05 || pct > 0.97) { pill.hidden = true; return; }
      var mins = (currentArticle && currentArticle.readTime) || 5;
      var left = Math.max(1, Math.round(mins * (1 - pct)));
      pill.hidden = false;
      pill.textContent = "~" + left + " мин чтения";
    };
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  /* ---------------- auto-translate notice ----------------
     Shown whenever Google Translate renders the page in a language other
     than the original Russian; "Показать оригинал" resets to ru. */

  function trNote() { return document.getElementById("tr-note"); }

  function isTranslated() {
    /* the combo is the ground truth: GT keeps the "translated" class even
       after restoring ru (it re-applies ru→ru and rewrites the cookie) */
    var combo = document.querySelector(".goog-te-combo");
    if (combo) return Boolean(combo.value) && combo.value !== "ru";
    return /translated-(ltr|rtl)/.test(document.documentElement.className);
  }

  function restoreOriginal() {
    try { /* remember the explicit choice for the whole session */
      sessionStorage.setItem("original", "1");
    } catch (e) { /* storage unavailable — ignore */ }
    try { /* clear GT's language cookie so the choice survives a reload */
      document.cookie = "googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
    } catch (e) { /* ignore */ }
    var combo = document.querySelector(".goog-te-combo");
    if (combo) { combo.value = "ru"; combo.dispatchEvent(new Event("change")); }
    var note = trNote();
    if (note) note.hidden = true;
    /* a plain "ru" pass can re-translate GT's own translated leftovers
       (double-translation), so reload the pristine original page */
    setTimeout(function () { location.reload(); }, 150);
  }

  /* ---------------- reading progress bar (article page) ----------------
     Orange bar pinned to the very top of the viewport. */
  function initReadProgress() {
    var bar = document.getElementById("read-progress");
    if (!bar) return;
    var update = function () {
      var doc = document.documentElement;
      var total = doc.scrollHeight - window.innerHeight;
      var pct = total > 0 ? Math.min(1, Math.max(0, (window.scrollY || doc.scrollTop) / total)) : 0;
      bar.style.width = (pct * 100).toFixed(2) + "%";
    };
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  /* ---------------- reveal-on-scroll (progressive enhancement) ---------------- */
  var revealObserver = ("IntersectionObserver" in window)
    ? new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            en.target.classList.add("is-visible");
            revealObserver.unobserve(en.target);
          }
        });
      }, { rootMargin: "0px 0px -8% 0px" })
    : null;

  function observeReveals(container) {
    if (!container) return;
    var nodes = container.querySelectorAll(".card, .doc-row");
    for (var i = 0; i < nodes.length; i++) {
      nodes[i].classList.add("reveal");
      if (revealObserver) {
        revealObserver.observe(nodes[i]);
      } else {
        nodes[i].classList.add("is-visible");
      }
    }
  }

  function initTrNote() {
    var note = trNote();
    if (!note) return;
    function sync() { note.hidden = !isTranslated(); }
    if (isTranslated()) note.hidden = false;
    /* GT signals (un)translation via a class on <html> — watch for it */
    new MutationObserver(sync).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    /* on a saved-language reload GT sets the combo value programmatically
       (no event, no class change) — poll briefly after boot to stay in sync */
    var tries = 0;
    var iv = setInterval(function () {
      sync();
      if (++tries > 16) clearInterval(iv);
    }, 500);
    /* keep following the selector afterwards; a manual pick cancels the
       "show original" choice for the rest of the session */
    (function attach() {
      var combo = document.querySelector(".goog-te-combo");
      if (combo) {
        combo.addEventListener("change", function () {
          if (combo.value && combo.value !== "ru") {
            try { sessionStorage.removeItem("original"); } catch (e) { /* ignore */ }
          }
          sync();
        });
      } else if (tries < 16) setTimeout(attach, 300);
    })();
    var restore = note.querySelector(".tr-note__restore");
    if (restore) restore.addEventListener("click", restoreOriginal);
  }

  /* ---------------- visitor-language auto-detection ----------------
     On the first visit of a session: if the browser language is not
     Russian, trigger Google Translate automatically. Skipped when the
     visitor has clicked "Показать оригинал" (sessionStorage "original"). */
  function initAutoTranslate() {
    var note = trNote();
    if (!note) return;
    try { if (sessionStorage.getItem("original") === "1") return; } catch (e) { /* ignore */ }
    /* already translated via GT's own cookie (visitor chose a language before)? */
    if (/googtrans=\/ru\/(?!ru\b)/i.test(document.cookie)) return;
    var lang = ((navigator.languages && navigator.languages[0]) || navigator.language || "ru")
      .slice(0, 2).toLowerCase();
    if (!lang || lang === "ru") return;
    /* the GT widget loads asynchronously — poll until the <select> exists */
    var tries = 0;
    var iv = setInterval(function () {
      var combo = document.querySelector(".goog-te-combo");
      if (combo) {
        clearInterval(iv);
        try { if (sessionStorage.getItem("original") === "1") return; } catch (e) { /* ignore */ }
        if (isTranslated()) return;
        combo.value = lang; /* "en", "fa", "tr", "ja"… GT translates + sets /ru/<lang> */
        combo.dispatchEvent(new Event("change"));
      } else if (++tries > 60) { /* ~18 s: widget unavailable (offline) — give up quietly */
        clearInterval(iv);
      }
    }, 300);
  }

  /* ---------------- deadline parsing for tournament badges ----------------
     regulations.json stores human dates («14–15 марта 2026»); we derive
     the end-date deadline client-side and sort the nearest first. */

  var MONTH_KEYS = [["янв",0],["фев",1],["мар",2],["апр",3],["ма",4],["июн",5],["июл",6],["авг",7],["сен",8],["окт",9],["ноя",10],["дек",11]];

  function parseRegDate(s) {
    if (!s) return null;
    var m = s.match(/(\d{1,2})(?:\s*[–—-]\s*(\d{1,2}))?\s+([а-яё]+)\s+(\d{4})/i);
    if (!m) return null;
    var low = m[3].toLowerCase();
    var mon = -1;
    for (var i = 0; i < MONTH_KEYS.length; i++) {
      if (low.indexOf(MONTH_KEYS[i][0]) === 0) { mon = MONTH_KEYS[i][1]; break; }
    }
    if (mon < 0) return null;
    return new Date(Number(m[4]), mon, Number(m[2] || m[1]), 23, 59, 59); /* end day = deadline */
  }

  function regBadge(d) {
    if (!d) return null;
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var days = Math.round((d - today) / 86400000);
    if (days < 0) return { cls: "is-done", text: "Завершён" };
    if (days === 0) return { cls: "is-soon", text: "Сегодня" };
    if (days === 1) return { cls: "is-soon", text: "Завтра" };
    if (days <= 14) return { cls: "is-soon", text: "Через " + days + " дн." };
    return null;
  }

  var REGS = null;

  function loadRegs() {
    return fetch("regulations.json")
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function (json) {
        if (!json || !Array.isArray(json.regulations)) throw new Error("Bad JSON shape");
        REGS = json.regulations;
      });
  }

  function regMatches(r) {
    if (!query) return true;
    var hay = ((r.title || "") + " " + (r.description || "") + " " + (r.city || "") + " " +
      (r.country || "") + " " + (r.dates || "") + " " + (r.style || "") + " " +
      (r.age || "")).toLowerCase();
    return hay.indexOf(query) !== -1;
  }

  function renderTournaments() {
    var list = document.getElementById("tournaments-list");
    if (!list) return;
    document.getElementById("tournaments-status").hidden = true;
    list.textContent = "";
    var items = REGS.filter(regMatches).slice().sort(function (x, y) {
      var dx = parseRegDate(x.dates), dy = parseRegDate(y.dates);
      var now = Date.now();
      var ux = dx && dx.getTime() >= now, uy = dy && dy.getTime() >= now;
      if (ux && uy) return dx - dy;   /* upcoming: nearest deadline first */
      if (ux) return -1;              /* any upcoming above any finished */
      if (uy) return 1;
      if (dx && dy) return dy - dx;   /* finished: most recent first */
      if (dx) return -1;
      if (dy) return 1;
      return 0;                       /* no parseable dates keep JSON order */
    });
    if (!items.length) {
      list.appendChild(el("p", "status-box", query
        ? "По запросу «" + query + "» положения не найдены."
        : "Положения пока не добавлены."));
      return;
    }
    items.forEach(function (r) {
      var row = el("article", "doc-row tour-row");

      /* poster block: big date + city on the left */
      if (r.dates || r.city) {
        var when = el("div", "tour-when");
        if (r.dates) when.appendChild(el("span", "tour-when__date", r.dates));
        if (r.city) when.appendChild(el("span", "tour-when__city", r.city));
        var badge = regBadge(parseRegDate(r.dates));
        if (badge) when.appendChild(el("span", "tour-when__badge " + badge.cls, badge.text));
        row.appendChild(when);
      }

      var body = el("div", "doc-row__body");
      var meta = el("div", "card-meta");
      meta.appendChild(el("span", "chip", r.style || "Борьба"));
      body.appendChild(meta);
      body.appendChild(el("h3", "doc-row__title", r.title));
      if (r.description) body.appendChild(el("p", "doc-row__desc", r.description));
      var facts = el("div", "tour-facts");
      [["Страна", r.country], ["Возраст", r.age]]
        .forEach(function (kv) {
          if (!kv[1]) return;
          var fact = el("div", "tour-fact");
          fact.appendChild(el("span", "tour-fact__k", kv[0]));
          fact.appendChild(el("span", "tour-fact__v", kv[1]));
          facts.appendChild(fact);
        });
      if (facts.childNodes.length) body.appendChild(facts);
      row.appendChild(body);

      var act = el("div", "doc-row__actions");
      if (isUww(r)) {
        /* UWW regulations: never hand out the local copy — link to source only */
        var openSrc = el("a", "btn", "Открыть источник");
        openSrc.href = uwwSourceUrl(r);
        openSrc.target = "_blank";
        openSrc.rel = "noopener";
        act.appendChild(openSrc);
        row.appendChild(act);
        uwwAttribution(row);
      } else {
        var open = el("a", "btn", "Открыть положение");
        open.href = r.file;
        open.target = "_blank";
        open.rel = "noopener";
        act.appendChild(open);
        var dl = el("a", "btn btn-primary", "Скачать PDF");
        dl.href = r.file;
        dl.setAttribute("download", "");
        act.appendChild(dl);
        row.appendChild(act);
      }
      list.appendChild(row);
    });
    observeReveals(list);
  }

  /* ================= DOCUMENTS ================= */

  var DOCS = null;

  /* ---- UWW copyright guard ---------------------------------------------
     United World Wrestling Terms & Conditions forbid copying / archiving /
     making their documents available without written permission, so for UWW
     records we never serve the local PDF copy: only one "Открыть источник"
     link to uww.org plus an attribution line. Russian government documents
     and unclassified records keep the old Open + Download behaviour.
     Classification is data-driven via the record's "rights" field. */

  var UWW_HOME = "https://uww.org";

  function isUww(d) {
    /* explicit data classification always wins */
    if (d && d.rights === "ru_gov") return false;
    if (d && d.rights === "unknown") return false;
    if (d && d.rights === "uww") return true;
    /* fallback heuristics for records without an explicit "rights" field:
       only a direct UWW attribution or a uww.org link counts as UWW */
    var hay = ((d && d.source || "") + " " + (d && d.description || "")).toLowerCase();
    return hay.indexOf("united world wrestling") !== -1 || hay.indexOf("uww.org") !== -1;
  }

  /* Official URL of the document on uww.org; when unknown we fall back to
     the relevant uww.org section and flag the record with needs_url:true. */
  function uwwSourceUrl(d) {
    if (d.url) return d.url;
    if (d.id === "golden-belt-2026" || d.id === "volga-cup-2026") {
      /* tournament regulations live in the competitions section */
      return UWW_HOME + "/competitions"; /* needs_url */
    }
    if (d.file && String(d.file).indexOf("conduct") !== -1) {
      return UWW_HOME + "/about-uww/statutes-and-regulations"; /* needs_url */
    }
    return UWW_HOME + "/wrestling/international-wrestling-rules"; /* needs_url */
  }

  function uwwAttribution(row) {
    var at = el("p", "doc-row__attr", "© United World Wrestling · uww.org");
    row.appendChild(at);
  }

  function loadDocs() {
    return fetch("documents.json")
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function (json) {
        if (!json || !Array.isArray(json.documents)) throw new Error("Bad JSON shape");
        DOCS = json.documents;
      });
  }

  function renderDocs() {
    var list = document.getElementById("docs-list");
    if (!list) return;
    document.getElementById("docs-status").hidden = true;
    list.textContent = "";
    var items = DOCS.filter(docMatches);
    if (!items.length) {
      list.appendChild(el("p", "status-box", query
        ? "По запросу «" + query + "» документы не найдены."
        : "Документы пока не добавлены."));
      return;
    }
    items.forEach(function (d) {
      var row = el("article", "doc-row");
      var body = el("div", "doc-row__body");
      var meta = el("div", "card-meta");
      meta.appendChild(el("span", "chip", "PDF"));
      /* plain text nodes merge inside a flex container — join with " · " */
      var bits = [];
      if (d.source) bits.push(d.source);
      if (d.date) bits.push(fmtDate(d.date));
      if (d.lang) bits.push(d.lang.toUpperCase());
      if (d.size) bits.push(d.size);
      if (bits.length) meta.appendChild(document.createTextNode(bits.join(" · ")));
      body.appendChild(meta);
      body.appendChild(el("h3", "doc-row__title", d.title));
      if (d.description) body.appendChild(el("p", "doc-row__desc", d.description));
      row.appendChild(body);

      var act = el("div", "doc-row__actions");
      if (isUww(d)) {
        /* UWW document: no local copy served, no download — source link only */
        var openSrc = el("a", "btn", "Открыть источник");
        openSrc.href = uwwSourceUrl(d);
        openSrc.target = "_blank";
        openSrc.rel = "noopener";
        act.appendChild(openSrc);
        row.appendChild(act);
        uwwAttribution(row);
      } else {
        var open = el("a", "btn", "Открыть");
        open.href = d.file;
        open.target = "_blank";
        open.rel = "noopener";
        act.appendChild(open);
        var dl = el("a", "btn btn-primary", "Скачать");
        dl.href = d.file;
        dl.setAttribute("download", "");
        act.appendChild(dl);
        row.appendChild(act);
      }
      list.appendChild(row);
    });
    observeReveals(list);
  }

  /* ---------------- live search (articles + documents) ---------------- */

  var query = "";

  function matchesQuery(a) {
    if (!query) return true;
    var x = tr(a);
    return (x.title + " " + x.excerpt + " " + x.body.join(" ")).toLowerCase().indexOf(query) !== -1;
  }

  function docMatches(d) {
    if (!query) return true;
    var hay = ((d.title || "") + " " + (d.description || "") + " " + (d.source || "")).toLowerCase();
    return hay.indexOf(query) !== -1;
  }

  function setQuery(raw) {
    query = raw.trim().toLowerCase();
    if (DATA) renderFeed();
    if (REGS) renderTournaments();
    if (DOCS) renderDocs();
  }

  function initSearch() {
    var input = document.getElementById("site-search");
    if (!input) return;

    /* amber submit button docked inside the field → jumps to the feed */
    var form = document.getElementById("header-search");
    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var v = input.value.trim();
        if (PAGE === "home") { setQuery(v); }
        else { location.href = "index.html" + (v ? "?q=" + encodeURIComponent(v) : ""); }
      });
    }

    /* custom clear button ("×") beside the magnifier icon */
    var clearBtn = document.getElementById("search-clear");
    if (clearBtn) {
      var syncClear = function () {
        clearBtn.hidden = !input.value;
        clearBtn.classList.toggle("is-visible", Boolean(input.value));
        if (form) form.classList.toggle("has-value", Boolean(input.value));
      };
      input.addEventListener("input", syncClear);
      clearBtn.addEventListener("click", function () {
        input.value = "";
        input.focus();
        syncClear();
        if (PAGE === "home") setQuery("");
      });
      syncClear();
    }

    if (PAGE === "home") {
      var q0 = new URLSearchParams(location.search).get("q");
      if (q0) input.value = q0;
      query = (q0 || "").trim().toLowerCase();
      if (clearBtn) {
        clearBtn.classList.toggle("is-visible", Boolean(input.value));
        if (form) form.classList.toggle("has-value", Boolean(input.value));
      }
      input.addEventListener("input", function () { setQuery(input.value); });
    } else {
      /* article page: hand the query over to the home page search */
      var deb = null;
      input.addEventListener("input", function () {
        clearTimeout(deb);
        deb = setTimeout(function () {
          var v = input.value.trim();
          if (v.length >= 2) location.href = "index.html?q=" + encodeURIComponent(v);
        }, 700);
      });
    }
  }

  /* ================= mobile nav (hamburger) + view counter ================= */

  /* ---------- mobile header search: magnifier button opens/closes .search-row ----------
     ≤767px the search row is collapsed (see style.css); tapping the round
     magnifier in .header-actions slides it open and focuses #site-search.
     Closing: repeated tap, Esc, or a click/tap outside the header search. */

  function initSearchToggle() {
    var btn = document.getElementById("search-toggle");
    var input = document.getElementById("site-search");
    var form = document.getElementById("header-search");
    if (!btn || !input || !form) return;
    var row = form.closest(".search-row") || form;

    var isOpen = function () { return row.classList.contains("open"); };

    var open = function () {
      row.classList.add("open");
      btn.setAttribute("aria-expanded", "true");
      input.focus(); /* focus lands straight in the field */
    };

    var close = function (refocus) {
      if (!isOpen()) return;
      row.classList.remove("open");
      btn.setAttribute("aria-expanded", "false");
      if (refocus) btn.focus();
    };

    btn.addEventListener("click", function () {
      isOpen() ? close(true) : open();
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") close(false);
    });

    document.addEventListener("click", function (e) {
      if (!isOpen()) return;
      if (row.contains(e.target) || btn.contains(e.target)) return;
      close(false);
    });

    /* rotating to desktop: the docked search is always visible → reset state */
    var mq = window.matchMedia("(min-width: 768px)");
    var onMq = function (e) { if (e.matches) close(false); };
    if (mq.addEventListener) mq.addEventListener("change", onMq);
    else if (mq.addListener) mq.addListener(onMq);
  }

  /* ---------- system language picker (#lang-select → Google Translate) ----------
     The visible UI is a native <select> (first item of .main-nav): on phones the
     OS opens its own styled list with radio circles instead of the truncated
     Google gadget. Every choice is forwarded to the hidden .goog-te-combo, and
     mirrored in the compact «RU ▾» header button (#lang-code). */

  var LANG_LIST = ["ru", "en", "es", "fr", "tr", "de", "ar", "it", "pt", "ja"];

  function langFromCookie() {
    /* GT stores the active pair as googtrans=/ru/<code> */
    var m = /googtrans=[^;]*\/ru\/([^;/]+)(?:;|$)/i.exec(document.cookie);
    var v = m && m[1] ? decodeURIComponent(m[1]) : "";
    return (v && v !== "undefined" && v !== "original") ? v.toLowerCase() : "";
  }

  function currentLang() {
    var combo = document.querySelector(".goog-te-combo");
    if (combo && combo.value) return combo.value.toLowerCase();
    var sel = document.getElementById("lang-select");
    if (sel && sel.value) return sel.value;
    return langFromCookie() || "ru";
  }

  function applyLang(code) {
    code = (code || "ru").toLowerCase();
    if (LANG_LIST.indexOf(code) === -1) code = "ru";
    var sel = document.getElementById("lang-select");
    if (sel && sel.value !== code) sel.value = code;
    try {
      sessionStorage.setItem("site-lang", code);
      if (code === "ru") sessionStorage.removeItem("original");
    } catch (e) { /* storage unavailable — ignore */ }
    driveCombo(code);
  }

  /* set the hidden Google combo as soon as it exists (widget loads async) */
  function driveCombo(code) {
    var tries = 0;
    (function push() {
      var combo = document.querySelector(".goog-te-combo");
      if (combo) {
        if (combo.value !== code) {
          combo.value = code;            /* ru → original, else /ru/<code> */
          combo.dispatchEvent(new Event("change"));
        }
        return;
      }
      /* widget blocked / offline: the googtrans cookie still asks GT to serve
         the translated page on the next navigation */
      try {
        document.cookie = "googtrans=" + (code === "ru" ? "" : "/ru/" + code) +
          "; expires=" + (code === "ru" ? "Thu, 01 Jan 1970 00:00:00 UTC" : "") +
          "; path=/";
      } catch (e) { /* ignore */ }
      if (++tries > 40) return;          /* ~12 s: give up quietly */
      setTimeout(push, 300);
    })();
  }

  function initLangPicker() {
    var sel = document.getElementById("lang-select");
    var badge = document.getElementById("lang-code");
    var btn = document.getElementById("lang-btn");
    var nav = document.getElementById("main-nav");
    var navBtn = document.getElementById("nav-toggle");

    var syncBadge = function () {
      if (badge) badge.textContent = currentLang().toUpperCase().slice(0, 2);
    };

    if (sel) {
      /* restore a previously chosen language (cookie or session) */
      var saved = langFromCookie();
      if (!saved) { try { saved = sessionStorage.getItem("site-lang"); } catch (e) {} }
      if (saved && saved !== "ru" && LANG_LIST.indexOf(saved) !== -1) {
        sel.value = saved;
        driveCombo(saved);
      }
      sel.addEventListener("change", function () {
        applyLang(sel.value);
        syncBadge();
      });
    }

    /* «RU ▾» in the masthead: open the menu and focus the select so the tap
       lands straight on the system language sheet */
    if (btn) {
      btn.addEventListener("click", function () {
        if (nav && !nav.classList.contains("open") && navBtn) navBtn.click();
        if (sel) {
          sel.focus({ preventScroll: true });
          /* iOS Safari only shows the system picker after a direct gesture */
          try { sel.click(); } catch (e) { /* not supported — focus is enough */ }
        }
      });
    }

    /* keep the badge honest when GT changes state on its own */
    syncBadge();
    var tries = 0;
    var watch = setInterval(function () {
      var combo = document.querySelector(".goog-te-combo");
      if (combo) {
        clearInterval(watch);
        combo.addEventListener("change", function () {
          if (sel && LANG_LIST.indexOf(combo.value) !== -1) sel.value = combo.value || "ru";
          syncBadge();
        });
        syncBadge();
      } else if (++tries > 60) clearInterval(watch); /* ~6 s offline — stop */
    }, 100);
  }

  function initNav() {
    var btn = document.getElementById("nav-toggle");
    var nav = document.getElementById("main-nav");
    if (!btn || !nav) return;
    btn.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(open));
      btn.setAttribute("aria-label", open ? "Закрыть меню" : "Меню");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        nav.classList.remove("open");
        btn.setAttribute("aria-expanded", "false");
        btn.setAttribute("aria-label", "Меню");
      }
    });

    /* active section indicator: the current page / hash gets the crimson state */
    var here = location.pathname.split("/").pop() || "index.html";
    var hash = location.hash;
    var links = nav.querySelectorAll("a");
    for (var i = 0; i < links.length; i++) {
      var href = links[i].getAttribute("href") || "";
      var target = href.split("#")[0] || "index.html";
      var anchor = href.indexOf("#") !== -1 ? "#" + href.split("#")[1] : "";
      var current = hash
        ? (target === here.split("#")[0] && anchor === hash) /* page + same anchor */
        : (anchor === "" && target === here);                /* plain page match */
      /* the article page is part of the «Статьи» section */
      if (PAGE === "article" && anchor === "#articles") current = true;
      if (current) links[i].classList.add("is-active");
    }
  }

  /* ================= footer: copy e-mail ================= */

  function initMailCopy() {
    var btn = document.getElementById("mail-copy");
    if (!btn) return;
    var EMAIL = "1001attacks@gmail.com";
    btn.addEventListener("click", function () {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(EMAIL).then(function () {
          toast("Адрес скопирован: " + EMAIL);
        }, function () { copyText(EMAIL, function () { toast("Адрес скопирован: " + EMAIL); }); });
      } else {
        copyText(EMAIL, function () { toast("Адрес скопирован: " + EMAIL); });
      }
    });
  }

  /* ================= live site view counter ================= */

  (function initLiveCounter() {
    var BASE_VIEWS = 14791;

    /* exact element used in index.html and article.html:
       <p id="view-counter" class="view-counter notranslate">14 791 просмотров сайта</p> */
    var counterEl = document.getElementById('view-counter')
      || document.querySelector('.view-counter');

    /* text-based fallback: any footer paragraph that already shows «… просмотров сайта» */
    if (!counterEl) {
      var candidates = document.querySelectorAll('.site-footer p, footer p');
      for (var i = 0; i < candidates.length; i++) {
        if (candidates[i].textContent.indexOf('просмотров сайта') !== -1) {
          counterEl = candidates[i];
          break;
        }
      }
    }
    if (!counterEl) return;

    var formatViews = function (num) {
      return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' просмотров сайта';
    };

    counterEl.textContent = formatViews(BASE_VIEWS); /* immediate fallback: «14 791» */

    /* VerCount — free, CORS-friendly counter (access-control-allow-origin: *).
       POST increments the counter and returns the updated totals:
       { "status": "success", "data": { "site_pv": N, "page_pv": …, "site_uv": … } }.
       The url is the site origin, so all pages share one site-wide counter. */
    fetch('https://events.vercount.one/api/v2/log', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: window.location.origin })
    })
      .then(function (res) { return res.json(); })
      .then(function (data) {
        if (data && data.status === 'success' && data.data) {
          var pv = Number(data.data.site_pv);
          if (isFinite(pv) && pv >= 0) {
            counterEl.textContent = formatViews(BASE_VIEWS + pv);
          }
        }
      })
      .catch(function () { /* network failure — keep «14 791 просмотров сайта» */ });
  })();

  /* ================= boot ================= */

  initTrNote();
  initAutoTranslate();
  initTheme();
  initSearch();
  initSearchToggle();
  initLangPicker();
  initNav();
  initMailCopy();
  initReadProgress();
  initReadRemain();

  if (PAGE === "home") {
    initHome();
    loadDocs()
      .then(renderDocs)
      .catch(function () {
        var ds = document.getElementById("docs-status");
        if (ds) { ds.hidden = false; ds.textContent = "Не удалось загрузить документы."; }
      });
    loadRegs()
      .then(renderTournaments)
      .catch(function () {
        var ts = document.getElementById("tournaments-status");
        if (ts) { ts.hidden = false; ts.textContent = "Не удалось загрузить положения."; }
      });
  } else if (PAGE === "article") {
    initArticle();
  }
})();
