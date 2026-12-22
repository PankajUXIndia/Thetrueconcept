/* TrueConcept.ai - reusable chat simulation. Markup: [data-chat-panel] containing .chat-sim[data-chat-sim],
   [data-sim-input], [data-sim-send], [data-sim-chip], .composer__attach. Edit CONVERSATIONS to change the demo. */
(function () {
  var CONVERSATIONS = [
    { image: 'A car accelerates from rest to 20 m/s in 5 s. Find the acceleration.', file: 'numerical-question.jpg', ask: 'Solve this numerical for me.',
      trace: [['Reading the image', ''], ['Identifying concept', 'acceleration'], ['Applying formula', 'a = (v - u) / t'], ['Checking units', ''], ['Verified', 'all checks passed']],
      formula: 'a = (v − u) / t', answer: 'a = (20 − 0) / 5 = 4 m/s².' },
    { ask: 'Why does light bend when it travels from air into water?',
      trace: [['Understanding question', 'light · air → water'], ['Identifying concept', 'refraction (Snell’s law)'], ['Applying formula', 'n₁ sin θ₁ = n₂ sin θ₂'], ['Checking units', 'n₁, n₂ dimensionless'], ['Verified', 'all checks passed']],
      formula: 'n₁ sin θ₁ = n₂ sin θ₂', answer: 'Light travels slower in water (n ≈ 1.33) than in air (n ≈ 1.00), so the ray bends towards the normal as it enters water.' },
    { ask: 'And from water into air?',
      trace: [['Understanding question', ''], ['Applying Snell’s law', ''], ['Verified', 'all checks passed']],
      answer: 'It bends away from the normal, because light speeds up when it leaves water.' },
    { ask: 'What is the difference between speed and velocity?',
      trace: [['Understanding question', ''], ['Comparing definitions', ''], ['Verified', 'all checks passed']],
      answer: 'Speed tells you how fast something moves. Velocity tells you how fast and in which direction.' }
  ];

  function ChatSim(root, convos) {
    var panel = root.closest('[data-chat-panel]'), list = root.querySelector('[data-sim-list]'), view = root.querySelector('.chat-sim__viewport');
    var input = panel.querySelector('[data-sim-input]'), send = panel.querySelector('[data-sim-send]'), chip = panel.querySelector('[data-sim-chip]');
    var clip = panel.querySelector('.composer__attach'), file = panel.querySelector('[data-sim-file]');
    var CHECK = panel.querySelector('[data-sim-tpl]').content.querySelector('[data-tpl="check"]').innerHTML;
    var AVATAR = '<span class="agent-avatar"><svg viewBox="2 4 32 32" fill="none" stroke="#7fb0ff" stroke-width="2.4" stroke-linecap="round"><ellipse cx="18" cy="20" rx="16.5" ry="7" transform="rotate(45 18 20)"/><ellipse cx="18" cy="20" rx="16.5" ry="7" transform="rotate(-45 18 20)"/></svg></span>';
    var placeholder = input.textContent, shift = 0, paused = true, waiters = [];

    function gate() { return paused ? new Promise(function (r) { waiters.push(r); }) : Promise.resolve(); }
    function wait(ms) { return gate().then(function () { return new Promise(function (r) { setTimeout(r, ms); }); }).then(gate); }
    function setPaused(p) { paused = p; if (!p) { var w = waiters; waiters = []; w.forEach(function (r) { r(); }); } }
    function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;'); }

    function sync(instant) {
      var y = Math.max(0, list.offsetHeight - view.clientHeight) + shift;
      if (instant) list.classList.add('is-instant');
      list.style.setProperty('--y', -y + 'px');
      if (instant) { void list.offsetHeight; list.classList.remove('is-instant'); }
    }
    function add(html) {
      var d = document.createElement('div'); d.innerHTML = html;
      var el = d.firstElementChild; el.classList.add('sim-msg'); list.appendChild(el); sync(); return el;
    }
    function prune() { // drop messages that scrolled fully out of view so the DOM never grows
      var y = Math.max(0, list.offsetHeight - view.clientHeight);
      while (list.children.length > 3 && list.firstElementChild.offsetTop + list.firstElementChild.offsetHeight < y - 10) {
        list.removeChild(list.firstElementChild); y = Math.max(0, list.offsetHeight - view.clientHeight);
      }
      sync(true);
    }
    async function type(text) {
      var t = document.createElement('span'), caret = document.createElement('i'); caret.className = 'sim-caret';
      input.textContent = ''; input.classList.add('is-typing'); input.append(t, caret);
      for (var i = 1; i <= text.length; i++) { t.textContent = text.slice(0, i); input.scrollLeft = input.scrollWidth; await wait(30); }
    }
    async function run(c) {
      if (c.image) {
        file.textContent = c.file; chip.classList.add('is-in'); shift = chip.offsetHeight + 12; sync();
        clip.classList.add('is-pulse'); await wait(1000); clip.classList.remove('is-pulse');
      }
      await type(c.ask); await wait(250);
      send.classList.add('is-press'); await wait(180); send.classList.remove('is-press');
      chip.classList.remove('is-in'); shift = 0; input.classList.remove('is-typing'); input.textContent = placeholder;
      add('<div class="chat__question-row"><p class="chat__bubble' + (c.image ? ' chat__bubble--image' : '') + '">' + (c.image ? '<span class="chat__photo">' + esc(c.image) + '</span>' : '') + '<span>' + esc(c.ask) + '</span></p></div>');
      await wait(450);
      var think = add('<div class="thinking">' + AVATAR + '<span class="typing-dots"><i></i><i></i><i></i></span><span class="thinking__label">Thinking…</span></div>');
      await wait(1000 + Math.random() * 400);
      var n = c.trace.length, rows = c.trace.map(function (r) {
        var ok = r[0] === 'Verified';
        return '<div class="trace__step sim-pending"><span class="trace__tick' + (ok ? ' trace__tick--ok' : '') + '">' + CHECK + '</span><span class="trace__label' + (ok ? ' trace__label--ok' : '') + '">' + esc(r[0]) + '</span><span class="trace__detail">' + esc(r[1]) + '</span></div>';
      }).join('');
      list.removeChild(think);
      var trace = add('<div class="trace"><div class="trace__head"><span>AGENT TRACE</span><span>0/' + n + '</span></div>' + rows + '</div>');
      var count = trace.querySelector('.trace__head span:last-child'), steps = trace.querySelectorAll('.trace__step');
      for (var i = 0; i < n; i++) { await wait(250); steps[i].classList.remove('sim-pending'); steps[i].classList.add('is-done'); count.textContent = (i + 1) + '/' + n; }
      var words = c.answer.split(' ');
      var ans = add('<div class="answer">' + (c.formula ? '<div class="answer__formula sim-off">' + esc(c.formula) + '</div>' : '') + '<p class="answer__text">' + words.map(function (w) { return '<span class="w sim-off">' + esc(w) + ' </span>'; }).join('') + '</p><div class="answer__foot"><span class="verified-chip sim-off">' + CHECK + 'Verified</span><span class="answer__checks sim-off">units ✓  logic ✓</span></div></div>');
      await wait(300);
      if (c.formula) { ans.querySelector('.answer__formula').classList.remove('sim-off'); await wait(350); }
      var ws = ans.querySelectorAll('.w');
      for (var j = 0; j < ws.length; j++) { ws[j].classList.remove('sim-off'); await wait(1200 / ws.length); }
      await wait(100); ans.querySelector('.verified-chip').classList.remove('sim-off');
      await wait(350); ans.querySelector('.answer__checks').classList.remove('sim-off');
      await wait(2000); prune();
    }
    async function loop() { for (var i = 0; ; i++) await run(convos[i % convos.length]); }

    var inView = false, started = false;
    function update() { setPaused(!(inView && !document.hidden)); }
    new IntersectionObserver(function (e) {
      inView = e[0].isIntersecting; update();
      if (inView && !started) { started = true; setTimeout(function () { root.classList.add('is-live'); list.innerHTML = ''; sync(true); loop(); }, 1000); }
    }, { threshold: 0.35 }).observe(panel);
    document.addEventListener('visibilitychange', update);
    window.addEventListener('resize', function () { if (started) sync(true); });
  }

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  document.querySelectorAll('[data-chat-sim]').forEach(function (el) { ChatSim(el, CONVERSATIONS); });
})();
