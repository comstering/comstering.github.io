/* comstering mockup behaviors — theme, command palette, code copy, toc, progress,
   lightbox, filters. Vanilla JS, no dependencies. Mirrors F-GL-02, F-SR-01,
   F-PO-03/04/10/11, F-HM-04, F-PJ-02 from the PRD. */
(function () {
  "use strict";
  var root = document.documentElement;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };

  /* ---------- theme (default dark, F-GL-02) ---------- */
  function syncThemeButton() {
    var dark = root.classList.contains("dark");
    $$("[data-theme-toggle]").forEach(function (b) {
      b.setAttribute("aria-label", dark ? "라이트 테마로 전환" : "다크 테마로 전환");
      b.setAttribute("aria-pressed", String(!dark));
    });
  }
  $$("[data-theme-toggle]").forEach(function (b) {
    b.addEventListener("click", function () {
      var dark = root.classList.toggle("dark");
      store.set("theme", dark ? "dark" : "light");
      syncThemeButton();
      // real site: postMessage to giscus iframe here (F-PO-08)
    });
  });
  syncThemeButton();

  /* ---------- toast ---------- */
  var toastEl;
  function toast(msg) {
    if (!toastEl) { toastEl = document.createElement("div"); toastEl.className = "toast"; toastEl.setAttribute("role", "status"); document.body.appendChild(toastEl); }
    toastEl.textContent = msg; toastEl.classList.add("is-on");
    clearTimeout(toastEl._t); toastEl._t = setTimeout(function () { toastEl.classList.remove("is-on"); }, 1800);
  }

  /* ---------- code copy (F-PO-04) ---------- */
  $$(".code").forEach(function (block) {
    var btn = $(".code__copy", block); if (!btn) return;
    var label = $(".code__copy-label", btn);
    btn.addEventListener("click", function () {
      var text = $$(".ln", block).map(function (l) {
        var clone = l.cloneNode(true); $$(".p", clone).forEach(function (p) { p.remove(); }); return clone.textContent;
      }).join("\n");
      var done = function () {
        btn.dataset.copied = "true"; if (label) label.textContent = "copied";
        setTimeout(function () { btn.dataset.copied = "false"; if (label) label.textContent = "copy"; }, 2000);
      };
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, done); else done();
    });
  });

  /* ---------- toc active + reading progress (F-PO-03, F-PO-10) ---------- */
  var tocLinks = $$(".toc__list a[href^='#']");
  if (tocLinks.length && "IntersectionObserver" in window) {
    var map = {};
    tocLinks.forEach(function (a) { var id = a.getAttribute("href").slice(1); (map[id] = map[id] || []).push(a); });
    var heads = Object.keys(map).map(function (id) { return document.getElementById(id); }).filter(Boolean);
    var setActive = function (id) {
      tocLinks.forEach(function (a) { a.removeAttribute("aria-current"); });
      (map[id] || []).forEach(function (a) { a.setAttribute("aria-current", "true"); });
    };
    /* IntersectionObserver only (no scroll listener): a heading becomes current
       once it crosses the band just under the sticky header */
    var passed = {};
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { passed[e.target.id] = e.boundingClientRect.top < 120; });
      var current = heads[0];
      heads.forEach(function (h) { if (passed[h.id]) current = h; });
      if (current) setActive(current.id);
    }, { rootMargin: "-88px 0px 0px 0px", threshold: [0, 1] });
    heads.forEach(function (h) { io.observe(h); });
    tocLinks.forEach(function (a) { a.addEventListener("click", function () { setActive(a.getAttribute("href").slice(1)); }); });
  }
  var bar = $(".progress__bar"), article = $("[data-article]");
  /* progress: CSS scroll-driven animation where supported (components.css);
     fallback = IntersectionObserver over evenly spaced sentinels, no scroll listener */
  if (bar && article && !(window.CSS && CSS.supports && CSS.supports("animation-timeline: scroll()"))) {
    var N = 40, marks = [];
    article.style.position = "relative";
    for (var i = 0; i <= N; i++) { var m = document.createElement("span"); m.setAttribute("aria-hidden", "true"); m.style.cssText = "position:absolute;left:0;width:1px;height:1px;pointer-events:none;top:" + (i / N * 100) + "%"; m.dataset.i = i; article.appendChild(m); marks.push(m); }
    var seen = {};
    var pio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { seen[e.target.dataset.i] = e.boundingClientRect.top < window.innerHeight; });
      var max = 0; Object.keys(seen).forEach(function (k) { if (seen[k] && +k > max) max = +k; });
      bar.style.transform = "scaleX(" + (max / N).toFixed(3) + ")";
    }, { threshold: [0, 1] });
    marks.forEach(function (m) { pio.observe(m); });
  }

  /* ---------- lightbox (F-PO-11, PRD-003 PR-14) ----------
     native <dialog>: showModal() traps focus and Esc closes it for free.
     Backdrop click or the close button closes; focus goes back to the image. */
  var lb;
  $$(".prose figure img").forEach(function (img) {
    img.setAttribute("tabindex", "0"); img.setAttribute("role", "button");
    img.setAttribute("aria-label", (img.alt || "이미지") + " 확대");
    var open = function () {
      if (!lb) {
        lb = document.createElement("dialog"); lb.className = "lightbox"; lb.setAttribute("aria-label", "이미지 확대 보기"); lb.tabIndex = -1;
        lb.innerHTML = "<button class='lightbox__zoom' type='button' aria-label='fit 화면에 맞추기'>fit</button><button class='lightbox__close' type='button' aria-label='닫기'><svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' aria-hidden='true'><path d='M18 6 6 18M6 6l12 12'/></svg></button><figure class='lightbox__fig'><img alt=''><figcaption></figcaption></figure>";
        document.body.appendChild(lb);
        var setFit = function (on) { lb.classList.toggle("is-fit", on); var z = $(".lightbox__zoom", lb); z.textContent = on ? "zoom" : "fit"; z.setAttribute("aria-label", on ? "zoom 크게 보기" : "fit 화면에 맞추기"); lb.scrollTo(0, 0); };
        lb._setFit = setFit;
        lb.addEventListener("click", function (e) {
          if (e.target.closest(".lightbox__zoom") || (e.target.tagName === "IMG" && window.matchMedia("(max-width: 639px)").matches)) { setFit(!lb.classList.contains("is-fit")); if (!lb.classList.contains("is-fit")) lb.focus(); return; }
          if (e.target === lb || e.target.closest(".lightbox__close")) lb.close();
        });
        lb.addEventListener("close", function () { if (lb._from) lb._from.focus(); });
      }
      var cap = img.closest("figure").querySelector("figcaption");
      $("img", lb).src = img.currentSrc || img.src; $("img", lb).alt = img.alt;
      var nw = img.naturalWidth || +img.getAttribute("width"), nh = img.naturalHeight || +img.getAttribute("height");
      if (nw && nh) { $("img", lb).style.setProperty("--nw", nw + "px"); $("img", lb).style.setProperty("--ratio", nw / nh); }
      var capText = "";
      if (cap) { var c = cap.cloneNode(true); $$(".sr-only", c).forEach(function (n) { n.remove(); }); capText = c.textContent.trim(); }
      $("figcaption", lb).textContent = capText;
      lb._from = img; lb.showModal(); lb._setFit(false);
      lb.focus(); /* 밀어 보는 영역이 dialog라, 초점이 여기 있어야 화살표 키로 움직인다(고정 버튼에 두면 안 움직인다) */
    };
    img.addEventListener("click", open);
    img.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
  });

  /* ---------- list filters with URL state (F-HM-04, F-PJ-02) ---------- */
  $$("[data-filter-group]").forEach(function (group) {
    var key = group.getAttribute("data-filter-group");
    var targetSel = group.getAttribute("data-filter-target");
    var chips = $$(".chip", group);
    var apply = function (val, push) {
      chips.forEach(function (c) { c.setAttribute("aria-pressed", String(c.dataset.value === val)); });
      var shown = 0;
      $$(targetSel).forEach(function (item) {
        var vals = (item.dataset[key] || "").split(" ");
        var ok = val === "all" || vals.indexOf(val) > -1;
        item.hidden = !ok; if (ok) shown++;
      });
      $$("[data-year-group]").forEach(function (g) { g.hidden = !$$(targetSel, g).some(function (i) { return !i.hidden; }); });
      var empty = $("[data-empty]"); if (empty) empty.hidden = shown > 0;
      var counter = $("[data-result-count]"); if (counter) counter.textContent = shown;
      if (push) {
        var u = new URL(location.href);
        if (val === "all") u.searchParams.delete(key); else u.searchParams.set(key, val);
        try { history.pushState({ v: val }, "", u); } catch (e) {}
      }
    };
    chips.forEach(function (c) { c.addEventListener("click", function () { apply(c.dataset.value, true); }); });
    var init = function () { var v = new URLSearchParams(location.search).get(key) || "all"; if (!chips.some(function (c) { return c.dataset.value === v; })) v = "all"; apply(v, false); };
    window.addEventListener("popstate", init); init();
    $$("[data-filter-reset]").forEach(function (b) { b.addEventListener("click", function () { apply("all", true); }); });
  });

  /* ---------- command palette (F-SR-01·02): 글 검색 ----------
     검색 대상은 글(제목·설명·태그·카테고리·소제목). 인덱스는 처음 열 때 불러온다(실제 구현: dynamic import + /search-index.json) */
  var base = document.body.getAttribute("data-base") || "";
  var appSrc = document.currentScript && document.currentScript.src;
  var INDEX = null, TAGS = null;
  var loadIndex = function (cb) {
    if (INDEX) return cb();
    var done = function () { INDEX = window.SEARCH_INDEX || []; TAGS = window.SEARCH_TAGS || []; cb(); };
    if (window.SEARCH_INDEX) return done();
    var el = document.createElement("script"); el.src = new URL("search-index.js", appSrc).href; el.onload = done; el.onerror = done; document.head.appendChild(el);
  };
  var backdrop = $(".palette-backdrop"), palette = $(".palette");
  if (palette) {
    var input = $(".palette__input", palette), results = $(".palette__results", palette);
    var lastFocus = null, sel = 0, items = [];
    var status = document.createElement("div"); status.className = "sr-only"; status.setAttribute("role", "status"); status.setAttribute("aria-live", "polite"); palette.appendChild(status);
    var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
    var hl = function (t, q) { if (!q) return esc(t); var i = t.toLowerCase().indexOf(q); return i < 0 ? esc(t) : esc(t.slice(0, i)) + "<mark>" + esc(t.slice(i, i + q.length)) + "</mark>" + esc(t.slice(i + q.length)); };
    /* 41번: 정규화 = 대소문자·띄어쓰기·하이픈·밑줄 무시(구현과 같다). 맞은 글자 표시(hl)는 단순 부분 일치로 둔다 */
    var norm = function (s) { return s.toLowerCase().replace(/[\s_\-]/g, ""); };
    /* 가중: 제목 일치 > 설명·태그·카테고리·별칭으로 맞은 태그 > 소제목. 같으면 최신 글 먼저. ba = 검색어가 별칭과 맞는 정규 태그(41번: 그 태그가 달린 글도 찾는다) */
    var rank = function (x, q, ba) {
      var i = norm(x.t).indexOf(q);
      if (i > -1) return { s: 300 - Math.min(i, 99), hit: null };
      if (norm(x.desc + " " + x.tags.join(" ") + " " + x.c.join(" ")).indexOf(q) > -1 || x.tags.some(function (t) { return ba[t]; })) return { s: 200, hit: null };
      for (var k = 0; k < x.h.length; k++) if (norm(x.h[k]).indexOf(q) > -1) return { s: 100, hit: x.h[k] };
      return null;
    };
    var CHO = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";
    var chosung = function (s) { return s.split("").map(function (ch) { var c = ch.charCodeAt(0) - 44032; return c >= 0 && c <= 11171 ? CHO.charAt(Math.floor(c / 588)) : ch; }).join(""); };
    /* 41번: 초성 검색은 자음만 2자 이상(PRD-005 5.5). 1자는 너무 많이 맞는다 */
    var isJamo = function (s) { return /^[ㄱ-ㅎ]{2,}$/.test(s); };
    /* 태그(D-18): 이름 > 별칭 순으로 맞춘다. 한글 별칭은 초성(ㅋㅍㅌ)으로도 맞는다.
       별칭으로 맞으면 보조 줄에 `별칭 → 정규 태그`를 보인다. 태그는 글 위에 최대 3개 */
    var aliasHit = function (a, q) { return norm(a).indexOf(q) > -1 || (isJamo(q) && norm(chosung(a)).indexOf(q) > -1); };
    var rankTag = function (t, q) {
      var n = norm(t.n), i = n.indexOf(q);
      if (i === 0) return { s: n === q ? 400 : 300, alias: null };
      if (i > 0) return { s: 250, alias: null };
      for (var k = 0; k < t.a.length; k++) if (aliasHit(t.a[k], q)) return { s: 200, alias: t.a[k] };
      return null;
    };
    var render = function () {
      var q0 = input.value.trim().toLowerCase(), q = norm(q0);
      var list = INDEX || [], tagItems = [], tagTotal = 0, postItems;
      if (!q) { postItems = list.slice().sort(function (a, b) { return a.d < b.d ? 1 : -1; }).slice(0, 5).map(function (x) { return { x: x, hit: null }; }); }
      else {
        var matched = (TAGS || []).map(function (t) { var r = rankTag(t, q); return r && { tag: t, alias: r.alias, s: r.s }; }).filter(Boolean)
          .sort(function (a, b) { return b.s - a.s || b.tag.c - a.tag.c; });
        tagTotal = matched.length; tagItems = matched.slice(0, 3);
        var ba = {}; (TAGS || []).forEach(function (t) { if (t.a.some(function (a) { return aliasHit(a, q); })) ba[t.n] = 1; });
        postItems = list.map(function (x) { var r = rank(x, q, ba); return r && { x: x, hit: r.hit, s: r.s }; }).filter(Boolean)
          .sort(function (a, b) { return b.s - a.s || (a.x.d < b.x.d ? 1 : -1); });
      }
      items = tagItems.concat(postItems);
      sel = 0;
      if (!items.length) {
        var oneJamo = /^[ㄱ-ㅎ]$/.test(input.value.trim()); /* 41번: 초성 1자는 안내를 따로 */
        results.innerHTML = "<div class='palette__empty'>‘" + esc(input.value) + "’에 대한 글이나 태그가 없습니다.<br><span class='mono' style='font-size:12px'>" + (oneJamo ? "초성은 두 글자 이상 입력해 주세요(예: ㅋㅍㅌ)." : "제목, 태그, 소제목으로 찾습니다. 한글 이름(카펜터)이나 초성(ㅋㅍㅌ)으로도 찾을 수 있습니다.") + "</span></div>";
        input.setAttribute("aria-expanded", "false"); input.removeAttribute("aria-activedescendant"); status.textContent = "검색 결과 없음"; return;
      }
      var html = "";
      if (tagItems.length) html += "<div class='palette__group' role='presentation'>tags " + tagTotal + "</div>";
      tagItems.forEach(function (it, i) {
        var t = it.tag;
        html += "<a class='palette__item palette__item--tag' role='option' id='pi-" + i + "' href='" + base + "tag.html' aria-selected='" + (i === 0) + "'><span class='palette__item-main'><span class='palette__item-title'>#" + hl(t.n, q0) + "</span>" + (it.alias ? "<span class='palette__item-sub'>" + hl(it.alias, q0) + " → " + esc(t.n) + "</span>" : "") + "</span><span class='palette__item-meta'>" + t.c + "편</span></a>";
      });
      if (postItems.length) html += "<div class='palette__group' role='presentation'>" + (q ? "posts " + postItems.length : "recent") + "</div>";
      postItems.forEach(function (it, j) {
        var x = it.x, i = tagItems.length + j;
        html += "<a class='palette__item' role='option' id='pi-" + i + "' href='" + base + x.u + "' aria-selected='" + (i === 0) + "'><span class='palette__item-main'><span class='palette__item-title'>" + hl(x.t, q0) + "</span>" + (it.hit ? "<span class='palette__item-sub'># " + hl(it.hit, q0) + "</span>" : "") + "</span><span class='palette__item-meta'>" + esc(x.d) + " · " + esc(x.c.join(", ")) + "</span></a>";
      });
      results.innerHTML = html; input.setAttribute("aria-expanded", "true"); input.setAttribute("aria-activedescendant", "pi-0");
      status.textContent = q ? (tagTotal ? "태그 " + tagTotal + "개, " : "") + "글 " + postItems.length + "개" : "최근 글 " + postItems.length + "편";
    };
    var move = function (d) {
      if (!items.length) return;
      sel = (sel + d + items.length) % items.length;
      $$(".palette__item", results).forEach(function (el, i) { el.setAttribute("aria-selected", String(i === sel)); if (i === sel) el.scrollIntoView({ block: "nearest" }); });
      input.setAttribute("aria-activedescendant", "pi-" + sel);
    };
    var open = function () { lastFocus = document.activeElement; root.classList.add("palette-open"); palette.removeAttribute("inert"); input.value = ""; loadIndex(render); setTimeout(function () { input.focus(); }, 10); };
    var close = function () { root.classList.remove("palette-open"); palette.setAttribute("inert", ""); if (lastFocus) lastFocus.focus(); };
    palette.setAttribute("inert", "");
    $$("[data-palette-open]").forEach(function (b) { b.addEventListener("click", open); });
    backdrop.addEventListener("click", close);
    input.addEventListener("input", render);
    document.addEventListener("keydown", function (e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); root.classList.contains("palette-open") ? close() : open(); return; }
      if (e.key === "/" && !root.classList.contains("palette-open") && !/input|textarea/i.test(document.activeElement.tagName)) { e.preventDefault(); open(); return; }
      if (!root.classList.contains("palette-open")) return;
      if (e.key === "Escape") { e.preventDefault(); close(); }
      else if (e.key === "ArrowDown") { e.preventDefault(); move(1); }
      else if (e.key === "ArrowUp") { e.preventDefault(); move(-1); }
      else if (e.key === "Enter") { var a = $$(".palette__item", results)[sel]; if (a) { e.preventDefault(); location.href = a.href; } }
      else if (e.key === "Tab") { e.preventDefault(); input.focus(); } /* focus trap */
    });
    results.addEventListener("mousemove", function (e) { var a = e.target.closest(".palette__item"); if (!a) return; var i = $$(".palette__item", results).indexOf(a); if (i !== sel) { sel = i; move(0); } });
  }

  /* ---------- design-system page helpers ---------- */
  $$("[data-copy-token]").forEach(function (el) {
    el.addEventListener("click", function () { var v = el.getAttribute("data-copy-token"); if (navigator.clipboard) navigator.clipboard.writeText(v); toast("copied " + v); });
  });
  $$("[data-toast-demo]").forEach(function (el) { el.addEventListener("click", function () { toast(el.getAttribute("data-toast-demo")); }); });
})();

/* 47번 F(D1): 위쪽 목차·시리즈 줄이 화면 위로 나갔고, 본문이 보이고, 광고 자리는 안 보일 때만 */
(function () {
  var btn = document.querySelector("[data-to-toc]"); if (!btn || !("IntersectionObserver" in window)) return;
  var tools = document.querySelector(".post-tools"), prose = document.querySelector(".prose"), ad = document.querySelector("[data-ad-slot]");
  var passed = false, reading = false, adOn = false;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.target === tools) passed = !e.isIntersecting && e.boundingClientRect.top < 0;
      else if (e.target === prose) reading = e.isIntersecting;
      else adOn = e.isIntersecting;
    });
    btn.hidden = !(passed && reading && !adOn);
  });
  [tools, prose, ad].forEach(function (el) { if (el) io.observe(el); });
  btn.addEventListener("click", function () {
    var d = tools.querySelector(".toc-inline");
    tools.scrollIntoView();
    if (d) { d.open = true; d.querySelector("summary").focus({ preventScroll: true }); }
  });
})();

/* series box: collapsed to one line by default, expands on click (F-PO-07, review R6) */
(function () {
  Array.prototype.forEach.call(document.querySelectorAll("[data-series]"), function (box) {
    var t = box.querySelector(".series__toggle"); if (!t) return;
    t.addEventListener("click", function () { var on = box.classList.toggle("is-expanded"); t.setAttribute("aria-expanded", String(on)); });
  });
})();
