/* منصة الري والصرف — تصحيح تدريب الفاينل (أزرار خيارات تحت كل سؤال) */
(function () {
  'use strict';
  var KEY = 'irr_final_grid_v2';
  function rows() {
    return Array.prototype.slice.call(document.querySelectorAll('[data-fq-row]'));
  }
  function load() {
    try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; }
  }
  function save(o) {
    try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {}
  }
  function field(row) { return row.querySelector('[data-fq-input]'); }
  function cell(row) { return row.querySelector('[data-fq-cell]'); }
  function picks(row) {
    return Array.prototype.slice.call(row.querySelectorAll('[data-fq-pick]'));
  }
  function num(v) {
    var s = String(v).replace(/[٫,]/g, '.').replace(/\s/g, '');
    var f = parseFloat(s);
    return isNaN(f) ? null : f;
  }
  function valueOf(row) {
    if (row.getAttribute('data-type') === 'num') {
      var f = field(row);
      return f ? f.value : '';
    }
    return row.getAttribute('data-pick') || '';
  }
  function labelFor(row, val) {
    if (row.getAttribute('data-type') === 'num') return val;
    if (val === 'true') return 'صح';
    if (val === 'false') return 'خطأ';
    return { a: 'أ', b: 'ب', c: 'ج', d: 'د' }[val] || val;
  }
  function isRight(row, val) {
    if (val === '' || val === null || typeof val === 'undefined') return null;
    var ans = row.getAttribute('data-ans');
    if (row.getAttribute('data-type') === 'num') {
      var a = num(val), b = num(ans);
      if (a === null || b === null) return false;
      var tol = parseFloat(row.getAttribute('data-tol') || '1') / 100;
      return Math.abs(a - b) <= Math.abs(b) * tol + 1e-9;
    }
    return String(val) === String(ans);
  }
  function markButtons(row, ok) {
    var ans = row.getAttribute('data-ans');
    var pick = row.getAttribute('data-pick');
    picks(row).forEach(function (b) {
      b.classList.remove('sel', 'right', 'wrong');
      var v = b.getAttribute('data-fq-pick');
      if (v === pick) b.classList.add('sel');
      if (ok !== null) {
        if (v === ans) b.classList.add('right');
        else if (v === pick) b.classList.add('wrong');
      }
    });
  }
  function paint(row) {
    var c = cell(row);
    if (!c) return null;
    row.classList.remove('fq-ok', 'fq-bad');
    var val = valueOf(row);
    var ok = isRight(row, val);
    markButtons(row, ok);
    if (ok === null) { c.textContent = ''; return null; }
    if (ok) {
      row.classList.add('fq-ok');
      c.textContent = '✓ صح';
    } else {
      row.classList.add('fq-bad');
      c.innerHTML = '✗ الصح: <b>' + labelFor(row, row.getAttribute('data-ans')) + '</b>';
    }
    return ok;
  }
  function tally() {
    var done = 0, right = 0, topics = {};
    rows().forEach(function (r) {
      var ok = isRight(r, valueOf(r));
      var topic = r.getAttribute('data-topic') || 'عام';
      if (!topics[topic]) topics[topic] = { right: 0, total: 0, lesson: r.getAttribute('data-lesson') };
      if (ok === null) return;
      done++;
      topics[topic].total++;
      if (ok) { right++; topics[topic].right++; }
    });
    return { done: done, right: right, total: rows().length, topics: topics };
  }
  function live() {
    var t = tally();
    var el = document.querySelector('[data-fq-live]');
    if (el) el.textContent = t.done + ' من ' + t.total + ' مجاوب';
  }
  function result() {
    var box = document.querySelector('[data-fq-result]');
    if (!box) return;
    var t = tally();
    var pct = t.done ? Math.round(t.right / t.done * 100) : 0;
    var weak = Object.keys(t.topics).filter(function (k) {
      var x = t.topics[k];
      return x.total > 0 && x.right / x.total < 0.7;
    });
    var msg = pct >= 85 ? 'ممتاز — جاهز للفاينل' : pct >= 70 ? 'كويس، بس فيه نقط محتاجة مراجعة' : 'محتاج تراجع الدروس اللي تحت تاني';
    var html = '<h4>نتيجتك</h4>';
    if (!t.done) {
      html += '<div class="fq-score">لسه ما جاوبتش</div><p style="margin:.4rem 0 0">دوس على الخيار اللي تختاره تحت أي سؤال، والتصحيح بيظهر تحته على طول.</p>';
    } else if (t.done < t.total) {
      html += '<div class="fq-score">صح ' + t.right + ' من ' + t.done + ' جاوبتهم · ' + pct + '%</div>' +
        '<p style="margin:.4rem 0 0">' + msg + ' · لسه فيه ' + (t.total - t.done) + ' سؤال من ' + t.total + ' مش مجاوب</p>';
    } else {
      html += '<div class="fq-score">' + t.right + ' من ' + t.total + ' · ' + pct + '%</div>' +
        '<p style="margin:.4rem 0 0">' + msg + '</p>';
    }
    if (weak.length) {
      html += '<div class="fq-weak"><b>نقط الضعف:</b><ul>';
      weak.forEach(function (k) {
        var x = t.topics[k];
        html += '<li>' + k + ' — ' + x.right + ' من ' + x.total +
          (x.lesson ? ' · <a href="#/lesson/' + x.lesson + '">راجع الدرس ' + x.lesson + '</a>' : '') + '</li>';
      });
      html += '</ul></div>';
    } else {
      html += '<p style="margin:.4rem 0 0"><b>مفيش نقط ضعف تحت 70% في اللي جاوبته.</b></p>';
    }
    box.innerHTML = html;
    box.hidden = false;
  }
  function restore() {
    var saved = load();
    rows().forEach(function (r, i) {
      var v = saved[i];
      if (!v) return;
      if (r.getAttribute('data-type') === 'num') {
        var f = field(r);
        if (f) f.value = v;
      } else {
        r.setAttribute('data-pick', v);
      }
      paint(r);
    });
    live();
  }
  document.addEventListener('click', function (e) {
    var pick = e.target.closest ? e.target.closest('[data-fq-pick]') : null;
    if (pick) {
      var row = pick.closest('[data-fq-row]');
      if (!row) return;
      row.setAttribute('data-pick', pick.getAttribute('data-fq-pick'));
      paint(row);
      var saved = load();
      saved[rows().indexOf(row)] = row.getAttribute('data-pick');
      save(saved);
      live();
      return;
    }
    if (e.target.closest && e.target.closest('[data-fq-check]')) {
      rows().forEach(paint);
      result();
      var box = document.querySelector('[data-fq-result]');
      if (box && box.scrollIntoView) box.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    if (e.target.closest && e.target.closest('[data-fq-reset]')) {
      rows().forEach(function (r) {
        r.removeAttribute('data-pick');
        var f = field(r);
        if (f) f.value = '';
        var c = cell(r);
        if (c) c.textContent = '';
        r.classList.remove('fq-ok', 'fq-bad');
        picks(r).forEach(function (b) { b.classList.remove('sel', 'right', 'wrong'); });
      });
      save({});
      var box2 = document.querySelector('[data-fq-result]');
      if (box2) { box2.hidden = true; box2.innerHTML = ''; }
      live();
    }
  });
  document.addEventListener('change', function (e) {
    var f = e.target.closest ? e.target.closest('[data-fq-input]') : null;
    if (!f) return;
    var row = f.closest('[data-fq-row]');
    if (!row) return;
    paint(row);
    var saved = load();
    var i = rows().indexOf(row);
    if (f.value) saved[i] = f.value; else delete saved[i];
    save(saved);
    live();
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', restore);
  else restore();
})();
