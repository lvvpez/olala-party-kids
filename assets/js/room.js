/* Will it fit? A living room from above: two feet per child on the floor, six feet for the performer, a sofa if it stays. */
(function () {
  'use strict';
  var box = document.querySelector('[data-room]'); if (!box) return;
  var svg = box.querySelector('svg'), base = box.dataset.base, $ = function (n) { return box.querySelector('[name=' + n + ']'); }, C = ['#F25C43', '#F0CAC8', '#94C6CD', '#F6A9B8', '#79ABB2'], M = Math, last = '';
  var f = function (v) { return v.toFixed(1); };
  function hat(x, y, r, i) { var s = '', k, a, b; for (k = 0; k < 3; k++) { a = k * 2.0944 + i; b = a + 1.0472; s += 'M0 0L' + f(r * M.cos(a)) + ' ' + f(r * M.sin(a)) + 'A' + f(r) + ' ' + f(r) + ' 0 0 1 ' + f(r * M.cos(b)) + ' ' + f(r * M.sin(b)) + 'Z'; } return '<g class="kid" style="--i:' + i + '" transform="translate(' + f(x) + ' ' + f(y) + ')"><circle r="' + f(r) + '" fill="' + C[i % 5] + '"/><path d="' + s + '" fill="#fff" opacity=".75"/><circle r="' + f(r * .3) + '" fill="#fff" stroke="#1C1F1E" stroke-width="1.2"/></g>'; }
  function star(x, y, r) { var p = [], i, q; for (i = 0; i < 14; i++) { q = i % 2 ? r * .72 : r; p.push(f(M.sin(i * M.PI / 7) * q) + ' ' + f(-M.cos(i * M.PI / 7) * q)); } return '<g transform="translate(' + f(x) + ' ' + f(y) + ')"><path d="M' + p.join('L') + 'Z" fill="#F0CAC8" stroke="#1C1F1E" stroke-width="2"/><text y="' + f(r * .22) + '" text-anchor="middle" font-size="' + f(r * .72) + '" font-family="Sansita,serif" font-weight="900" fill="#1C1F1E">Us</text></g>'; }
  function sofa(x, y, k, h) { var H = h * k; return '<g transform="translate(' + f(x) + ' ' + f(y - H / 2) + ')"><rect width="' + f(2.8 * k) + '" height="' + f(H) + '" rx="' + f(.5 * k) + '" fill="#5E8F96"/>' + [.6 * k, H / 2 + .1 * k].map(function (t) { return '<rect x="' + f(.25 * k) + '" y="' + f(t) + '" width="' + f(1.7 * k) + '" height="' + f(H / 2 - .7 * k) + '" rx="' + f(.3 * k) + '" fill="#A8D0D6"/>'; }).join('') + '<g transform="translate(' + f(1.1 * k) + ' ' + f(H * .73) + ') scale(' + f(k / 22) + ')"><path d="M-15 3C-17-12-3-19 8-14 19-9 20 6 11 13 2 20-13 16-15 3Z" fill="#1C1F1E"/><path d="M-13-6-16-17-5-14M-3-15 5-22 8-12" fill="#1C1F1E"/><path d="M12 11C23 15 26 4 20-1" fill="none" stroke="#1C1F1E" stroke-width="5" stroke-linecap="round"/></g></g>'; }
  function link(u, t) { return '<a href="' + base + u + '">' + t + '</a>'; }
  function draw() {
    var l = +$('l').value, w = +$('w').value, n = +$('k').value, s = $('sofa').checked, o = '', i, c, j, m, q = 0,
      end = l - (s ? 3.2 : .5), cols = M.max(0, M.floor((end - 6) / 2.25)), rows = M.max(1, M.floor((w - 1) / 2.25)), cap = cols * rows, mode = cap >= n * 1.6 ? 'big' : cap >= n ? 'fits' : '', tl = M.max(4, M.min(l - (s ? 8.6 : 5.4), n * .62 + 2)), seats = 2 * M.floor(tl / 1.9) + 1;
    if (!mode) mode = seats >= n && w >= 7.5 ? 'table' : 'no';
    var k = M.min(560 / l, (mode === 'no' ? 306 : 360) / w), L = l * k, W = w * k, x0 = (600 - L) / 2, y0 = mode === 'no' ? 18 + (306 - W) / 2 : (400 - W) / 2;
    box.querySelectorAll('input[type=range]').forEach(function (r) { r.parentNode.querySelector('output').textContent = r.value + r.dataset.u; });
    o += '<rect x="' + f(x0 - 9) + '" y="' + f(y0 - 9) + '" width="' + f(L + 18) + '" height="' + f(W + 18) + '" rx="4" fill="#14231F"/><rect x="' + f(x0) + '" y="' + f(y0) + '" width="' + f(L) + '" height="' + f(W) + '" fill="#F1D6A6"/><path d="'; for (i = 1; i < w; i++) o += 'M' + f(x0) + ' ' + f(y0 + i * k) + 'h' + f(L); o += '" stroke="#14231F" stroke-opacity=".09" stroke-width="1.5"/>';
    o += '<path d="M' + f(x0 + L * .3) + ' ' + f(y0 - 4.5) + 'h' + f(L * .4) + '" stroke="#BFE0E2" stroke-width="7"/><path d="M' + f(x0 + 6) + ' ' + f(y0 + W + 4.5) + 'h' + f(M.min(3 * k, L * .3)) + '" stroke="#F1D6A6" stroke-width="10"/>';
    if (s) o += sofa(x0 + L - 3 * k, y0 + W / 2, k, M.min(7, w - 1.5));
    o += star(x0 + (mode === 'table' ? 1.9 : 2.9) * k, y0 + W / 2, (mode === 'table' ? 1.35 : 1.7) * k);
    if (mode === 'table') {
      var tx = x0 + 3.7 * k, tw = tl * k, side = M.floor(tl / 1.9), at = function (z) { return tx + (z + .5) * tw / side; };
      o += '<rect x="' + f(tx) + '" y="' + f(y0 + W / 2 - 1.3 * k) + '" width="' + f(tw) + '" height="' + f(2.6 * k) + '" rx="8" fill="#FFFAF0" stroke="#14231F" stroke-width="2"/>'; for (i = 0; i < side * 3; i++) o += '<circle cx="' + f(tx + (i + .7) * tw / (side * 3 + .4)) + '" cy="' + f(y0 + W / 2 + (i % 3 - 1) * .45 * k) + '" r="' + f(.17 * k) + '" fill="' + C[i % 5] + '"/>';
      for (i = 0; i < n; i++) { if (i === 2 * side) o += hat(tx + tw + .95 * k, y0 + W / 2, .74 * k, i); else o += hat(at(i >> 1), y0 + W / 2 + (i % 2 ? 1 : -1) * 2.2 * k, .74 * k, i); }
    } else {
      var rx = x0 + 6 * k, rw = M.max(0, end - 6) * k; if (rw > 12) o += '<rect x="' + f(rx) + '" y="' + f(y0 + .5 * k) + '" width="' + f(rw) + '" height="' + f(W - k) + '" rx="12" fill="#D9563D"/><rect x="' + f(rx + 7) + '" y="' + f(y0 + .5 * k + 7) + '" width="' + f(M.max(0, rw - 14)) + '" height="' + f(W - k - 14) + '" rx="8" fill="none" stroke="#FFFAF0" stroke-width="2.5" stroke-dasharray="7 7"/>';
      if (mode === 'big') for (i = 0; i < n; i++) { c = M.floor((i + .5) * cap / n); j = c % rows; m = c / rows | 0; o += hat(rx + (m + .5 + M.sin(i * 5.3) * .16) * rw / cols, y0 + W / 2 + (j - (rows - 1) / 2 + M.cos(i * 3.7) * .16) * ((w - 1.6) / rows) * k, .82 * k, i); }
      else for (c = 0; c < cols && q < n; c++) { m = M.min(rows, n - q); for (j = 0; j < m; j++) o += hat(rx + (c + .5) * rw / cols, y0 + W / 2 + (j - (m - 1) / 2) * M.min(2.6, (w - 1) / rows) * k, .82 * k, q++); }
      if (mode === 'no') for (i = 0; q < n && i < 13; i++, q++) o += hat(46 + i * 42, 366, 17, q);
    }
    svg.innerHTML = o;
    var T = {
      big: ['Room to dance.', n + ' kids have space to move, so pick something with running in it.', link('shows/paper-show-disco-nyc/', 'Paper Show') + link('shows/bubble-show-nyc/', 'Bubble Show') + link('shows/superhero-show-nyc/', 'Superhero Show')],
      fits: ['Cozy, and it works.', n + ' kids on the rug, us in front' + (s ? ', the cat on the sofa.' : '.'), link('shows/puppet-show-nyc/', 'Puppet Show') + link('shows/science-show-nyc/', 'Science Show') + link('entertainers/', 'A character')],
      table: ['Use the table.', 'The floor is tight for ' + n + ', but they fit around a table. We can run the whole party there.', link('workshops/slime-making-birthday-party-nyc/', 'Slime') + link('workshops/jewelry-bracelet-making-party-nyc/', 'Bracelets') + link('workshops/canvas-painting-birthday-party-nyc/', 'Canvas')],
      no: ['Time for plan B.', n + ' kids need more floor than this. ' + (s ? 'Move the sofa, try' : 'Try') + ' your building’s playroom, or trim the guest list and blame the lease.', link('locations/', 'Where we go') + link('faq/', 'Questions') + link('guides/how-to-host-kids-party-small-nyc-apartment/', 'Small apartment guide')]
    }[mode];
    if (mode + n + s !== last) { last = mode + n + s; box.querySelector('.v').textContent = T[0]; box.querySelector('.w').textContent = T[1]; box.querySelector('.lk').innerHTML = T[2]; box.dataset.mode = mode; }
  }
  box.addEventListener('input', draw); draw();
})();
