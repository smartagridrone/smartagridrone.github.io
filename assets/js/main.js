/* =========================================================
   أكاديمية الدرون الفلاحي — سكربت الواجهة
   قائمة الجوال + إرسال النماذج عبر واتساب
   ========================================================= */
(function () {
  'use strict';

  var WA_NUMBER = '212666068792';

  /* ---------- قائمة الجوال ---------- */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');

  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'إغلاق القائمة' : 'فتح القائمة');
    });

    nav.addEventListener('click', function (e) {
      if (e.target.closest('a') && nav.classList.contains('is-open')) {
        nav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        nav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.focus();
      }
    });

    var wide = window.matchMedia('(min-width: 900px)');
    var onChange = function (m) {
      if (m.matches) {
        nav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    };
    if (wide.addEventListener) { wide.addEventListener('change', onChange); }
    else if (wide.addListener) { wide.addListener(onChange); }
  }

  /* ---------- النماذج: تحويل الإدخال إلى رسالة واتساب ---------- */
  var forms = document.querySelectorAll('form[data-wa-form]');

  Array.prototype.forEach.call(forms, function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var title = form.getAttribute('data-wa-title') || 'طلب';
      var lines = [title, ''];

      Array.prototype.forEach.call(form.elements, function (el) {
        if (!el.name) { return; }

        var label = el.getAttribute('data-label') || el.name;
        var value = '';

        if (el.type === 'radio') {
          if (el.checked) { value = el.getAttribute('data-value') || el.value; }
        } else if (el.type === 'checkbox') {
          if (!el.checked) { return; }
          value = el.getAttribute('data-value') || 'نعم';
        } else {
          value = (el.value || '').trim();
        }

        if (value !== '') { lines.push(label + ': ' + value); }
      });

      lines.push('');
      lines.push('— أُرسل من موقع أكاديمية الدرون الفلاحي');

      var text = lines.join('\n');
      var url = 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(text);

      var status = form.querySelector('.form-status');
      if (status) {
        var note = status.querySelector('.form-status-text');
        var box = status.querySelector('pre');
        if (note) {
          note.textContent = 'فتحنا لك واتساب برسالة جاهزة. إن لم يفتح، انسخ النص أدناه وأرسله إلى الرقم ' +
            '+212 666 068 792.';
        }
        if (box) { box.textContent = text; }
        status.classList.add('is-visible');
      }

      window.open(url, '_blank', 'noopener');
    });
  });

  /* ---------- سنة التذييل ---------- */
  var yearEls = document.querySelectorAll('[data-year]');
  var y = String(new Date().getFullYear());
  Array.prototype.forEach.call(yearEls, function (el) { el.textContent = y; });
})();
