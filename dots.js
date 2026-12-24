// Hero data: loose dots that sort themselves into a chart of rows per project.
// "Messy data" at the top of the page, "clear answers" once the chart is in view.
(function () {
  var hero = document.querySelector('.hero');
  var canvas = hero && hero.querySelector('.dots');
  var ctx = canvas && canvas.getContext && canvas.getContext('2d');
  var box = hero && hero.querySelector('.rows');
  if (!ctx || !box) return;

  var links = [].slice.call(box.querySelectorAll('a[data-rows]'));
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var narrow = matchMedia('(max-width: 859px)');
  var STEP = 6, SIZE = 4;               // grid pitch and dot size, in px
  var CREAM = [226, 224, 210], GOLD = [212, 175, 55], GREEN = [63, 191, 127];

  var dots = [], width = 0, height = 0, unit = 0;
  var progress = still ? 1 : 0, active = -1, pointer = null;
  var running = false, visible = true, last = 0, born = performance.now();

  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

  // One dot per `unit` rows. Rebuilt only when the unit changes between phone and desktop.
  function make() {
    var next = narrow.matches ? 1000 : 250;
    if (next === unit) return;
    unit = next;
    document.getElementById('rows-unit').textContent = unit.toLocaleString('en-US');
    dots = [];
    links.forEach(function (link, col) {
      var count = Math.max(1, Math.round(link.dataset.rows / unit));
      for (var i = 0; i < count; i++) {
        var tint = Math.random();
        dots.push({
          col: col, i: i, fx: Math.random(), fy: Math.random(), wait: Math.random(),
          phase: Math.random() * 6.28, dx: 0, dy: 0,
          loose: tint < .16 ? GOLD : tint < .5 ? GREEN : CREAM
        });
      }
    });
  }

  function layout() {
    make();
    var most = Math.max.apply(null, links.map(function (l) { return l.dataset.rows / unit; }));
    var piles = links.map(function (l) { return l.querySelector('.pile'); });
    var perRow = Math.max(1, Math.floor(piles[0].clientWidth / STEP));
    piles.forEach(function (pile, col) {
      var count = narrow.matches ? Math.max(1, Math.round(links[col].dataset.rows / unit)) : most;
      pile.style.setProperty('--pile', Math.ceil(count / perRow) * STEP + 'px');
    });

    var at = hero.getBoundingClientRect(), text = hero.querySelector('.hero-text').getBoundingClientRect();
    var ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = at.width; height = at.height;
    canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

    var rects = piles.map(function (p) { return p.getBoundingClientRect(); });
    dots.forEach(function (d) {
      var r = rects[d.col], row = Math.floor(d.i / perRow);
      d.tx = r.left - at.left + (d.i % perRow) * STEP;
      d.ty = narrow.matches ? r.top - at.top + row * STEP : r.bottom - at.top - 2 - (row + 1) * STEP;
      d.x = d.fx * width; d.y = d.fy * height;
      // Keep the copy readable: loose dots that land behind it are fainter.
      var behind = d.x > text.left - at.left - 10 && d.x < text.right - at.left && d.y > text.top - at.top && d.y < text.bottom - at.top;
      d.fade = behind ? .16 : .5;
    });
    paint(performance.now());   // resizing a canvas clears it, so redraw before the browser shows it
    wake();
  }

  // 0 while the chart is still below the fold, 1 once it is on screen.
  function goal(now) {
    if (still) return 1;
    if (now - born < 900) return 0;
    var r = box.getBoundingClientRect();
    return clamp((innerHeight - r.top) / (r.height * .9));
  }

  function frame(now) {
    if (!visible) { running = false; return; }
    var dt = Math.min(50, now - last); last = now;
    var target = goal(now);
    progress += (target - progress) * (still ? 1 : 1 - Math.exp(-dt / 220));
    if (Math.abs(target - progress) < .002) progress = target;
    var moving = paint(now);
    // Sorted and untouched: nothing left to draw until something changes.
    if (progress === 1 && target === 1 && !moving && !pointer) { running = false; return; }
    requestAnimationFrame(frame);
  }

  // Draws every dot at the current progress. Returns true while any dot is still being pushed.
  function paint(now) {
    ctx.clearRect(0, 0, width, height);
    var moving = false;
    for (var n = 0; n < dots.length; n++) {
      var d = dots[n];
      var t = ease(clamp(progress * 1.7 - d.wait * .7));
      var drift = (1 - t) * 9;
      var x = d.x + (d.tx - d.x) * t + Math.cos(now / 1900 + d.phase) * drift;
      var y = d.y + (d.ty - d.y) * t + Math.sin(now / 2300 + d.phase) * drift;

      var px = 0, py = 0;
      if (pointer) {
        var ox = x - pointer.x, oy = y - pointer.y, dist = Math.sqrt(ox * ox + oy * oy) || 1;
        if (dist < 64) { var push = (64 - dist) * .7; px = ox / dist * push; py = oy / dist * push; }
      }
      d.dx += (px - d.dx) * .16; d.dy += (py - d.dy) * .16;
      if (Math.abs(d.dx) + Math.abs(d.dy) > .1) moving = true;

      var done = d.col === (active < 0 ? 0 : active) ? GOLD : GREEN;
      var a = d.loose, rest = active >= 0 && d.col !== active ? .35 : .95;
      ctx.globalAlpha = d.fade + (rest - d.fade) * t;
      ctx.fillStyle = 'rgb(' + Math.round(a[0] + (done[0] - a[0]) * t) + ',' + Math.round(a[1] + (done[1] - a[1]) * t) + ',' + Math.round(a[2] + (done[2] - a[2]) * t) + ')';
      ctx.fillRect(x + d.dx, y + d.dy, SIZE, SIZE);
    }
    return moving;
  }
  function wake() {
    if (running || !visible) return;
    running = true; last = performance.now(); requestAnimationFrame(frame);
  }

  links.forEach(function (link, col) {
    function on() { active = col; wake(); }
    function off() { active = -1; wake(); }
    link.addEventListener('pointerenter', on); link.addEventListener('pointerleave', off);
    link.addEventListener('focus', on); link.addEventListener('blur', off);
  });
  if (!still) {
    hero.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      var r = canvas.getBoundingClientRect();
      pointer = { x: e.clientX - r.left, y: e.clientY - r.top }; wake();
    });
    hero.addEventListener('pointerleave', function () { pointer = null; wake(); });
    addEventListener('scroll', wake, { passive: true });
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { visible = es[es.length - 1].isIntersecting; wake(); }).observe(hero);
  }
  if ('ResizeObserver' in window) new ResizeObserver(layout).observe(hero);
  else addEventListener('resize', layout);

  box.classList.add('live');
  box.querySelector('.rows-key').hidden = false;
  layout();
})();
