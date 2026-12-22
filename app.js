/* ==========================================================================
   منصة الري والصرف — تطبيق الواجهة
   ========================================================================== */
(function () {
  'use strict';

  /* ---------- تخزين ---------- */
  var LS = {
    prog: 'irr_progress',
    last: 'irr_last',
    theme: 'irr_theme',
    fs: 'irr_fs',
    lang: 'irr_lang',
    motion: 'irr_motion',
    best: 'irr_best'
  };
  var store = {
    get: function (k, d) {
      try {
        var v = localStorage.getItem(k);
        return v === null ? d : JSON.parse(v);
      } catch (e) { return d; }
    },
    set: function (k, v) {
      try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {}
    }
  };

  var LESSONS = window.WS_LESSONS || [];
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- النطق ---------- */
  window.speakText = function (text) {
    if (!('speechSynthesis' in window)) {
      alert('المتصفح ده مش بيدعم النطق الصوتي.');
      return;
    }
    if (window.speechSynthesis.speaking) window.speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US';
    u.rate = 0.92;
    var voices = window.speechSynthesis.getVoices() || [];
    var en = voices.filter(function (v) { return v.lang && v.lang.indexOf('en') === 0; })[0];
    if (en) u.voice = en;
    window.speechSynthesis.speak(u);
  };
  if ('speechSynthesis' in window) {
    window.speechSynthesis.onvoiceschanged = function () { window.speechSynthesis.getVoices(); };
  }

  /* ---------- التقدم ---------- */
  var progress = store.get(LS.prog, []);
  function isDone(n) { return progress.indexOf(Number(n)) !== -1; }
  function setDone(n, on) {
    n = Number(n);
    var i = progress.indexOf(n);
    if (on && i === -1) progress.push(n);
    if (!on && i !== -1) progress.splice(i, 1);
    store.set(LS.prog, progress);
    paintProgress();
  }
  function paintProgress() {
    var total = LESSONS.length || 10;
    var done = progress.filter(function (n) { return n <= total; }).length;
    var pct = total ? Math.round(done / total * 100) : 0;

    var ring = $('#ringPath');
    if (ring) {
      var r = 16, c = 2 * Math.PI * r;
      ring.style.strokeDasharray = c;
      ring.style.strokeDashoffset = c - (c * pct / 100);
    }
    var miniTxt = $('#miniProgressText');
    if (miniTxt) miniTxt.textContent = done + ' من ' + total;
    var miniPct = $('#miniProgressPct');
    if (miniPct) miniPct.textContent = pct + '%';

    $$('.lesson-card').forEach(function (card) {
      var n = card.getAttribute('data-lesson');
      card.classList.toggle('is-done', isDone(n));
      var st = $('.status', card);
      if (st) st.textContent = isDone(n) ? 'تمت المذاكرة' : (card.getAttribute('data-time') || '');
    });
    $$('.nav-link[data-lesson]').forEach(function (a) {
      a.classList.toggle('is-done', isDone(a.getAttribute('data-lesson')));
    });

    var cont = $('#continueBtn');
    if (cont) {
      var last = store.get(LS.last, null);
      var target = last && !isDone(last) ? last : firstUndone();
      if (target) {
        cont.setAttribute('href', '#/lesson/' + target);
        var lt = LESSONS.filter(function (l) { return l.n === Number(target); })[0];
        cont.innerHTML = icon('play') + ' ' + (last && !isDone(last) ? 'كمّل من الدرس ' + target : 'ابدأ الدرس ' + target) + (lt ? ' — ' + lt.short : '');
      } else {
        cont.setAttribute('href', '#/quiz');
        cont.innerHTML = icon('check') + ' خلّصت كل الدروس — اختبر نفسك';
      }
    }
  }
  function firstUndone() {
    for (var i = 1; i <= (LESSONS.length || 10); i++) if (!isDone(i)) return i;
    return null;
  }

  /* ---------- أيقونات ---------- */
  var ICONS = {
    home: '<path d="m3 10 9-7 9 7v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
    book: '<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/>',
    calc: '<rect width="16" height="20" x="4" y="2" rx="2"/><path d="M8 6h8"/><path d="M8 11h.01"/><path d="M12 11h.01"/><path d="M16 11h.01"/><path d="M8 15h.01"/><path d="M12 15h.01"/><path d="M16 15h.01"/>',
    list: '<path d="M8 6h13"/><path d="M8 12h13"/><path d="M8 18h13"/><path d="M3 6h.01"/><path d="M3 12h.01"/><path d="M3 18h.01"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    lang: '<path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/><path d="m22 22-5-10-5 10"/><path d="M14 18h6"/>',
    help: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    gear: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
    menu: '<path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h16"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    arrowLeft: '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
    arrowRight: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    play: '<path d="m6 3 14 9-14 9z"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    image: '<rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>',
    sound: '<path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>',
    layers: '<path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m6.08 9.5-3.5 1.6a1 1 0 0 0 0 1.81l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9a1 1 0 0 0 0-1.83l-3.5-1.59"/><path d="m6.08 14.5-3.5 1.6a1 1 0 0 0 0 1.81l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9a1 1 0 0 0 0-1.83l-3.5-1.59"/>',
    warn: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    cards: '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 9h18"/>',
    trophy: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>'
  };
  function icon(name, cls) {
    return '<svg class="ico ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + (ICONS[name] || '') + '</svg>';
  }
  window.mzIcon = icon;

  /* ---------- المظهر ---------- */
  function isNightNow() {
    var h = new Date().getHours();
    return h < 6 || h >= 18;
  }
  function applyTheme() {
    var pref = store.get(LS.theme, 'auto');
    try {
      var qp = new URLSearchParams(location.search).get('theme');
      if (qp === 'light' || qp === 'dark') pref = qp;
    } catch (e) {}
    var dark = pref === 'dark' || (pref === 'auto' && isNightNow());
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    var meta = $('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', dark ? '#0e1319' : '#f4f5f7');
    $$('.seg[data-seg="theme"] button').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-val') === pref);
    });
  }
  function applyFontSize() {
    var fs = store.get(LS.fs, 'md');
    var map = { sm: '15px', md: '16px', lg: '18px' };
    document.documentElement.style.setProperty('--fs', map[fs] || map.md);
    $$('.seg[data-seg="fs"] button').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-val') === fs);
    });
  }
  function applyMotion() {
    var reduce = store.get(LS.motion, false);
    document.body.classList.toggle('reduce-motion', !!reduce);
    $$('.seg[data-seg="motion"] button').forEach(function (b) {
      b.classList.toggle('active', (b.getAttribute('data-val') === 'on') === !!reduce);
    });
  }
  function applyLang() {
    var hide = store.get(LS.lang, true);
    document.body.classList.toggle('hide-lang', !!hide);
    $$('[data-lang-toggle]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', hide ? 'false' : 'true');
      btn.innerHTML = icon('lang') + ' ' + (hide ? 'إظهار الترجمة والنطق' : 'إخفاء الترجمة والنطق');
    });
  }

  /* ---------- التنقل ---------- */
  var ROUTES = ['home', 'lesson', 'formulas', 'bank', 'quiz', 'glossary', 'faq'];
  var TITLES = {
    home: 'الرئيسية',
    lesson: 'الدرس',
    formulas: 'القوانين والحاسبة',
    bank: 'بنك الأسئلة',
    quiz: 'اختبر نفسك',
    glossary: 'المصطلحات',
    faq: 'أسئلة شائعة'
  };
  var pendingAnchor = null;

  function parseHash() {
    var h = (location.hash || '#/').replace(/^#\/?/, '');
    if (!h) return { route: 'home', param: null, anchor: null };
    var anchor = null;
    var at = h.indexOf('@');
    if (at !== -1) { anchor = h.slice(at + 1); h = h.slice(0, at); }
    var lm = /^lesson-?(\d+)$/.exec(h);
    if (lm) return { route: 'lesson', param: lm[1], anchor: anchor };
    var parts = h.split('/');
    var route = ROUTES.indexOf(parts[0]) !== -1 ? parts[0] : 'home';
    return { route: route, param: parts[1] || null, anchor: anchor };
  }

  function setActiveNav(route, param) {
    $$('.nav-link').forEach(function (a) { a.classList.remove('active'); });
    var sel = route === 'lesson' ? '.nav-link[data-lesson="' + param + '"]' : '.nav-link[data-route="' + route + '"]';
    var link = $(sel);
    if (link) link.classList.add('active');
  }

  function setCrumbs(route, param) {
    var el = $('#crumbs');
    if (!el) return;
    var html = '<a href="#/">الرئيسية</a>' + icon('arrowLeft');
    if (route === 'home') {
      html = icon('home') + ' <b>الري والصرف</b>';
    } else if (route === 'lesson') {
      var l = LESSONS.filter(function (x) { return x.n === Number(param); })[0];
      html += '<a href="#/">الدروس</a>' + icon('arrowLeft') + '<b>' + (l ? 'الدرس ' + l.n + ': ' + l.short : 'الدرس') + '</b>';
    } else {
      html += '<b>' + (TITLES[route] || '') + '</b>';
    }
    el.innerHTML = html;
  }

  function route() {
    var r = parseHash();
    var view = $('.view[data-view="' + r.route + '"]');
    if (!view) { view = $('.view[data-view="home"]'); r.route = 'home'; }
    $$('.view').forEach(function (v) { v.classList.remove('active'); });
    view.classList.add('active');
    setActiveNav(r.route, r.param);
    setCrumbs(r.route, r.param);

    if (r.route === 'lesson') {
      var n = Number(r.param);
      if (!LESSONS.some(function (l) { return l.n === n; })) n = 1;
      showLesson(n);
      store.set(LS.last, n);
    }
    closeNav();
    if (r.anchor) pendingAnchor = r.anchor;
    requestAnimationFrame(function () {
      if (pendingAnchor) {
        var target = document.getElementById(pendingAnchor);
        pendingAnchor = null;
        if (target) { target.scrollIntoView({ block: 'start' }); return; }
      }
      window.scrollTo(0, 0);
    });
    paintProgress();
    updateReadBar();
  }

  function showLesson(n) {
    $$('.view-lesson').forEach(function (v) {
      v.classList.toggle('active', Number(v.getAttribute('data-lesson')) === n);
    });
    var view = $('.view-lesson[data-lesson="' + n + '"]');
    var doneBtn = view ? $('[data-complete]', view) : null;
    if (doneBtn) {
      var on = isDone(n);
      doneBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
      doneBtn.innerHTML = icon('check') + ' ' + (on ? 'تمت المذاكرة' : 'علّم كمذاكرة');
      doneBtn.classList.toggle('primary', !on);
    }
    buildToc(n);
    renderLessonQuiz(n);
  }

  /* ---------- فهرس الدرس ---------- */
  var tocObserver = null;
  function buildToc(n) {
    var view = $('.view-lesson[data-lesson="' + n + '"]');
    if (!view) return;
    var art = $('.lesson-content', view);
    var toc = $('[data-toc-list]', view);
    if (!art || !toc) return;
    var heads = $$('h3', art);
    toc.innerHTML = '';
    if (tocObserver) { tocObserver.disconnect(); tocObserver = null; }
    if (!heads.length) { var t0 = $('[data-toc]', view); if (t0) t0.style.display = 'none'; return; }
    var ol = document.createElement('ol');
    heads.forEach(function (h, i) {
      if (!h.id) h.id = 'L' + n + '-s' + (i + 1);
      var li = document.createElement('li');
      var a = document.createElement('a');
      a.href = '#/lesson/' + n + '@' + h.id;
      var lab = h.textContent;
      var en = h.querySelector('.en');
      if (en && en.textContent) lab = lab.replace(en.textContent, '');
      a.textContent = lab.replace(/\s*[\(（].*?[\)）]\s*[:：]?\s*$/g, '').trim() || lab.trim();
      a.setAttribute('data-target', h.id);
      li.appendChild(a);
      ol.appendChild(li);
    });
    toc.appendChild(ol);
    if ('IntersectionObserver' in window) {
      tocObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            $$('a', toc).forEach(function (a) { a.classList.toggle('active', a.getAttribute('data-target') === en.target.id); });
          }
        });
      }, { rootMargin: '-80px 0px -70% 0px', threshold: 0 });
      heads.forEach(function (h) { tocObserver.observe(h); });
    }
  }

  /* ---------- شريط القراءة ---------- */
  function updateReadBar() {
    var bar = $('#readBar');
    if (!bar) return;
    var active = $('.view.active');
    if (!active || !active.classList.contains('view-lesson')) { bar.style.width = '0'; return; }
    var st = window.scrollY || document.documentElement.scrollTop;
    var h = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = (h > 0 ? Math.min(100, st / h * 100) : 0) + '%';
  }

  /* ---------- الشريط الجانبي ---------- */
  function openNav() {
    $('#sidebar').classList.add('open');
    $('#navOverlay').classList.add('open');
    $('#menuBtn').setAttribute('aria-expanded', 'true');
  }
  function closeNav() {
    $('#sidebar').classList.remove('open');
    $('#navOverlay').classList.remove('open');
    var b = $('#menuBtn');
    if (b) b.setAttribute('aria-expanded', 'false');
  }

  /* ---------- لوحة الإعدادات ---------- */
  function openSheet() {
    $('#settingsSheet').classList.add('open');
    $('#sheetBack').classList.add('open');
  }
  function closeSheet() {
    $('#settingsSheet').classList.remove('open');
    $('#sheetBack').classList.remove('open');
  }

  /* ---------- البحث ---------- */
  var searchIndex = null;
  function buildSearchIndex() {
    if (searchIndex) return searchIndex;
    searchIndex = [];
    LESSONS.forEach(function (l) {
      var lv0 = $('.view-lesson[data-lesson="' + l.n + '"]');
      var body0 = lv0 ? $('.lesson-content', lv0) : null;
      searchIndex.push({
        kind: 'درس',
        title: 'الدرس ' + l.n + ' — ' + l.title,
        href: '#/lesson/' + l.n,
        text: l.title + ' ' + l.short + ' ' + (body0 ? body0.textContent.replace(/\s+/g, ' ').slice(0, 6000) : '')
      });
      var lv = $('.view-lesson[data-lesson="' + l.n + '"]');
      var art = lv ? $('.lesson-content', lv) : null;
      if (art) {
        $$('h3', art).forEach(function (h) {
          var id = h.id || '';
          searchIndex.push({ kind: 'قسم', title: h.textContent.trim(), href: '#/lesson/' + l.n + (id ? '@' + id : ''), text: l.title });
        });
      }
    });
    $$('.gloss-item').forEach(function (it) {
      searchIndex.push({ kind: 'مصطلح', title: $('.en', it).textContent.trim(), href: '#/glossary', text: $('.ar', it).textContent.trim() });
    });
    $$('.faq-item').forEach(function (it) {
      searchIndex.push({ kind: 'سؤال', title: $('summary span', it) ? $('summary span', it).textContent.trim() : $('summary', it).textContent.trim(), href: '#/faq', text: '' });
    });
    [{ t: 'القوانين والحاسبة', h: '#/formulas', k: 'صفحة' }, { t: 'بنك الأسئلة', h: '#/bank', k: 'صفحة' },
     { t: 'اختبر نفسك', h: '#/quiz', k: 'صفحة' }, { t: 'المصطلحات', h: '#/glossary', k: 'صفحة' }].forEach(function (p) {
      searchIndex.push({ kind: p.k, title: p.t, href: p.h, text: '' });
    });
    return searchIndex;
  }
  function openPalette() {
    buildSearchIndex();
    $('#paletteBack').classList.add('open');
    var inp = $('#paletteInput');
    inp.value = '';
    renderPalette('');
    setTimeout(function () { inp.focus(); }, 30);
  }
  function closePalette() { $('#paletteBack').classList.remove('open'); }
  function renderPalette(q) {
    var box = $('#paletteResults');
    var items = buildSearchIndex();
    q = (q || '').trim();
    var hits = !q ? items.slice(0, 8) : items.filter(function (it) {
      return (it.title + ' ' + it.text).toLowerCase().indexOf(q.toLowerCase()) !== -1;
    }).slice(0, 12);
    if (!hits.length) { box.innerHTML = '<div class="empty">مفيش نتائج لـ «' + esc(q) + '»</div>'; return; }
    box.innerHTML = hits.map(function (it) {
      return '<a href="' + it.href + '" data-href="' + it.href + '"><span class="kind">' + it.kind + '</span><span>' + esc(it.title) + '</span></a>';
    }).join('');
    $$('a', box).forEach(function (a) {
      a.addEventListener('click', function () { closePalette(); });
    });
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ---------- الحاسبات ---------- */
  function fmt(x, d) {
    if (x === null || !isFinite(x)) return '—';
    var p = Math.pow(10, d === undefined ? 2 : d);
    return (Math.round(x * p) / p).toLocaleString('en-US', { maximumFractionDigits: d === undefined ? 2 : d });
  }
  function num(id) {
    var el = document.getElementById(id);
    if (!el) return null;
    var raw = String(el.value || '').replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 1632); }).replace(/,/g, '.').trim();
    if (!raw) return null;
    var v = parseFloat(raw);
    return isNaN(v) ? null : v;
  }

  /* حاسبة ١: السعة الحقلية للتربة والماء الميسر الكلي */
  function initSoilCalc() {
    var ids = ['cgb', 'cwfc', 'cwp', 'czr'];
    if (!document.getElementById('cgb')) return;
    function update() {
      var gb = num('cgb'), wfc = num('cwfc'), wp = num('cwp'), zr = num('czr');
      var fc = (gb !== null && wfc !== null) ? (gb / 1.0) * wfc : null;
      var taw = (fc !== null && wp !== null && zr !== null) ? 1000 * (fc - wp) * zr : null;
      var vol = (taw !== null) ? taw * 4.2 : null;
      var oFc = document.getElementById('outFC');
      var oTaw = document.getElementById('outTAW');
      var oVol = document.getElementById('outTAWv');
      if (oFc) oFc.textContent = fc !== null ? fmt(fc, 3) + ' m³/m³' : '—';
      if (oTaw) oTaw.textContent = taw !== null ? fmt(taw, 1) + ' mm' : '—';
      if (oVol) oVol.textContent = vol !== null ? fmt(vol, 1) + ' m³/feddan' : '—';
      var st = document.getElementById('soilSteps');
      if (st) {
        var out = [];
        if (fc !== null) {
          out.push('θFC = (γb ÷ γw) × W_FC = (' + fmt(gb, 3) + ' ÷ 1.0) × ' + fmt(wfc, 3) + ' = ' + fmt(fc, 4) + ' m³/m³');
        }
        if (taw !== null) {
          out.push('TAW = 1000 × (θFC − θWP) × Zr = 1000 × (' + fmt(fc, 4) + ' − ' + fmt(wp, 3) + ') × ' + fmt(zr, 2) + ' = ' + fmt(taw, 2) + ' mm');
          out.push('الحجم للفدان = TAW × 4.2 = ' + fmt(taw, 2) + ' × 4.2 = ' + fmt(vol, 1) + ' m³/feddan');
        }
        if (!out.length) out.push('اكتب الكثافة الظاهرية والرطوبة الوزنية ونقطة الذبول وعمق الجذور');
        st.innerHTML = out.map(function (x) { return '<div>' + x + '</div>'; }).join('');
      }
    }
    ids.forEach(function (id) { var el = document.getElementById(id); if (el) el.addEventListener('input', update); });
    $$('[data-soil-preset]').forEach(function (b) {
      b.addEventListener('click', function () {
        var p = b.getAttribute('data-soil-preset').split(',');
        document.getElementById('cgb').value = p[0];
        document.getElementById('cwfc').value = p[1];
        document.getElementById('cwp').value = p[2];
        document.getElementById('czr').value = p[3];
        update();
      });
    });
    var reset = document.getElementById('soilReset');
    if (reset) reset.addEventListener('click', function () {
      ids.forEach(function (id) { var el = document.getElementById(id); if (el) el.value = ''; });
      update();
    });
    update();
  }

  /* حاسبة ٢: السعة الحقلية النظرية والفعلية للمعدة */
  function initMachCalc() {
    var ids = ['cwm', 'csm', 'cefm'];
    if (!document.getElementById('cwm')) return;
    function update() {
      var w = num('cwm'), sp = num('csm'), ef = num('cefm');
      var tfcha = (w !== null && sp !== null) ? (w * sp) / 10 : null;
      var tfcfe = (w !== null && sp !== null) ? (w * sp) / 4.2 : null;
      var afcfe = (tfcfe !== null && ef !== null) ? tfcfe * (ef / 100) : null;
      var afcha = (tfcha !== null && ef !== null) ? tfcha * (ef / 100) : null;
      var o1 = document.getElementById('outTFCa');
      var o2 = document.getElementById('outTFCf');
      var o3 = document.getElementById('outAFC');
      if (o1) o1.textContent = tfcha !== null ? fmt(tfcha, 2) + ' ha/hr' : '—';
      if (o2) o2.textContent = tfcfe !== null ? fmt(tfcfe, 2) + ' fed/hr' : '—';
      if (o3) o3.textContent = afcfe !== null ? fmt(afcfe, 2) + ' fed/hr' : '—';
      var st = document.getElementById('machSteps');
      if (st) {
        var out = [];
        if (tfcha !== null) {
          out.push('TFC = (W × S) ÷ 10 = (' + fmt(w, 2) + ' × ' + fmt(sp, 2) + ') ÷ 10 = ' + fmt(tfcha, 3) + ' ha/hr');
          out.push('TFC = (W × S) ÷ 4.2 = (' + fmt(w, 2) + ' × ' + fmt(sp, 2) + ') ÷ 4.2 = ' + fmt(tfcfe, 3) + ' fed/hr');
        }
        if (afcfe !== null) {
          out.push('AFC = TFC × Ef = ' + fmt(tfcfe, 3) + ' × ' + fmt(ef / 100, 2) + ' = ' + fmt(afcfe, 3) + ' fed/hr (' + fmt(afcha, 3) + ' ha/hr)');
          out.push('Ef % = (AFC ÷ TFC) × 100 = (' + fmt(afcfe, 3) + ' ÷ ' + fmt(tfcfe, 3) + ') × 100 = ' + fmt(ef, 1) + ' %');
        }
        if (!out.length) out.push('اكتب عرض التشغيل والسرعة والكفاءة الحقلية');
        st.innerHTML = out.map(function (x) { return '<div>' + x + '</div>'; }).join('');
      }
    }
    ids.forEach(function (id) { var el = document.getElementById(id); if (el) el.addEventListener('input', update); });
    $$('[data-mach-preset]').forEach(function (b) {
      b.addEventListener('click', function () {
        var p = b.getAttribute('data-mach-preset').split(',');
        document.getElementById('cwm').value = p[0];
        document.getElementById('csm').value = p[1];
        document.getElementById('cefm').value = p[2];
        update();
      });
    });
    var reset = document.getElementById('machReset');
    if (reset) reset.addEventListener('click', function () {
      ids.forEach(function (id) { var el = document.getElementById(id); if (el) el.value = ''; });
      update();
    });
    update();
  }

  /* حاسبة ٣: الاحتياجات المائية للمحصول والاحتياج الكلي للري */
  function initWaterCalc() {
    var ids = ['ceto', 'ckc', 'cpeff', 'cea'];
    if (!document.getElementById('ceto')) return;
    function update() {
      var eto = num('ceto'), kc = num('ckc'), pe = num('cpeff'), ea = num('cea');
      var etc = (eto !== null && kc !== null) ? kc * eto : null;
      var nir = (etc !== null) ? etc - (pe === null ? 0 : pe) : null;
      var gir = (nir !== null && ea !== null && ea > 0) ? nir / (ea / 100) : null;
      var gvol = (gir !== null) ? gir * 4.2 : null;
      var o1 = document.getElementById('outETc');
      var o2 = document.getElementById('outNIR');
      var o3 = document.getElementById('outGIR');
      var o4 = document.getElementById('outGIRv');
      if (o1) o1.textContent = etc !== null ? fmt(etc, 2) + ' mm/day' : '—';
      if (o2) o2.textContent = nir !== null ? fmt(nir, 2) + ' mm/day' : '—';
      if (o3) o3.textContent = gir !== null ? fmt(gir, 2) + ' mm/day' : '—';
      if (o4) o4.textContent = gvol !== null ? fmt(gvol, 1) + ' m³/fed/day' : '—';
      var st = document.getElementById('waterSteps');
      if (st) {
        var out = [];
        if (etc !== null) out.push('ETc = Kc × ETo = ' + fmt(kc, 2) + ' × ' + fmt(eto, 2) + ' = ' + fmt(etc, 3) + ' mm/day');
        if (nir !== null) out.push('NIR = ETc − Peff = ' + fmt(etc, 3) + ' − ' + fmt(pe === null ? 0 : pe, 2) + ' = ' + fmt(nir, 3) + ' mm/day');
        if (gir !== null) {
          out.push('GIR = NIR ÷ Ea = ' + fmt(nir, 3) + ' ÷ ' + fmt(ea / 100, 2) + ' = ' + fmt(gir, 3) + ' mm/day');
          out.push('GIR = ' + fmt(gir, 3) + ' × 4.2 = ' + fmt(gvol, 2) + ' m³/feddan/day');
        }
        if (!out.length) out.push('اكتب ETo و Kc (والمطر الفعال وكفاءة الري لو موجودين)');
        st.innerHTML = out.map(function (x) { return '<div>' + x + '</div>'; }).join('');
      }
    }
    ids.forEach(function (id) { var el = document.getElementById(id); if (el) el.addEventListener('input', update); });
    $$('[data-water-preset]').forEach(function (b) {
      b.addEventListener('click', function () {
        var p = b.getAttribute('data-water-preset').split(',');
        document.getElementById('ceto').value = p[0];
        document.getElementById('ckc').value = p[1];
        document.getElementById('cpeff').value = p[2];
        document.getElementById('cea').value = p[3];
        update();
      });
    });
    var reset = document.getElementById('waterReset');
    if (reset) reset.addEventListener('click', function () {
      ids.forEach(function (id) { var el = document.getElementById(id); if (el) el.value = ''; });
      update();
    });
    update();
  }

  function initCalc() { initSoilCalc(); initMachCalc(); initWaterCalc(); }

  /* ---------- الاختبار الشامل ---------- */
  var QUIZ = window.WS_EXAM || [];
  var CATS = {
    plant: { ar: 'الماء والنبات', en: 'Water & the plant', lessons: [1] },
    res: { ar: 'موارد المياه', en: 'Water resources', lessons: [2] },
    sys: { ar: 'نظم وشبكات الري', en: 'Irrigation systems', lessons: [3, 4] },
    soil: { ar: 'السعة الحقلية للتربة', en: 'Soil field capacity', lessons: [5] },
    mach: { ar: 'سعة المعدات', en: 'Machinery capacity', lessons: [6] },
    water: { ar: 'الاحتياجات المائية', en: 'Crop water needs', lessons: [7] },
    drain: { ar: 'الصرف الزراعي', en: 'Drainage', lessons: [8] },
    calc: { ar: 'المسائل والحسابات', en: 'Problems & calculations', lessons: [9, 10] },
    cwr: { ar: 'الاحتياج المائي المتقدم', en: 'Applied crop water & final review', lessons: [11, 12, 13, 14, 15] }
  };
  var quizState = { list: [], answers: {}, submitted: false, lang: 'ar' };

  function shuffle(a) {
    var arr = a.slice();
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }

  function buildQuiz() {
    quizState.list = shuffle(QUIZ).map(function (q) {
      var item = { q: q, order: null };
      if (q.type === 'mcq') {
        item.order = shuffle(q.ar.options.map(function (t, i) { return { t: t, i: i }; }));
      }
      if (q.type === 'order') {
        var natural = q.ar.items.map(function (_, i) { return i; });
        var idx = natural.slice();
        do { idx = shuffle(idx); } while (idx.join() === natural.join());
        item.order = idx;
      }
      return item;
    });
    quizState.answers = {};
    quizState.submitted = false;
  }

  function renderQuiz() {
    var box = $('#quizList');
    if (!box) return;
    var L = quizState.lang;
    box.innerHTML = quizState.list.map(function (item, idx) {
      var q = item.q;
      var data = q[L] || q.ar;
      var typeLabel = { mcq: L === 'ar' ? 'اختيار من متعدد' : 'Multiple choice', tf: L === 'ar' ? 'صح أو خطأ' : 'True / False', fill: L === 'ar' ? 'أكمل' : 'Fill in', order: L === 'ar' ? 'ترتيب' : 'Order' }[q.type];
      var body = '';
      if (q.type === 'mcq') {
        body = '<div class="opts">' + item.order.map(function (o, oi) {
          var isSel = quizState.answers[idx] === o.i;
          return '<button class="opt' + (isSel ? ' sel' : '') + '" data-q="' + idx + '" data-a="' + o.i + '"><span class="mark">' + String.fromCharCode(1571 + oi) + '</span><span>' + esc(o.t) + '</span></button>';
        }).join('') + '</div>';
      } else if (q.type === 'tf') {
        body = '<div class="tf-row">' +
          '<button class="opt' + (quizState.answers[idx] === true ? ' sel' : '') + '" data-q="' + idx + '" data-a="true"><span class="mark">' + (quizState.answers[idx] === true ? '✓' : '') + '</span><span>' + (L === 'ar' ? 'صح' : 'True') + '</span></button>' +
          '<button class="opt' + (quizState.answers[idx] === false ? ' sel' : '') + '" data-q="' + idx + '" data-a="false"><span class="mark">' + (quizState.answers[idx] === false ? '✓' : '') + '</span><span>' + (L === 'ar' ? 'خطأ' : 'False') + '</span></button>' +
          '</div>';
      } else if (q.type === 'order') {
        var cur = quizState.answers[idx] || item.order;
        var labels = (data.items || q.ar.items);
        body = '<div class="order-list">' + cur.map(function (orig, pos) {
          return '<div class="order-row"><span class="order-num">' + (pos + 1) + '</span>' +
            '<span class="order-text">' + esc(labels[orig]) + '</span>' +
            '<span class="order-btns">' +
            '<button type="button" class="ord-btn" data-q="' + idx + '" data-up="' + pos + '"' + (pos === 0 ? ' disabled' : '') + ' aria-label="لأعلى">▲</button>' +
            '<button type="button" class="ord-btn" data-q="' + idx + '" data-down="' + pos + '"' + (pos === cur.length - 1 ? ' disabled' : '') + ' aria-label="لأسفل">▼</button>' +
            '</span></div>';
        }).join('') + '</div>';
      } else {
        body = '<div class="fill-input"><input type="text" data-q="' + idx + '" placeholder="' + (L === 'ar' ? 'اكتب الإجابة' : 'Type your answer') + '" value="' + esc(quizState.answers[idx] || '') + '">' +
          (data.hint ? '<span class="chip">' + icon('help') + ' ' + esc(data.hint) + '</span>' : '') + '</div>';
      }
      return '<div class="q-card" data-qi="' + idx + '">' +
        '<div class="q-head"><span class="q-num">' + (idx + 1) + '</span><span class="q-type">' + typeLabel + '</span>' +
        '<span class="q-type" style="margin-inline-start:auto">' + (CATS[q.category] ? CATS[q.category][L] : q.category) + '</span></div>' +
        '<div class="q-text">' + esc(data.question) + '</div>' + body +
        '<div class="q-feedback"></div></div>';
    }).join('');

    $$('.opt', box).forEach(function (b) {
      b.addEventListener('click', function () {
        if (quizState.submitted) return;
        var qi = Number(b.getAttribute('data-q'));
        var a = b.getAttribute('data-a');
        quizState.answers[qi] = a === 'true' ? true : a === 'false' ? false : Number(a);
        renderQuiz();
      });
    });
    $$('.ord-btn', box).forEach(function (b) {
      b.addEventListener('click', function () {
        if (quizState.submitted) return;
        var qi = Number(b.getAttribute('data-q'));
        var item = quizState.list[qi];
        var cur = (quizState.answers[qi] || item.order).slice();
        var pos = b.hasAttribute('data-up') ? Number(b.getAttribute('data-up')) : Number(b.getAttribute('data-down'));
        var to = b.hasAttribute('data-up') ? pos - 1 : pos + 1;
        if (to < 0 || to >= cur.length) return;
        var t = cur[pos]; cur[pos] = cur[to]; cur[to] = t;
        quizState.answers[qi] = cur;
        renderQuiz();
      });
    });
    $$('.fill-input input', box).forEach(function (inp) {
      inp.addEventListener('input', function () {
        quizState.answers[Number(inp.getAttribute('data-q'))] = inp.value;
      });
    });
    if (quizState.submitted) paintQuizResult();
    updateQuizProgress();
  }

  function norm(s) {
    return String(s || '').toLowerCase()
      .replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي')
      .replace(/[\u064B-\u0652]/g, '').replace(/[^\w\u0600-\u06FF ]/g, '').trim();
  }
  function isCorrect(item, ans) {
    var q = item.q;
    if (ans === undefined || ans === null || ans === '') return false;
    if (q.type === 'mcq') return ans === q.ar.correct;
    if (q.type === 'tf') return ans === q.ar.correct;
    if (q.type === 'order') {
      if (!Array.isArray(ans)) return false;
      return ans.every(function (v, i) { return v === i; });
    }
    var accepted = (q[quizState.lang] && q[quizState.lang].answer) ? q[quizState.lang].answer : q.ar.answer;
    return norm(ans) === norm(accepted) || (norm(accepted).indexOf(norm(ans)) !== -1 && norm(ans).length > 2);
  }

  function updateQuizProgress() {
    var answered = quizState.list.filter(function (it, i) {
      var a = quizState.answers[i];
      return a !== undefined && a !== null && a !== '';
    }).length;
    var el = $('#quizAnswered');
    if (el) el.innerHTML = '<b>' + answered + '</b> / ' + quizState.list.length;
    var bar = $('#quizBar');
    if (bar) bar.style.width = (quizState.list.length ? answered / quizState.list.length * 100 : 0) + '%';
  }

  function paintQuizResult() {
    var L = quizState.lang;
    var correct = 0, byCat = {};
    quizState.list.forEach(function (item, i) {
      var ok = isCorrect(item, quizState.answers[i]);
      if (ok) correct++;
      var c = item.q.category;
      if (!byCat[c]) byCat[c] = { ok: 0, total: 0 };
      byCat[c].total++;
      if (ok) byCat[c].ok++;
      var card = $('.q-card[data-qi="' + i + '"]');
      if (!card) return;
      card.classList.toggle('correct', ok);
      card.classList.toggle('wrong', !ok);
      var fb = $('.q-feedback', card);
      if (fb) {
        fb.className = 'q-feedback show ' + (ok ? 'ok' : 'no');
        var d = item.q[L] || item.q.ar;
        var right = '';
        if (item.q.type === 'mcq') right = d.options[item.q.ar.correct];
        else if (item.q.type === 'tf') right = item.q.ar.correct ? (L === 'ar' ? 'صح' : 'True') : (L === 'ar' ? 'خطأ' : 'False');
        else if (item.q.type === 'order') right = d.items.join(' ← ');
        else right = d.answer;
        var ex = d.explain;
        fb.innerHTML = ok
          ? icon('check') + ' إجابة صحيحة' + (ex ? '<div class="fb-explain">' + esc(ex) + '</div>' : '')
          : icon('x') + ' الصح: <b>' + esc(right) + '</b>' + (ex ? '<div class="fb-explain">' + esc(ex) + '</div>' : '');
      }
      if (item.q.type === 'mcq') {
        $$('.opt', card).forEach(function (b) {
          var a = Number(b.getAttribute('data-a'));
          b.disabled = true;
          if (a === item.q.ar.correct) b.classList.add('key');
          else if (a === quizState.answers[i]) b.classList.add('bad');
        });
      }
      if (item.q.type === 'order') {
        $$('.ord-btn', card).forEach(function (b) { b.disabled = true; });
      }
    });

    var pct = Math.round(correct / quizState.list.length * 100);
    var best = store.get(LS.best, 0);
    if (pct > best) { store.set(LS.best, pct); best = pct; }

    var ring = $('#scoreRing');
    if (ring) {
      var r = 34, c2 = 2 * Math.PI * r;
      ring.style.strokeDasharray = c2;
      ring.style.strokeDashoffset = c2 - (c2 * pct / 100);
    }
    $('#scoreNum').textContent = pct + '%';
    $('#scoreFrac').textContent = correct + ' من ' + quizState.list.length + ' صح';
    $('#bestScore').textContent = 'أفضل نتيجة: ' + best + '%';

    var msg = pct >= 85 ? 'ممتاز، المادة معاك.' : pct >= 70 ? 'كويس، باقي تفاصيل صغيرة تراجعها.' : pct >= 50 ? 'نص نص، راجع الأجزاء اللي تحت.' : 'محتاج مراجعة للدروس من الأول.';
    $('#scoreMsg').textContent = msg;

    var weak = [], strong = [];
    Object.keys(byCat).forEach(function (c) {
      var o = byCat[c];
      if (o.ok / o.total >= 0.7) strong.push(c); else weak.push(c);
    });
    var wl = $('#weakList'), sl = $('#strongList');
    if (wl) wl.innerHTML = weak.length ? weak.map(function (c) {
      var cat = CATS[c];
      var links = (cat.lessons || []).map(function (n) {
        return '<a href="#/lesson/' + n + '">الدرس ' + n + '</a>';
      }).join('، ');
      return '<li><b>' + cat[L] + '</b> <span class="review-badge">راجع</span><div class="review-links">' + links + '</div></li>';
    }).join('') : '<li>مفيش حاجة أساسية ناقصة.</li>';
    if (sl) sl.innerHTML = strong.length ? strong.map(function (c) { return '<li>' + CATS[c][L] + '</li>'; }).join('') : '<li>لسه مفيش جزء متمكن منه.</li>';

    $('#quizResult').classList.add('show');
    $('#quizResult').scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function initQuiz() {
    if (!QUIZ.length) return;
    buildQuiz();
    renderQuiz();
    var submit = $('#quizSubmit');
    if (submit) submit.addEventListener('click', function () {
      quizState.submitted = true;
      renderQuiz();
    });
    var again = $('#quizAgain');
    if (again) again.addEventListener('click', function () {
      $('#quizResult').classList.remove('show');
      buildQuiz();
      renderQuiz();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    var toggle = $('#quizLang');
    if (toggle) toggle.addEventListener('click', function () {
      quizState.lang = quizState.lang === 'ar' ? 'en' : 'ar';
      toggle.innerHTML = icon('lang') + ' ' + (quizState.lang === 'ar' ? 'English' : 'العربية');
      $('#quizResult').classList.remove('show');
      quizState.submitted = false;
      renderQuiz();
    });
  }

  /* ---------- المصطلحات ---------- */
  function initGlossary() {
    var items = $$('.gloss-item');
    var input = $('#glossSearch');
    if (input) {
      input.addEventListener('input', function () {
        var q = norm(input.value);
        var shown = 0;
        items.forEach(function (it) {
          var txt = norm(it.textContent);
          var ok = !q || txt.indexOf(q) !== -1;
          it.style.display = ok ? '' : 'none';
          if (ok) shown++;
        });
        var c = $('#glossCount');
        if (c) c.textContent = shown + ' من ' + items.length;
      });
    }
    var c0 = $('#glossCount');
    if (c0) c0.textContent = items.length + ' من ' + items.length;

    /* بطاقات */
    var card = $('#flashCard');
    if (!card) return;
    var data = items.map(function (it) {
      return {
        en: $('.en', it).textContent.trim(),
        ar: $('.ar', it).childNodes[0] ? $('.ar', it).childNodes[0].textContent.trim() : $('.ar', it).textContent.trim(),
        pron: $('.pron', it) ? $('.pron', it).textContent.trim() : ''
      };
    });
    var i = 0, flipped = false, order = shuffle(data.map(function (_, k) { return k; }));
    function paint() {
      var d = data[order[i]];
      card.innerHTML = flipped
        ? '<div class="fc-back">' + esc(d.ar) + '<small>' + esc(d.pron) + '</small></div>'
        : '<div class="fc-en">' + esc(d.en) + '</div><div class="fc-hint">اضغط على الكارت تشوف المعنى</div>';
      var n = $('#flashPos');
      if (n) n.textContent = (i + 1) + ' / ' + data.length;
    }
    card.addEventListener('click', function () { flipped = !flipped; paint(); });
    var prev = $('#flashPrev'), next = $('#flashNext'), sh = $('#flashShuffle');
    if (prev) prev.addEventListener('click', function () { i = (i - 1 + data.length) % data.length; flipped = false; paint(); });
    if (next) next.addEventListener('click', function () { i = (i + 1) % data.length; flipped = false; paint(); });
    if (sh) sh.addEventListener('click', function () { order = shuffle(order); i = 0; flipped = false; paint(); });
    paint();
  }

  /* ---------- FAQ ---------- */
  function initFaq() {
    var input = $('#faqSearch');
    if (!input) return;
    var items = $$('.faq-item');
    input.addEventListener('input', function () {
      var q = norm(input.value);
      var shown = 0;
      items.forEach(function (it) {
        var ok = !q || norm(it.textContent).indexOf(q) !== -1;
        it.style.display = ok ? '' : 'none';
        if (ok) shown++;
      });
      var c = $('#faqCount');
      if (c) c.textContent = shown + ' من ' + items.length;
    });
    var c0 = $('#faqCount');
    if (c0) c0.textContent = items.length + ' سؤال';
  }

  /* ---------- بنك الأسئلة ---------- */
  function initBank() {
    var btns = $$('.filter-btn[data-filter]');
    if (!btns.length) return;
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        btns.forEach(function (x) { x.classList.remove('active'); });
        b.classList.add('active');
        var f = b.getAttribute('data-filter');
        $$('.qa-item').forEach(function (it) {
          it.style.display = (f === 'all' || it.getAttribute('data-kind') === f) ? '' : 'none';
        });
        $$('.qa-group').forEach(function (g) {
          var visible = $$('.qa-item', g).some(function (it) { return it.style.display !== 'none'; });
          g.style.display = visible ? '' : 'none';
        });
      });
    });
  }

  /* ---------- التشغيل ---------- */

  /* ---------- أسئلة نهاية كل درس ---------- */
  var LQ = window.LESSON_QUIZ || {};
  var lqState = {};

  function lqTypeLabel(t) {
    return { mcq: 'اختيار من متعدد', tf: 'صح أو خطأ', fill: 'أكمل' }[t] || '';
  }
  function lqNum(s) {
    return String(s == null ? '' : s)
      .replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 1632); })
      .replace(/[\u06F0-\u06F9]/g, function (d) { return String(d.charCodeAt(0) - 1776); })
      .replace(/[\u066B\u066C\u060C,]/g, '.')
      .replace(/\s+/g, '')
      .replace(/\.+$/, '');
  }
  function lqIsRight(q, ans) {
    if (ans === undefined || ans === null || ans === '') return false;
    if (q.type === 'mcq') return Number(ans) === q.ar.correct;
    if (q.type === 'tf') return ans === q.ar.correct;
    var a = lqNum(ans), b = lqNum(q.ar.answer);
    return a === b || norm(String(ans)) === norm(String(q.ar.answer));
  }
  function lqAnswerText(q) {
    if (q.type === 'mcq') return q.ar.options[q.ar.correct];
    if (q.type === 'tf') return q.ar.correct ? 'صح' : 'خطأ';
    return q.ar.answer;
  }
  function lqCard(q, i, ans) {
    var a = q.ar;
    var answered = ans !== undefined && ans !== null && ans !== '';
    var ok = answered && lqIsRight(q, ans);
    var body = '';
    if (q.type === 'mcq') {
      body = '<div class="opts">' + a.options.map(function (t, oi) {
        var cls = 'opt';
        if (answered) { if (oi === a.correct) cls += ' key'; else if (oi === Number(ans)) cls += ' bad'; }
        return '<button class="' + cls + '" type="button" data-qi="' + i + '" data-a="' + oi + '">' +
          '<span class="mark">' + String.fromCharCode(1571 + oi) + '</span><span>' + esc(t) + '</span></button>';
      }).join('') + '</div>';
    } else if (q.type === 'tf') {
      body = '<div class="tf-row">' + [['true', 'صح'], ['false', 'خطأ']].map(function (p) {
        var val = p[0] === 'true';
        var cls = 'opt';
        if (answered) { if (val === a.correct) cls += ' key'; else if (val === ans) cls += ' bad'; }
        return '<button class="' + cls + '" type="button" data-qi="' + i + '" data-a="' + p[0] + '">' +
          '<span class="mark">' + (answered && val === ans ? '✓' : '') + '</span><span>' + p[1] + '</span></button>';
      }).join('') + '</div>';
    } else {
      body = '<div class="fill-input">' +
        '<input type="text" inputmode="decimal" data-lqi="' + i + '" placeholder="اكتب الإجابة" value="' +
        (answered ? esc(String(ans)) : '') + '"' + (answered ? ' disabled' : '') + '>' +
        (answered ? '' : '<button class="btn sm" type="button" data-lq-check="' + i + '">تحقق</button>') +
        '</div>' + (a.hint ? '<div class="lq-hint"><span class="chip">' + icon('help') + ' ' + esc(a.hint) + '</span></div>' : '');
    }
    var fb = '';
    if (answered) {
      fb = '<div class="lq-fb">' +
        '<div class="lq-line"><span class="badge ' + (ok ? 'badge-correct' : 'badge-wrong') + '">' + (ok ? 'صح' : 'خطأ') + '</span>' +
        (ok ? '' : '<span class="lq-right">الإجابة الصحيحة: <b>' + esc(lqAnswerText(q)) + '</b></span>') + '</div>' +
        (a.explain ? '<div class="lq-expl">' + esc(a.explain) + '</div>' : '') + '</div>';
    }
    return '<div class="q-card' + (answered ? (ok ? ' correct' : ' wrong') : '') + '" data-lqi="' + i + '">' +
      '<div class="q-head"><span class="q-num">' + (i + 1) + '</span><span class="q-type">' + lqTypeLabel(q.type) + '</span></div>' +
      '<div class="q-text">' + esc(a.question) + '</div>' + body + fb + '</div>';
  }
  function lqScore(n, host, qs, st) {
    var el = $('[data-lq-score]', host);
    if (!el) return;
    var answered = 0, correct = 0;
    qs.forEach(function (q, i) {
      var a = st[i];
      if (a !== undefined && a !== null && a !== '') { answered++; if (lqIsRight(q, a)) correct++; }
    });
    el.innerHTML = 'صح <b>' + correct + '</b> من ' + qs.length + ' · جاوبت ' + answered + ' من ' + qs.length;
  }
  function renderLessonQuiz(n) {
    var view = $('.view-lesson[data-lesson="' + n + '"]');
    if (!view) return;
    var art = $('article.lesson-main', view);
    var qs = LQ[n] || LQ[String(n)] || [];
    if (!art || !qs.length) return;
    var host = $('.lesson-quiz', art);
    if (host) { lqScore(n, host, qs, lqState[n] || {}); return; }
    host = document.createElement('section');
    host.className = 'lesson-quiz';
    var title = document.createElement('h2');
    title.className = 'lq-title';
    title.textContent = 'اختبر نفسك في الدرس';
    var lead = document.createElement('p');
    lead.className = 'lq-lead';
    lead.textContent = 'عشرة أسئلة على الدرس ده بالظبط. اختار الإجابة ويظهرلك التصحيح والتفسير على طول.';
    var bar = document.createElement('div');
    bar.className = 'lq-bar';
    bar.innerHTML = '<span class="lq-score" data-lq-score></span><button class="btn ghost sm" type="button" data-lq-reset>أعد المحاولة</button>';
    var list = document.createElement('div');
    list.className = 'lq-list';
    list.setAttribute('data-lq-list', '');
    host.appendChild(title); host.appendChild(lead); host.appendChild(bar); host.appendChild(list);
    art.appendChild(host);

    var st = lqState[n] || (lqState[n] = store.get('irr_lq' + n, {}) || {});
    list.innerHTML = qs.map(function (q, i) { return lqCard(q, i, st[i]); }).join('');
    lqScore(n, host, qs, st);

    function repaint(i) {
      var card = $('[data-lqi="' + i + '"]', list);
      if (card) card.outerHTML = lqCard(qs[i], i, st[i]);
      lqScore(n, host, qs, st);
      store.set('irr_lq' + n, st);
    }
    list.addEventListener('click', function (e) {
      var chk = e.target.closest('[data-lq-check]');
      if (chk) {
        var ci = Number(chk.getAttribute('data-lq-check'));
        var inp = $('input[data-lqi="' + ci + '"]', list);
        var v = inp ? inp.value : '';
        if (!v || !String(v).trim()) { if (inp) inp.focus(); return; }
        st[ci] = v; repaint(ci); return;
      }
      var b = e.target.closest('.opt');
      if (!b) return;
      var qi = Number(b.getAttribute('data-qi'));
      if (st[qi] !== undefined && st[qi] !== null && st[qi] !== '') return;
      var a = b.getAttribute('data-a');
      st[qi] = qs[qi].type === 'tf' ? (a === 'true') : Number(a);
      repaint(qi);
    });
    list.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter') return;
      var inp = e.target.closest('input[data-lqi]');
      if (!inp) return;
      e.preventDefault();
      var ci = Number(inp.getAttribute('data-lqi'));
      if (!inp.value || !String(inp.value).trim()) return;
      st[ci] = inp.value; repaint(ci);
    });
    var reset = $('[data-lq-reset]', host);
    if (reset) reset.addEventListener('click', function () {
      lqState[n] = {};
      st = lqState[n];
      store.set('irr_lq' + n, st);
      list.innerHTML = qs.map(function (q, i) { return lqCard(q, i, st[i]); }).join('');
      lqScore(n, host, qs, st);
    });
  }

  function init() {
    applyTheme();
    applyFontSize();
    applyMotion();
    applyLang();
    paintProgress();

    window.addEventListener('hashchange', route);
    route();

    window.addEventListener('scroll', updateReadBar, { passive: true });
    window.addEventListener('resize', updateReadBar);

    var menu = $('#menuBtn');
    if (menu) menu.addEventListener('click', openNav);
    var ov = $('#navOverlay');
    if (ov) ov.addEventListener('click', closeNav);
    var sc = $('#sidebarClose');
    if (sc) sc.addEventListener('click', closeNav);

    var sBtn = $('#settingsBtn');
    if (sBtn) sBtn.addEventListener('click', openSheet);
    var sClose = $('#sheetClose');
    if (sClose) sClose.addEventListener('click', closeSheet);
    var sBack = $('#sheetBack');
    if (sBack) sBack.addEventListener('click', closeSheet);

    $$('.seg').forEach(function (seg) {
      var key = seg.getAttribute('data-seg');
      seg.addEventListener('click', function (e) {
        var b = e.target.closest('button');
        if (!b) return;
        var v = b.getAttribute('data-val');
        if (key === 'theme') { store.set(LS.theme, v); applyTheme(); }
        if (key === 'fs') { store.set(LS.fs, v); applyFontSize(); }
        if (key === 'motion') { store.set(LS.motion, v === 'on'); applyMotion(); }
      });
    });

    $$('[data-lang-toggle]').forEach(function (langBtn) {
      langBtn.addEventListener('click', function () {
        store.set(LS.lang, !store.get(LS.lang, true));
        applyLang();
      });
    });

    $$('[data-complete]').forEach(function (doneBtn) { doneBtn.addEventListener('click', function () {
      var r = parseHash();
      if (r.route !== 'lesson') return;
      var n = Number(r.param);
      setDone(n, !isDone(n));
      showLesson(n);
      });
    });

    var st = $('#searchTrigger');
    if (st) st.addEventListener('click', openPalette);
    var pb = $('#paletteBack');
    if (pb) pb.addEventListener('click', function (e) { if (e.target === pb) closePalette(); });
    var pi = $('#paletteInput');
    if (pi) pi.addEventListener('input', function () { renderPalette(pi.value); });

    document.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openPalette(); }
      else if (e.key === '/' && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') { e.preventDefault(); openPalette(); }
      else if (e.key === 'Escape') { closePalette(); closeSheet(); closeNav(); }
    });

    initCalc();
    initQuiz();
    initGlossary();
    initFaq();
    initBank();


    /* ---------- العمل بدون إنترنت ---------- */
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', function () {
        navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(function () {});
      });
    }

    /* تحديث المظهر التلقائي كل دقيقة */
    setInterval(function () {
      if (store.get(LS.theme, 'auto') === 'auto') applyTheme();
    }, 60000);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
