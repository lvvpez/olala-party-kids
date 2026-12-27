/* Olha's private checklist: keeps the answers on this phone, writes one message with all of them. Nothing is sent before the button is pressed. */
(function () {
  var f = document.querySelector('[data-note]'); if (!f) return;
  var KEY = 'olala-answers', wa = f.querySelector('[data-wa]'), cnt = f.querySelector('.cnt'), cp = f.querySelector('[data-copy]'), long_ = false;
  var A = [].slice.call(f.querySelectorAll('.ask')), I = [].slice.call(f.querySelectorAll('input,textarea'));

  function title(q) { return q.querySelector('legend span,.q span').textContent.trim(); }
  function grow(t) { t.style.height = 'auto'; t.style.height = t.scrollHeight + 4 + 'px'; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(I.map(function (i) { return i.type === 'checkbox' || i.type === 'radio' ? (i.checked ? i.name + '=' + i.value : 0) : (i.value ? { n: i.name, v: i.value } : 0); }).filter(Boolean))); } catch (e) { } }
  function load() {
    var L; try { L = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { L = []; }
    L.forEach(function (x) { I.forEach(function (i) { if (typeof x === 'string' ? i.type !== 'textarea' && i.name + '=' + i.value === x : i.name === x.n) { if (typeof x === 'string') i.checked = true; else i.value = x.v; } }); });
  }
  function text() {
    var n = 0, out = A.map(function (q) {
      var c = [].slice.call(q.querySelectorAll('.opts input:checked')).map(function (i) { return i.value; }), p = [].slice.call(q.querySelectorAll('[name=photo]:checked')).map(function (i) { return i.value; }), t = q.querySelector('textarea').value.trim();
      q.classList.toggle('done', !!(c.length || p.length || t)); if (!c.length && !p.length && !t) return ''; n++;
      return q.dataset.q + '. ' + title(q) + '\n> ' + [c.join(', '), p.length ? 'Photos to take down: ' + p.join(', ') : '', t].filter(Boolean).join('\n> ');
    }).filter(Boolean);
    cnt.textContent = n; return n ? 'My answers for the new Olala site (' + n + ' of ' + f.dataset.n + ')\n\n' + out.join('\n\n') : '';
  }
  function paint() {
    var t = text(), u = encodeURIComponent(t); long_ = u.length > 6500; f.classList.toggle('has', !!t);
    wa.href = 'https://wa.me/?text=' + (long_ ? encodeURIComponent('My answers for the new Olala site are copied. Press and hold here, then tap Paste.') : u); wa.setAttribute('aria-disabled', t ? 'false' : 'true');
  }
  function copy(t, done) {
    function old() { var a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;top:0;left:0;opacity:0'; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); done(); } catch (e) { } a.remove(); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, old); else old();
  }
  f.addEventListener('input', function (e) { if (e.target.tagName === 'TEXTAREA') grow(e.target); save(); paint(); });
  f.addEventListener('change', function () { save(); paint(); });
  wa.addEventListener('click', function (e) { var t = text(); if (!t) { e.preventDefault(); f.querySelector('.eight').scrollIntoView(); return; } if (long_) copy(t, function () { }); });
  cp.addEventListener('click', function () { var t = text(); if (!t) return; copy(t, function () { cp.textContent = 'Copied'; setTimeout(function () { cp.textContent = 'Copy'; }, 2200); }); });
  f.addEventListener('toggle', function (e) { if (e.target.open) [].forEach.call(e.target.querySelectorAll('textarea'), grow); }, true);
  load(); paint(); [].forEach.call(f.querySelectorAll('.eight textarea'), grow);
}());
