/* BwB template sites - shared page script. Loaded with `defer` from every page.
   It lives in a file, not inline, so each page's Content-Security-Policy can say
   script-src 'self' with no 'unsafe-inline'. */
(function () {
  'use strict';

  /* Mobile menu toggle */
  var t = document.querySelector('.nav-toggle'), n = document.getElementById('site-nav');
  if (!t || !n) return;
  t.addEventListener('click', function () {
    var open = t.getAttribute('aria-expanded') === 'true';
    t.setAttribute('aria-expanded', String(!open));
    n.classList.toggle('is-open', !open);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && t.getAttribute('aria-expanded') === 'true') {
      t.setAttribute('aria-expanded', 'false'); n.classList.remove('is-open'); t.focus();
    }
  });
})();

/* Money-action events (Gate 2 item 10). They are sent only when the page loaded GoatCounter
   (shared/count.js, which merge.py adds when the client has a goatcounter_code); without it
   every line below does nothing. The event names are listed in each template's FILL-MAP.md:
     call            - any tel: link
     <data-track>    - a link carrying data-track="name"
     <form>-start    - first focus inside a form carrying data-track-form="name"
     <form>-request  - that form submitted */
(function () {
  'use strict';
  function send(name) {
    var gc = window.goatcounter;
    if (gc && typeof gc.count === 'function') gc.count({ path: name, title: name, event: true });
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a[href^="tel:"], [data-track]') : null;
    if (a) send(a.getAttribute('data-track') || 'call');
  });
  Array.prototype.forEach.call(document.querySelectorAll('form[data-track-form]'), function (f) {
    var name = f.getAttribute('data-track-form'), started = false;
    f.addEventListener('focusin', function () {
      if (!started) { started = true; send(name + '-start'); }
    });
    f.addEventListener('submit', function () { send(name + '-request'); });
  });
})();

/* Menu fit (2026-12-24). A header built as one row (T1, T3) shows its full menu only while name,
   menu and buttons really fit on that row; otherwise html.nav-compact switches it to the phone
   menu button. Measured, not a breakpoint: the width needed depends on the client's name, the
   extra page's label and whether the web font loaded. Does nothing where the template already
   shows the button, or lays its header out in two rows by design (T2, T4: a grid).

   Header size cap (Gate 2 item 5). Below 48rem the header pins only while it is no taller than a
   quarter of the screen (html.pin-header). From 48rem up the templates pin it by their own CSS,
   so there the same test works the other way: html.header-unpin lets it scroll away when it
   would take more than a quarter (phone landscape, large text). See the PHONE HEADER block in
   tokens.css for why. --pin-h carries the header height for scroll-padding-top. */
(function () {
  'use strict';
  var h = document.querySelector('.site-header');
  if (!h || !window.matchMedia) return;
  var root = document.documentElement, phone = window.matchMedia('(max-width: 47.99rem)');
  var bar = h.querySelector('.header-bar'), btn = h.querySelector('.nav-toggle'), nav = document.getElementById('site-nav');
  function fitMenu() {
    if (!bar || !btn || !nav) return;
    root.classList.remove('nav-compact');
    if (getComputedStyle(bar).display === 'grid' || getComputedStyle(btn).display !== 'none') return;
    bar.style.flexWrap = 'wrap'; /* let it wrap for the measurement: that is the test */
    var first = bar.firstElementChild.getBoundingClientRect(), wraps = bar.scrollWidth > bar.clientWidth;
    Array.prototype.forEach.call(bar.children, function (el) {
      var r = el.getBoundingClientRect();
      if (r.width && r.top >= first.bottom - 1) wraps = true;
    });
    bar.style.flexWrap = '';
    if (wraps) { root.classList.add('nav-compact'); return; }
    btn.setAttribute('aria-expanded', 'false'); nav.classList.remove('is-open');
  }
  function fit() {
    fitMenu();
    var hh = h.offsetHeight, small = hh > 0 && hh <= window.innerHeight * 0.25;
    root.style.setProperty('--pin-h', hh + 'px');
    root.classList.remove('header-unpin');
    if (phone.matches) { root.classList.toggle('pin-header', small); return; }
    root.classList.remove('pin-header');
    /* only a header the page itself pins is capped (t3 home floats its header, t2 never pins) */
    if (!small && getComputedStyle(h).position === 'sticky') root.classList.add('header-unpin');
  }
  fit();
  window.addEventListener('resize', fit);
  if (phone.addEventListener) phone.addEventListener('change', fit);
  if (window.ResizeObserver) new ResizeObserver(fit).observe(h);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
})();
