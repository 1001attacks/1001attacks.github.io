/* ============================================================
   1001 ATTACKS — app.js
   Article feed + category filters + RU/EN switcher + article reader.
   Vanilla JS, no dependencies. Video embeds are click-to-load
   facades so nothing streams until the reader asks for it.
   ============================================================ */
(function () {
  "use strict";

  var PAGE = document.body.dataset.page || "home";
  var IG_URL = "https://www.instagram.com/1001attacks/";
  var LS_KEY = "a1001lang";

  /* ---------------- i18n ---------------- */

  var I18N = {
    en: {
      skip: "Skip to content",
      tagline: "Global Wrestling Media & Technical Archive",
      navArticles: "Articles",
      navTechniques: "Techniques",
      navNews: "News",
      navAbout: "About",

      heroKicker: "International wrestling media",
      heroTitle: "Deep-dive wrestling analytics, technical breakdowns, and global news.",
      heroMission: "1001 ATTACKS is the editorial home of the @1001attacks community — more than 230,000 athletes, coaches and fans worldwide. We publish what an Instagram caption can never hold: long-form analysis of freestyle, Greco-Roman and women's wrestling, free for everyone, in English and Russian.",
      heroCta: "Read Latest Articles",
      heroFollow: "Follow @1001attacks",
      stat1d: "Instagram community",
      stat2d: "Styles covered",
      stat3d: "Characters per deep dive",

      feedKicker: "The archive",
      feedTitle: "Latest Articles",
      tabAll: "All",
      loading: "Loading the archive…",
      loadError: "The article feed could not be loaded.",
      loadErrorHint: "If you opened this page as a local file, serve the folder with any static server (e.g. python3 -m http.server) and try again.",
      retry: "Retry",
      emptyFeed: "No articles in this category yet.",
      readMore: "Read article",
      minRead: "min read",
      translationNote: "English version",

      backToArticles: "← Back to all articles",
      share: "Share",
      copied: "Link copied to clipboard",
      copyFail: "Could not copy — please copy the address from the browser bar",
      discuss: "Discuss on Instagram",
      notFound: "Article not found.",
      notFoundHint: "It may have been renamed. Browse the archive instead:",
      prevArticle: "← Previous article",
      nextArticle: "Next article →",
      playVideo: "Play video",

      aboutKicker: "About the project",
      aboutTitle: "Wrestling, explained properly",
      aboutP1: "1001 ATTACKS is an independent, informational and educational wrestling resource built around the international community of @1001attacks — 230,000+ followers on Instagram. It exists for fans, active athletes and coaches: a place to read long-form technical breakdowns, tournament analytics, interviews and history that simply do not fit into a social media caption.",
      aboutP2: "Every article here is free and open, published in English and Russian, because world wrestling speaks both languages. Coaches and athletes who want to contribute a breakdown, share a training story or propose a topic are always welcome — the fastest way to reach the editorial desk is a direct message on Instagram.",
      aboutCta: "Follow @1001attacks",

      footerAbout: "An informational & educational wrestling resource for fans, athletes and coaches. Long-form analytics, technical breakdowns and tournament news — free, in English and Russian, beyond the 2,200-character limit.",
      footerExplore: "Explore the archive",
      fNavAll: "All articles",
      fNavTechnical: "Technical breakdowns",
      fNavNews: "Tournament news",
      fNavStory: "Interviews & stories",
      fNavAbout: "About the project",
      footerContact: "Contact for coaches & athletes",
      footerContactText: "Pitch a technique breakdown, share a training story or ask a question — the editorial desk reads every direct message.",
      footerDm: "DM @1001attacks on Instagram →",
      footerTag: "Global Wrestling Media & Technical Archive",
      footerNote: "Lightweight static site · GitHub Pages ready"
    },
    ru: {
      skip: "Перейти к содержимому",
      tagline: "Мировое борцовское медиа и технический архив",
      navArticles: "Статьи",
      navTechniques: "Техника",
      navNews: "Новости",
      navAbout: "О проекте",

      heroKicker: "Международное борцовское медиа",
      heroTitle: "Глубокая аналитика, технические разборы и мировые новости борьбы.",
      heroMission: "1001 ATTACKS — редакция международного сообщества @1001attacks: более 230 000 спортсменов, тренеров и болельщиков со всего мира. Мы публикуем то, что не вместит ни одна подпись в Instagram: длинные разборы вольной, греко-римской и женской борьбы — бесплатно, на русском и английском.",
      heroCta: "Читать последние статьи",
      heroFollow: "Подписаться: @1001attacks",
      stat1d: "Сообщество в Instagram",
      stat2d: "Стиля борьбы",
      stat3d: "Знаков в разборе",

      feedKicker: "Архив",
      feedTitle: "Последние статьи",
      tabAll: "Все",
      loading: "Загружаем архив…",
      loadError: "Не удалось загрузить ленту статей.",
      loadErrorHint: "Если страница открыта как локальный файл, запустите папку через любой статический сервер (например python3 -m http.server) и попробуйте снова.",
      retry: "Повторить",
      emptyFeed: "В этой категории пока нет статей.",
      readMore: "Читать статью",
      minRead: "мин чтения",
      translationNote: "Английская версия",

      backToArticles: "← Ко всем статьям",
      share: "Поделиться",
      copied: "Ссылка скопирована в буфер обмена",
      copyFail: "Не удалось скопировать — скопируйте адрес из строки браузера",
      discuss: "Обсудить в Instagram",
      notFound: "Статья не найдена.",
      notFoundHint: "Возможно, она была переименована. Посмотрите архив:",
      prevArticle: "← Предыдущая статья",
      nextArticle: "Следующая статья →",
      playVideo: "Смотреть видео",

      aboutKicker: "О проекте",
      aboutTitle: "Борьба, объяснённая по-настоящему",
      aboutP1: "1001 ATTACKS — независимое информационно-образовательное борцовское медиа, выросшее из международного сообщества @1001attacks — более 230 000 подписчиков в Instagram. Оно создано для болельщиков, действующих спортсменов и тренеров: здесь выходят длинные технические разборы, аналитика турниров, интервью и история, которым просто не хватает места в подписи к посту.",
      aboutP2: "Каждая статья здесь бесплатна и открыта, публикуется на русском и английском — мировая борьба говорит на обоих языках. Тренеры и спортсмены, которые хотят предложить разбор, поделиться историей подготовки или темой, всегда приветствуются: самый быстрый путь до редакции — личное сообщение в Instagram.",
      aboutCta: "Подписаться: @1001attacks",

      footerAbout: "Информационно-образовательный борцовский ресурс для болельщиков, спортсменов и тренеров. Длинная аналитика, технические разборы и новости турниров — бесплатно, на русском и английском, без лимита в 2 200 знаков.",
      footerExplore: "Разделы архива",
      fNavAll: "Все статьи",
      fNavTechnical: "Технические разборы",
      fNavNews: "Новости турниров",
      fNavStory: "Интервью и истории",
      fNavAbout: "О проекте",
      footerContact: "Контакты для тренеров и спортсменов",
      footerContactText: "Предложите разбор приёма, расскажите историю подготовки или задайте вопрос — редакция читает каждое личное сообщение.",
      footerDm: "Написать @1001attacks в Instagram →",
      footerTag: "Мировое борцовское медиа и технический архив",
      footerNote: "Лёгкий статический сайт · готов к GitHub Pages"
    }
  };

  var lang = "en";
  try {
    var saved = localStorage.getItem(LS_KEY);
    if (saved === "en" || saved === "ru") lang = saved;
    else if ((navigator.language || "").toLowerCase().indexOf("ru") === 0) lang = "ru";
  } catch (e) { /* storage unavailable — keep default */ }

  function t(key) {
    var d = I18N[lang];
    return d && d[key] != null ? d[key] : (I18N.en[key] != null ? I18N.en[key] : key);
  }

  function applyStaticI18n() {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      el.textContent = t(el.getAttribute("data-i18n"));
    });
    document.querySelectorAll(".lang-switch button").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.dataset.lang === lang));
    });
  }

  document.querySelectorAll(".lang-switch button").forEach(function (b) {
    b.addEventListener("click", function () {
      if (b.dataset.lang === lang) return;
      lang = b.dataset.lang;
      try { localStorage.setItem(LS_KEY, lang); } catch (e) { /* ignore */ }
      applyStaticI18n();
      if (PAGE === "home") {
        if (DATA) { renderTabs(); renderFeed(); }
        var feedStatus = document.getElementById("feed-status");
        if (lastHomeError && feedStatus && !feedStatus.hidden) showHomeError();
      } else if (currentArticle) {
        renderArticle(currentArticle);
      } else if (lastArticleError) {
        showArticleError(lastArticleError.notFound);
      }
    });
  });

  /* ---------------- helpers ---------------- */

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  function fmtDate(iso) {
    try {
      return new Date(iso + "T12:00:00").toLocaleDateString(
        lang === "ru" ? "ru-RU" : "en-US",
        { day: "numeric", month: "long", year: "numeric" }
      );
    } catch (e) { return iso; }
  }

  function catLabel(id) {
    if (!DATA) return id;
    for (var i = 0; i < DATA.categories.length; i++) {
      if (DATA.categories[i].id === id) {
        var lbl = DATA.categories[i].label;
        return lbl[lang] || lbl.en || id;
      }
    }
    return id;
  }

  function articleUrl(id) {
    return "article.html?id=" + encodeURIComponent(id);
  }

  function sortedArticles() {
    return DATA.articles.slice().sort(function (a, b) {
      return (b.date || "").localeCompare(a.date || "");
    });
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

  function loadData() {
    if (!DATA_PROMISE) {
      DATA_PROMISE = fetch("articles.json")
        .then(function (r) {
          if (!r.ok) throw new Error("HTTP " + r.status);
          return r.json();
        })
        .then(function (json) {
          if (!json || !Array.isArray(json.articles)) throw new Error("Bad JSON shape");
          DATA = json;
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
      var btn = el("button", "btn", t("retry"));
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
    wrap.setAttribute("aria-label", t("playVideo") + " — " + provider);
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
      else toast(t("copyFail"));
    } catch (e) {
      toast(t("copyFail"));
    }
  }

  function shareArticle(article, tr) {
    var url = location.href;
    if (navigator.share) {
      navigator.share({ title: tr.title, url: url }).catch(function () { /* user cancelled */ });
    } else {
      copyText(url, function () { toast(t("copied")); });
    }
  }

  /* ================= HOME PAGE ================= */

  var activeCat = "all";
  var lastHomeError = false;

  function initHome() {
    var params = new URLSearchParams(location.search);
    var c = params.get("cat");
    if (c) activeCat = c;

    var grid = document.getElementById("feed-grid");
    var status = document.getElementById("feed-status");
    status.hidden = false;
    status.textContent = t("loading");

    loadData()
      .then(function () {
        if (!DATA.categories.some(function (x) { return x.id === activeCat; })) activeCat = "all";
        lastHomeError = false;
        status.hidden = true;
        renderTabs();
        renderFeed();
      })
      .catch(function () {
        lastHomeError = true;
        showHomeError();
      });
  }

  function showHomeError() {
    statusBox(document.getElementById("feed-status"), t("loadError"), {
      hint: t("loadErrorHint"),
      retry: function () {
        DATA_PROMISE = null;
        document.getElementById("feed-status").hidden = true;
        document.getElementById("feed-status").textContent = t("loading");
        document.getElementById("feed-status").hidden = false;
        loadData().then(function () {
          lastHomeError = false;
          document.getElementById("feed-status").hidden = true;
          renderTabs();
          renderFeed();
        }).catch(function () { lastHomeError = true; showHomeError(); });
      }
    });
  }

  function renderTabs() {
    var box = document.getElementById("filter-tabs");
    box.textContent = "";
    var list = [{ id: "all", label: t("tabAll") }].concat(
      DATA.categories.map(function (c) { return { id: c.id, label: c.label[lang] || c.label.en || c.id }; })
    );
    list.forEach(function (c) {
      var n = c.id === "all"
        ? DATA.articles.length
        : DATA.articles.filter(function (a) { return a.category === c.id; }).length;
      var btn = el("button", "tab");
      btn.type = "button";
      btn.dataset.cat = c.id;
      btn.setAttribute("aria-pressed", String(activeCat === c.id));
      btn.appendChild(document.createTextNode(c.label + " "));
      btn.appendChild(el("span", "count", String(n)));
      btn.addEventListener("click", function () { setActiveCat(c.id, true); });
      box.appendChild(btn);
    });
  }

  function setActiveCat(cat, fromClick) {
    activeCat = cat;
    document.querySelectorAll("#filter-tabs .tab").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.dataset.cat === cat));
    });
    renderFeed();
    if (fromClick) {
      var url = location.pathname + (cat === "all" ? "" : "?cat=" + encodeURIComponent(cat)) + "#articles";
      try { history.replaceState(null, "", url); } catch (e) { /* file:// or restricted context — URL just stays */ }
    }
  }

  function renderFeed() {
    var grid = document.getElementById("feed-grid");
    grid.textContent = "";

    var list = sortedArticles().filter(function (a) {
      return activeCat === "all" || a.category === activeCat;
    });

    if (!list.length) {
      grid.appendChild(el("p", "status-box", t("emptyFeed")));
      return;
    }

    list.forEach(function (a, i) {
      var tr = a.i18n[lang] || a.i18n.en;
      var card = el("article", "card" + (i === 0 ? " card--lead" : ""));
      card.dataset.cat = a.category;

      var meta = el("div", "card-meta");
      meta.appendChild(el("span", "chip", catLabel(a.category)));
      meta.dataset.cat = a.category;
      meta.appendChild(document.createTextNode(fmtDate(a.date)));
      meta.appendChild(document.createTextNode(" · " + a.readTime + " " + t("minRead")));
      card.appendChild(meta);

      var h3 = el("h3", "card-title");
      var link = el("a", null, tr.title);
      link.href = articleUrl(a.id);
      h3.appendChild(link);
      card.appendChild(h3);

      card.appendChild(el("p", "card-excerpt", tr.excerpt));

      var more = el("a", "card-link");
      more.href = articleUrl(a.id);
      more.innerHTML = t("readMore") + " <span class='arrow'>→</span>";
      card.appendChild(more);

      grid.appendChild(card);
    });
  }

  /* Home page: intercept "Techniques"/"News" nav links when already on index */
  document.querySelectorAll("[data-cat-link]").forEach(function (a) {
    a.addEventListener("click", function (e) {
      if (PAGE !== "home" || !DATA) return;
      e.preventDefault();
      setActiveCat(a.dataset.catLink, true);
      document.getElementById("articles").scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"
      });
    });
  });

  /* ================= ARTICLE PAGE ================= */

  var currentArticle = null;
  var lastArticleError = null;

  function initArticle() {
    var params = new URLSearchParams(location.search);
    var id = params.get("id");

    var status = document.getElementById("article-status");
    status.hidden = false;
    status.textContent = t("loading");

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
        renderArticle(a);
      })
      .catch(function () {
        lastArticleError = { notFound: false };
        showArticleError(false);
      });
  }

  function showArticleError(notFound) {
    var root = document.getElementById("article-root");
    var status = document.getElementById("article-status");
    root.hidden = true;
    status.hidden = false;
    status.textContent = "";
    status.appendChild(el("p", null, notFound ? t("notFound") : t("loadError")));
    if (notFound) status.appendChild(el("p", null, t("notFoundHint")));
    var back = el("a", "btn", t("backToArticles"));
    back.href = "index.html#articles";
    status.appendChild(back);
  }

  function renderArticle(a) {
    var tr = a.i18n[lang] || a.i18n.en;
    var root = document.getElementById("article-root");
    var status = document.getElementById("article-status");
    root.textContent = "";
    root.hidden = false;
    status.hidden = true;

    document.title = tr.title + " — 1001 ATTACKS";
    var md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute("content", tr.excerpt);

    var back = el("a", "back-link", t("backToArticles"));
    back.href = "index.html#articles";
    root.appendChild(back);

    var head = el("div", "article-head");
    var headMeta = el("div", "card-meta");
    var chip = el("span", "chip", catLabel(a.category));
    chip.dataset.cat = a.category;
    headMeta.appendChild(chip);
    head.appendChild(headMeta);
    var h1 = el("h1", null, tr.title);
    head.appendChild(h1);
    root.appendChild(head);

    var meta = el("div", "article-meta");
    meta.appendChild(document.createTextNode(fmtDate(a.date)));
    meta.appendChild(document.createTextNode(" · " + a.readTime + " " + t("minRead")));
    if (!a.i18n[lang]) meta.appendChild(document.createTextNode(" · " + t("translationNote")));
    root.appendChild(meta);

    root.appendChild(el("p", "standfirst", tr.excerpt));

    if (a.video) {
      var cap = (a.video.caption && (a.video.caption[lang] || a.video.caption.en)) || "";
      root.appendChild(buildVideo(a.video, cap));
    }

    var body = el("div", "article-body");
    body.innerHTML = tr.body.join("\n"); // trusted content from our own articles.json
    root.appendChild(body);

    var actions = el("div", "article-actions");
    var shareBtn = el("button", "btn btn-ghost", t("share"));
    shareBtn.type = "button";
    shareBtn.addEventListener("click", function () { shareArticle(a, tr); });
    actions.appendChild(shareBtn);
    actions.appendChild(el("span", "spacer"));
    var discuss = el("a", "btn btn-primary", t("discuss"));
    discuss.href = IG_URL;
    discuss.target = "_blank";
    discuss.rel = "noopener";
    actions.appendChild(discuss);
    root.appendChild(actions);

    /* prev / next by date */
    var list = sortedArticles();
    var idx = -1;
    for (var i = 0; i < list.length; i++) { if (list[i].id === a.id) { idx = i; break; } }
    var nav = el("nav", "article-next");
    var newer = idx > 0 ? list[idx - 1] : null;
    var older = idx >= 0 && idx < list.length - 1 ? list[idx + 1] : null;
    [newer, older].forEach(function (nb, k) {
      if (!nb) return;
      var ntr = nb.i18n[lang] || nb.i18n.en;
      var card = el("a", "next-card");
      card.href = articleUrl(nb.id);
      card.appendChild(el("span", "dir", k === 0 ? t("prevArticle") : t("nextArticle")));
      card.appendChild(el("span", "ntitle", ntr.title));
      nav.appendChild(card);
    });
    if (nav.childNodes.length) root.appendChild(nav);
  }

  /* ================= boot ================= */

  applyStaticI18n();

  if (PAGE === "home") {
    initHome();
  } else if (PAGE === "article") {
    initArticle();
  }
})();
