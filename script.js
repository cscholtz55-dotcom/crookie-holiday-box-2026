(function () {
  'use strict';
  var doc = document.documentElement;
  doc.classList.add('js');
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function revealHeading(h) {
    if (h.classList.contains('is-in')) return;
    var words = h.querySelectorAll('.w');
    words.forEach(function (w, i) { w.style.transitionDelay = (i * 0.08).toFixed(2) + 's'; });
    h.classList.add('is-in');
    setTimeout(function () { h.classList.add('is-done'); }, 850 + 80 * Math.max(0, words.length - 1));
  }
  var headings = [].slice.call(document.querySelectorAll('[data-reveal]'));
  var eyebrows = [].slice.call(document.querySelectorAll('.eyebrow'));
  var heroEl = document.querySelector('.hero');

  if (reduced || !('IntersectionObserver' in window)) {
    headings.forEach(function (h) { h.classList.add('is-in', 'is-done'); });
    heroEl.classList.add('is-in', 'is-in-late');
    eyebrows.forEach(function (e) { e.classList.add('is-in'); });
  } else {
    var ioH = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting || en.boundingClientRect.top < 0) { revealHeading(en.target); ioH.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -32% 0px', threshold: 0 });
    var ioE = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting || en.boundingClientRect.top < 0) { en.target.classList.add('is-in'); ioE.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -30% 0px', threshold: 0 });
    headings.forEach(function (h) { if (!h.hasAttribute('data-onload')) ioH.observe(h); });
    eyebrows.forEach(function (e) { ioE.observe(e); });
    var heroH = document.querySelector('[data-onload]');
    var startHero = function () {
      revealHeading(heroH);
      heroEl.classList.add('is-in');
      setTimeout(function () { heroEl.classList.add('is-in-late'); }, 250);
    };
    var onDCL = function () {
      setTimeout(function () {
        var fr = (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve();
        var done = false, go = function () { if (!done) { done = true; startHero(); } };
        fr.then(go); setTimeout(go, 300);
      }, 300);
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', onDCL); else onDCL();
  }

  var header = document.getElementById('site-header');
  var lastY = window.scrollY, ticking = false;
  function onScrollHeader() {
    var y = window.scrollY;
    if (y > lastY && y > header.offsetHeight) header.classList.add('is-hidden');
    else if (y < lastY) header.classList.remove('is-hidden');
    lastY = y;
  }
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { ticking = false; onScrollHeader(); });
  }, { passive: true });
  header.addEventListener('focusin', function () { header.classList.remove('is-hidden'); });

  var banner = document.querySelector('.banner');
  document.querySelector('.banner-close').addEventListener('click', function () { banner.classList.add('is-closed'); });

  var title = document.getElementById('story-title');
  var storyOpen = document.querySelector('.story-open');
  var desktopMQ = window.matchMedia('(min-width: 992px)');
  function layoutStory() {
    if (!desktopMQ.matches) return;
    var tw = title.getBoundingClientRect().width;
    if (tw) storyOpen.style.setProperty('--founder-x', Math.round(tw * 0.662) + 'px');
  }
  window.addEventListener('resize', layoutStory);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layoutStory);
  layoutStory();

  var cutouts = [].slice.call(document.querySelectorAll('.cutout'));
  if (!reduced && cutouts.length) {
    var cState = cutouts.map(function () { return { y: null, popT: null }; });
    var easeOut = function (x) { return 1 - Math.pow(1 - x, 3); };
    var lastT = performance.now();
    var tickCut = function (now) {
      var dt = Math.min(0.1, (now - lastT) / 1000); lastT = now;
      var k = 1 - Math.exp(-dt / 0.3);
      var vh = window.innerHeight;
      cutouts.forEach(function (c, i) {
        var ow = c.offsetWidth, oh = c.offsetHeight;
        if (!ow && !oh) return;
        var rr = c.getBoundingClientRect();
        var cy = rr.top + rr.height / 2 - (cState[i].y || 0);
        var top = cy - oh / 2;
        var st = cState[i];
        if (st.popT === null && top < vh * 0.6 && top + oh > 0) { st.popT = now; c.classList.add('is-popped'); }
        var sc = st.popT === null ? 0 : easeOut(Math.min(1, (now - st.popT) / 600));
        var t = Math.min(1, Math.max(0, (vh - top) / (vh + oh)));
        var target = 56 - 112 * t;
        st.y = st.y === null ? target : st.y + (target - st.y) * k;
        c.style.transform = 'translateY(' + st.y.toFixed(2) + 'px) scale(' + sc.toFixed(3) + ')';
      });
      requestAnimationFrame(tickCut);
    };
    requestAnimationFrame(tickCut);
  } else {
    cutouts.forEach(function (c) { c.classList.add('is-popped'); c.style.transform = 'none'; });
  }

  var phoneMQ = window.matchMedia('(max-width: 767px)');
  var fitHeads = [].slice.call(document.querySelectorAll('[data-fit-phone]'));
  function fitHeadings() {
    fitHeads.forEach(function (h) {
      h.style.fontSize = '';
      if (!phoneMQ.matches) return;
      var box = h.closest('.container') || h.parentElement, cs = getComputedStyle(box);
      var avail = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      var size = parseFloat(getComputedStyle(h).fontSize);
      var phrases = h.querySelectorAll('.ph');
      var widest = function () { var m = 0; phrases.forEach(function (p) { m = Math.max(m, p.getBoundingClientRect().width); }); return m; };
      while (widest() > avail && size > 22) { size -= 0.5; h.style.fontSize = size + 'px'; }
    });
  }
  fitHeadings();
  window.addEventListener('resize', fitHeadings);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitHeadings);

  function setMarqueeSpeed() {
    document.querySelectorAll('.mq-track').forEach(function (t) {
      var half = t.scrollWidth / 2;
      if (half) t.style.animationDuration = (half / 23).toFixed(1) + 's';
    });
  }
  setMarqueeSpeed();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(setMarqueeSpeed);
  window.addEventListener('resize', setMarqueeSpeed);

  document.querySelectorAll('.faq-q').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item = btn.parentElement, ans = item.querySelector('.faq-a');
      var open = !item.classList.contains('is-open');
      var from = item.offsetHeight;
      if (open) ans.hidden = false;
      item.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
      var to = open ? item.scrollHeight : btn.offsetHeight;
      if (reduced) { if (!open) ans.hidden = true; return; }
      item.style.transition = 'none';
      item.style.height = from + 'px';
      void item.offsetHeight;
      item.style.transition = '';
      item.classList.toggle('is-closing', !open);
      item.style.height = to + 'px';
      clearTimeout(item._faqT);
      item._faqT = setTimeout(function () {
        item.style.height = '';
        item.classList.remove('is-closing');
        if (!open) ans.hidden = true;
      }, open ? 670 : 410);
    });
  });

  var sticky = document.getElementById('sticky-cta');
  var stickyLink = sticky.querySelector('a');
  if ('IntersectionObserver' in window) {
    var heroGone = false, finalIn = false;
    function setSticky() {
      var on = heroGone && !finalIn && phoneMQ.matches;
      sticky.classList.toggle('is-on', on);
      sticky.setAttribute('aria-hidden', String(!on));
      stickyLink.tabIndex = on ? 0 : -1;
    }
    new IntersectionObserver(function (en) {
      heroGone = !en[0].isIntersecting && en[0].boundingClientRect.top < 0; setSticky();
    }).observe(document.getElementById('hero-cta'));
    new IntersectionObserver(function (en) { finalIn = en[0].isIntersecting; setSticky(); })
      .observe(document.getElementById('final'));
    phoneMQ.addEventListener('change', setSticky);
  }
})();
