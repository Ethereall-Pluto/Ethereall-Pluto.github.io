/* Site behaviour: theme, mobile menu, copy email, image viewer, project filter, scroll reveal, section highlight. */
(function () {
  var root = document.documentElement;
  root.classList.add('js');

  /* Theme: follows the system until the visitor picks one; the choice is remembered per browser. */
  var KEY = 'op-theme';
  try { var saved = localStorage.getItem(KEY); if (saved === 'light' || saved === 'dark') root.setAttribute('data-theme', saved); } catch (e) {}
  document.getElementById('theme-btn').addEventListener('click', function () {
    var current = root.getAttribute('data-theme') ||
      (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    var next = current === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem(KEY, next); } catch (e) {}
  });

  /* Mobile menu */
  var nav = document.getElementById('site-nav');
  var menuBtn = document.getElementById('menu-btn');
  function setMenu(open) {
    nav.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  menuBtn.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });

  /* Copy email */
  var status = document.getElementById('copy-status');
  document.getElementById('copy-btn').addEventListener('click', function () {
    var email = document.getElementById('email-text').textContent;
    var uk = document.documentElement.lang === 'uk';
    var done = function () { status.textContent = uk ? 'Адресу скопійовано.' : 'Address copied.'; };
    var fail = function () { status.textContent = uk ? 'Копіювання тут заблоковано. Виділіть адресу та скопіюйте вручну.' : 'Copying is blocked here. Select the address and copy it manually.'; };
    try { navigator.clipboard.writeText(email).then(done, fail); } catch (e) { fail(); }
  });

  document.getElementById('year').textContent = new Date().getFullYear();

  /* Image viewer: project screenshots open in an overlay instead of leaving the page. */
  var shots = Array.prototype.slice.call(document.querySelectorAll('.sheet-link'));
  var box = document.createElement('dialog');
  box.className = 'lightbox';
  box.innerHTML =
    '<figure class="lb-stage"><img class="lb-img" alt=""><figcaption class="lb-cap mono"></figcaption></figure>' +
    '<button type="button" class="lb-btn lb-close">&times;</button>' +
    '<button type="button" class="lb-btn lb-prev">&#8249;</button>' +
    '<button type="button" class="lb-btn lb-next">&#8250;</button>' +
    '<p class="lb-bar mono"><span class="lb-count"></span><a class="lb-orig" target="_blank" rel="noopener"></a></p>';
  document.body.appendChild(box);
  var lbImg = box.querySelector('.lb-img');
  var lbCap = box.querySelector('.lb-cap');
  var lbCount = box.querySelector('.lb-count');
  var lbOrig = box.querySelector('.lb-orig');
  var current = 0;

  function labelViewer() {
    var uk = root.lang === 'uk';
    box.setAttribute('aria-label', uk ? 'Перегляд зображення' : 'Image viewer');
    box.querySelector('.lb-close').setAttribute('aria-label', uk ? 'Закрити' : 'Close');
    box.querySelector('.lb-prev').setAttribute('aria-label', uk ? 'Попереднє зображення' : 'Previous image');
    box.querySelector('.lb-next').setAttribute('aria-label', uk ? 'Наступне зображення' : 'Next image');
    lbOrig.textContent = uk ? 'Оригінал ↗' : 'Original ↗';
  }

  function show(i) {
    current = (i + shots.length) % shots.length;
    var link = shots[current];
    var thumb = link.querySelector('img');
    var cap = link.closest('figure').querySelector('figcaption').cloneNode(true);
    cap.querySelectorAll('.cap-hint').forEach(function (h) { h.remove(); });
    lbImg.src = link.href;
    lbImg.alt = thumb.alt;
    lbCap.textContent = cap.textContent.trim();
    lbCount.textContent = (current + 1) + ' / ' + shots.length;
    lbOrig.href = link.href;
  }

  shots.forEach(function (link, i) {
    link.addEventListener('click', function (e) {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return; // keep "open in new tab"
      e.preventDefault();
      labelViewer();
      show(i);
      box.showModal();
      root.classList.add('lb-open');
    });
  });

  box.addEventListener('close', function () { root.classList.remove('lb-open'); });
  box.querySelector('.lb-close').addEventListener('click', function () { box.close(); });
  box.querySelector('.lb-prev').addEventListener('click', function () { show(current - 1); });
  box.querySelector('.lb-next').addEventListener('click', function () { show(current + 1); });
  box.addEventListener('click', function (e) { if (e.target === box || e.target.classList.contains('lb-stage')) box.close(); });
  box.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') show(current - 1);
    if (e.key === 'ArrowRight') show(current + 1);
  });

  /* Swipe left/right on touch screens; ignored while the page is pinch-zoomed. */
  var touchX = null;
  box.addEventListener('touchstart', function (e) { touchX = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
  box.addEventListener('touchend', function (e) {
    if (touchX === null || (window.visualViewport && window.visualViewport.scale > 1.01)) return;
    var dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) show(dx < 0 ? current + 1 : current - 1);
    touchX = null;
  });

  /* Project filter by track. window.applyTrackFilter is also called by the ?focus= link handler. */
  var filterBar = document.querySelector('.track-filter');
  var filterBtns = Array.prototype.slice.call(filterBar.querySelectorAll('[data-filter]'));
  var trackCards = Array.prototype.slice.call(document.querySelectorAll('#projects .project[data-track]'));
  var TRACKS = filterBtns.map(function (b) { return b.getAttribute('data-filter'); });

  function applyTrackFilter(track) {
    if (TRACKS.indexOf(track) === -1) throw new Error('Unknown project track: ' + track);
    filterBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-filter') === track)); });
    trackCards.forEach(function (card) {
      card.hidden = track !== 'all' && card.getAttribute('data-track').split(' ').indexOf(track) === -1;
    });
  }
  window.applyTrackFilter = applyTrackFilter;
  filterBar.addEventListener('click', function (e) {
    var b = e.target.closest('[data-filter]');
    if (b) applyTrackFilter(b.getAttribute('data-filter'));
  });
  filterBar.hidden = false;

  if (!('IntersectionObserver' in window)) {
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); });
    return;
  }

  /* Reveal on scroll */
  var revealer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) { entry.target.classList.add('in'); revealer.unobserve(entry.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.reveal').forEach(function (el) { revealer.observe(el); });

  /* Highlight the section currently in view */
  var links = {};
  nav.querySelectorAll('a').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
  var spy = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      Object.keys(links).forEach(function (id) { links[id].removeAttribute('aria-current'); });
      if (links[entry.target.id]) links[entry.target.id].setAttribute('aria-current', 'true');
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('main section[id]').forEach(function (s) { spy.observe(s); });
})();
