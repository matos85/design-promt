/* ============================================================
   ОРБИТА+ — runtime
   Без библиотек. Всё, что ниже, доказывает продукт, а не украшает.
   ============================================================ */
(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. sticky header ---------- */
  var header = document.getElementById('header');
  var stickyCta = document.getElementById('sticky-cta');
  var hero = document.querySelector('.hero');

  function onScroll() {
    var y = window.scrollY || 0;
    if (header) header.classList.toggle('is-stuck', y > 24);
    if (stickyCta && hero) {
      // липкий CTA появляется после первого экрана — большой палец, одна рука
      var past = y > hero.offsetHeight - 120;
      stickyCta.classList.toggle('is-on', past);
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- 2. мобильное меню: focus trap + Escape ---------- */
  var burger = document.getElementById('burger');
  var overlay = document.getElementById('nav-overlay');
  var lastFocus = null;

  function focusables(scope) {
    return Array.prototype.slice.call(
      scope.querySelectorAll('a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])')
    ).filter(function (el) { return el.offsetParent !== null; });
  }

  function openMenu() {
    if (!overlay || !burger) return;
    lastFocus = document.activeElement;
    overlay.hidden = false;
    overlay.classList.add('is-open');
    burger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    var f = focusables(overlay);
    if (f.length) f[0].focus();
  }

  function closeMenu() {
    if (!overlay || !burger) return;
    overlay.classList.remove('is-open');
    overlay.hidden = true;
    burger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }

  if (burger) {
    burger.addEventListener('click', function () {
      if (overlay.classList.contains('is-open')) closeMenu(); else openMenu();
    });
  }
  if (overlay) {
    overlay.addEventListener('click', function (e) {
      if (e.target.closest('a')) closeMenu();
    });
    document.addEventListener('keydown', function (e) {
      if (!overlay.classList.contains('is-open')) return;
      if (e.key === 'Escape') { e.preventDefault(); closeMenu(); return; }
      if (e.key !== 'Tab') return;
      var f = focusables(overlay);
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  }

  /* ---------- 3. reveal-on-scroll ---------- */
  var revealables = document.querySelectorAll('.reveal');
  if (revealables.length) {
    if (reduced || !('IntersectionObserver' in window)) {
      revealables.forEach(function (el) { el.classList.add('is-in'); });
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
        });
      }, { threshold: 0.18 });
      revealables.forEach(function (el) { io.observe(el); });
    }
  }

  /* ---------- 4. сигнатурное движение: скролл перебирает кадры фильма ----------
     Кадр проявляется (пиксельная вспышка + проявка снимка), монтаж 1:1 с оффером
     «смотреть»: каждый кадр = один шаг подписки. */
  var frames = Array.prototype.slice.call(document.querySelectorAll('#frames .frame'));
  var steps = Array.prototype.slice.call(document.querySelectorAll('#steps .step'));
  var frameNo = document.getElementById('frame-no');
  var viewport = document.getElementById('frames');

  function setStep(i) {
    if (!frames.length) return;
    i = Math.max(0, Math.min(frames.length - 1, i));
    frames.forEach(function (f, n) { f.classList.toggle('is-on', n === i); });
    steps.forEach(function (s, n) { s.classList.toggle('is-active', n === i); });
    if (frameNo) frameNo.textContent = ('0' + (i + 1)).slice(-2) + ' / 0' + frames.length;
  }

  if (viewport && frames.length && steps.length) {
    if (reduced) {
      setStep(0);
    } else {
      var ticking = false;
      function update() {
        var r = viewport.getBoundingClientRect();
        var vh = window.innerHeight;
        // прогресс кадра по позиции вьюпорта: 0 -> верх, 1 -> низ
        var p = (vh * 0.85 - r.top) / Math.max(1, r.height + vh * 0.35);
        p = Math.max(0, Math.min(0.999, p));
        setStep(Math.floor(p * frames.length));
        ticking = false;
      }
      window.addEventListener('scroll', function () {
        if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
      }, { passive: true });
      window.addEventListener('resize', update);
      update();
    }
  }

  /* ---------- 5. форма триала: aria-invalid, error/success ---------- */
  var form = document.getElementById('lead-form');
  if (form) {
    var email = document.getElementById('email');
    var consent = document.getElementById('consent');
    var emailErr = document.getElementById('email-error');
    var consentErr = document.getElementById('consent-error');
    var success = document.getElementById('form-success');
    var successMail = document.getElementById('success-mail');

    function setError(field, errEl, message) {
      if (message) {
        field.setAttribute('aria-invalid', 'true');
        errEl.textContent = message;
      } else {
        field.removeAttribute('aria-invalid');
        errEl.textContent = '';
      }
    }

    function validate() {
      var ok = true;
      var v = (email.value || '').trim();
      if (!v) { setError(email, emailErr, 'Введите email — на него придёт ссылка для входа.'); ok = false; }
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) { setError(email, emailErr, 'Проверьте email: кажется, в адресе опечатка.'); ok = false; }
      else setError(email, emailErr, '');
      if (!consent.checked) { setError(consent, consentErr, 'Без согласия мы не сможем активировать триал.'); ok = false; }
      else setError(consent, consentErr, '');
      return ok;
    }

    email.addEventListener('blur', validate);
    consent.addEventListener('change', validate);

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validate()) {
        var bad = form.querySelector('[aria-invalid="true"]');
        if (bad) bad.focus();
        return;
      }
      var btn = form.querySelector('button[type="submit"]');
      btn.disabled = true;
      btn.textContent = 'Активируем…';
      // ASSUMPTION: реальная отправка — на бэкенд; здесь имитация ответа
      setTimeout(function () {
        btn.disabled = false;
        btn.textContent = 'Начать бесплатно';
        success.classList.add('is-on');
        if (successMail) successMail.textContent = (email.value || '').trim();
        form.querySelector('.lead-form__row').setAttribute('hidden', 'hidden');
        success.focus && success.focus();
      }, 700);
    });
  }

  /* ---------- 6. год в подвале ---------- */
  var y = document.querySelector('[data-year]');
  if (y) y.textContent = new Date().getFullYear();
})();
