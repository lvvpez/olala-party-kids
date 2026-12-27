/* Two small tools for the parent guides: the party clock and the age cake. Both work as plain HTML without this file. */
(function () {
  'use strict';
  var M = Math, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  var k = document.querySelector('[data-clock]');
  if (k) {
    var hour = function (m) { return ((M.floor(m / 60) + 11) % 12 + 1) + ':' + ('0' + m % 60).slice(-2); }, ap = function (m) { return m < 720 ? ' AM' : ' PM'; }, B = k.dataset.base, D = k.dataset;
    var sit = 'Everybody sits. Really.', loud = 'The loud part.', plan = {
      60: [[60, 'pro', 'One hour with us', 'A character with games, or one show.']],
      90: [[60, 'pro', 'Games and balloons', loud], [30, 'sho', 'The show', sit]],
      120: [[45, 'pro', 'Games and dancing', loud], [30, 'sho', 'The show', sit], [45, 'fac', 'Faces and cotton candy', 'Two lines, one tiger.']]
    }, say = {
      60: ['Two hours, door to door. Right for little ones and small apartments.', 'entertainers/', 'A character is ' + D.p60],
      90: ['Two and a half hours. Games first, then a show while everyone catches their breath.', 'packages/', 'The Star Package is ' + D.p90],
      120: ['Three hours in all. Good for big kids. For under-fives, take the shorter program.', 'packages/', 'The Ultimate Package is ' + D.p120]
    };
    var v = function (n) { return (k.querySelector('[name=' + n + ']:checked') || k.querySelector('[name=' + n + ']')).value; }, last = '';
    var draw = function () {
      var s = +v('s'), p = +v('p'), g = v('g') === '1', L = [[g ? 60 : 30, 'arr', 'Coats, snacks, hellos', g ? 'The first half hour is just you.' : 'Doors open. Pizza first, socks later.']].concat(plan[p], [[30, 'cak', 'Cake, song, shoes', 'One group photo while they’re all here.']]), t = s, h = '', key = s + '|' + p + g;
      if (key === last) return; last = key;
      L.forEach(function (x, i) { h += '<li class="' + x[1] + '" style="--m:' + x[0] + ';--i:' + i + '"><time>' + hour(t) + '</time><div><b>' + x[2] + '</b><span>' + x[3] + '</span></div></li>'; t += x[0]; });
      k.querySelector('.strip').innerHTML = h + '<li class="end" style="--i:' + L.length + '"><time>' + hour(t) + '</time><div><b>Home time</b></div></li>';
      k.querySelector('.bell b').textContent = hour(s + L[0][0]) + ap(s + L[0][0]);
      var q = say[p], el = k.querySelector('.say'); el.innerHTML = q[0] + (g ? ' Write ' + hour(s) + ' on the invitation, and tell your sister ' + hour(s - 30) + '.' : '') + ' <a href="' + B + q[1] + '">' + q[2] + '</a>.';
      k.classList.remove('go'); if (!calm) { void k.offsetWidth; k.classList.add('go'); }
    };
    k.addEventListener('change', draw);
  }

  var a = document.querySelector('[data-ages]');
  if (a) {
    var C = [['#F25C43', '#FADAD8'], ['#79ABB2', '#DCECEF'], ['#FAEAE9', '#F6A9B8'], ['#E5989B', '#FCEEEE']], r = a.querySelector('input'), cds = a.querySelector('.cds'), n0 = +r.value, b = a.querySelector('.wish'), tm;
    var candle = function (i, n) {
      var x = 310 + (i - (n - 1) / 2) * M.min(38, 232 / M.max(1, n - 1)), c = C[i % 4], h = 50 - i % 3 * 5, s = '', q;
      for (q = 4; q < h - 8; q += 13) s += '<path d="M-5.5 ' + (-h + q + 6) + 'l11-6v5l-11 6z" fill="' + c[1] + '"/>';
      return '<g class="cd" style="--i:' + i + '" transform="translate(' + x.toFixed(1) + ' 152)"><g class="gr"><rect x="-5.5" y="' + -h + '" width="11" height="' + h + '" rx="2" fill="' + c[0] + '"/>' + s + '<path d="M0 ' + -h + 'v-6" stroke="#14231F" stroke-width="2"/><g class="fl"><path d="M0 ' + (-h - 26) + 'c7 8 8 13 4 18a5.5 5.5 0 0 1-8 0c-4-5-3-10 4-18z" fill="#FF9A3D"/><path d="M0 ' + (-h - 16) + 'c3 4 3 6 1.4 8a2.3 2.3 0 0 1-2.8 0c-1.6-2-1.6-4 1.4-8z" fill="#FFF1B8"/></g></g></g>';
    };
    var light = function () {
      var n = +r.value, s = '', i; a.querySelector('output').textContent = n; if (n === n0) return;
      for (i = 0; i < n; i++) s += candle(i, n); cds.innerHTML = s; for (i = n0; i < n; i++) cds.children[i].classList.add('new'); n0 = n; a.classList.remove('out');
      a.querySelectorAll('.pn').forEach(function (p) { p.hidden = n < +p.dataset.a || n > +p.dataset.z; });
    };
    r.addEventListener('input', light);
    b.addEventListener('click', function () { clearTimeout(tm); a.classList.add('out'); b.textContent = 'Wish granted'; tm = setTimeout(function () { a.classList.remove('out'); b.textContent = 'Make a wish'; }, 2600); });
  }
})();
