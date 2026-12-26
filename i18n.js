/* ==========================================================================
   زرار اللغة — تحويل الموقع بالكامل للإنجليزي
   خفيف: القاموس بيتحمّل أول مرة بس تضغط الزرار.
   مفيش أي تغيير على المحتوى العربي — بنحفظ الأصل ونرجّعه زي ما هو.
   ========================================================================== */
(function () {
  'use strict';

  var STORE_KEY = 'inst-lang';
  var DICT = null;            /* window.__EN_DICT */
  var loading = false;
  var lang = 'ar';
  var originals = [];         /* [{el, html}] */
  var doneNodes = new WeakSet();
  var stats = { keys: 0, hits: 0, misses: [] };
  var AR = /[\u0600-\u06FF]/;

  var SKIP_TAGS = {
    script: 1, style: 1, svg: 1, path: 1, circle: 1, rect: 1, line: 1, polyline: 1,
    polygon: 1, g: 1, defs: 1, use: 1, textarea: 1, input: 1, select: 1, option: 1,
    code: 1, pre: 1, kbd: 1
  };
  var BLOCK_TAGS = {
    div: 1, p: 1, ul: 1, ol: 1, li: 1, table: 1, thead: 1, tbody: 1, tr: 1, td: 1, th: 1,
    section: 1, article: 1, header: 1, footer: 1, nav: 1, main: 1, aside: 1,
    h1: 1, h2: 1, h3: 1, h4: 1, h5: 1, h6: 1, figure: 1, figcaption: 1, pre: 1,
    blockquote: 1, details: 1, summary: 1, form: 1, fieldset: 1, dl: 1, dt: 1, dd: 1,
    hr: 1, caption: 1, colgroup: 1, canvas: 1, video: 1, audio: 1, iframe: 1, img: 1
  };
  var CANDIDATE = 'h1,h2,h3,h4,h5,h6,p,li,td,th,span,a,button,label,summary,div,small,strong,em,b,i,figcaption,dt,dd,caption,blockquote,option,title';

  var RULES = [
    [/^الدرس\s+(\d+)\s+من\s+(\d+)$/, 'Lesson $1 of $2'],
    [/^الدرس\s+(\d+)$/, 'Lesson $1'],
    [/^ابدأ الدرس\s+(\d+)$/, 'Start lesson $1'],
    [/^ابدأ من هنا$/, 'Start here'],
    [/^(\d+)\s*دقايق\s*قراءة$/, '$1 min read'],
    [/^(\d+)\s*دقايق$/, '$1 min'],
    [/^(\d+)\s*دقيقة$/, '$1 min'],
    [/^(\d+)\s*سؤال تفاعلي$/, '$1 interactive questions'],
    [/^سؤال تفاعلي\s*(\d+)$/, '$1 interactive questions'],
    [/^(\d+)\s*أسئلة تفاعلية$/, '$1 interactive questions'],
    [/^(\d+)\s*مخطط(ات)?$/, '$1 charts'],
    [/^مخططات\s*(\d+)$/, '$1 charts'],
    [/^(\d+)\s*مصطلح(ات)?$/, '$1 terms'],
    [/^(\d+)\s*سؤال$/, '$1 questions'],
    [/^(\d+)\s*أسئلة$/, '$1 questions'],
    [/^(\d+)\s*درس$/, '$1 lessons'],
    [/^(\d+)\s*دروس$/, '$1 lessons'],
    [/^(\d+)\s*قانون$/, '$1 formulas'],
    [/^(\d+)\s*قوانين$/, '$1 formulas'],
    [/^جاوبت\s*(\d+)\s*\/\s*(\d+)\s*من\s*(\d+)$/, 'Answered $1 / $2 of $3'],
    [/^(\d+)\s*من\s*(\d+)$/, '$1 of $2'],
    [/^من\s*(\d+)$/, 'of $1'],
    [/^(\d+)\s*درس مكتمل$/, '$1 lessons done'],
    [/^(\d+)\s*درس مكتمل\s*·\s*(\d+)%$/, '$1 lessons done · $2%']
  ];

  function normDigits(s) {
    return (s || '').replace(/[\u0660-\u0669]/g, function (d) {
      return String.fromCharCode(d.charCodeAt(0) - 0x0660 + 48);
    }).replace(/[\u06F0-\u06F9]/g, function (d) {
      return String.fromCharCode(d.charCodeAt(0) - 0x06F0 + 48);
    });
  }

  function norm(s) {
    return (s || '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function hasArabic(s) { return AR.test(s || ''); }

  function ruleTranslate(s) {
    for (var i = 0; i < RULES.length; i++) {
      if (RULES[i][0].test(s)) return s.replace(RULES[i][0], RULES[i][1]);
    }
    return null;
  }

  function lookup(s) {
    if (!s) return null;
    var m1 = s.match(/^ابدأ الدرس\s*(\d+)?\s*—\s*(.+)$/);
    if (m1) return 'Start lesson ' + (m1[1] || '') + ' — ' + ((DICT && DICT[m1[2]]) || m1[2]);
    var m2 = s.match(/^كمّل من الدرس\s*(\d+)\s*—\s*(.+)$/);
    if (m2) return 'Continue from lesson ' + m2[1] + ' — ' + ((DICT && DICT[m2[2]]) || m2[2]);
    var crumb = s.match(/^الدرس\s*(\d+)\s*:\s*(.+)$/);
    if (crumb) return 'Lesson ' + crumb[1] + ': ' + ((DICT && DICT[crumb[2]]) || crumb[2]);
    var sc = s.match(/^من\s*(\d+)\s*·\s*جاوبت\s*(\d+)\s*من\s*(\d+)$/);
    if (sc) return 'You answered ' + sc[2] + ' of ' + sc[1];
    var plain = normDigits(s);
    if (DICT) {
      if (Object.prototype.hasOwnProperty.call(DICT, s)) return DICT[s];
      if (plain !== s && Object.prototype.hasOwnProperty.call(DICT, plain)) return DICT[plain];
    }
    return ruleTranslate(plain);
  }

  function inlineOnly(el) {
    var kids = el.children;
    for (var i = 0; i < kids.length; i++) {
      var t = kids[i].tagName.toLowerCase();
      if (SKIP_TAGS[t]) return false;
      if (BLOCK_TAGS[t]) return false;
      if (t === 'a' || t === 'button') return false;
      if (!inlineOnly(kids[i])) return false;
    }
    return true;
  }

  function arChildCount(el) {
    var n = 0;
    for (var i = 0; i < el.children.length; i++) {
      if (hasArabic(el.children[i].textContent)) n++;
    }
    return n;
  }

  function translateEl(el) {
    if (doneNodes.has(el)) return;
    var tag = el.tagName ? el.tagName.toLowerCase() : '';
    if (SKIP_TAGS[tag]) return;
    if (!inlineOnly(el)) return;
    if (arChildCount(el) > 1) return;
    var txt = norm(el.textContent);
    if (!txt || txt.length < 1 || !hasArabic(txt)) return;
    var tr = lookup(txt);
    if (!tr) {
      if (stats.misses.length < 4000 && stats.misses.indexOf(txt) === -1) stats.misses.push(txt);
      return;
    }
    if (tr === txt) return;
    originals.push({ el: el, html: el.innerHTML });
    doneNodes.add(el);
    stats.hits++;
    if (tr.indexOf('\n') !== -1) {
      el.innerHTML = tr.split('\n').map(function (line) {
        return line.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      }).join('<br>');
    } else {
      el.textContent = tr;
    }
  }

  function translateTextNodes(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        var p = n.parentNode;
        if (!p) return NodeFilter.FILTER_REJECT;
        var t = p.tagName ? p.tagName.toLowerCase() : '';
        if (SKIP_TAGS[t]) return NodeFilter.FILTER_REJECT;
        return hasArabic(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });
    var nodes = [], n;
    while ((n = walker.nextNode())) nodes.push(n);
    for (var i = 0; i < nodes.length; i++) {
      var raw = nodes[i].nodeValue;
      var t = norm(raw);
      if (!t) continue;
      var tr = lookup(t);
      if (!tr) continue;
      var lead = raw.match(/^\s*/)[0], tail = raw.match(/\s*$/)[0];
      nodes[i].nodeValue = lead + tr + tail;
    }
  }

  function translateAttrs(root) {
    var els = root.querySelectorAll('[title],[aria-label],[placeholder],[alt]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      ['title', 'aria-label', 'placeholder', 'alt'].forEach(function (a) {
        var v = el.getAttribute(a);
        if (!v || !hasArabic(v)) return;
        var tr = lookup(norm(v));
        if (!tr) return;
        if (!el.__origAttrs) el.__origAttrs = {};
        if (!el.__origAttrs[a]) el.__origAttrs[a] = v;
        el.setAttribute(a, tr);
      });
    }
  }

  function translateTree(root) {
    if (!root || root.nodeType !== 1) return;
    var list = [];
    if (root.matches && root.matches(CANDIDATE)) list.push(root);
    var found = root.querySelectorAll(CANDIDATE);
    for (var i = 0; i < found.length; i++) list.push(found[i]);
    for (var j = 0; j < list.length; j++) translateEl(list[j]);
    translateTextNodes(root);
    translateAttrs(root);
  }

  function applyEn() {
    document.documentElement.setAttribute('lang', 'en');
    document.documentElement.setAttribute('dir', 'ltr');
    document.body.classList.add('lang-en');
    translateTree(document.body);
    document.title = (function () {
      var t = norm(document.title);
      var tr = lookup(t);
      return tr || document.title;
    })();
  }

  function applyAr() {
    for (var i = originals.length - 1; i >= 0; i--) {
      try { originals[i].el.innerHTML = originals[i].html; } catch (e) {}
    }
    originals = [];
    doneNodes = new WeakSet();
    document.documentElement.setAttribute('lang', 'ar');
    document.documentElement.setAttribute('dir', 'rtl');
    document.body.classList.remove('lang-en');
    var at = document.querySelectorAll('[title],[aria-label],[placeholder],[alt]');
    for (var k = 0; k < at.length; k++) {
      var el = at[k];
      if (!el.__origAttrs) continue;
      Object.keys(el.__origAttrs).forEach(function (a) { el.setAttribute(a, el.__origAttrs[a]); });
      el.__origAttrs = null;
    }
  }

  var observer = null;
  function startObserver() {
    if (observer || !window.MutationObserver) return;
    var timer = null;
    observer = new MutationObserver(function (muts) {
      if (lang !== 'en') return;
      var nodes = [];
      for (var i = 0; i < muts.length; i++) {
        var added = muts[i].addedNodes;
        for (var j = 0; j < added.length; j++) {
          if (added[j].nodeType === 1) nodes.push(added[j]);
          else if (added[j].nodeType === 3 && added[j].parentElement) nodes.push(added[j].parentElement);
        }
      }
      if (!nodes.length) return;
      clearTimeout(timer);
      timer = setTimeout(function () {
        for (var n = 0; n < nodes.length; n++) translateTree(nodes[n]);
      }, 80);
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  function loadDict(cb) {
    if (DICT) { cb(); return; }
    if (loading) { setTimeout(function () { loadDict(cb); }, 60); return; }
    loading = true;
    var s = document.createElement('script');
    s.src = 'i18n-en.js';
    s.onload = function () { DICT = window.__EN_DICT || {}; loading = false; cb(); };
    s.onerror = function () { loading = false; cb(); };
    document.head.appendChild(s);
  }

  function setLang(next) {
    if (next === 'en') {
      loadDict(function () {
        lang = 'en';
        try { localStorage.setItem(STORE_KEY, 'en'); } catch (e) {}
        applyEn();
        startObserver();
        paintButton();
        setTimeout(function () { translateTree(document.body); }, 400);
      });
    } else {
      lang = 'ar';
      try { localStorage.setItem(STORE_KEY, 'ar'); } catch (e) {}
      applyAr();
      paintButton();
    }
  }

  function paintButton() {
    var btn = document.getElementById('langBtn');
    if (!btn) return;
    btn.setAttribute('aria-pressed', lang === 'en' ? 'true' : 'false');
    btn.setAttribute('title', lang === 'en' ? 'العربية' : 'English');
    btn.setAttribute('aria-label', lang === 'en' ? 'العربية' : 'English');
    var lab = btn.querySelector('.lang-tag');
    if (lab) lab.textContent = lang === 'en' ? 'ع' : 'EN';
  }

  function makeButton() {
    var topbar = document.querySelector('.topbar');
    if (!topbar || document.getElementById('langBtn')) return;
    var btn = document.createElement('button');
    btn.id = 'langBtn';
    btn.className = 'icon-btn lang-btn';
    btn.type = 'button';
    btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/>' +
      '<path d="m22 22-5-10-5 10"/><path d="M14 18h6"/></svg><span class="lang-tag">EN</span>';
    btn.addEventListener('click', function () {
      setLang(lang === 'en' ? 'ar' : 'en');
    });
    var anchor = document.getElementById('settingsBtn');
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(btn, anchor);
    else topbar.appendChild(btn);
    paintButton();
  }

  /* التخطيط في الوضع الإنجليزي: القواعد اللي في style.css معتمدة على اتجاه RTL */
  function layoutCss() {
    return [
      '.lang-btn{width:auto;min-width:38px;height:38px;padding:0 .45rem;display:inline-flex;align-items:center;justify-content:center;gap:.28rem;font:inherit;font-size:.72rem;font-weight:700;letter-spacing:.02em}',
      '.lang-btn svg{width:16px;height:16px}',
      'body.lang-en .english-text,body.lang-en .arabic-text,body.lang-en .pronunciation-text{display:none!important}',
      /* لوحة جانبية على الموبايل: في LTR لازم تخرج من ناحية اليمين */
      '@media (max-width:940px){html[dir="ltr"] .sidebar{transform:translateX(100%)}html[dir="ltr"] .sidebar.open{transform:none}}',
      /* الألواح المنسدلة (الإعدادات/الاختصارات) */
      'html[dir="ltr"] .sheet{transform:translateX(102%)}',
      'html[dir="ltr"] .sheet.open{transform:none}',
      /* ملاحظات القوانين كانت متثبتة RTL */
      'html[dir="ltr"] .formula .fnote{direction:ltr;text-align:left}',
      'html[dir="ltr"] .lesson-nav a.next{text-align:right;align-items:flex-end}',
      'html[dir="ltr"] .lesson-nav a.prev{text-align:left;align-items:flex-start}',
      /* عربي متبقي جوه عناصر مائلة */
      'html[dir="ltr"] .steps div{text-align:left}',
      'body.lang-en .nav-link .n{margin-inline-end:.45em}'
    ].join('\n');
  }

  function injectStyle() {
    if (document.getElementById('langBtnStyle')) return;
    var st = document.createElement('style');
    st.id = 'langBtnStyle';
    st.textContent = layoutCss();
    document.head.appendChild(st);
  }

  function boot() {
    injectStyle();
    makeButton();
    var saved = 'ar';
    try { saved = localStorage.getItem(STORE_KEY) || 'ar'; } catch (e) {}
    if (saved === 'en') setLang('en');
    else { lang = 'ar'; paintButton(); }
    window.__i18n = {
      stats: stats,
      set: setLang,
      dump: function () { return { misses: stats.misses.slice(0, 4000), hits: stats.hits }; },
      get lang() { return lang; }
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
