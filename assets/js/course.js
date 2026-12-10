/* =========================================================
   المنصة: حفظ التقدم + تصحيح التمارين تلقائيا
   يعمل بلا خادم: كل شيء في متصفح المتعلم (localStorage)
   ========================================================= */
(function () {
  'use strict';

  var KEY = 'daf:progress';

  function read() {
    try {
      var raw = localStorage.getItem(KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) { return {}; }
  }

  function write(data) {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {}
  }

  function markLesson(id, payload) {
    var d = read();
    d[id] = payload;
    write(d);
    return d;
  }

  /* أرقام عربية أو فارسية إلى لاتينية */
  function toLatin(s) {
    return String(s).replace(/[\u0660-\u0669]/g, function (c) {
      return String.fromCharCode(c.charCodeAt(0) - 0x0660 + 48);
    }).replace(/[\u06F0-\u06F9]/g, function (c) {
      return String.fromCharCode(c.charCodeAt(0) - 0x06F0 + 48);
    }).replace(/[،,\s]/g, function (c) { return c === '،' ? '.' : (c === ',' ? '.' : ''); });
  }

  /* ------------------------- صفحة الدرس ------------------------- */
  var lessonRoot = document.querySelector('[data-lesson]');
  if (lessonRoot) {
    var lessonId = lessonRoot.getAttribute('data-lesson');
    var courseId = lessonRoot.getAttribute('data-course');
    var exs = Array.prototype.slice.call(document.querySelectorAll('.ex'));
    var scoreEl = document.querySelector('.ex-score');
    var checkBtn = document.querySelector('.ex-check');
    var doneBtn = document.querySelector('.ex-done');
    var donePanel = document.querySelector('.done-panel');

    function showDone() {
      if (donePanel) { donePanel.classList.add('is-visible'); }
      if (doneBtn) {
        doneBtn.textContent = 'تم إتمام هذا الدرس';
        doneBtn.disabled = true;
        doneBtn.classList.add('is-done');
      }
    }

    function check() {
      var correct = 0, answered = 0;
      exs.forEach(function (ex) {
        var type = ex.getAttribute('data-type');
        var target = parseFloat(ex.getAttribute('data-a'));
        var tol = parseFloat(ex.getAttribute('data-tol') || '0');
        var fb = ex.querySelector('.ex-fb');
        var ok = false, has = false;

        if (type === 'choice') {
          var sel = ex.querySelector('input[type="radio"]:checked');
          if (sel) { has = true; ok = parseInt(sel.value, 10) === target; }
        } else {
          var inp = ex.querySelector('input');
          var raw = toLatin(inp ? inp.value : '');
          if (raw !== '' && !isNaN(parseFloat(raw))) {
            has = true;
            ok = Math.abs(parseFloat(raw) - target) <= tol;
          }
        }

        if (has) { answered++; }
        if (ok) { correct++; }

        if (fb) {
          fb.className = 'ex-fb ' + (ok ? 'ok' : 'no');
          fb.textContent = '';
          var head = document.createElement('b');
          var why = document.createElement('span');
          why.textContent = ex.getAttribute('data-why') || '';
          if (!has) {
            head.textContent = 'لم تجب بعد';
            fb.className = 'ex-fb no';
            why.textContent = 'أجب على السؤال ثم أعد التحقق. ' + (ex.getAttribute('data-why') || '');
          } else if (ok) {
            head.textContent = 'صحيح';
          } else {
            head.textContent = 'غير صحيح';
          }
          fb.appendChild(head);
          fb.appendChild(why);
        }
      });

      var pct = exs.length ? Math.round((correct / exs.length) * 100) : 0;
      var passed = pct >= 70;

      if (scoreEl) {
        scoreEl.textContent = 'أجبت صحيحا على ' + correct + ' من ' + exs.length + ' (' + pct + '%)' +
          (passed ? ' — اجتزت التمارين.' : ' — تحتاج 70% لاجتياز التمارين. أعد المحاولة.');
        scoreEl.style.color = passed ? 'var(--green-700)' : 'var(--danger)';
      }

      if (passed) {
        var prev = read()[lessonId] || {};
        markLesson(lessonId, { done: true, score: correct, total: exs.length });
        if (doneBtn && !prev.done) {
          doneBtn.disabled = false;
        }
      }
    }

    if (checkBtn) { checkBtn.addEventListener('click', check); }

    if (doneBtn) {
      doneBtn.addEventListener('click', function () {
        markLesson(lessonId, { done: true, score: null, total: exs.length });
        showDone();
      });
    }

    var saved = read()[lessonId];
    if (saved && saved.done) {
      showDone();
      if (scoreEl && saved.score != null) {
        scoreEl.textContent = 'أجبت سابقا صحيحا على ' + saved.score + ' من ' + saved.total + '.';
      }
    }
    void courseId;
  }

  /* ------------------------ صفحة المستوى ------------------------ */
  var courseRoot = document.querySelector('[data-course-page]');
  if (courseRoot) {
    var cid = courseRoot.getAttribute('data-course-page');
    var data = read();
    var items = Array.prototype.slice.call(document.querySelectorAll('.syllabus li[data-lesson]'));
    var done = 0;

    items.forEach(function (li) {
      var id = li.getAttribute('data-lesson');
      if (data[id] && data[id].done) {
        done++;
        li.classList.add('is-done');
        var st = li.querySelector('.syl-state');
        if (st) { st.textContent = 'أُنجز'; st.style.color = 'var(--green-600)'; st.style.fontWeight = '700'; }
        var mark = document.createElement('span');
        mark.setAttribute('aria-hidden', 'true');
        mark.textContent = '✓';
        mark.style.cssText = 'color:var(--green-600);font-weight:700;margin-inline-start:6px';
        var t = li.querySelector('.syl-t');
        if (t) { t.appendChild(mark); }
      }
    });

    var total = items.length;
    var fill = document.querySelector('.pg-fill');
    var label = document.querySelector('.pg-count');
    if (fill && total) { fill.style.width = Math.round((done / total) * 100) + '%'; }
    if (label) { label.textContent = done + ' من ' + total; }

    var fin = document.querySelector('.course-done');
    if (fin && total && done === total) { fin.classList.add('is-visible'); }
    void cid;
  }
})();

/* ---------- وسائط ناقصة: الصوت أو الفيديو لا يكسر الصفحة ---------- */
(function () {
  'use strict';
  var cards = document.querySelectorAll('.media-card[data-media]');
  Array.prototype.forEach.call(cards, function (card) {
    var el = card.querySelector('audio, video');
    if (!el) { return; }
    var fail = function () { card.classList.add('is-missing'); };
    el.addEventListener('error', fail);
    el.addEventListener('stalled', function () {
      if (el.networkState === 3) { fail(); }
    });
    if (el.error) { fail(); }
    el.addEventListener('loadedmetadata', function () {
      card.classList.remove('is-missing');
    });
  });
})();
