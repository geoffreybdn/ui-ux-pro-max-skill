// Menu mobile, année du pied de page et apparition douce des sections
(function () {
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('menu');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) {
        nav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  var items = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('is-visible'); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      }
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  items.forEach(function (el) { io.observe(el); });
})();

// Lecteur vidéo aux couleurs du site (les contrôles natifs restent sans JavaScript)
(function () {
  document.querySelectorAll('[data-vplayer]').forEach(function (root) {
    var video = root.querySelector('video');
    var frame = root.querySelector('.vplayer-frame');
    var big = root.querySelector('[data-vp-big]');
    var play = root.querySelector('[data-vp-play]');
    var mute = root.querySelector('[data-vp-mute]');
    var full = root.querySelector('[data-vp-full]');
    var seek = root.querySelector('[data-vp-seek]');
    var time = root.querySelector('[data-vp-time]');
    var idleTimer = null;
    var seeking = false;

    video.removeAttribute('controls');
    root.classList.add('is-ready');

    function fmt(t) {
      t = Math.max(0, Math.floor(t || 0));
      return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0');
    }
    function duration() { return isFinite(video.duration) && video.duration > 0 ? video.duration : Number(seek.max); }
    function paint() {
      var d = duration();
      if (!seeking) seek.value = video.currentTime;
      seek.max = d;
      seek.style.setProperty('--p', (Number(seek.value) / d * 100) + '%');
      seek.setAttribute('aria-valuetext', fmt(seek.value) + ' sur ' + fmt(d));
      time.textContent = fmt(seek.value) + ' / ' + fmt(d);
    }
    function toggle() {
      if (video.paused || video.ended) { video.play(); } else { video.pause(); }
    }
    function wake() {
      root.classList.remove('is-idle');
      clearTimeout(idleTimer);
      if (!video.paused) idleTimer = setTimeout(function () { root.classList.add('is-idle'); }, 2600);
    }

    big.addEventListener('click', function () { video.play(); });
    play.addEventListener('click', toggle);
    video.addEventListener('click', toggle);
    video.addEventListener('play', function () {
      root.classList.add('is-started', 'is-playing');
      play.setAttribute('aria-label', 'Pause');
      wake();
    });
    video.addEventListener('pause', function () {
      root.classList.remove('is-playing');
      play.setAttribute('aria-label', 'Lecture');
      wake();
    });
    video.addEventListener('ended', function () { video.currentTime = 0; });
    video.addEventListener('timeupdate', paint);
    video.addEventListener('loadedmetadata', paint);

    seek.addEventListener('input', function () { seeking = true; video.currentTime = Number(seek.value); paint(); });
    seek.addEventListener('change', function () { seeking = false; });

    mute.addEventListener('click', function () { video.muted = !video.muted; });
    video.addEventListener('volumechange', function () {
      root.classList.toggle('is-muted', video.muted);
      mute.setAttribute('aria-label', video.muted ? 'Remettre le son' : 'Couper le son');
    });

    full.addEventListener('click', function () {
      if (document.fullscreenElement) { document.exitFullscreen(); return; }
      if (frame.requestFullscreen) { frame.requestFullscreen(); }
      else if (video.webkitEnterFullscreen) { video.webkitEnterFullscreen(); }
    });
    document.addEventListener('fullscreenchange', function () {
      full.setAttribute('aria-label', document.fullscreenElement ? 'Quitter le plein écran' : 'Plein écran');
    });

    ['pointermove', 'pointerdown', 'focusin'].forEach(function (type) { frame.addEventListener(type, wake); });
    frame.addEventListener('keydown', function (e) {
      if (e.target === seek && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) return;
      if (e.key === ' ' || e.key === 'k') { if (e.target.tagName !== 'BUTTON') { e.preventDefault(); toggle(); } }
      else if (e.key === 'ArrowRight') { video.currentTime = Math.min(duration(), video.currentTime + 5); }
      else if (e.key === 'ArrowLeft') { video.currentTime = Math.max(0, video.currentTime - 5); }
      else if (e.key === 'm') { video.muted = !video.muted; }
      else if (e.key === 'f') { full.click(); }
      wake();
    });

    // La vidéo se met en pause quand on la fait défiler hors de l'écran
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        if (!entries[0].isIntersecting && !video.paused && !document.fullscreenElement) video.pause();
      }, { threshold: 0.15 }).observe(frame);
    }
    paint();
  });
})();
