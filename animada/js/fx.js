/* Bilbotruck · efectos animados (solo en la copia «animada»). Sin librerías.
   El <head> pone html.fx si hay IntersectionObserver y el navegador no pide «menos movimiento»;
   sin esa clase este archivo no toca nada y la página se ve como la versión normal. */
(function () {
  var doc = document, root = doc.documentElement;
  if (!root.classList.contains('fx')) return;
  window.__fx = 1;
  var $ = function (s, c) { return [].slice.call((c || doc).querySelectorAll(s)); };
  var wide = window.matchMedia('(min-width:901px)');
  var page = doc.body.getAttribute('data-page');

  /* 1. Titulares de la portada: cada línea sube desde detrás de una máscara */
  $('.rv-h1').forEach(function (h) {
    h.innerHTML = h.innerHTML.split(/<br\s*\/?>/i).map(function (t, i) {
      return '<span class="fx-l" style="--i:' + i + '"><span>' + t + '</span></span>';
    }).join(' ');
    h.classList.add('fx-split');
  });

  // El logo de las opiniones se funde con el fondo (mix-blend-mode). Si se animara el párrafo entero dejaría
  // de fundirse y asomaría su recuadro blanco, así que entran por separado el logo y el nombre.
  $('.rv-opi-biz').forEach(function (p) {
    [].slice.call(p.childNodes).forEach(function (n) {
      if (n.nodeType === 3 && n.nodeValue.trim()) { var s = doc.createElement('span'); p.replaceChild(s, n); s.appendChild(n); }
    });
  });

  /* 2. Qué aparece al llegar con el scroll y de qué manera */
  var interior = page === 'stock' || page === 'ficha' ? '' :
    ', .wrap > .h2, .band-gray .h2, .opis > .h2, .intro, .split > div, .gblock > div, .why > li, .opis-in > *, .step, .taller-side, .contacto > section, .more';
  var KINDS = [
    ['fx-left', '.rv-eyebrow, .rv-bars > li, .rv-tag'],
    ['fx-slash', '.rv-slash'],
    ['fx-up', '.rv-h2, .rv-lead, .rv-sub2, .rv-more, .rv-gray, .rv-taller-r > *, .rv-feats > li, .rv-carro-txt p, .rv-card, .rv-oca-btns, .rv-opi-biz > *, .rv-opi-addr, .rv-opi-score, .rv-opi-list > li, .rv-opi .rv-wrap > .rv-btn, .rv-ent .rv-btn, .rv-fc' + interior],
    ['fx-fade', '.rv-foot-brand, .rv-foot-legal, .map-full'],
    ['fx-pop', '.rv-opi-list .av, .rv-oca-go'],
    ['fx-clip', '.rv-tiles > li, .rv-pic-a, .mini-mosaic > img'],
    ['fx-clip-l', '.rv-redcard, .rv-pic-b, .split > img, .gblock > img'],
    ['fx-clip-b', '.rv-oca-row > li'],
    ['fx-photo', '.rv-collage figure'],
    ['fx-draw', '.rv-feats svg.i:not(.wa), .rv-card-list svg.i:not(.wa), .why svg.i:not(.wa)']
  ];
  var items = [];
  var add = function (el, kind, keep) {
    if (el.__fx) return;
    el.__fx = kind; el.__keep = !!keep;
    if (kind.indexOf('fx-') === 0) el.classList.add(kind);
    items.push(el);
  };
  KINDS.forEach(function (k) { $(k[1]).forEach(function (el) { add(el, k[0]); }); });
  // los iconos de línea se «dibujan»: longitud normalizada a 1 en cada trazo
  $('.fx-draw > *').forEach(function (n) { n.setAttribute('pathLength', '1'); });

  /* 3. El camión de la sección del taller: se dibuja, y con el scroll avanza y le giran las ruedas */
  var truck = doc.querySelector('.rv-truck-svg');
  if (truck) {
    var NS = 'http://www.w3.org/2000/svg';
    [110, 200, 500].forEach(function (cx) {
      var g = doc.createElementNS(NS, 'g');
      g.setAttribute('class', 'fx-wheel');
      g.style.transformOrigin = cx + 'px 262px';
      for (var a = 0; a < 6; a++) {   // seis taladros de llanta: con ellos se nota que la rueda gira
        var r = a * Math.PI / 3, h = doc.createElementNS(NS, 'circle');
        h.setAttribute('cx', (cx + 26 * Math.cos(r)).toFixed(1)); h.setAttribute('cy', (262 + 26 * Math.sin(r)).toFixed(1));
        h.setAttribute('r', '4.5');
        g.appendChild(h);
      }
      truck.appendChild(g);
    });
    $('path, circle', truck).forEach(function (n) { n.setAttribute('pathLength', '1'); n.classList.add('fx-dr'); });
    add(truck, 'truck', true);
  }

  /* 4. Números que cuentan (los 500 vehículos y el 4,5 de Google) y estrellas que saltan una a una.
     El botón «Ver los 44 vehículos» y las categorías NO cuentan: un botón no debe enseñar una cifra falsa ni un segundo. */
  var fmt = function (v, dec) { return v.toFixed(dec).replace('.', ','); };
  $('.rv-opi-score > b, .rv-elec .rv-gray b, .score > b').forEach(function (el) {
    var tn = null;
    for (var n = el.firstChild; n; n = n.nextSibling) if (n.nodeType === 3 && /\d/.test(n.nodeValue)) { tn = n; break; }
    var m = tn && tn.nodeValue.match(/^(\D*)(\d+(?:,\d+)?)([\s\S]*)$/);
    if (!m) return;
    var sp = doc.createElement('span'), frag = doc.createDocumentFragment();
    sp.className = 'fx-num'; sp.textContent = m[2];
    if (m[1]) frag.appendChild(doc.createTextNode(m[1]));
    frag.appendChild(sp);
    if (m[3]) frag.appendChild(doc.createTextNode(m[3]));
    el.replaceChild(frag, tn);
    add(sp, 'count', true);
  });
  var runCount = function (sp, delay) {
    var fin = sp.textContent, dec = (fin.split(',')[1] || '').length, to = parseFloat(fin.replace(',', '.'));
    var t0 = 0, dur = 1300;
    sp.style.width = sp.getBoundingClientRect().width + 'px';   // ancho fijo mientras cuenta: el texto de al lado no baila
    sp.textContent = fmt(0, dec);
    var step = function (t) {
      if (!t0) t0 = t;
      var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      if (k < 1) { sp.textContent = fmt(to * e, dec); requestAnimationFrame(step); }
      else { sp.textContent = fin; sp.style.width = ''; }
    };
    setTimeout(function () { requestAnimationFrame(step); }, delay + 250);
  };
  $('.rv-opi-score .stars, .score .stars').forEach(function (st) {
    var i = 0, out = doc.createDocumentFragment();
    [].slice.call(st.childNodes).forEach(function (n) {
      if (n.nodeType === 3) n.nodeValue.split('').forEach(function (ch) {
        var s = doc.createElement('span'); s.className = 'fx-s'; s.style.setProperty('--i', i++); s.textContent = ch; out.appendChild(s);
      });
      else if (n.nodeType === 1) { n.classList.add('fx-s'); n.style.setProperty('--i', i++); out.appendChild(n); }
    });
    st.textContent = ''; st.appendChild(out);
    st.classList.add('fx-stars');
    add(st, 'stars', true);
  });

  /* 5. Disparo: cada elemento entra cuando asoma; los que llegan a la vez, escalonados */
  var io;
  var show = function (el, delay, instant) {
    if (el.__done) return;
    el.__done = 1;
    io.unobserve(el);
    if (el.__fx === 'count') { if (!instant) runCount(el, delay); return; }
    if (el.__keep) { el.classList.add('fx-in'); return; }
    if (instant) { el.classList.remove(el.__fx); return; }
    el.style.setProperty('--d', delay + 'ms');
    el.classList.add('fx-in');
    // al terminar se quitan las clases: el elemento vuelve a su estado normal y a sus propias transiciones
    setTimeout(function () { el.classList.remove(el.__fx, 'fx-in'); el.style.removeProperty('--d'); }, delay + 1900);
  };
  io = new IntersectionObserver(function (entries) {
    var vis = [];
    entries.forEach(function (en) {
      if (en.isIntersecting) vis.push(en);
      else if (en.boundingClientRect.bottom < 0) show(en.target, 0, true);   // ya quedó por encima: sin animación
    });
    vis.sort(function (a, b) {
      var ra = a.boundingClientRect, rb = b.boundingClientRect;
      return (Math.round(ra.top / 60) - Math.round(rb.top / 60)) || (ra.left - rb.left);
    });
    vis.forEach(function (en, i) { show(en.target, Math.min(i, 7) * 90, false); });
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0 });
  items.forEach(function (el) { io.observe(el); });
  var flush = function () {   // al llegar al final de la página no puede quedar nada sin salir
    var i = 0;
    items.forEach(function (el) { if (!el.__done) show(el, Math.min(i++, 6) * 70, false); });
  };

  /* 6. Con el scroll: línea de avance, fondo de la portada y fotos que se mueven algo más despacio */
  var pars = $('.rv-tiles a, .rv-carro-band, .rv-collage, .rv-taller');
  var slides = doc.getElementById('rv-slides');
  var head = doc.querySelector('.rv-head'), prog = null;
  if (head) { prog = doc.createElement('span'); prog.className = 'fx-prog'; prog.setAttribute('aria-hidden', 'true'); head.appendChild(prog); }
  var queued = false;
  var frame = function () {
    queued = false;
    var vh = window.innerHeight, y = window.scrollY, max = root.scrollHeight - vh, w = wide.matches;
    var vals = pars.map(function (el) {   // primero se mide todo y después se escribe
      if (!w) return null;
      var r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return null;
      return Math.max(-1, Math.min(1, (r.top + r.height / 2 - vh / 2) / ((vh + r.height) / 2)));
    });
    if (prog) prog.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, Math.max(0, y / max)) : 0).toFixed(4) + ')';
    if (slides) slides.style.translate = w && y > 0 && y < vh * 1.3 ? '0 ' + (y * .28).toFixed(1) + 'px' : '';
    pars.forEach(function (el, i) {
      if (!w) el.style.removeProperty('--p');
      else if (vals[i] !== null) el.style.setProperty('--p', vals[i].toFixed(3));
    });
    if (max > 0 && y >= max - 2) flush();
  };
  var ask = function () { if (!queued) { queued = true; requestAnimationFrame(frame); } };
  window.addEventListener('scroll', ask, { passive: true });
  window.addEventListener('resize', ask);
  window.addEventListener('load', ask);
  frame();

  /* 7. Carrusel: el punto activo se llena en los 7 s que dura la diapositiva.
        Sigue el mismo criterio que rv.js: se para con el ratón encima, con el foco dentro, en pausa o con la pestaña oculta. */
  var hero = doc.querySelector('.rv-hero');
  if (hero && slides) {
    var pb = hero.querySelector('.rv-pause'), hov = false, foc = false;
    var sync = function () {
      var run = !hov && !foc && !doc.hidden && !(pb && pb.getAttribute('aria-label') === 'Reanudar el carrusel');
      hero.classList.remove('fx-run');
      if (run) { void hero.offsetWidth; hero.classList.add('fx-run'); }
    };
    slides.addEventListener('mouseenter', function () { hov = true; sync(); });
    slides.addEventListener('mouseleave', function () { hov = false; sync(); });
    hero.addEventListener('focusin', function () { foc = true; sync(); });
    hero.addEventListener('focusout', function (e) { if (!hero.contains(e.relatedTarget)) { foc = false; sync(); } });
    hero.addEventListener('click', function () { setTimeout(sync, 0); });
    doc.addEventListener('visibilitychange', sync);
    new MutationObserver(sync).observe(slides, { subtree: true, attributes: true, attributeFilter: ['class'] });
    sync();
  }

  /* 8. En marcha */
  root.classList.add('fx-on');
  requestAnimationFrame(function () { requestAnimationFrame(function () { root.classList.add('fx-go'); }); });
})();
