/* Fast, zero-reflow Party & Price Builder. Nothing is stored or sent until the parent taps send. */
(function () {
  'use strict';
  var f = document.querySelector('form[data-builder]'); if (!f) return;
  var $ = function (s) { return f.querySelector(s); }, $$ = function (s) { return [].slice.call(f.querySelectorAll(s)); }, D = f.dataset, usd = function (n) { return '$' + n.toLocaleString('en-US'); };
  var q = new URLSearchParams(location.search), more = $('.more');

  function kind(k) { $$('[name=kind]').forEach(function (i) { i.checked = i.value === k; }); }
  function pick(sel) { var i = $(sel); if (i) { i.checked = true; return true; } }
  var pk = q.get('package') || q.get('pack'), wk = q.get('workshop') || q.get('work');
  if (pk && pick('[name=pack][value="' + CSS.escape(pk) + '"]')) kind('pack');
  if (q.get('show') && $('[name=show] option[value="' + CSS.escape(q.get('show')) + '"]')) { kind('show'); $('[name=show]').value = q.get('show'); }
  if (wk && pick('[name=work][value="' + CSS.escape(wk) + '"]')) kind('work');
  if (q.get('pros') && pick('[name=pros][value="' + CSS.escape(q.get('pros')) + '-' + CSS.escape(q.get('hours') || '1') + '"]')) kind('pros');
  var told = {};
  if (q.get('kids')) { $('[name=kids]').value = Math.max(1, Math.min(200, parseInt(q.get('kids'), 10) || 10)); told.kids = 1; }
  if (/^\d{4}-\d\d-\d\d$/.test(q.get('date') || '')) $('[name=date]').value = q.get('date');
  if (q.get('area')) $('[name=area]').value = q.get('area');
  if (q.get('time')) { $('[name=time]').value = q.get('time'); if ($('[name=time]').selectedIndex < 0) $('[name=time]').value = ''; else if (more) more.open = true; }
  if (q.get('place')) $('[name=place]').value = q.get('place');
  if (q.get('kind') === 'only' || (q.get('extra') && !q.get('show') && !pk && !wk && !q.get('pros'))) kind('only');
  if (q.get('extra')) { q.get('extra').split(',').forEach(function (x) { pick('[name=extra][data-k="' + CSS.escape(x) + '"]'); }); if (more) more.open = true; }
  var who = { princess: 'a princess', superhero: 'a superhero', mascot: 'a mascot with a host', theme: 'a host with a theme' }, ch = q.get('character') || who[q.get('char')]; if (ch) $('[name=hero]').value = ch.slice(0, 60);

  function val(n) { var i = $('[name="' + n + '"]:checked') || $('[name="' + n + '"]'); return i && (i.type !== 'radio' && i.type !== 'checkbox' || i.checked) ? (i.value || '').trim() : ''; }
  function chosen() {
    var k = val('kind'), o, kids = Math.max(1, parseInt(val('kids'), 10) || 10);
    if (k === 'only') { var xs = $$('[name=extra]:checked').map(function (i) { return i.value; }), dc = xs.some(function (v) { return /decor/i.test(v); }); return { name: xs.length > 2 ? xs.length + ' extras' : xs.join(' + ') || 'Decor or extras', list: xs.join(', '), time: '', from: dc, price: dc ? +D.decor : 0, inc: [], how: '' }; }
    if (k === 'pack') o = $('[name=pack]:checked'); else if (k === 'work') o = $('[name=work]:checked'); else if (k === 'pros') o = $('[name=pros]:checked'); else o = $('[name=show]').selectedOptions[0];
    if (!o) return null; var p = +o.dataset.p, r = { name: o.dataset.n, time: o.dataset.t, from: o.dataset.from === '1', price: p, inc: o.dataset.i ? o.dataset.i.split('|') : [], how: '' };
    if (k === 'work') { var x = Math.max(0, kids - 10); r.price = p + x * +o.dataset.plus; r.how = x ? usd(p) + ' for 10 kids, plus ' + x + ' × ' + usd(+o.dataset.plus) : 'Flat price up to 10 kids'; }
    return r;
  }
  function day(iso, brief) { if (!iso) return ''; var t = new Date(iso + 'T12:00:00'), w = brief ? 'short' : 'long'; return isNaN(t) ? '' : t.toLocaleDateString('en-US', { weekday: w, month: w, day: 'numeric' }); }
  function nth(n) { var d = n % 10, t = n % 100; return n + (t > 10 && t < 14 ? 'th' : d === 1 ? 'st' : d === 2 ? 'nd' : d === 3 ? 'rd' : 'th'); }
  function li(t) { var n = document.createElement('li'); n.textContent = t; return n; }

  function paint() {
    var k = val('kind'), c = chosen(), kid = val('kid'), age = parseInt(val('age'), 10), kids = val('kids'), plSel = $('[name=place]'), placeOpt = plSel && plSel.selectedOptions[0], placeVal = placeOpt && placeOpt.value ? placeOpt.value : '', area = $('[name=area]').selectedOptions[0], hood = val('hood'), date = val('date'), time = val('time'), extra = $$('[name=extra]:checked').map(function (i) { return i.value; });
    $$('[data-panel]').forEach(function (p) { p.hidden = p.dataset.panel !== k; }); if (k === 'only' && more && !more.open) more.open = true;
    if (!c) return;
    var pi = $('[name=pack]:checked'), opts = k === 'pack' && pi && pi.dataset.c ? pi.dataset.c.split('|') : [], ce = $('[name=choice]'), hero = val('hero'), ask = k === 'pack' || k === 'pros';
    $('[data-if=choice]').hidden = !opts.length; $('[data-if=hero]').hidden = !ask; $('.wish').hidden = !opts.length && !ask;
    if (ce.dataset.for !== opts.join('|')) { var was = ce.value; ce.dataset.for = opts.join('|'); while (ce.options.length > 1) ce.remove(1); opts.forEach(function (x) { ce.add(new Option(x, x)); }); ce.value = opts.indexOf(was) < 0 ? '' : was; }
    var choice = opts.length ? ce.value : ''; if (!ask) hero = '';
    c.inc = c.inc.map(function (x) { return choice && /Bubble Show/.test(x) ? choice : x; }); if (hero) c.inc.unshift('With ' + hero);

    $('.for').textContent = (kid ? kid + (/s$/i.test(kid) ? '’ ' : '’s ') : 'Your ') + (age ? nth(age) + ' birthday' : 'party') + (date ? ', ' + day(date, 1) : '');
    $('.sum').textContent = c.name; $('.amt').textContent = c.price ? (c.from ? 'from ' : '') + usd(c.price) : 'Ask us'; $('.amt').classList.toggle('fr', !!c.from);
    var L = $('.inc'), frag = document.createDocumentFragment();
    if (c.time) frag.appendChild(li(c.time)); if (c.how) frag.appendChild(li(c.how)); c.inc.forEach(function (x) { frag.appendChild(li(x)); });
    extra.forEach(function (x) { frag.appendChild(li(/balloon decor/i.test(x) ? 'Balloon decor, from $' + D.decor : x + ', priced when we confirm')); });
    frag.appendChild(li(usd(+D.deposit) + ' deposit holds the date, the time and the character'));
    L.textContent = ''; L.appendChild(frag);

    var need = !!(placeOpt && placeOpt.dataset.coi); $('.coi').hidden = !need;
    var mo = date ? +date.slice(5, 7) : 0; $('.soon').hidden = !(mo === 12 || mo === 6);

    var t = 'Hi Olala! ' + (date ? 'Is ' + day(date) + ' free' + (time ? ', around ' + time : '') + '?' : "I'd like to check a date" + (time ? ', around ' + time : '') + '.');
    if (kid || age) t += '\n' + (kid || 'My kid') + ' is turning ' + (age || '...') + '.'; if (told.kids || k === 'work') t += (kid || age ? ' ' : '\n') + 'About ' + kids + ' kids.';
    t += "\nWe'd like: " + (k === 'only' ? (c.list || 'some decor or extras') + (c.price ? ' (from ' + usd(c.price) + ')' : '') : c.name + ' (' + (c.from ? 'from ' : '') + usd(c.price) + (c.time ? ', ' + c.time : '') + ')' + (choice ? ', with ' + (/^A /.test(choice) ? 'a' + choice.slice(1) : 'the ' + choice) : '')) + '.'; if (hero) t += '\nCharacter: ' + hero + '.';
    var w = [placeVal, area && area.value ? 'in ' + area.textContent : '', hood ? '(' + hood + ')' : ''].filter(Boolean).join(' '); if (w) t += '\nWhere: ' + w + '.';
    if (need) t += '\nWe may need a copy of your insurance (COI) for the building.'; if (extra.length && k !== 'only') t += '\nExtras: ' + extra.join(', ') + '.';
    $('.msg').textContent = t; var enc = encodeURIComponent(t), mh = $('.mh'), ready = date ? 'y' : 'n';
    if (mh.dataset.r !== ready) { mh.dataset.r = ready; mh.innerHTML = date ? 'Your message, ready to send' : 'Almost ready, <a href="#when">add your date</a>'; }
    $('[data-s=wa]').href = 'https://wa.me/' + D.wa + '?text=' + enc; $('[data-s=sms]').href = 'sms:+' + D.wa + '?&body=' + enc; $('[data-s=mail]').href = 'mailto:' + D.mail + '?subject=' + encodeURIComponent('Party date' + (date ? ': ' + day(date) : '')) + '&body=' + enc;
  }
  function heard(e) { if (e.target && e.target.name) told[e.target.name] = 1; paint(); }
  f.addEventListener('input', heard); f.addEventListener('change', heard); f.addEventListener('submit', function (e) { e.preventDefault(); });
  var cp = $('[data-s=copy]'); if (cp) cp.addEventListener('click', function () { var t = $('.msg').textContent, ok = function () { cp.textContent = 'Copied'; setTimeout(function () { cp.textContent = 'Copy text'; }, 1800); }; if (navigator.clipboard) navigator.clipboard.writeText(t).then(ok, function () { }); });
  var di = $('[name=date]');
  f.addEventListener('click', function (e) { if (!e.target.closest || !e.target.closest('.mh a')) return; e.preventDefault(); di.scrollIntoView({ block: 'center' }); di.focus({ preventScroll: true }); try { di.showPicker(); } catch (err) { } });
  var sh = $('[data-s=share]');
  if (sh && navigator.share) { sh.hidden = false; sh.addEventListener('click', function () {
    var k = val('kind'), c = chosen(), p = new URLSearchParams(), x = $$('[name=extra]:checked').map(function (i) { return i.dataset.k; }), pr = val('pros').split('-'), hero = val('hero'), date = val('date');
    if (k === 'pack') p.set('package', val('pack')); else if (k === 'show') p.set('show', val('show')); else if (k === 'work') p.set('workshop', val('work')); else if (k === 'pros') { p.set('pros', pr[0]); p.set('hours', pr[1]); } else p.set('kind', 'only');
    if (hero && (k === 'pack' || k === 'pros')) p.set('character', hero);
    if (told.kids || k === 'work') p.set('kids', val('kids'));
    ['date', 'time', 'area', 'place'].forEach(function (n) { if (val(n)) p.set(n, val(n)); });
    if (x.length) p.set('extra', x.join(','));
    navigator.share({ title: 'Olala Party Kids', text: 'What do you think? ' + c.name + (c.price ? ', ' + (c.from ? 'from ' : '') + usd(c.price) : '') + (date ? ', ' + day(date) : '') + '.', url: location.origin + f.getAttribute('action') + '?' + p }).catch(function () { });
  }); }
  paint();
})();
