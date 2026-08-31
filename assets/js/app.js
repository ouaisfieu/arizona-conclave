/* Arizona Conclave — réglages de lecture. Aucune dépendance.
   Trois outils : taille du texte, couleurs, lecture à voix haute. */
(function () {
  'use strict';

  var racine = document.documentElement;

  /* ---------- Mémoire locale, tolérante aux navigateurs qui la bloquent ---------- */
  function lire(cle) { try { return localStorage.getItem('ac-' + cle); } catch (e) { return null; } }
  function ecrire(cle, val) { try { localStorage.setItem('ac-' + cle, val); } catch (e) { /* rien */ } }

  /* ---------- Taille du texte ---------- */
  var TAILLES = ['1', '1.15', '1.32'];
  var taille = lire('taille');
  if (TAILLES.indexOf(taille) === -1) taille = '1';
  function appliquerTaille() {
    racine.style.setProperty('--fs', taille);
    document.querySelectorAll('[data-taille]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-taille') === taille));
    });
  }
  document.querySelectorAll('[data-taille]').forEach(function (b) {
    b.addEventListener('click', function () {
      taille = b.getAttribute('data-taille');
      ecrire('taille', taille);
      appliquerTaille();
    });
  });
  appliquerTaille();

  /* ---------- Couleurs ---------- */
  var theme = lire('theme') === 'sombre' ? 'sombre' : 'clair';
  function appliquerTheme() {
    if (theme === 'sombre') racine.setAttribute('data-theme', 'sombre');
    else racine.removeAttribute('data-theme');
    var b = document.querySelector('[data-action="couleurs"]');
    if (!b) return;
    b.setAttribute('aria-pressed', String(theme === 'sombre'));
    var use = b.querySelector('use');
    var txt = b.querySelector('.libelle');
    if (use) use.setAttribute('href', theme === 'sombre' ? '#p-soleil' : '#p-lune');
    if (txt) txt.textContent = theme === 'sombre' ? 'Fond clair' : 'Fond sombre';
  }
  var boutonCouleurs = document.querySelector('[data-action="couleurs"]');
  if (boutonCouleurs) {
    boutonCouleurs.addEventListener('click', function () {
      theme = theme === 'sombre' ? 'clair' : 'sombre';
      ecrire('theme', theme);
      appliquerTheme();
    });
  }
  appliquerTheme();

  /* ---------- Lecture à voix haute ---------- */
  var bouton = document.querySelector('[data-action="ecouter"]');
  var synth = window.speechSynthesis;
  if (bouton && synth) {
    var morceaux = [];
    var index = -1;
    var enCours = false;
    var voix = null;

    function chargerVoix() {
      var liste = [];
      try { liste = synth.getVoices() || []; } catch (e) { liste = []; }
      voix = liste.filter(function (v) { return /^fr/i.test(v.lang); })[0] || liste[0] || null;
      return liste.length;
    }
    chargerVoix();
    if (typeof synth.addEventListener === 'function') {
      synth.addEventListener('voiceschanged', chargerVoix);
    }

    function messageIndisponible() {
      if (document.getElementById('voix-message')) return;
      var p = document.createElement('p');
      p.id = 'voix-message';
      p.className = 'message-voix';
      p.setAttribute('role', 'status');
      p.textContent = 'Votre navigateur ne sait pas lire cette page à voix haute.';
      bouton.parentNode.appendChild(p);
      bouton.hidden = true;
    }

    function collecter() {
      var principal = document.getElementById('principal');
      if (!principal) return [];
      var noeuds = principal.querySelectorAll('h1, h2, h3, p, li, .barre-texte, .tuile-valeur');
      return Array.prototype.filter.call(noeuds, function (n) {
        if (n.closest('.invisible')) return false;
        if (n.closest('details') && !n.closest('details').open) return false;
        return n.textContent.trim().length > 1;
      });
    }

    function surligner(n) {
      document.querySelectorAll('.lecture-active').forEach(function (e) { e.classList.remove('lecture-active'); });
      if (!n) return;
      n.classList.add('lecture-active');
      var r = n.getBoundingClientRect();
      if (r.top < 90 || r.bottom > window.innerHeight - 20) {
        n.scrollIntoView({ block: 'center', behavior: 'smooth' });
      }
    }

    function suivant() {
      index++;
      if (index >= morceaux.length) { arreter(); return; }
      var n = morceaux[index];
      surligner(n);
      var u = new SpeechSynthesisUtterance(n.textContent.trim());
      u.lang = 'fr-BE';
      u.rate = 0.92;
      if (voix) u.voice = voix;
      u.onend = function () { if (enCours) suivant(); };
      u.onerror = function (ev) {
        if (ev && (ev.error === 'canceled' || ev.error === 'interrupted')) return;
        arreter();
        messageIndisponible();
      };
      synth.speak(u);
    }

    function demarrer() {
      if (!chargerVoix()) { messageIndisponible(); return; }
      morceaux = collecter();
      if (!morceaux.length) return;
      index = -1;
      enCours = true;
      majBouton();
      suivant();
    }

    function arreter() {
      enCours = false;
      try { synth.cancel(); } catch (e) { /* rien */ }
      surligner(null);
      majBouton();
    }

    function majBouton() {
      bouton.setAttribute('aria-pressed', String(enCours));
      var use = bouton.querySelector('use');
      var txt = bouton.querySelector('.libelle');
      if (use) use.setAttribute('href', enCours ? '#p-stop' : '#p-haut_parleur');
      if (txt) txt.textContent = enCours ? 'Arrêter la lecture' : 'Écouter la page';
    }

    bouton.addEventListener('click', function () { enCours ? arreter() : demarrer(); });
    window.addEventListener('beforeunload', arreter);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && enCours) arreter(); });
  } else if (bouton) {
    bouton.hidden = true;
  }

  /* ---------- Menu déroulant sur petit écran ---------- */
  var menuBtn = document.querySelector('[data-action="menu"]');
  var nav = document.getElementById('nav');
  function largeurLarge() { return window.matchMedia('(min-width: 46rem)').matches; }
  if (menuBtn && nav) {
    function majMenu(ouvert) {
      nav.hidden = !ouvert;
      menuBtn.setAttribute('aria-expanded', String(ouvert));
      var txt = menuBtn.querySelector('.libelle');
      if (txt) txt.textContent = ouvert ? 'Fermer le menu' : 'Voir toutes les pages';
    }
    menuBtn.addEventListener('click', function () { majMenu(nav.hidden); });
    majMenu(largeurLarge());
    window.addEventListener('resize', function () { if (largeurLarge()) majMenu(true); });
  }
})();
