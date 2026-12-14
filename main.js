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

// Formulaire de contact : prépare un e-mail prérempli (aucune donnée stockée sur le site)
(function () {
  var form = document.getElementById('contactForm');
  if (!form) return;
  form.addEventListener('submit', function (event) {
    event.preventDefault();
    var d = new FormData(form);
    var subject = encodeURIComponent('Demande de contact — ' + d.get('subject'));
    var body = encodeURIComponent(
      'Bonjour Laure,\n\nJe m\'appelle ' + d.get('name') + '.\n' +
      'Téléphone : ' + d.get('phone') + '\n' +
      (d.get('email') ? 'E-mail : ' + d.get('email') + '\n' : '') +
      'Sujet : ' + d.get('subject') + '\n\n' + d.get('message') + '\n\nBien cordialement,'
    );
    window.location.href = 'mailto:contact@lauregarboulin.fr?subject=' + subject + '&body=' + body;
  });
})();
