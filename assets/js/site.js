/* Menu, phone dock, reveals, show wall, two-hour scene, date shortcuts. */
(function () {
  'use strict';
  var d = document, root = d.documentElement, $ = function (s, n) { return [].slice.call((n || d).querySelectorAll(s)); }, moves = root.classList.contains('pret');

  /* menu */
  var menu = d.querySelector('.menu');
  if (menu) {
    d.addEventListener('click', function (e) { if (menu.open && !menu.contains(e.target)) menu.open = false; });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary').focus(); } });
    $('a', menu).forEach(function (a) { a.addEventListener('click', function () { menu.open = false; }); });
  }

  /* phone dock: leaves as soon as another way to book is on screen */
  var dock = d.querySelector('.dock'), quiet = $('[data-quiet]'), seen = new Set();
  if (dock) {
    var hero = d.querySelector('.hero'), place = function () { dock.classList.toggle('on', seen.size === 0 && (!hero || scrollY > 120)); };
    var watch = function (half) { return new IntersectionObserver(function (L) { L.forEach(function (e) { e.isIntersecting && (!half || e.intersectionRatio >= .5) ? seen.add(e.target) : seen.delete(e.target); }); place(); }, { rootMargin: '0px 0px -20px 0px', threshold: half ? [0, .5] : 0 }); }, io = watch(false), ih = watch(true);
    quiet.forEach(function (n) { (n.dataset.quiet === 'half' ? ih : io).observe(n); }); addEventListener('scroll', place, { passive: true });
  }

  /* paper stands up as it comes into view */
  if (moves) {
    var up = new IntersectionObserver(function (L) { L.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); up.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px', threshold: .06 });
    $('.rise').forEach(function (n) { up.observe(n); });
  }

  /* wall of shows: the picture follows the name */
  $('.wall').forEach(function (w) {
    var pics = $('.stage img', w), text = w.querySelector('.stage p'), links = $('li a', w);
    function show(i) { links.forEach(function (a, k) { a.classList.toggle('on', k === i); }); pics.forEach(function (p, k) { if (k === i && p.dataset.src) { p.src = p.dataset.src; p.removeAttribute('data-src'); } p.classList.toggle('on', k === i); }); if (text) text.textContent = links[i].dataset.say; }
    if (!pics.length || !matchMedia('(min-width:1000px)').matches) return;
    links.forEach(function (a, i) { a.addEventListener('pointerenter', function () { show(i); }); a.addEventListener('focus', function () { show(i); }); }); show(0);
  });

  /* two hours, one clock */
  $('.time').forEach(function (t) {
    if (!moves) return; var long = t.querySelector('.long'), beats = $('.beat', t), pics = $('.reel .p', t), hh = t.querySelector('.hh'), mm = t.querySelector('.mm'), at = beats.map(function (b) { return +b.dataset.min; }), clk = beats.map(function (b) { return b.querySelector('b'); }), ttl = t.querySelector('h2'), said = ttl.textContent, late = 0, cur = -1, asked = 0;
    function hour(m) { var h = Math.floor(m / 60) % 12 || 12, x = Math.floor(m % 60); return h + ':' + (x < 10 ? '0' : '') + x; }
    function draw() {
      asked = 0; var r = long.getBoundingClientRect(), p = Math.max(0, Math.min(1, -r.top / (r.height - innerHeight))), n = beats.length, f = p * (n - .4), k = Math.min(n - 1, Math.floor(f)), g = k < n - 1 ? Math.max(0, (f - k - .6) / .4) : 0, i = g > .5 ? k + 1 : k, m = late + at[k] + (g ? (at[k + 1] - at[k]) * g * g * (3 - 2 * g) : 0);
      clk[i].textContent = hour(m); /* the hands rest on the hour, then run to the next one, and the figures run with them */
      hh.setAttribute('transform', 'rotate(' + (m / 2).toFixed(1) + ' 100 100)'); mm.setAttribute('transform', 'rotate(' + (m * 6 % 360).toFixed(1) + ' 100 100)');
      if (i !== cur) { cur = i; beats.forEach(function (b, x) { b.classList.toggle('on', x === i); }); pics.forEach(function (b, x) { b.classList.toggle('on', x === i); }); }
    }
    function ask() { if (!asked) asked = requestAnimationFrame(draw); }
    new IntersectionObserver(function (e) { if (e[0].isIntersecting) { addEventListener('scroll', ask, { passive: true }); ask(); } else removeEventListener('scroll', ask); }, { rootMargin: '200px' }).observe(long); draw();
    /* the start time picked in the invitation sets this clock too */
    var pick = d.querySelector('[data-builder] [name=time]'); if (!pick) return;
    function set() { var v = /^(\d+):(\d+) (AM|PM)$/.exec(pick.value); late = v ? (v[1] % 12 + (v[3] === 'PM' ? 12 : 0)) * 60 + +v[2] - 840 : 0; if (late < 0) late += 1440; ttl.textContent = v ? 'Your ' + v[1] + ':' + v[2] + ' party, when somebody else is running it' : said; at.forEach(function (m, x) { clk[x].textContent = hour(m + late); }); draw(); }
    pick.addEventListener('change', set); if (pick.value) set();
  });

  /* rows that slide sideways can be reached with the keyboard */
  function slide() { $('[data-defile]').forEach(function (n) { if (n.scrollWidth > n.clientWidth + 4 && !n.classList.contains('rail')) n.tabIndex = 0; else n.removeAttribute('tabindex'); }); } slide(); addEventListener('resize', slide, { passive: true });

  /* map: the list and the map light up together */
  $('.map').forEach(function (m) { $('[data-z]', m).forEach(function (n) { ['pointerenter', 'focusin'].forEach(function (v) { n.addEventListener(v, function () { $('.zone', m).forEach(function (z) { z.classList.toggle('on', z.dataset.z === n.dataset.z); }); }); }); }); });

  /* dates can't be in the past; workshop price follows the number of kids */
  var now = new Date(), iso = new Date(now - now.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  $('input[type=date]').forEach(function (i) { i.min = iso; });
  $('.step').forEach(function (s) { var i = s.querySelector('input'), b = $('button', s); b.forEach(function (x) { x.addEventListener('click', function () { var v = (parseInt(i.value, 10) || 0) + (+x.dataset.d); i.value = Math.max(+i.min, Math.min(+i.max, v)); i.dispatchEvent(new Event('input', { bubbles: true })); }); }); });
  $('.calc').forEach(function (c) {
    var i = c.querySelector('input'), out = c.querySelector('.res'), how = c.querySelector('.how'), a = c.querySelector('a.btn'), base = +c.dataset.base, plus = +c.dataset.plus, href = a && a.href;
    function calc() { var k = Math.max(1, parseInt(i.value, 10) || 10), x = Math.max(0, k - 10), t = base + x * plus; out.textContent = '$' + t.toLocaleString('en-US'); how.textContent = x ? '$' + base + ' for the first 10 kids, then ' + x + ' × $' + plus + '.' : 'Flat price up to 10 kids.'; if (a) a.href = href + (href.indexOf('?') < 0 ? '?' : '&') + 'kids=' + k; }
    i.addEventListener('input', calc); calc();
  });

  /* openings and page effects: deferred until after load + idle so LCP and main thread stay fast */
  var P = window.OlalaPlay, booted = false;
  function bootPlay() {
    if (booted || !P) return; booted = true;
    $('canvas[data-play]').forEach(function (cv) {
      var host = cv.closest('[data-host]') || cv.parentElement, k = cv.dataset.play, o = {};
      if (cv.dataset.o) try { o = JSON.parse(cv.dataset.o); } catch (e) { }
      if (k === 'bubbles') { if (cv.dataset.from) { o.from = function (S) { var n = host.querySelector(cv.dataset.from); if (!n) return [S.w / 2, S.h]; var a = n.getBoundingClientRect(), b = host.getBoundingClientRect(); return [a.left - b.left + a.width / 2, a.top - b.top + a.height * .5]; }; } host.play = P.bubbles(cv, host, o); }
      else if (k === 'ribbons') host.play = P.ribbons(cv, host, o); else if (k === 'fog') P.fog(cv, host, o); else if (k === 'pieces') P.pieces(cv, host, o);
    });
  }
  function schedulePlay() {
    var idle = window.requestIdleCallback || function (fn) { return setTimeout(fn, 140); };
    setTimeout(function () { idle(bootPlay, { timeout: 400 }); }, 120);
  }
  if (d.readyState === 'complete') schedulePlay(); else addEventListener('load', schedulePlay, { once: true });
  addEventListener('pointerdown', bootPlay, { once: true, passive: true });

  /* opening 1: step into another bubble */
  $('.world').forEach(function (w) {
    var big = w.querySelector('.giant'), im = w.querySelector('.giant .r'), tag = w.querySelector('.tag'); if (!big || !tag) return;
    $('.mini a', w).forEach(function (a) {
      a.addEventListener('click', function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); var old = im.querySelector('img:last-child'), mi = a.querySelector('img'), li = a.parentElement, host = w.closest('.hero');
        if (host.play) { var r = a.getBoundingClientRect(), h = host.getBoundingClientRect(); host.play.burst(r.left - h.left + r.width / 2, r.top - h.top + r.height / 2, r.width / 2); }
        var n = new Image(); n.alt = a.dataset.alt || ''; n.style.opacity = 0; n.src = a.dataset.big; (n.decode ? n.decode() : Promise.resolve()).catch(function () { }).then(function () { im.appendChild(n); n.getBoundingClientRect(); n.style.opacity = 1; setTimeout(function () { $('img', im).slice(0, -1).forEach(function (x) { x.remove(); }); }, 650); });
        var was = { href: tag.getAttribute('href'), name: tag.dataset.name, price: tag.dataset.price, big: tag.dataset.big, thumb: tag.dataset.thumb, alt: old ? old.alt : '' };
        tag.href = a.getAttribute('href'); tag.dataset.name = a.dataset.name; tag.dataset.price = a.dataset.price; tag.dataset.big = a.dataset.big; tag.dataset.thumb = mi.getAttribute('src'); tag.innerHTML = ''; tag.append(a.dataset.name); var p = d.createElement('i'); p.textContent = a.dataset.price; tag.append(p);
        a.setAttribute('href', was.href); a.dataset.name = was.name; a.dataset.price = was.price; a.dataset.big = was.big; a.dataset.alt = was.alt; mi.removeAttribute('srcset'); mi.src = was.thumb; a.querySelector('b').textContent = was.name; a.setAttribute('aria-label', was.name + ', ' + was.price);
        li.style.animation = 'none'; a.style.animation = 'none'; a.getBoundingClientRect(); a.style.animation = 'blow .7s cubic-bezier(.3,1.5,.5,1) both'; a.style.animationDelay = '0s'; setTimeout(function () { li.style.animation = ''; }, 800);
      });
    });
  });

  /* last bubble */
  $('.lastb').forEach(function (b) { b.addEventListener('click', function () { var h = b.closest('[data-host]'), r = b.getBoundingClientRect(), k = h.getBoundingClientRect(); if (h.play) h.play.burst(r.left - k.left + r.width / 2, r.top - k.top + r.height / 2, r.width / 2); }); });
})();
