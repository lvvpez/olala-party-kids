/* The paper toys: a bead bracelet, a T-shirt to splash, a slime to pull, a cotton candy to spin. Without this file the page keeps its paper drawings. */
(function () {
  'use strict';
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches, NS = 'http://www.w3.org/2000/svg';
  var C = { coral: '#F25C43', butter: '#F0CAC8', mint: '#94C6CD', pink: '#F6A9B8', blue: '#79ABB2', cream: '#F4F3EF', ink: '#1C1F1E' };
  function el(n, a, h) { var x = document.createElementNS(NS, n); for (var k in a) x.setAttribute(k, a[k]); if (h != null) x.innerHTML = h; return x; }
  function star(r, b, q) { var s = 'M', i, R; for (i = 0; i < 2 * b; i++) { R = i % 2 ? r * q : r; s += (i ? 'L' : '') + (Math.sin(i * Math.PI / b) * R).toFixed(1) + ' ' + (-Math.cos(i * Math.PI / b) * R).toFixed(1); } return s + 'Z'; }
  function clean(v) { return v.replace(/[^A-Za-zÀ-ÖØ-öø-ÿ0-9&♥-]/g, '').slice(0, 9); }

  /* ---- beads ---- */
  function beads(box) {
    var svg = box.querySelector('svg'), g = svg.querySelector('.beads'), inp = box.querySelector('input'), N = 26, P = [], L = [0], i, t;
    for (i = 0; i <= 720; i++) { t = i / 720 * 6.28319; P.push([240 + 186 * Math.cos(t), 196 + 138 * Math.sin(t)]); if (i) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); }
    var T = L[720], pas = T / N, bas = T / 4;
    function at(s) { s = (s % T + T) % T; for (var k = 0; k < 721; k++) if (L[k] >= s) return P[k]; return P[0]; }
    var COL = [C.coral, C.butter, C.mint, C.pink, C.blue, C.cream], SH = ['round', 'star', 'round', 'heart', 'round', 'flower'], heart = 'M0 15C-19 1-16-14-7-14-3-14 0-10 0-7 0-10 3-14 7-14 16-14 19 1 0 15Z', fl = '';
    for (i = 0; i < 5; i++) { t = i * 1.25664 - 1.57; fl += 'M' + (9.5 * Math.cos(t)).toFixed(1) + ' ' + (9.5 * Math.sin(t)).toFixed(1) + 'm-7.5 0a7.5 7.5 0 1 0 15 0a7.5 7.5 0 1 0-15 0'; }
    function form(c, s) {
      if (s === 'star') return '<path d="' + star(21, 5, .46) + '" fill="' + c + '"/>';
      if (s === 'heart') return '<path d="' + heart + '" fill="' + c + '"/>';
      if (s === 'flower') return '<path d="' + fl + '" fill="' + c + '"/><circle r="5.5" fill="' + (c === C.cream ? C.butter : C.cream) + '"/>';
      return '<circle r="18.5" fill="' + c + '"/><path d="M-10-7a12 12 0 0 1 9-6" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="3.5" stroke-linecap="round"/>';
    }
    var B = []; for (i = 0; i < N; i++) B.push([[0, 1, 2, 3, 4, 1, 0, 3][i % 8], [0, 1, 0, 3, 0, 0, 5, 0][i % 8]]);
    function draw(drop) {
      var n = clean(inp.value).toUpperCase() || 'MIA', k = n.length, i, p, x; g.textContent = '';
      function put(s, h, i, b) { p = at(s); x = el('g', { 'class': 'bd', transform: 'translate(' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ')' }, '<g' + (drop && !calm ? ' class="in" style="--i:' + i + '"' : '') + '>' + h + '</g>'); if (b) x.addEventListener('click', function () { b[0] = (b[0] + 1) % COL.length; b[1] = (b[1] + 1) % SH.length; this.innerHTML = '<g class="in" style="--i:0">' + form(COL[b[0]], SH[b[1]]) + '</g>'; }); g.appendChild(x); }
      for (i = 0; i < k; i++) put(bas - (i - (k - 1) / 2) * pas, '<rect x="-18" y="-19" width="36" height="38" rx="8" fill="#fff" stroke="#1C1F1E" stroke-opacity=".2" stroke-width="1.5"/><text y="10.5" text-anchor="middle" font-size="29" font-weight="900" fill="#1C1F1E">' + n[i].replace('&', '&amp;') + '</text>', i);
      for (i = 0; i < N - k; i++) put(bas + ((k + 1) / 2 + i) * pas, form(COL[B[i][0]], SH[B[i][1]]), k + i, B[i]);
    }
    inp.addEventListener('input', function () { draw(false); });
    box.querySelector('[data-mix]').addEventListener('click', function () { B.forEach(function (b) { b[0] = Math.random() * COL.length | 0; b[1] = Math.random() * SH.length | 0; }); draw(true); });
    draw(false);
  }

  /* ---- shirt ---- */
  function shirt(box) {
    var svg = box.querySelector('svg'), g = svg.querySelector('.spl'), nm = svg.querySelector('.nm'), inp = box.querySelector('input[type=text]');
    function splat(x, y, c, k) {
      var n = 13, pts = [], i, a, r, d; for (i = 0; i < n; i++) { a = i / n * 6.283; r = (i % 2 ? 20 : 33) + Math.random() * 13; pts.push([Math.cos(a) * r, Math.sin(a) * r]); }
      function mid(p, q) { return ((p[0] + q[0]) / 2).toFixed(1) + ' ' + ((p[1] + q[1]) / 2).toFixed(1); }
      d = 'M' + mid(pts[n - 1], pts[0]); for (i = 0; i < n; i++) d += 'Q' + pts[i][0].toFixed(1) + ' ' + pts[i][1].toFixed(1) + ' ' + mid(pts[i], pts[(i + 1) % n]);
      for (i = 0; i < 5; i++) { a = Math.random() * 6.283; r = 46 + Math.random() * 26; var q = 2.5 + Math.random() * 5; d += 'ZM' + (Math.cos(a) * r - q).toFixed(1) + ' ' + (Math.sin(a) * r).toFixed(1) + 'a' + q.toFixed(1) + ' ' + q.toFixed(1) + ' 0 1 0 ' + (2 * q).toFixed(1) + ' 0a' + q.toFixed(1) + ' ' + q.toFixed(1) + ' 0 1 0-' + (2 * q).toFixed(1) + ' 0'; }
      var o = el('g', { transform: 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') scale(' + (k || .75 + Math.random() * .5).toFixed(2) + ')' }, '<path class="in" d="' + d + 'Z" fill="' + c + '"/>'); g.appendChild(o); while (g.childNodes.length > 60) g.removeChild(g.firstChild);
    }
    function color() { var r = box.querySelector('input[type=radio]:checked'); return r ? r.value : C.coral; }
    svg.addEventListener('click', function (e) { var m = svg.getScreenCTM(); if (!m) return; var p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()); splat(p.x, p.y, color()); });
    inp.addEventListener('input', function () { var v = clean(this.value) || 'MIA'; nm.textContent = v.toUpperCase(); nm.setAttribute('font-size', v.length > 7 ? 46 : v.length > 5 ? 56 : 74); });
    box.querySelector('[data-clean]').addEventListener('click', function () { g.textContent = ''; });
    box.querySelectorAll('input[type=radio]').forEach(function (r) { r.addEventListener('change', function () { splat(150 + Math.random() * 180, 120 + Math.random() * 220, r.value); }); });
  }

  /* ---- slime ---- */
  function slime(box) {
    var bench = box.querySelector('.bench'), cv = bench.querySelector('canvas'), c = cv.getContext('2d'), W = 0, H = 0, n = 44, P = [], M = [], cx, cy, R, hold = null, t = 0, raf = 0, on = false, last = 0, col = C.mint, still = 0;
    bench.classList.add('live');
    function rest(i) { var a = i / n * 6.283, r = R * (1 + .06 * Math.sin(3 * a + 1.2) + .06 * Math.max(0, Math.sin(a)) + .62 * Math.exp(-Math.pow((a - 1.18) / .15, 2)) + .4 * Math.exp(-Math.pow((a - 2.02) / .12, 2))); return [Math.cos(a) * r * 1.22, Math.sin(a) * r]; }
    function size() { var r = bench.getBoundingClientRect(), k = Math.min(devicePixelRatio || 1, 2); if (!r.width || Math.abs(r.width - W) < 2) return; W = r.width; H = r.height; cv.width = W * k; cv.height = H * k; c.setTransform(k, 0, 0, k, 0, 0); R = Math.min(W * .28, H * .33); cx = W / 2; cy = H * .43; P = []; for (var i = 0; i < n; i++) { var q = rest(i); P.push({ x: cx + q[0], y: cy + q[1], vx: 0, vy: 0 }); } wake(); }
    function mix() { M = []; var on = {}; box.querySelectorAll('input[type=checkbox]').forEach(function (b) { on[b.value] = b.checked; }); function add(k, m) { for (var i = 0; i < m; i++) M.push({ k: k, a: Math.random() * 6.283, d: Math.sqrt(Math.random()) * .86, r: Math.random() * 6.283, s: .6 + Math.random() * .7, c: [C.coral, C.butter, '#fff', C.blue, C.pink][Math.random() * 5 | 0] }); } if (on.b) add('b', 26); if (on.s) add('s', 32); if (on.g) add('g', 46); wake(); }
    function step(dt) {
      var i, p, q, a, b, d, f, sx = 0, sy = 0; t += dt;
      for (i = 0; i < n; i++) { p = P[i]; sx += p.x; sy += p.y; } sx /= n; sy /= n; var wob = calm ? 0 : 3.2;
      for (i = 0; i < n; i++) {
        p = P[i]; q = rest(i); a = P[(i + 1) % n]; b = P[(i + n - 1) % n]; var tx = cx + q[0] + Math.sin(t * 1.7 + i * .5) * wob, ty = cy + q[1] + Math.cos(t * 1.4 + i * .42) * wob, ks = hold ? 9 : 34;
        p.vx += ((tx - p.x) * ks + (a.x + b.x - 2 * p.x) * 85) * dt; p.vy += ((ty - p.y) * ks + (a.y + b.y - 2 * p.y) * 85) * dt;
        if (hold) { d = Math.abs(i - hold.i); d = Math.min(d, n - d); if (d < 5) { f = (1 - d / 5) * 240; p.vx += (hold.x - p.x) * f * dt; p.vy += (hold.y - p.y) * f * dt; p.vx *= 1 - Math.min(.9, 9 * dt); p.vy *= 1 - Math.min(.9, 9 * dt); } }
        p.vx *= 1 - Math.min(.9, 3.1 * dt); p.vy *= 1 - Math.min(.9, 3.1 * dt);
      }
      for (i = 0; i < n; i++) { p = P[i]; p.x += p.vx * dt; p.y += p.vy * dt; }
    }
    function edge(a) { a = (a % 6.283 + 6.283) % 6.283 / 6.283 * n; var i = a | 0, k = a - i, p = P[i % n], q = P[(i + 1) % n]; return [p.x + (q.x - p.x) * k, p.y + (q.y - p.y) * k]; }
    function path() { c.beginPath(); for (var i = 0; i <= n; i++) { var p = P[i % n], q = P[(i + 1) % n], x = (p.x + q.x) / 2, y = (p.y + q.y) / 2; if (!i) c.moveTo(x, y); else c.quadraticCurveTo(p.x, p.y, x, y); } c.closePath(); }
    function draw() {
      var i, m, e, x, y, mx = 0, my = 0; c.clearRect(0, 0, W, H); for (i = 0; i < n; i++) { mx += P[i].x; my += P[i].y; } mx /= n; my /= n;
      c.save(); c.translate(3, 9); path(); c.fillStyle = 'rgba(20,35,31,.15)'; c.fill(); c.restore(); path(); c.fillStyle = col; c.fill(); c.save(); path(); c.clip();
      c.fillStyle = 'rgba(20,35,31,.09)'; c.beginPath(); c.ellipse(mx, my + R * 1.15, R * 1.9, R * .72, 0, 0, 7); c.fill();
      for (i = 0; i < M.length; i++) {
        m = M[i]; e = edge(m.a); x = mx + (e[0] - mx) * m.d; y = my + (e[1] - my) * m.d; c.save(); c.translate(x, y); c.rotate(m.r);
        if (m.k === 'g') { var z = 4.6 * m.s * (calm ? 1 : .55 + .45 * Math.abs(Math.sin(t * 2.2 + m.r * 3))); c.fillStyle = '#fff'; c.beginPath(); for (var j = 0; j < 8; j++) { var r = j % 2 ? z * .3 : z, w = j * .7854; c.lineTo(Math.cos(w) * r, Math.sin(w) * r); } c.fill(); }
        else if (m.k === 's') { c.strokeStyle = m.c; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(-5, 0); c.lineTo(5, 0); c.stroke(); }
        else { c.fillStyle = C.cream; c.beginPath(); c.arc(0, 0, 5.4 * m.s, 0, 7); c.fill(); } c.restore();
      }
      c.strokeStyle = 'rgba(255,255,255,.72)'; c.lineWidth = Math.max(6, R * .085); c.lineCap = 'round'; c.beginPath(); for (i = 0; i < 7; i++) { e = edge(3.55 + i * .13); x = mx + (e[0] - mx) * .82; y = my + (e[1] - my) * .82; if (!i) c.moveTo(x, y); else c.lineTo(x, y); } c.stroke(); c.restore();
    }
    function loop(now) { raf = 0; if (!on) return; var dt = Math.min((now - last) / 1000 || .016, .033); last = now; step(dt / 2); step(dt / 2); draw(); still = calm && !hold ? still + dt : 0; if (still < 2.5) raf = requestAnimationFrame(loop); }
    function wake() { still = 0; if (on && !raf && W) { last = performance.now(); raf = requestAnimationFrame(loop); } }
    function pos(e) { var r = bench.getBoundingClientRect(); return [Math.max(8, Math.min(W - 8, e.clientX - r.left)), Math.max(8, Math.min(H - 8, e.clientY - r.top))]; }
    bench.addEventListener('pointerdown', function (e) { var p = pos(e), k = 0, m = 1e9; P.forEach(function (q, i) { var d = Math.hypot(q.x - p[0], q.y - p[1]); if (d < m) { m = d; k = i; } }); if (m > R * 1.1) return; hold = { i: k, x: p[0], y: p[1] }; try { bench.setPointerCapture(e.pointerId); } catch (x) {} wake(); });
    bench.addEventListener('pointermove', function (e) { if (!hold) return; var p = pos(e); hold.x = p[0]; hold.y = p[1]; });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (k) { bench.addEventListener(k, function () { hold = null; wake(); }); });
    box.querySelectorAll('input[type=checkbox]').forEach(function (b) { b.addEventListener('change', mix); });
    box.querySelectorAll('input[type=radio]').forEach(function (r) { r.addEventListener('change', function () { col = r.value; P.forEach(function (p, i) { p.vx += Math.cos(i / n * 6.283) * 90; p.vy += Math.sin(i / n * 6.283) * 90; }); wake(); }); });
    new IntersectionObserver(function (e) { on = e[0].isIntersecting && !document.hidden; if (on) { size(); wake(); } }, { rootMargin: '30px' }).observe(bench);
    document.addEventListener('visibilitychange', function () { on = !document.hidden; wake(); }); addEventListener('resize', size); mix(); size();
  }
  /* ---- cotton candy ---- */
  function candy(box) {
    var bench = box.querySelector('.bench'), w = bench.querySelector('.wand'), fl = bench.querySelector('.fluff'), hint = box.querySelector('.hint'), say = hint.textContent, N = 34, k = 0, g = 0, x = 300, y = 300, tx = 300, ty = 300, raf = 0, on = false, held = false, auto = 0, first = true, t = 0, last = 0, px = 0, py = 0;
    hint.setAttribute('aria-live', 'polite');
    function color() { var r = box.querySelector('input[type=radio]:checked'); return r ? r.value : C.pink; }
    function puff(i) { var a = i * 2.39996, r = Math.sqrt((i + .5) / N) * 78, q = 30 - 8 * i / N + i * 7 % 5; fl.appendChild(el('g', { transform: 'translate(' + (Math.cos(a) * r * .96).toFixed(1) + ' ' + (-118 + Math.sin(a) * r * 1.08).toFixed(1) + ')' }, '<g class="in"><circle r="' + q.toFixed(1) + '" fill="' + color() + '"/>' + (i % 3 === 1 ? '<circle r="' + q.toFixed(1) + '" fill="#fff" opacity=".28"/>' : '') + '<path d="M' + (-q * .45).toFixed(1) + ' ' + (q * .1).toFixed(1) + 'a' + (q * .5).toFixed(1) + ' ' + (q * .5).toFixed(1) + ' 0 1 1 ' + (q * .7).toFixed(1) + ' ' + (q * .42).toFixed(1) + '" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="3" stroke-linecap="round"/></g>')); }
    function grow(v) { if (g >= 1) return; g = Math.min(1, g + v); while (k < Math.round(g * N)) puff(k++); if (g >= 1) hint.textContent = 'That one’s done. Next kid, please!'; }
    function fresh() { fl.textContent = ''; k = 0; g = 0; hint.textContent = say; }
    function loop(now) {
      raf = 0; if (!on) return; var dt = Math.min((now - last) / 1000 || .016, .04); last = now; t += dt;
      if (auto > 0 && !held) { auto -= dt; tx = 240 + Math.cos(t * 5) * 92; ty = 300 + Math.sin(t * 5) * 8; grow(dt * .2); }
      var e = 1 - Math.pow(.0009, dt); x += (tx - x) * e; y += (ty - y) * e; w.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + ((x - 240) * .085).toFixed(1) + ')');
      if (auto > 0 || held || Math.abs(tx - x) > .3) raf = requestAnimationFrame(loop);
    }
    function wake() { if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); } }
    function pos(e) { var r = bench.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 480, (e.clientY - r.top) / r.height * 400]; }
    function go(p) { tx = Math.max(118, Math.min(362, p[0])); ty = 300 + Math.max(-9, Math.min(9, (p[1] - 200) / 18)); }
    bench.addEventListener('pointerdown', function (e) { var p = pos(e); held = true; auto = 0; px = p[0]; py = p[1]; go(p); try { bench.setPointerCapture(e.pointerId); } catch (z) {} wake(); });
    bench.addEventListener('pointermove', function (e) { if (!held) return; var p = pos(e); grow(Math.hypot(p[0] - px, p[1] - py) / 3400); px = p[0]; py = p[1]; go(p); wake(); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { bench.addEventListener(n, function () { held = false; }); });
    box.querySelector('[data-spin]').addEventListener('click', function () { if (g >= 1) fresh(); if (calm) { grow(.3); return; } auto = 1.7; wake(); });
    box.querySelector('[data-fresh]').addEventListener('click', function () { fresh(); grow(.1); });
    fresh(); grow(.35);
    new IntersectionObserver(function (e) { on = e[0].isIntersecting; bench.classList.toggle('run', on); if (on && first && !calm) { first = false; auto = 1.5; } wake(); }, { threshold: .25 }).observe(bench);
  }
  document.querySelectorAll('[data-toy]').forEach(function (b) { ({ jewelry: beads, tshirt: shirt, slime: slime, candy: candy })[b.dataset.toy](b); });
})();
