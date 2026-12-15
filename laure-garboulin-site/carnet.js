// Carnet photo : doubles pages qui tournent en 3D (glisser, flèches, clavier).
// Sans JavaScript, les pages restent lisibles en simple défilement horizontal.
(function () {
  var root = document.querySelector('[data-carnet]');
  if (!root || !('ResizeObserver' in window)) return;

  var OPEN = 5;    // léger V des pages ouvertes au centre, en degrés
  var SIDE = 80;   // rotation des pages empilées sur les côtés
  var FOLD = 174;  // page qui se referme sur sa voisine

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function aspect(sw, sh) { return sw < 640 && sh > sw ? 0.86 : 1.25; }
  function spreadWidth(sw, sh) {
    if (sw <= 0 || sh <= 0) return 0;
    return Math.round(Math.min(sw * (sw < 640 ? 0.84 : 0.54), sh * 0.9 * aspect(sw, sh), 980));
  }
  function poseFor(p, w) {
    var d = Math.abs(p), a = d < 1 ? d : 1, s = p < 0 ? -1 : 1, out = d > 1 ? d - 1 : 0;
    var fold = a * a;
    var left = p > 0 ? OPEN + (FOLD - OPEN) * fold : OPEN + (SIDE - OPEN) * a;
    var right = p < 0 ? -(OPEN + (FOLD - OPEN) * fold) : -(OPEN + (SIDE - OPEN) * a);
    function shade(deg) { return clamp((Math.abs(deg) - OPEN) / 95, 0, 0.55); }
    return {
      x: s * (a * (w * 0.5 + w * 0.03) + out * w * 0.055),
      z: -(a * w * 0.42 + out * w * 0.06),
      left: left, right: right,
      shadeLeft: shade(left), shadeRight: shade(right),
      opacity: clamp(7.2 - d, 0, 1), hidden: d > 7.2
    };
  }
  function settle(pos, v, n) { return clamp(Math.round(pos + clamp(v * 0.18, -1.5, 1.5)), 0, Math.max(0, n - 1)); }
  function durationFor(steps) { return steps <= 0 ? 0 : Math.round(560 * Math.sqrt(Math.min(steps, 12))); }
  function easeInOut(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }

  var stage = root.querySelector('.carnet-stage');
  var items = Array.prototype.slice.call(root.querySelectorAll('.carnet-item'));
  var count = root.querySelector('.carnet-count');
  var live = root.querySelector('[data-carnet-live]');
  var n = items.length;
  var pages = items.map(function (it) {
    var l = it.querySelector('[data-side="l"]'), r = it.querySelector('[data-side="r"]');
    [l, r].forEach(function (pg) { var sh = document.createElement('div'); sh.className = 'carnet-shade'; pg.appendChild(sh); });
    return [l, r];
  });

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  var width = 0, pos = 0, target = 0, tween = null, raf = 0, drag = null, touched = false;

  function paint() {
    if (!width) return;
    for (var i = 0; i < n; i++) {
      var el = items[i], q = poseFor(i - pos, width);
      if (q.hidden) { el.style.visibility = 'hidden'; continue; }
      el.style.visibility = 'visible';
      el.style.opacity = String(q.opacity);
      el.style.transform = 'translate3d(' + q.x.toFixed(2) + 'px,0,' + q.z.toFixed(2) + 'px)';
      pages[i][0].style.transform = 'rotateY(' + q.left.toFixed(2) + 'deg)';
      pages[i][0].style.setProperty('--carnet-s', q.shadeLeft.toFixed(3));
      pages[i][1].style.transform = 'rotateY(' + q.right.toFixed(2) + 'deg)';
      pages[i][1].style.setProperty('--carnet-s', q.shadeRight.toFixed(3));
    }
  }
  function frame(t) {
    raf = 0;
    if (tween) {
      var k = tween.dur > 0 ? clamp((t - tween.t0) / tween.dur, 0, 1) : 1;
      pos = tween.from + (tween.to - tween.from) * tween.ease(k);
      if (k >= 1) tween = null;
    }
    paint();
    if (tween) raf = requestAnimationFrame(frame);
  }
  function kick() { if (!raf) raf = requestAnimationFrame(frame); }

  function announce() {
    items.forEach(function (it, i) {
      var on = i === target;
      it.setAttribute('aria-hidden', on ? 'false' : 'true');
      if (on) it.removeAttribute('inert'); else it.setAttribute('inert', '');
    });
    if (count) count.textContent = (target + 1) + ' / ' + n;
    if (live) live.textContent = items[target].getAttribute('aria-label') + ', page ' + (target + 1) + ' sur ' + n;
  }
  function go(to, ease) {
    var next = clamp(to, 0, n - 1);
    if (next !== target) { target = next; announce(); }
    var dur = reduced.matches ? 0 : durationFor(Math.abs(next - pos));
    tween = { from: pos, to: next, t0: performance.now(), dur: dur, ease: ease || easeInOut };
    kick();
  }

  new ResizeObserver(function (entries) {
    var r = entries[0].contentRect;
    width = spreadWidth(r.width, r.height);
    root.style.setProperty('--cw', width + 'px');
    root.style.setProperty('--ch', Math.round(width / aspect(r.width, r.height)) + 'px');
    paint();
  }).observe(stage);

  root.classList.add('is-ready');
  announce();

  // Boutons et clavier
  root.querySelector('[data-carnet-prev]').addEventListener('click', function () { touched = true; go(target - 1); });
  root.querySelector('[data-carnet-next]').addEventListener('click', function () { touched = true; go(target + 1); });
  root.addEventListener('keydown', function (e) {
    if (e.target !== root) return;
    var map = { ArrowRight: 1, ArrowDown: 1, PageDown: 1, ArrowLeft: -1, ArrowUp: -1, PageUp: -1 };
    if (e.key in map) go(target + map[e.key]);
    else if (e.key === 'Home') go(0);
    else if (e.key === 'End') go(n - 1);
    else return;
    e.preventDefault();
    touched = true;
  });

  // Glisser (souris ou doigt) ; un simple clic sur une page de côté l'ouvre
  stage.addEventListener('pointerdown', function (e) {
    if (e.button !== 0) return;
    touched = true;
    tween = null;
    drag = { id: e.pointerId, x: e.clientX, from: pos, lastX: e.clientX, lastT: e.timeStamp, v: 0, moved: false };
  });
  stage.addEventListener('pointermove', function (e) {
    if (!drag || drag.id !== e.pointerId || !width) return;
    var dx = e.clientX - drag.x;
    if (!drag.moved && Math.abs(dx) > 6) {
      drag.moved = true;
      stage.setAttribute('data-drag', '');
      stage.setPointerCapture(e.pointerId);
    }
    if (!drag.moved) return;
    var dt = Math.max(1, e.timeStamp - drag.lastT);
    drag.v = drag.v * 0.6 + (-(e.clientX - drag.lastX) / (width * 0.42) / (dt / 1000)) * 0.4;
    drag.lastX = e.clientX;
    drag.lastT = e.timeStamp;
    pos = clamp(drag.from - dx / (width * 0.42), -0.3, n - 0.7);
    kick();
  });
  function release(e) {
    if (!drag || drag.id !== e.pointerId) return;
    var d = drag;
    drag = null;
    stage.removeAttribute('data-drag');
    if (d.moved) { go(settle(pos, d.v, n), easeOut); return; }
    if (e.target.closest('a')) return;
    var hit = e.target.closest('.carnet-item');
    if (hit && hit !== items[target]) go(items.indexOf(hit));
  }
  stage.addEventListener('pointerup', release);
  stage.addEventListener('pointercancel', release);

  // Pavé tactile : un balayage horizontal tourne la page, le défilement vertical reste libre
  var wheel = { acc: 0, at: 0 };
  stage.addEventListener('wheel', function (e) {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    wheel.acc += e.deltaX;
    if (Math.abs(wheel.acc) < 40 || e.timeStamp - wheel.at < 320) return;
    touched = true;
    wheel.at = e.timeStamp;
    go(target + (wheel.acc > 0 ? 1 : -1));
    wheel.acc = 0;
  }, { passive: true });

  // Tourne seul tant que personne n'y touche ; en pause hors écran ou onglet caché
  var visible = false;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }).observe(root);
  }
  window.setInterval(function () {
    if (touched || !visible || document.hidden || drag || reduced.matches) return;
    go(target >= n - 1 ? 0 : target + 1);
  }, 4200);
})();
