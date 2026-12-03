/* Bilbotruck · versión «nueva»: cabecera fija al bajar y carrusel de portada */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var body = document.body;

  // cabecera: al bajar se queda arriba, en negro
  var stuck = false;
  var onScroll = function () {
    var s = window.scrollY > 160;
    if (s !== stuck) { stuck = s; body.classList.toggle('rv-stuck', s); }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // carrusel de portada
  var box = document.getElementById('rv-slides');
  if (!box) return;
  var hero = box.parentNode;
  var slides = [].slice.call(box.querySelectorAll('.rv-slide'));
  var dots = [].slice.call(hero.querySelectorAll('.rv-dots button:not(.rv-pause)'));
  var pb = hero.querySelector('.rv-pause');
  var PAUSE = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5v14M15 5v14"/></svg>';
  var PLAY = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" style="fill:currentColor;stroke:none"/></svg>';
  var cur = 0, timer = null, userPaused = reduce, hov = false, foc = false;
  var show = function (i) {
    var n = (i + slides.length) % slides.length;
    if (n === cur) return;
    var o = slides[cur];
    o.classList.remove('on'); o.setAttribute('aria-hidden', 'true'); o.setAttribute('inert', '');
    cur = n;
    var s = slides[cur];
    s.classList.add('on'); s.removeAttribute('aria-hidden'); s.removeAttribute('inert');
    dots.forEach(function (d, j) { d.setAttribute('aria-current', j === cur ? 'true' : 'false'); });
  };
  var tick = function () {
    clearTimeout(timer);
    if (!userPaused && !hov && !foc && !document.hidden) timer = setTimeout(function () { show(cur + 1); tick(); }, 7000);
  };
  var setPause = function () {
    pb.innerHTML = userPaused ? PLAY : PAUSE;
    pb.setAttribute('aria-label', userPaused ? 'Reanudar el carrusel' : 'Pausar el carrusel');
  };
  hero.querySelector('.rv-prev').addEventListener('click', function () { show(cur - 1); tick(); });
  hero.querySelector('.rv-next').addEventListener('click', function () { show(cur + 1); tick(); });
  dots.forEach(function (d, j) { d.addEventListener('click', function () { show(j); tick(); }); });
  if (pb) { setPause(); pb.addEventListener('click', function () { userPaused = !userPaused; setPause(); tick(); }); }
  box.addEventListener('mouseenter', function () { hov = true; clearTimeout(timer); });
  box.addEventListener('mouseleave', function () { hov = false; tick(); });
  hero.addEventListener('focusin', function () { foc = true; clearTimeout(timer); });
  hero.addEventListener('focusout', function (e) { if (!hero.contains(e.relatedTarget)) { foc = false; tick(); } });
  document.addEventListener('visibilitychange', tick);
  var sx = 0, sy = 0;
  box.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  box.addEventListener('touchend', function (e) {
    var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) { show(dx < 0 ? cur + 1 : cur - 1); tick(); }
  }, { passive: true });
  tick();
})();
