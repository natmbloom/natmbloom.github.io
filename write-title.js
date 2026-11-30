// Research title: the pencil writes the word, then glides right and draws a line. Plays once.
(function () {
  var row = document.querySelector('.title-row');
  if (!row || !row.animate) return;
  var ink = row.querySelector('.ink'), trail = row.querySelector('.trail'), pencil = row.querySelector('.pencil');
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var running = [];

  function measure() {
    var wordEnd = ink.offsetLeft + ink.offsetWidth;
    var end = Math.max(wordEnd + 20, row.clientWidth - pencil.offsetWidth * 0.83);
    return { word: wordEnd, start: wordEnd + 16, end: end };
  }
  // where the pencil and line rest once finished
  function rest() {
    var m = measure();
    pencil.style.left = m.end + 'px';
    trail.style.left = m.start + 'px';
    trail.style.width = Math.max(0, m.end - m.start) + 'px';
  }
  if (still) { rest(); window.addEventListener('resize', rest); return; }

  ink.style.clipPath = 'inset(-30% 100% -30% 0)';
  var started = false;
  function play() {
    if (started) return;
    started = true;
    rest();
    var m = measure(), WRITE = 1200, GLIDE = 600, DELAY = 150, STEPS = 32;
    var lift = ink.offsetHeight * 0.38, path = [], reveal = [];
    for (var i = 0; i <= STEPS; i++) {
      var f = i / STEPS;
      var up = (i === STEPS) ? 0 : (i % 2 ? -lift * (i % 4 === 1 ? 1 : 0.55) : 0);
      path.push({ offset: f, left: (ink.offsetLeft + ink.offsetWidth * f) + 'px', transform: 'translateY(' + up + 'px)' });
      reveal.push({ offset: f, clipPath: 'inset(-30% ' + (100 - f * 100) + '% -30% 0)' });
    }
    var write = { duration: WRITE, delay: DELAY, fill: 'both', easing: 'linear' };
    var glide = { duration: GLIDE, delay: DELAY + WRITE, easing: 'cubic-bezier(.45,.05,.35,1)' };
    running.push(pencil.animate(path, write));
    running.push(ink.animate(reveal, write));
    running.push(pencil.animate([{ left: m.word + 'px', transform: 'translateY(0)' }, { left: m.end + 'px', transform: 'translateY(0)' }],
      Object.assign({ fill: 'forwards' }, glide)));
    running.push(trail.animate([{ width: '0px' }, { width: Math.max(0, m.end - m.start) + 'px' }], Object.assign({ fill: 'both' }, glide)));
    running[1].onfinish = function () { ink.style.clipPath = 'none'; running[1].cancel(); };
  }
  // wait for the title font so the pencil matches the letters
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(play);
  setTimeout(play, 1500);
  window.addEventListener('resize', function () {
    if (!started) return;
    running.forEach(function (a) { a.cancel(); });
    ink.style.clipPath = 'none';
    rest();
  });
})();