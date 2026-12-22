/* TrueConcept.ai - interactive demo chat (simulated, no API). Edit ANSWERS / DEMO_TEXT to change the replies. */
(function () {
  var ANSWERS = {
    1: { trace: [['Understanding question', 'newton’s second law'], ['Identifying concept', 'net force and acceleration'], ['Applying formula', 'F = ma'], ['Checking units', 'N = kg·m/s²'], ['Verified', 'all checks passed']],
      formula: ['F = m a'], text: 'The net force on an object equals its mass times its acceleration. Example: a 2 kg trolley pushed with a 10 N force accelerates at a = F ÷ m = 10 ÷ 2 = 5 m/s².' },
    2: { trace: [['Understanding question', 'photoelectric effect'], ['Identifying concept', 'photons and work function'], ['Applying formula', 'K_max = hf − φ'], ['Checking units', 'energy in joules'], ['Verified', 'all checks passed']],
      formula: ['K_max = hf − φ'], text: 'When light of high enough frequency hits a metal surface, it knocks electrons out. Each photon carries energy E = hf. If hf is greater than the work function φ, an electron is emitted with maximum kinetic energy hf − φ. Below the threshold frequency no electrons are emitted, however bright the light is.' },
    3: { trace: [['Understanding question', 'speed vs velocity'], ['Identifying concept', 'scalar vs vector'], ['Applying formula', 'v = Δx / Δt'], ['Checking units', 'both in m/s'], ['Verified', 'all checks passed']],
      formula: ['speed = d / t', 'v = Δx / Δt'], text: 'Speed is a scalar: total distance ÷ time. Velocity is a vector: displacement ÷ time, so it also has a direction.' },
    4: { trace: [['Understanding question', 'uniform acceleration'], ['Identifying concept', 'constant a'], ['Applying formula', 'a = (v − u) / t'], ['Checking units', 'm/s, m/s², m'], ['Verified', 'all checks passed']],
      formula: ['v = u + at', 's = ut + ½at²', 'v² = u² + 2as'], text: 'Start with a = (v − u) / t, which gives v = u + at. Average velocity is (u + v) / 2, so s = ((u + v) / 2) × t = ut + ½at². Eliminating t between the first two gives v² = u² + 2as.' }
  };
  var DEMO_TEXT = 'I’m TrueConcept.ai, an AI companion built only for Physics. This is a demo, so I can’t answer every question here. In the full experience you get a clear, step-by-step answer with the formula, working and units for your exact question. Try one of the suggested questions to see how an answer looks.';
  var RULES = [[1, ['newton', 'second law', 'f = ma', 'f=ma', 'force']], [2, ['photoelectric', 'photon']], [3, ['speed', 'velocity']], [4, ['equations of motion', 'uniform acceleration', 'suvat', 'derive']]];
  var CTA = 'https://chat.thetrueconcept.com/';

  var win = document.querySelector('[data-demo]');
  if (!win) return;
  var $ = function (s) { return win.querySelector(s); };
  var inner = $('[data-demo-inner]'), log = $('[data-demo-log]'), input = $('[data-demo-input]'), send = $('[data-demo-send]');
  var histEl = $('[data-demo-history]'), tip = $('[data-demo-tip]'), tpl = $('[data-demo-tpl]').content;
  var CHECK = tpl.querySelector('[data-tpl="check"]').innerHTML, MSG = tpl.querySelector('[data-tpl="msg"]').innerHTML;
  var chats = [], cur = null, busy = false, uid = 0, tipTimer;

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function reduced() { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; }
  function toBottom(instant) { log.scrollTo({ top: log.scrollHeight, behavior: instant || reduced() ? 'auto' : 'smooth' }); }
  function match(q) { q = q.toLowerCase(); for (var i = 0; i < RULES.length; i++) if (RULES[i][1].some(function (k) { return q.indexOf(k) > -1; })) return RULES[i][0]; return 0; }
  function syncUi() {
    send.disabled = busy || !input.value.trim();
    win.querySelectorAll('[data-demo-card],[data-demo-new],.pw-hist-item').forEach(function (b) { b.disabled = busy; });
  }
  function setView(v) { win.setAttribute('data-view', v); }

  function renderHistory() {
    histEl.textContent = '';
    chats.forEach(function (c) {
      var li = el('li'), b = el('button', 'pw-hist-item' + (c === cur ? ' is-active' : '')); b.type = 'button';
      b.innerHTML = MSG; b.appendChild(el('span', '', c.title)); b.disabled = busy; if (c === cur) b.setAttribute('aria-current', 'true');
      b.addEventListener('click', function () { openChat(c); });
      li.appendChild(b); histEl.appendChild(li);
    });
  }
  function openChat(c) {
    if (busy) return;
    cur = c; inner.textContent = '';
    c.msgs.forEach(function (m) { inner.appendChild(bubble(m.q, false)); build(m.key, false).nodes.forEach(function (n) { inner.appendChild(n); }); });
    setView('chat'); renderHistory(); toBottom(true); closeSidebarOnMobile();
  }
  function newChat() { if (busy) return; cur = null; inner.textContent = ''; setView('welcome'); renderHistory(); input.focus(); closeSidebarOnMobile(); }
  function closeSidebarOnMobile() { if (window.matchMedia('(max-width: 768px)').matches) setSidebar(false); }
  function setSidebar(open) { win.setAttribute('data-sidebar', open ? 'open' : 'closed'); $('[data-demo-sidebar]').setAttribute('aria-expanded', String(open)); }

  function bubble(text, anim) { var b = el('p', 'pw-bubble' + (anim ? ' pw-new' : ''), text); return b; }

  // Builds the agent reply. Everything starts hidden when animated, so heights never jump while it plays.
  function build(key, anim) {
    var a = ANSWERS[key], hide = anim ? ' pw-off' : '', nodes = [], m = { nodes: nodes, rows: [], words: [] };
    if (a) {
      var trace = el('div', 'pw-trace' + (anim ? ' pw-new' : '')), head = el('div', 'pw-trace__head');
      m.count = el('span', '', (anim ? 0 : a.trace.length) + '/' + a.trace.length);
      head.appendChild(el('span', '', 'AGENT TRACE')); head.appendChild(m.count); trace.appendChild(head);
      a.trace.forEach(function (r) {
        var ok = r[0] === 'Verified', row = el('div', 'pw-row' + (ok ? ' pw-row--ok' : '') + (anim ? ' is-pending' : ' is-done')), t = el('span', 'pw-tick');
        t.innerHTML = CHECK; row.appendChild(t); row.appendChild(el('span', 'pw-row__label', r[0])); row.appendChild(el('span', 'pw-row__detail', r[1]));
        trace.appendChild(row); m.rows.push(row);
      });
      nodes.push(trace);
    }
    var card = el('div', 'pw-answer' + (anim ? ' pw-new' : ''));
    if (!a) card.appendChild(el('span', 'pw-tag', 'Demo reply'));
    if (a) { m.formula = el('div', 'pw-answer__formula' + hide); a.formula.forEach(function (f) { m.formula.appendChild(el('span', '', f)); }); card.appendChild(m.formula); }
    var p = el('p', 'pw-answer__text');
    (a ? a.text : DEMO_TEXT).split(' ').forEach(function (w) { var s = el('span', 'pw-w' + hide, w + ' '); p.appendChild(s); m.words.push(s); });
    card.appendChild(p);
    if (a) {
      var foot = el('div', 'pw-answer__foot'); m.chip = el('span', 'pw-verified' + hide); m.chip.innerHTML = CHECK + 'Verified';
      m.checks = el('span', 'pw-checks' + hide, 'units ✓  logic ✓'); foot.appendChild(m.chip); foot.appendChild(m.checks); card.appendChild(foot);
    } else {
      var cta = el('a', 'btn btn--primary', 'Start Learning'); cta.href = CTA; cta.target = '_blank'; cta.rel = 'noopener'; card.appendChild(cta);
    }
    nodes.push(card); return m;
  }

  async function reply(key) {
    var m = build(key, !reduced());
    if (reduced()) { await sleep(300); m.nodes.forEach(function (n) { inner.appendChild(n); }); toBottom(); return; }
    await sleep(100);
    var th = el('div', 'pw-thinking pw-new'), av = el('span', 'pw-avatar');
    av.innerHTML = '<svg class="icon" viewBox="2 4 32 32" aria-hidden="true"><ellipse cx="18" cy="20" rx="16.5" ry="7" transform="rotate(45 18 20)"/><ellipse cx="18" cy="20" rx="16.5" ry="7" transform="rotate(-45 18 20)"/><circle cx="18" cy="20" r="2.2" fill="currentColor"/></svg>';
    th.appendChild(av); th.insertAdjacentHTML('beforeend', '<span class="pw-dots"><i></i><i></i><i></i></span>'); th.appendChild(el('span', 'pw-thinking__label', 'Thinking…'));
    inner.appendChild(th); toBottom(); await sleep(1000 + Math.random() * 400); inner.removeChild(th);
    if (m.rows.length) {
      inner.appendChild(m.nodes[0]); toBottom();
      for (var i = 0; i < m.rows.length; i++) { await sleep(250); m.rows[i].classList.remove('is-pending'); m.rows[i].classList.add('is-done'); m.count.textContent = (i + 1) + '/' + m.rows.length; }
    }
    var card = m.nodes[m.nodes.length - 1]; inner.appendChild(card); toBottom(); await sleep(250);
    if (m.formula) { m.formula.classList.remove('pw-off'); await sleep(350); }
    for (var j = 0; j < m.words.length; j++) { m.words[j].classList.remove('pw-off'); await sleep(1200 / m.words.length); }
    if (m.chip) { await sleep(120); m.chip.classList.remove('pw-off'); await sleep(300); m.checks.classList.remove('pw-off'); }
  }

  async function ask(q) {
    q = q.trim(); if (!q || busy) return;
    busy = true; syncUi();
    if (!cur) { cur = { title: q, msgs: [] }; chats.unshift(cur); if (chats.length > 8) chats.pop(); }
    var key = match(q); cur.msgs.push({ q: q, key: key }); renderHistory();
    if (win.getAttribute('data-view') !== 'chat') { setView('chat'); if (!reduced()) await sleep(200); }
    inner.appendChild(bubble(q, !reduced())); toBottom();
    await reply(key);
    busy = false; syncUi(); input.focus();
  }

  win.querySelectorAll('[data-demo-card]').forEach(function (b) { b.addEventListener('click', function () { ask(b.textContent); }); });
  $('[data-demo-new]').addEventListener('click', newChat);
  $('[data-demo-sidebar]').addEventListener('click', function () { setSidebar(win.getAttribute('data-sidebar') !== 'open'); });
  input.addEventListener('input', syncUi);
  $('[data-demo-form]').addEventListener('submit', function (e) { e.preventDefault(); var q = input.value; if (busy || !q.trim()) return; input.value = ''; syncUi(); ask(q); input.focus(); });
  $('[data-demo-clip]').addEventListener('click', function () {
    tip.textContent = 'Not available in the demo'; tip.classList.add('is-on'); clearTimeout(tipTimer);
    tipTimer = setTimeout(function () { tip.classList.remove('is-on'); }, 2000);
  });
  if (window.matchMedia('(max-width: 768px)').matches) setSidebar(false);
  syncUi();
})();
