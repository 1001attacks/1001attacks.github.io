/* ---------------- cookie notice (privacy phase 3) ----------------
   One-shot bottom banner. State lives in localStorage ("cookie-ok"),
   nothing is sent anywhere. Injected by JS so cached HTML pages don't
   need editing and so the banner never causes layout shift for users
   who already accepted. Keep ES5 style, no dependencies. */

(function () {
  "use strict";

  var KEY = "cookie-ok";

  function stored(get) {
    try {
      if (get) return window.localStorage.getItem(KEY);
      window.localStorage.setItem(KEY, "1");
      return null;
    } catch (e) { return null; }
  }

  function build() {
    var bar = document.createElement("div");
    bar.className = "cookie-bar";
    bar.setAttribute("role", "region");
    bar.setAttribute("aria-label", "Уведомление об использовании cookie");
    /* polite: announced once injected, without stealing focus */
    bar.setAttribute("aria-live", "polite");

    var inner = document.createElement("div");
    inner.className = "cookie-bar__inner container";

    var text = document.createElement("p");
    text.className = "cookie-bar__text";
    text.appendChild(document.createTextNode(
      "Сайт использует cookie и сторонние сервисы (Google Translate, счётчик просмотров, "
      + "хостинг GitHub Pages). "));
    var link = document.createElement("a");
    link.className = "cookie-bar__link";
    link.href = "privacy.html";
    link.textContent = "Политика обработки данных";
    text.appendChild(link);
    text.appendChild(document.createTextNode("."));

    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn btn-primary cookie-bar__ok";
    btn.textContent = "Понятно";
    btn.addEventListener("click", function () {
      stored(false);
      dismiss(bar);
    });

    inner.appendChild(text);
    inner.appendChild(btn);
    bar.appendChild(inner);
    document.body.appendChild(bar);
  }

  function dismiss(bar) {
    bar.classList.add("cookie-bar--hide");
    /* remove after the fade so we leave no hidden nodes behind */
    window.setTimeout(function () {
      if (bar.parentNode) bar.parentNode.removeChild(bar);
    }, 260);
  }

  function init() {
    if (!document.body) return;
    if (stored(true)) return; /* already accepted */
    build();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
