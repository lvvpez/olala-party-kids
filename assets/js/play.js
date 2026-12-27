/* Bubbles you can pop and paper ribbons you can throw. Canvas 2D, stopped when off screen, never blocks scrolling. */
(function () {
  'use strict';
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches, base = (document.currentScript && document.currentScript.dataset.img) || '';
  var small = innerWidth < 760;

  /* one loop per canvas, running only while its section is on screen and the tab is visible */
  function stage(cv, host, step, onsize) {
    var c = cv.getContext('2d'), S = { w: 0, h: 0, c: c, on: false, t: 0 }, seen = false, raf = 0, last = 0;
    function size() {
      var r = host.getBoundingClientRect(), k = small ? 1 : Math.min(devicePixelRatio || 1, 1.25);
      if (!r.width) return; var w = Math.round(r.width), h = Math.round(r.height); if (w === S.w && Math.abs(h - S.h) < 90 && S.w) return;
      S.w = w; S.h = h; cv.width = w * k; cv.height = h * k; c.setTransform(k, 0, 0, k, 0, 0); if (onsize) onsize(S);
    }
    function loop(now) {
      raf = 0; if (!S.on) return; var dt = Math.min((now - last) / 1000 || .016, .05); last = now; S.t += dt;
      c.clearRect(0, 0, S.w, S.h); step(S, dt); raf = requestAnimationFrame(loop);
    }
    function state() { var go = seen && !document.hidden; if (go && !S.on) { S.on = true; last = performance.now(); if (!raf) raf = requestAnimationFrame(loop); } else if (!go) S.on = false; }
    new IntersectionObserver(function (e) { seen = e[0].isIntersecting; state(); }, { rootMargin: '40px' }).observe(host);
    document.addEventListener('visibilitychange', state); addEventListener('resize', size); size(); return S;
  }
  function point(host, fn) { return function (e) { var r = host.getBoundingClientRect(); fn(e.clientX - r.left, e.clientY - r.top, e); }; }

  /* ---------- bubbles ---------- */
  function bubbles(cv, host, o) {
    if (calm || !cv) return null; o = o || {};
    var spr = [1, 2, 3].map(function (n) { var i = new Image(); i.src = base + 'bulle-' + n + '.webp'; return i; });
    var L = [], D = [], px = -999, py = -999, pv = 0, n = o.n || (small ? 9 : 17), rmin = o.rmin || (small ? 9 : 12), rmax = o.rmax || (small ? 34 : 58), popped = 0;
    function born(S, first) {
      var r = rmin + Math.pow(Math.random(), 1.8) * (rmax - rmin), x0 = o.from ? o.from(S) : null;
      return { r: r, x: x0 ? x0[0] + (Math.random() - .5) * 60 : Math.random() * S.w, y: first ? Math.random() * S.h : (x0 ? x0[1] : S.h + r + Math.random() * 90), vx: (Math.random() - .5) * 8, vy: -(16 + 26 * (1 - r / rmax)) * (o.speed || 1), f: Math.random() * 6.3, w: .5 + Math.random() * .8, s: spr[Math.random() * 3 | 0], a: Math.random() * 6.3, va: (Math.random() - .5) * .25, k: first ? 1 : 0 };
    }
    function pop(b) {
      popped++; b.dead = true; var m = 7 + b.r / 5 | 0;
      for (var i = 0; i < m; i++) { var a = i / m * 6.283 + Math.random() * .5, v = 60 + Math.random() * 130; D.push({ x: b.x + Math.cos(a) * b.r * .92, y: b.y + Math.sin(a) * b.r * .92, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, r: 1.1 + Math.random() * 2.1, t: 0, h: Math.random() * 360 }); }
      D.push({ x: b.x, y: b.y, ring: b.r, t: 0 }); if (o.onpop) o.onpop(popped);
    }
    var S = stage(cv, host, function (S, dt) {
      var c = S.c, i, b; while (L.length < n) L.push(born(S, !S.warm)); S.warm = 1;
      for (i = L.length - 1; i >= 0; i--) {
        b = L[i]; if (b.dead) { L.splice(i, 1); continue; }
        b.k = Math.min(1, b.k + dt * 2.4); b.f += dt * b.w; b.a += b.va * dt;
        var dx = b.x - px, dy = b.y - py, d = Math.hypot(dx, dy) || 1, R = b.r + 95; if (d < R) { var g = (1 - d / R) * 240 * dt; b.vx += dx / d * g; b.vy += dy / d * g; }
        b.vx += Math.sin(b.f) * 9 * dt; b.vx *= 1 - .7 * dt; b.vy += (-(16 + 26 * (1 - b.r / rmax)) * (o.speed || 1) - b.vy) * .9 * dt;
        b.x += b.vx * dt + Math.sin(b.f * 1.3) * .16; b.y += b.vy * dt;
        if (b.y < -b.r * 2 || b.x < -b.r * 3 || b.x > S.w + b.r * 3) { L[i] = born(S); continue; }
        if (b.s.complete && b.s.naturalWidth) { var q = b.r * 2 * (.4 + .6 * b.k), wx = 1 + Math.sin(b.f * 3.1) * .018, wy = 1 - Math.sin(b.f * 3.1) * .018; c.save(); c.globalAlpha = b.k; c.translate(b.x, b.y); c.rotate(Math.sin(b.a) * .22); c.drawImage(b.s, -q / 2 * wx, -q / 2 * wy, q * wx, q * wy); c.restore(); }
      }
      for (i = D.length - 1; i >= 0; i--) {
        b = D[i]; b.t += dt; if (b.t > .55) { D.splice(i, 1); continue; }
        if (b.ring) { c.strokeStyle = 'rgba(255,255,255,' + (.8 * (1 - b.t / .3)).toFixed(2) + ')'; if (b.t < .3) { c.lineWidth = 2 * (1 - b.t / .3) + .2; c.beginPath(); c.arc(b.x, b.y, b.ring * (1 + b.t * 1.2), 0, 6.283); c.stroke(); } continue; }
        b.vy += 420 * dt; b.vx *= 1 - 2 * dt; b.x += b.vx * dt; b.y += b.vy * dt; c.fillStyle = 'hsla(' + (b.h | 0) + ',85%,82%,' + (1 - b.t / .55).toFixed(2) + ')'; c.beginPath(); c.arc(b.x, b.y, b.r, 0, 6.283); c.fill();
      }
    });
    host.addEventListener('pointermove', point(host, function (x, y, e) { if (e.pointerType !== 'touch') { px = x; py = y; } }), { passive: true });
    host.addEventListener('pointerleave', function () { px = py = -999; });
    host.addEventListener('pointerdown', point(host, function (x, y) { for (var i = L.length - 1; i >= 0; i--) { var b = L[i]; if (!b.dead && Math.hypot(b.x - x, b.y - y) < Math.max(b.r * 1.15, 24)) { pop(b); break; } } }), { passive: true });
    return { burst: function (x, y, r) { pop({ x: x, y: y, r: r }); }, count: function () { return popped; } };
  }

  /* ---------- paper ribbons ---------- */
  function ribbons(cv, host, o) {
    if (calm || !cv) return null; o = o || {};
    var cols = o.colors || [['#F4F6F7', '#AEB9BE'], ['#FF6B4F', '#C5371F'], ['#F5CECC', '#D29592'], ['#F2F5F6', '#9FACB2'], ['#8CC6CC', '#4E8C94']], L = [], max = o.n || (small ? 44 : 150), pile, pc, H = [], px = 0, py = 0, idle = 0;
    function make(x, y, vx, vy) { var c = cols[Math.random() * cols.length | 0]; return { x: x, y: y, vx: vx, vy: vy, l: (small ? 26 : 34) + Math.random() * (small ? 44 : 66), w: 2.4 + Math.random() * 3.2, a: Math.random() * 6.3, va: (Math.random() - .5) * 7, p: Math.random() * 6.3, vp: 3 + Math.random() * 6, k: .05 + Math.random() * .05, m: 3 + Math.random() * 8, c: c, z: .7 + Math.random() * .6 }; }
    function draw(c, r) {
      var n = 7, i, s, ds = r.l / n, ca = Math.cos(r.a), sa = Math.sin(r.a), pX = 0, pY = 0, pw = 0;
      for (i = 0; i <= n; i++) {
        s = -r.l / 2 + i * ds; var off = Math.sin(s * r.k + r.p * .4) * r.m, tw = Math.cos(s * r.k * 1.7 + r.p), X = r.x + ca * s - sa * off, Y = r.y + sa * s + ca * off, w = r.w * Math.max(.16, Math.abs(tw));
        if (i) { c.fillStyle = tw > 0 ? r.c[0] : r.c[1]; c.beginPath(); c.moveTo(pX + sa * pw, pY - ca * pw); c.lineTo(X + sa * w, Y - ca * w); c.lineTo(X - sa * w, Y + ca * w); c.lineTo(pX - sa * pw, pY + ca * pw); c.fill(); }
        pX = X; pY = Y; pw = w;
      }
    }
    function blast(S, k) { for (var i = 0; i < k; i++) { var left = i % 2, a = -1.57 + (left ? 1 : -1) * (.12 + Math.random() * .62), v = (S.h * 1.15 + Math.random() * S.h * .95); L.push(make(left ? -8 : S.w + 8, S.h * (.72 + Math.random() * .2), Math.cos(a) * v * .95 * (left ? 1 : 1), Math.sin(a) * v)); } }
    var S = stage(cv, host, function (S, dt) {
      var c = S.c, i, r; if (!S.warm) { S.warm = 1; blast(S, max * .72 | 0); }
      idle += dt; if (L.length < max * (o.keep || .3) && idle > .12) { idle = 0; L.push(make(Math.random() * S.w, -40, (Math.random() - .5) * 40, 40)); }
      if (pile) c.drawImage(pile, 0, 0, S.w, S.h);
      for (i = L.length - 1; i >= 0; i--) {
        r = L[i]; var term = 62 * r.z + 26, drag = r.vy < 0 ? 1.15 : 2.4; r.vy += (r.vy < term ? 620 : 0) * dt; r.vy -= (r.vy - term) * drag * dt; r.vx *= 1 - 1.25 * dt; r.vx += Math.sin(r.p * .5) * 90 * dt; r.va *= 1 - .5 * dt; r.a += r.va * dt; r.p += r.vp * dt; r.x += r.vx * dt; r.y += r.vy * dt;
        var col = Math.max(0, Math.min(H.length - 1, r.x / 24 | 0)), floor = S.h - 3 - (H[col] || 0);
        if (r.y > floor && r.vy > 0) { if (pc && H[col] < S.h * (o.pile || .1)) { r.y = floor; r.a = (Math.random() - .5) * .9; draw(pc, r); H[col] += 1.1; if (H[col + 1] < H[col]) H[col + 1] += .4; if (H[col - 1] < H[col]) H[col - 1] += .4; } L.splice(i, 1); continue; }
        if (r.x < -90 || r.x > S.w + 90) { L.splice(i, 1); continue; } draw(c, r);
      }
    }, function (S) { pile = document.createElement('canvas'); var k = cv.width / S.w; pile.width = cv.width; pile.height = cv.height; pc = pile.getContext('2d'); pc.setTransform(k, 0, 0, k, 0, 0); H = []; for (var i = 0; i < S.w / 24 + 1; i++) H.push(0); });
    var lx = 0, ly = 0, lt = 0;
    function throwAt(x, y, dx, dy, many) { for (var i = 0; i < L.length; i++) { var r = L[i], d = Math.hypot(r.x - x, r.y - y); if (d < 130) { var g = 1 - d / 130; r.vx += dx * g * 5; r.vy += dy * g * 5 - 40 * g; r.va += (Math.random() - .5) * 16 * g; } } if (L.length < max * 1.5) for (i = 0; i < many; i++) L.push(make(x + (Math.random() - .5) * 26, y + (Math.random() - .5) * 26, dx * 7 + (Math.random() - .5) * 330, dy * 7 - 120 - Math.random() * 300)); }
    host.addEventListener('pointermove', point(host, function (x, y) { var now = performance.now(), dx = x - lx, dy = y - ly; if (now - lt < 120) throwAt(x, y, Math.max(-40, Math.min(40, dx)), Math.max(-40, Math.min(40, dy)), Math.hypot(dx, dy) > 14 ? 1 : 0); lx = x; ly = y; lt = now; }), { passive: true });
    host.addEventListener('pointerdown', point(host, function (x, y) { lx = x; ly = y; lt = performance.now(); throwAt(x, y, 0, -14, small ? 9 : 14); }), { passive: true });
    return { blast: function () { blast(S, max * .5 | 0); } };
  }

  /* ---------- cut-out shapes falling once, for the other show pages ---------- */
  function pieces(cv, host, o) {
    if (calm || !cv) return null; var L = [], P = (o.shapes || []).map(function (d) { return new Path2D(d); }), n = o.n || (small ? 16 : 30), done = false;
    stage(cv, host, function (S, dt) {
      var c = S.c, i, b; if (!S.warm) { S.warm = 1; for (i = 0; i < n; i++) L.push({ x: Math.random() * S.w, y: -30 - Math.random() * S.h * .9, v: 60 + Math.random() * 80, a: Math.random() * 6.3, va: (Math.random() - .5) * 2.4, f: Math.random() * 6.3, k: (o.size || 1) * (.5 + Math.random() * .8), p: P[Math.random() * P.length | 0], c: o.colors[Math.random() * o.colors.length | 0] }); }
      if (done) return; var alive = 0;
      for (i = 0; i < L.length; i++) { b = L[i]; if (b.y > S.h + 40) continue; alive++; b.f += dt * 1.7; b.a += b.va * dt; b.y += b.v * dt; b.x += Math.sin(b.f) * 26 * dt; c.save(); c.translate(b.x, b.y); c.rotate(b.a); c.scale(b.k * (Math.abs(Math.cos(b.f)) * .7 + .3), b.k); c.fillStyle = b.c; c.fill(b.p); c.restore(); }
      if (!alive) done = true;
    });
  }
  /* ---------- dry ice fog on the floor; a tap fires a smoke ring ---------- */
  function fog(cv, host, o) {
    if (calm || !cv) return null; o = o || {}; var L = [], K = [], n = o.n || (small ? 20 : 34), px = -999, py = -999, vx = 0, spr = document.createElement('canvas'), q = spr.getContext('2d'), i;
    spr.width = spr.height = 160;
    for (i = 0; i < 9; i++) { var a = i / 9 * 6.283, x = 80 + Math.cos(a) * 26 * (i % 2 ? 1 : .55), y = 80 + Math.sin(a) * 22 * (i % 3 ? 1 : .5), r = 40 + (i * 7) % 14, g = q.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(255,255,255,.30)'); g.addColorStop(.55, 'rgba(255,255,255,.13)'); g.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = g; q.fillRect(0, 0, 160, 160); }
    function born(S, first) { var r = (small ? 60 : 95) + Math.random() * (small ? 80 : 150); return { x: first ? Math.random() * S.w : (Math.random() < .5 ? -r : S.w + r), y: S.h - Math.random() * S.h * .2, r: r, vx: (Math.random() - .5) * 34, vy: 0, a: Math.random() * 6.3, va: (Math.random() - .5) * .3, t: 0, m: 9 + Math.random() * 12, k: .55 + Math.random() * .45 }; }
    var S = stage(cv, host, function (S, dt) {
      var c = S.c, i, b; while (L.length < n) L.push(born(S, !S.warm)); S.warm = 1; vx *= 1 - 3 * dt;
      for (i = 0; i < L.length; i++) {
        b = L[i]; b.t += dt; b.a += b.va * dt; var dx = b.x - px, dy = b.y - py, d = Math.hypot(dx, dy) || 1, R = b.r + 70; if (d < R) { var g = 1 - d / R; b.vx += (dx / d * 210 + vx * 3) * g * dt; b.vy += dy / d * 170 * g * dt; }
        b.vx *= 1 - .5 * dt; b.vy += (S.h - S.h * .07 - b.y) * .5 * dt; b.vy *= 1 - 1.4 * dt; b.x += (b.vx + Math.sin(b.t * .4 + b.a) * 9) * dt; b.y += b.vy * dt;
        var k = Math.min(1, b.t / 1.6) * Math.min(1, Math.max(0, (b.m + 6 - b.t) / 5)) * b.k; if (b.t > b.m + 6 || b.x < -b.r * 1.6 || b.x > S.w + b.r * 1.6) { L[i] = born(S, true); L[i].y = S.h; continue; }
        c.save(); c.globalAlpha = k; c.translate(b.x, b.y); c.rotate(b.a); c.drawImage(spr, -b.r, -b.r * .72, b.r * 2, b.r * 1.44); c.restore();
      }
      for (i = K.length - 1; i >= 0; i--) { b = K[i]; b.t += dt; if (b.t > 1.7) { K.splice(i, 1); continue; } var e = b.t / 1.7, y = b.y - 330 * (1 - Math.pow(1 - e, 2.2)), rx = 26 + 96 * e, ry = rx * .34; c.globalAlpha = .95 * (1 - e * e); for (var j = 0; j < 22; j++) { var u = j / 22 * 6.283 + b.t; c.drawImage(spr, b.x + Math.cos(u) * rx - 22 - 10 * e, y + Math.sin(u) * ry - 22 - 10 * e, 44 + 20 * e, 44 + 20 * e); } c.globalAlpha = 1; }
    });
    host.addEventListener('pointermove', point(host, function (x, y, e) { if (e.pointerType !== 'touch') { vx = Math.max(-60, Math.min(60, x - px)); px = x; py = y; } }), { passive: true });
    host.addEventListener('pointerleave', function () { px = py = -999; });
    host.addEventListener('pointerdown', point(host, function (x, y) { if (K.length < 5) K.push({ x: x, y: y, t: 0 }); }), { passive: true });
    return { ring: function (x, y) { K.push({ x: x, y: y, t: 0 }); } };
  }
  window.OlalaPlay = { bubbles: bubbles, ribbons: ribbons, pieces: pieces, fog: fog, calm: calm };
})();
