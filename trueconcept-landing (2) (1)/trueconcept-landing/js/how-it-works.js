/* How It Works - scroll progress sets --p on .how and data-state on every step and frame. */
(function () {
  var how = document.getElementById('how-it-works');
  if (!how) return;
  var steps = how.querySelectorAll('.how__step');
  var frames = how.querySelectorAll('.how__frame');
  var dots = how.querySelectorAll('.how__dot');
  var pinMq = window.matchMedia('(min-width: 1024px) and (prefers-reduced-motion: no-preference)');
  var ticking = false, current = 0;

  function trackTop() { return how.getBoundingClientRect().top + window.scrollY; }
  function setOffset(a) {
    // keep at least 40px of clear space between the active step and the faint next step
    var next = steps[a + 1];
    if (!next) return;
    var gap = 40 + (steps[a].offsetHeight + next.offsetHeight) / 2;
    how.style.setProperty('--next-offset', Math.max(200, Math.round(gap)) + 'px');
  }
  function update() {
    ticking = false;
    var range = how.offsetHeight - window.innerHeight;
    var p = range > 0 ? Math.min(1, Math.max(0, (window.scrollY - trackTop()) / range)) : 0;
    var a = p < 0.34 ? 0 : p < 0.67 ? 1 : 2;
    how.style.setProperty('--p', p.toFixed(4));
    if (a === current && steps[0].hasAttribute('data-state')) return;
    current = a;
    how.setAttribute('data-step', a + 1);
    setOffset(a);
    steps.forEach(function (s, i) {
      s.setAttribute('data-state', i < a ? 'past' : i === a ? 'active' : i === a + 1 ? 'next' : 'later');
    });
    frames.forEach(function (f, i) { f.setAttribute('data-state', i === a ? 'active' : 'idle'); });
    dots.forEach(function (d, i) { if (i === a) d.setAttribute('aria-current', 'step'); else d.removeAttribute('aria-current'); });
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }

  dots.forEach(function (dot, i) {
    dot.addEventListener('click', function () {
      if (!pinMq.matches) { steps[i].scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
      window.scrollTo({ top: trackTop() + (how.offsetHeight - window.innerHeight) * [0.17, 0.5, 0.84][i], behavior: 'smooth' });
    });
  });
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () { setOffset(current); onScroll(); });
  update();
})();
