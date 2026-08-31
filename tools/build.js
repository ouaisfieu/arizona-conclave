#!/usr/bin/env node
/**
 * Arizona Conclave — générateur du site FALC.
 * Lit data/*.json et écrit des pages HTML autonomes. Aucune dépendance.
 *   node tools/build.js
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { sprite, picto } = require('./pictos.js');

const ROOT = path.resolve(__dirname, '..');
const lire = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, 'data', f), 'utf8'));

const SITE = lire('site.json');
const PAGES = lire('pages.json');
const SIT = lire('situations.json').situations;
const CHIFFRES = lire('chiffres.json');
const CHOIX = lire('choix.json');
const CAL = lire('calendrier.json');
const CARTE = lire('carte.json');
const MOTS = lire('mots.json').mots;
const SRC = lire('sources.json');

const srcById = Object.fromEntries(SRC.sources.map((s) => [s.id, s]));
const motById = Object.fromEntries(MOTS.map((m) => [m.id, m]));

/* ------------------------------------------------------------------ outils */
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const jsonld = (o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
const rel = (d) => (d ? '../'.repeat(d) : './');

const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
function dateFr(iso) { const [y, m, d] = iso.split('-').map(Number); return `${d} ${MOIS[m - 1]} ${y}`; }

/** Une phrase = un paragraphe. C'est la règle FALC de base. */
function phrases(arr, cls) {
  return `<div class="phrases${cls ? ' ' + cls : ''}">${arr.map((p) => `<p>${esc(p)}</p>`).join('')}</div>`;
}

function etiquette(cle) {
  const s = SITE.statuts[cle];
  return `<span class="etiquette et-${cle}">${picto(s.picto)}${esc(s.label)}</span>`;
}

function lienMot(id, depth) {
  const m = motById[id];
  if (!m) return '';
  return `<a class="mot-lien" href="${rel(depth)}les-mots/#${esc(id)}">${esc(m.mot)}</a>`;
}

function motsExpliques(ids, depth) {
  if (!ids || !ids.length) return '';
  const liens = ids.map((id) => lienMot(id, depth)).filter(Boolean);
  if (!liens.length) return '';
  return `<p class="mots-expliques"><span class="intitule">Mots expliqués :</span>${liens.join('')}</p>`;
}

function sourcesCourtes(ids, depth) {
  if (!ids || !ids.length) return '';
  const uniq = [...new Set(ids)];
  return `<details><summary>D'où vient cette information ?</summary>
    <ul class="sources-courtes">${uniq.map((id) => {
      const s = srcById[id];
      if (!s) return '';
      return `<li><a href="${esc(s.url)}" rel="noopener nofollow">${esc(s.titre)}</a> — ${esc(s.qui)}, ${esc(dateFr(s.date))}</li>`;
    }).join('')}</ul></details>`;
}

/* -------------------------------------------------------------- gabarit ---- */
function tete(o) {
  const url = SITE.url + (o.chemin || '');
  return `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(o.titre)}</title>
<meta name="description" content="${esc(o.desc)}">
<link rel="canonical" href="${esc(url)}">
<meta name="robots" content="index, follow, max-snippet:-1">
<meta name="author" content="Publication indépendante et anonyme">
<meta name="theme-color" content="#f7f9f5" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#101512" media="(prefers-color-scheme: dark)">
<meta property="og:type" content="${o.ogtype || 'website'}">
<meta property="og:site_name" content="${esc(SITE.nom)}">
<meta property="og:locale" content="fr_BE">
<meta property="og:title" content="${esc(o.titre)}">
<meta property="og:description" content="${esc(o.desc)}">
<meta property="og:url" content="${esc(url)}">
<meta name="twitter:card" content="summary">
<meta name="dcterms.modified" content="${SITE.arrete}">
<meta name="dcterms.audience" content="Tout public, y compris les personnes ayant des difficultés de lecture">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='7' fill='%231f6b41'/%3E%3Cpath d='M9 16.5l4.5 4.5L23 11' fill='none' stroke='%23f7f9f5' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E">
<link rel="stylesheet" href="${rel(o.depth)}assets/css/style.css">
${(o.ld || []).map(jsonld).join('\n')}
</head>
<body>
${sprite()}
<a class="saut" href="#principal">Aller directement au contenu</a>
${barreOutils()}
${entete(o)}
<main id="principal">`;
}

function barreOutils() {
  return `<div class="outils">
  <div class="bloc outils-rangee">
    <span class="invisible" id="lbl-taille">Taille du texte</span>
    <span class="btn-groupe" role="group" aria-labelledby="lbl-taille">
      <button class="btn" type="button" data-taille="1" aria-pressed="true">${picto('texte')}<span class="libelle">Normal</span></button>
      <button class="btn" type="button" data-taille="1.15" aria-pressed="false"><span class="libelle">Plus grand</span></button>
      <button class="btn" type="button" data-taille="1.32" aria-pressed="false"><span class="libelle">Très grand</span></button>
    </span>
    <button class="btn" type="button" data-action="couleurs" aria-pressed="false">${picto('lune')}<span class="libelle">Fond sombre</span></button>
    <button class="btn" type="button" data-action="ecouter" aria-pressed="false">${picto('haut_parleur')}<span class="libelle">Écouter la page</span></button>
  </div>
</div>`;
}

function entete(o) {
  const base = rel(o.depth);
  const liens = SITE.menu.map((m) => {
    const actif = o.nav === m.url;
    return `<li><a href="${esc(base + m.url)}"${actif ? ' aria-current="page"' : ''}>${picto(m.picto)}<span>${esc(m.titre)}</div></a></li>`;
  }).join('');
  return `<header class="entete">
  <div class="bloc entete-rangee">
    <a class="marque" href="${esc(base)}">${picto('coche')}<span>${esc(SITE.nom)}</div></a>
    <button class="btn" type="button" data-action="menu" aria-expanded="false" aria-controls="nav"><span class="libelle">Voir toutes les pages</span></button>
  </div>
  <nav id="nav" class="nav bloc" aria-label="Les pages du site" hidden><ul>${liens}</ul></nav>
</header>`;
}

function pied(depth) {
  const base = rel(depth);
  return `</main>
<footer class="pied">
  <div class="bloc pied-grille">
    <div>
      <h2>À propos de ce site</h2>
      <div class="phrases">
        <p>Ce site explique le budget de l'État belge.</p>
        <p>Il est écrit en phrases courtes.</p>
        <p>Les informations s'arrêtent au <time datetime="${SITE.arrete}">${dateFr(SITE.arrete)}</time>.</p>
      </div>
      <a class="usba" href="${esc(SITE.lien_usba)}" rel="noopener">${picto('carte')}USBA — dl.ouaisfi.eu</a>
    </div>
    <div>
      <h2>Aller plus loin</h2>
      <ul>
        <li><a href="${base}pour-vous/">Ce qui change pour vous</a></li>
        <li><a href="${base}les-chiffres/">Les chiffres du futur</a></li>
        <li><a href="${base}le-calendrier/">Ce qui va se passer</a></li>
        <li><a href="${base}les-mots/">Les mots difficiles</a></li>
      </ul>
    </div>
    <div>
      <h2>Comprendre le site</h2>
      <ul>
        <li><a href="${base}comment-c-est-fait/">Comment ce site est fait</a></li>
        <li><a href="${base}les-infos/">D'où viennent les infos</a></li>
        <li><a href="${esc(SITE.repo)}" rel="noopener">Le code du site</a></li>
      </ul>
    </div>
  </div>
  <div class="bloc signature">
    <div class="phrases">
      <p>Recherche et écriture : Claude, d'Anthropic.</p>
      <p>L'éditeur du site reste anonyme.</p>
      <p>Ce site n'appartient à aucun parti et à aucune administration.</p>
      <p>Textes sous licence CC BY 4.0. Code sous licence MIT.</p>
    </div>
  </div>
</footer>
<script src="${base}assets/js/app.js" defer></script>
</body>
</html>`;
}

const pages = [];
function ecrire(chemin, html) {
  const p = path.join(ROOT, chemin);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, html, 'utf8');
  pages.push(chemin);
}

const EDITEUR = { '@type': 'Organization', name: SITE.nom, url: SITE.url };
function filAriane(items) {
  return {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: items.map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: t.n, item: t.u }))
  };
}

/* ============================================================== ACCUEIL === */
function accueil() {
  const A = PAGES.accueil;
  const ld = [
    {
      '@context': 'https://schema.org', '@type': 'WebSite',
      name: SITE.nom, url: SITE.url, inLanguage: 'fr-BE',
      description: SITE.description, publisher: EDITEUR,
      about: [
        { '@type': 'Thing', name: 'Budget fédéral belge 2027' },
        { '@type': 'Thing', name: 'Conclave budgétaire' }
      ],
      audience: { '@type': 'Audience', audienceType: 'Personnes ayant des difficultés de lecture' }
    },
    {
      '@context': 'https://schema.org', '@type': 'FAQPage',
      mainEntity: [
        { '@type': 'Question', name: "C'est quoi le conclave budgétaire ?", acceptedAnswer: { '@type': 'Answer', text: "Le conclave est une longue réunion des ministres. Ils décident où va l'argent de l'État. Le prochain conclave commence vers le 21 septembre 2026." } },
        { '@type': 'Question', name: 'Le budget 2027 est-il déjà décidé ?', acceptedAnswer: { '@type': 'Answer', text: "Non. Au 31 août 2026, rien n'est décidé pour le budget 2027. Beaucoup de mesures qui existent déjà viennent d'un accord de novembre 2025." } },
        { '@type': 'Question', name: "Que veulent dire les 10 milliards d'euros ?", acceptedAnswer: { '@type': 'Answer', text: "C'est l'effort que le gouvernement veut faire avant la fin de 2029. Cela fait environ 840 euros par personne. Ce n'est pas une coupe de 10 milliards en une seule fois." } }
      ]
    },
    filAriane([{ n: 'Accueil', u: SITE.url }])
  ];

  let h = tete({ titre: SITE.titre_court + ' — ' + SITE.nom, desc: SITE.description, chemin: '', depth: 0, nav: '', ld });

  h += `<div class="bloc">
<section class="intro">
  <h1>${esc(A.titre)}</h1>
  ${phrases(A.intro)}
</section>

<section>
  <div class="encadre">
    <h2>${picto('livre')}${esc(A.encadre.titre)}</h2>
    ${phrases(A.encadre.phrases)}
  </div>
</section>

<section>
  <h2>${esc(A.trois_choses.titre)}</h2>
  <div class="grille trois">
  ${A.trois_choses.items.map((i) => `<article class="carte">
    ${picto(i.picto)}
    <h3>${esc(i.titre)}</h3>
    ${phrases(i.phrases)}
  </article>`).join('')}
  </div>
</section>

<section>
  <h2>Que voulez-vous savoir ?</h2>
  <div class="grille deux">
    <a class="carte carte-lien" href="pour-vous/"><div>${picto('personne')}</div><div><h3>Ce qui change pour vous</h3><p>8 situations de vie. Le travail, la santé, la pension, les études.</p><span class="suite">Voir les 8 situations →</span></div></a>
    <a class="carte carte-lien" href="le-conclave/"><div>${picto('question')}</div><div><h3>C'est quoi le conclave ?</h3><p>Une explication simple, en 6 étapes.</p><span class="suite">Comprendre le conclave →</span></div></a>
    <a class="carte carte-lien" href="les-chiffres/"><div>${picto('graphique')}</div><div><h3>Les chiffres du futur</h3><p>La dette, le trou et les intérêts, en dessins.</p><span class="suite">Voir les chiffres →</span></div></a>
    <a class="carte carte-lien" href="les-3-choix/"><div>${picto('balance')}</div><div><h3>Les 3 choix possibles</h3><p>Ce que le gouvernement peut décider, et ce que cela change.</p><span class="suite">Voir les 3 choix →</span></div></a>
    <a class="carte carte-lien" href="le-calendrier/"><div>${picto('calendrier')}</div><div><h3>Ce qui va se passer</h3><p>Les dates importantes de septembre à décembre 2026.</p><span class="suite">Voir le calendrier →</span></div></a>
    <a class="carte carte-lien" href="les-mots/"><div>${picto('livre')}</div><div><h3>Les mots difficiles</h3><p>${MOTS.length} mots expliqués simplement.</p><span class="suite">Voir les mots →</span></div></a>
  </div>
</section>

<section>
  <div class="encadre orange">
    <h2>${picto('attention')}Attention à une confusion</h2>
    <div class="phrases">
      <p>Beaucoup de mesures existent déjà depuis 2026.</p>
      <p>Elles viennent d'un accord du 24 novembre 2025.</p>
      <p>Ce n'est pas le nouveau budget.</p>
      <p>Sur ce site, chaque mesure dit d'où elle vient.</p>
    </div>
  </div>
</section>
</div>`;

  h += pied(0);
  ecrire('index.html', h);
}

/* ========================================================== LE CONCLAVE === */
function leConclave() {
  const C = PAGES.le_conclave;
  const ld = [
    {
      '@context': 'https://schema.org', '@type': 'Article',
      headline: C.titre, inLanguage: 'fr-BE', datePublished: SITE.arrete, dateModified: SITE.arrete,
      author: EDITEUR, publisher: EDITEUR, mainEntityOfPage: SITE.url + 'le-conclave/',
      description: "Une explication simple du conclave budgétaire fédéral belge : ce que c'est, pourquoi il a lieu, et ce qui se passe après."
    },
    filAriane([{ n: 'Accueil', u: SITE.url }, { n: "C'est quoi le conclave ?", u: SITE.url + 'le-conclave/' }])
  ];
  let h = tete({
    titre: "C'est quoi le conclave ? — " + SITE.nom,
    desc: "Le conclave budgétaire belge expliqué en phrases courtes : une longue réunion des ministres pour décider où va l'argent de l'État en 2027.",
    chemin: 'le-conclave/', depth: 1, nav: 'le-conclave/', ogtype: 'article', ld
  });
  h += `<div class="bloc">
<p class="fil"><a href="../">Accueil</a> › C'est quoi le conclave ?</p>
<h1>${esc(C.titre)}</h1>
${C.sections.map((s) => `<section>
  <h2>${picto(s.picto)} ${esc(s.titre)}</h2>
  ${phrases(s.phrases)}
</section>`).join('')}
<section>
  <div class="encadre vert">
    <h2>${picto('personne')}Et pour vous ?</h2>
    ${phrases(['Le budget touche votre vie de tous les jours.', 'Nous avons fait une page par situation.'])}
    <p><a href="../pour-vous/">Voir ce qui change pour vous →</a></p>
  </div>
</section>
</div>`;
  h += pied(1);
  ecrire('le-conclave/index.html', h);
}

/* ============================================================ POUR VOUS === */
function pourVous() {
  const ld = [
    {
      '@context': 'https://schema.org', '@type': 'ItemList',
      name: 'Ce que le budget belge 2027 peut changer pour vous',
      numberOfItems: SIT.length,
      itemListElement: SIT.map((s, i) => ({ '@type': 'ListItem', position: i + 1, name: s.titre, url: SITE.url + 'pour-vous/' + s.id + '/' }))
    },
    filAriane([{ n: 'Accueil', u: SITE.url }, { n: 'Ce qui change pour vous', u: SITE.url + 'pour-vous/' }])
  ];
  let h = tete({
    titre: 'Ce qui change pour vous — ' + SITE.nom,
    desc: "Huit situations de vie : le travail, la recherche d'emploi, la maladie, la pension, les études, l'indépendant, le petit revenu et le service public.",
    chemin: 'pour-vous/', depth: 1, nav: 'pour-vous/', ld
  });
  h += `<div class="bloc">
<p class="fil"><a href="../">Accueil</a> › Ce qui change pour vous</p>
<h1>Ce qui peut changer pour vous</h1>
${phrases(['Choisissez votre situation.', 'Vous verrez ce qui est déjà décidé.', 'Vous verrez aussi ce qui peut encore changer.'], 'intro')}

<section>
  <h2>Les 3 étiquettes</h2>
  ${phrases(['Chaque information porte une étiquette.', 'Voici ce que chaque étiquette veut dire.'])}
  <div class="grille trois">
  ${Object.entries(SITE.statuts).map(([cle, s]) => `<article class="carte">
    ${etiquette(cle)}
    <p>${esc(s.explication)}</p>
  </article>`).join('')}
  </div>
</section>

<section>
  <h2>Choisissez votre situation</h2>
  <div class="grille deux">
  ${SIT.map((s) => `<a class="carte carte-lien" href="${esc(s.id)}/">
    <div>${picto(s.picto)}</div>
    <div>
      <h3>${esc(s.titre)}</h3>
      ${phrases(s.resume)}
      <span class="suite">Lire la suite →</span>
    </div>
  </a>`).join('')}
  </div>
</section>
</div>`;
  h += pied(1);
  ecrire('pour-vous/index.html', h);

  SIT.forEach((s) => {
    const groupes = ['decide', 'pas-decide', 'on-ne-sait-pas'].map((cle) => ({
      cle, titre: SITE.statuts[cle].label, blocs: s.blocs.filter((b) => b.statut === cle)
    })).filter((g) => g.blocs.length);

    const ldp = [
      {
        '@context': 'https://schema.org', '@type': 'Article',
        headline: s.titre, description: s.resume.join(' '),
        inLanguage: 'fr-BE', datePublished: SITE.arrete, dateModified: SITE.arrete,
        author: EDITEUR, publisher: EDITEUR,
        mainEntityOfPage: SITE.url + 'pour-vous/' + s.id + '/',
        citation: [...new Set(s.sources)].map((id) => srcById[id]).filter(Boolean)
          .map((x) => ({ '@type': 'CreativeWork', name: x.titre, url: x.url, datePublished: x.date }))
      },
      filAriane([
        { n: 'Accueil', u: SITE.url },
        { n: 'Ce qui change pour vous', u: SITE.url + 'pour-vous/' },
        { n: s.titre, u: SITE.url + 'pour-vous/' + s.id + '/' }
      ])
    ];

    let p = tete({
      titre: s.titre + ' — ' + SITE.nom,
      desc: s.resume.join(' ') + " Ce qui est décidé, ce qui ne l'est pas encore, et ce que personne ne sait.",
      chemin: 'pour-vous/' + s.id + '/', depth: 2, nav: 'pour-vous/', ogtype: 'article', ld: ldp
    });

    p += `<div class="bloc">
<p class="fil"><a href="../../">Accueil</a> › <a href="../">Ce qui change pour vous</a> › ${esc(s.titre)}</p>
<h1>${picto(s.picto)} ${esc(s.titre)}</h1>
${phrases(s.resume, 'intro')}

${groupes.map((g) => `<section>
  <h2>${etiquette(g.cle)}</h2>
  ${g.blocs.map((b) => `<article class="mesure ${esc(g.cle)}">
    ${b.quand ? `<span class="quand">${picto('calendrier')} ${esc(b.quand)}</span>` : ''}
    <h3>${esc(b.titre)}</h3>
    ${phrases(b.phrases)}
    ${motsExpliques(b.mots, 2)}
    ${sourcesCourtes(b.sources, 2)}
  </article>`).join('')}
</section>`).join('')}

<section>
  <div class="encadre">
    <h2>${picto('calendrier')}Les prochaines dates</h2>
    ${phrases(['Le conclave commence vers le 21 septembre 2026.', 'Le gouvernement veut avoir fini le 13 octobre 2026.', 'Le budget doit arriver au Parlement le 15 octobre 2026.'])}
    <p><a href="../../le-calendrier/">Voir tout le calendrier →</a></p>
  </div>
</section>

<section>
  <h2>Les autres situations</h2>
  <ul class="liste">
    ${SIT.filter((x) => x.id !== s.id).map((x) => `<li><a href="../${esc(x.id)}/">${esc(x.titre)}</a></li>`).join('')}
  </ul>
</section>
</div>`;
    p += pied(2);
    ecrire('pour-vous/' + s.id + '/index.html', p);
  });
}

/* ========================================================== LES CHIFFRES === */
function lesChiffres() {
  function graphique(g) {
    const bars = g.series.map((s) => {
      const pct = Math.max(2, Math.round((s.valeur / g.max) * 100));
      return `<div class="barre-ligne">
        <span class="barre-etiquette">${esc(s.label)}</span>
        <div class="barre-piste"><div class="barre-valeur" style="width:${pct}%"></div></div>
        <span class="barre-texte">${esc(s.texte)}</span>
        ${s.par_personne ? `<span class="barre-note">${esc(s.par_personne)}</span>` : ''}
        ${s.part ? `<span class="barre-note">${esc(s.part)} de la sécurité sociale</span>` : ''}
      </div>`;
    }).join('');

    return `<article class="graphique" id="${esc(g.id)}">
  <h2>${esc(g.titre)}</h2>
  <p class="question">${esc(g.question)}</p>
  ${phrases(g.explication)}
  <div class="barres${g.parts ? ' parts' : ''}" role="img" aria-label="${esc(g.titre)}. ${g.series.map((s) => s.label + ' : ' + s.texte).join('. ')}.">${bars}</div>
  <p class="barre-note">Unité : ${esc(g.unite)}.</p>
  <div class="encadre vert">${phrases(g.conclusion)}</div>
  <details>
    <summary>Voir les chiffres dans un tableau</summary>
    <table>
      <caption class="invisible">${esc(g.titre)}</caption>
      <thead><tr><th scope="col">Année ou poste</th><th scope="col">Montant</th></tr></thead>
      <tbody>${g.series.map((s) => `<tr><th scope="row">${esc(s.label)}</th><td>${esc(s.texte)}</td></tr>`).join('')}</tbody>
    </table>
  </details>
  ${sourcesCourtes(g.sources, 1)}
</article>`;
  }

  const ld = [
    {
      '@context': 'https://schema.org', '@type': 'Dataset',
      name: 'Chiffres du budget fédéral belge 2026-2031',
      description: 'Dette, déficit, charges d\u2019intérêts et dépenses de sécurité sociale, en langage simple.',
      url: SITE.url + 'les-chiffres/', creator: EDITEUR,
      license: 'https://creativecommons.org/licenses/by/4.0/',
      temporalCoverage: '2026/2031',
      spatialCoverage: { '@type': 'Country', name: 'Belgique' },
      dateModified: SITE.arrete,
      distribution: [{ '@type': 'DataDownload', encodingFormat: 'application/json', contentUrl: SITE.url + 'data/chiffres.json' }]
    },
    filAriane([{ n: 'Accueil', u: SITE.url }, { n: 'Les chiffres du futur', u: SITE.url + 'les-chiffres/' }])
  ];

  let h = tete({
    titre: 'Les chiffres du futur — ' + SITE.nom,
    desc: "La dette, le trou du budget et les intérêts de la Belgique jusqu'en 2031, expliqués avec des dessins simples et des comparaisons par personne.",
    chemin: 'les-chiffres/', depth: 1, nav: 'les-chiffres/', ld
  });

  h += `<div class="bloc">
<p class="fil"><a href="../">Accueil</a> › Les chiffres du futur</p>
<h1>Les chiffres du futur</h1>
${phrases(['Voici ce qui arrive si le gouvernement ne change rien.', 'Ces chiffres viennent des experts de l\u2019État.', 'Ils datent du 6 juillet 2026.'], 'intro')}

<div class="encadre orange">
  <h2>${picto('attention')}Comment lire ces chiffres</h2>
  ${phrases([CHIFFRES._meta.avertissement, 'En Belgique, il y a environ ' + CHIFFRES._meta.population + ' de personnes.'])}
</div>

<section>
  <h2>Les 4 chiffres importants</h2>
  <div class="grille deux">
  ${CHIFFRES.tuiles.map((t) => `<article class="tuile">
    ${picto(t.picto)}
    <span class="tuile-valeur">${esc(t.valeur)}</span>
    <span class="tuile-unite">${esc(t.unite)}</span>
    ${phrases(t.phrases)}
    <p class="barre-note"><strong>Attention.</strong> ${esc(t.attention)}</p>
  </article>`).join('')}
  </div>
</section>

<section>
  <div class="encadre">
    <h2>${picto('regle')}${esc(CHIFFRES.attention_double_comptage.titre)}</h2>
    ${phrases(CHIFFRES.attention_double_comptage.phrases)}
    <ul class="liste">
      ${CHIFFRES.attention_double_comptage.lignes.map((l) => `<li><strong>${esc(l.chiffre)}</strong> : c'est ${esc(l.cest)}. Ce n'est pas ${esc(l.ce_nest_pas)}.</li>`).join('')}
    </ul>
  </div>
</section>

<section>
  <h2>Les dessins</h2>
  ${CHIFFRES.graphiques.map(graphique).join('')}
</section>
</div>`;
  h += pied(1);
  ecrire('les-chiffres/index.html', h);
}

/* ============================================================ LES 3 CHOIX == */
function les3Choix() {
  const ld = [
    {
      '@context': 'https://schema.org', '@type': 'Article',
      headline: 'Les 3 choix possibles du conclave budgétaire belge',
      inLanguage: 'fr-BE', datePublished: SITE.arrete, author: EDITEUR, publisher: EDITEUR,
      mainEntityOfPage: SITE.url + 'les-3-choix/',
      description: "Trois façons de faire le budget 2027 : économiser, économiser et taxer, ou remettre la décision à plus tard."
    },
    filAriane([{ n: 'Accueil', u: SITE.url }, { n: 'Les 3 choix possibles', u: SITE.url + 'les-3-choix/' }])
  ];
  let h = tete({
    titre: 'Les 3 choix possibles — ' + SITE.nom,
    desc: "Le gouvernement belge peut faire le budget de 3 façons : couper dans les dépenses, mélanger économies et nouvelles taxes, ou remettre à plus tard.",
    chemin: 'les-3-choix/', depth: 1, nav: 'les-3-choix/', ogtype: 'article', ld
  });
  h += `<div class="bloc">
<p class="fil"><a href="../">Accueil</a> › Les 3 choix possibles</p>
<h1>Les 3 choix possibles</h1>
${phrases(CHOIX.intro, 'intro')}

${CHOIX.choix.map((c) => `<section>
  <article class="mesure pas-decide">
    <span class="quand">${picto('question')} Choix ${esc(c.lettre)} — rien n'est décidé</span>
    <h2>${picto(c.picto)} ${esc(c.titre)}</h2>
    ${phrases(c.resume)}

    <h3>Comment ça marche</h3>
    <ul class="liste">${c.comment.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>

    <h3>Qui veut ce choix</h3>
    ${phrases(c.qui_le_veut)}

    <h3>Ce qui est bien</h3>
    <ul class="liste">${c.consequences_bonnes.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>

    <h3>Ce qui pose problème</h3>
    <ul class="liste croix">${c.consequences_mauvaises.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>

    <h3>Ce qu'il faut regarder</h3>
    <ul class="liste">${c.a_surveiller.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>

    ${sourcesCourtes(c.sources, 1)}
  </article>
</section>`).join('')}

<section>
  <div class="encadre orange">
    <h2>${picto('attention')}${esc(CHOIX.deja_dans_les_comptes.titre)}</h2>
    ${phrases(CHOIX.deja_dans_les_comptes.phrases)}
    ${sourcesCourtes(CHOIX.deja_dans_les_comptes.sources, 1)}
  </div>
</section>
</div>`;
  h += pied(1);
  ecrire('les-3-choix/index.html', h);
}

/* =========================================================== CALENDRIER === */
function calendrier() {
  const ld = [
    {
      '@context': 'https://schema.org', '@type': 'ItemList',
      name: 'Calendrier du budget fédéral belge 2027',
      itemListOrder: 'https://schema.org/ItemListOrderAscending',
      numberOfItems: CAL.etapes.length,
      itemListElement: CAL.etapes.map((e, i) => ({
        '@type': 'ListItem', position: i + 1,
        item: { '@type': 'Event', name: e.titre, startDate: e.date, description: e.phrases.join(' '), eventStatus: 'https://schema.org/EventScheduled', location: { '@type': 'Country', name: 'Belgique' } }
      }))
    },
    filAriane([{ n: 'Accueil', u: SITE.url }, { n: 'Ce qui va se passer', u: SITE.url + 'le-calendrier/' }])
  ];
  const mot = { fait: "C'est déjà arrivé", aujourdhui: "Nous sommes ici", prevu: "C'est prévu", 'pas-sur': "Cette date n'est pas sûre" };
  let h = tete({
    titre: 'Ce qui va se passer — ' + SITE.nom,
    desc: "Les dates importantes du budget belge 2027 : le conclave de fin septembre, la décision des syndicats, le dépôt au Parlement et le vote de décembre.",
    chemin: 'le-calendrier/', depth: 1, nav: 'le-calendrier/', ld
  });
  h += `<div class="bloc">
<p class="fil"><a href="../">Accueil</a> › Ce qui va se passer</p>
<h1>Ce qui va se passer</h1>
${phrases(CAL.intro, 'intro')}

<ol class="frise">
${CAL.etapes.map((e) => `<li class="${esc(e.statut)}">
  <span class="rond">${picto(e.picto)}</span>
  <div>
    <time class="date" datetime="${esc(e.date)}">${esc(dateFr(e.date))}</time>
    <p class="barre-note">${esc(mot[e.statut])}</p>
    <h2>${esc(e.titre)}</h2>
    ${phrases(e.phrases)}
    ${sourcesCourtes(e.sources, 1)}
  </div>
</li>`).join('')}
</ol>

<section>
  <div class="encadre orange">
    <h2>${picto('attention')}Une date peut changer</h2>
    ${phrases(['L\u2019an dernier, le budget devait arriver le 15 octobre.', 'Il est arrivé le 28 janvier de l\u2019année suivante.', 'Le Parlement l\u2019a voté le 19 mars 2026.', 'Un retard est donc possible.'])}
  </div>
</section>
</div>`;
  h += pied(1);
  ecrire('le-calendrier/index.html', h);
}

/* ================================================================ CARTE === */
function carte() {
  const ld = [filAriane([{ n: 'Accueil', u: SITE.url }, { n: 'La carte du dossier', u: SITE.url + 'la-carte/' }])];
  let h = tete({
    titre: 'La carte du dossier — ' + SITE.nom,
    desc: "Comment tout est relié : l'Europe, les experts, les 5 partis, le conclave, et ce que cela change pour vous. Une carte simple à lire de haut en bas.",
    chemin: 'la-carte/', depth: 1, nav: 'la-carte/', ld
  });
  h += `<div class="bloc">
<p class="fil"><a href="../">Accueil</a> › La carte du dossier</p>
<h1>La carte du dossier</h1>
${phrases(CARTE.intro, 'intro')}

<div class="carte-flux">
${CARTE.etapes.map((e, i) => `
  <div class="carte-etape">
    <article class="carte">
      ${picto(e.picto)}
      <h2>${esc(e.titre)}</h2>
      ${phrases(e.phrases)}
      <p><a href="${esc(rel(1) + e.lien)}">${esc(e.lien_texte)} →</a></p>
    </article>
    ${e.cote ? `<aside class="cote">
      <h3>${picto(e.cote.picto)}${esc(e.cote.titre)}</h3>
      ${phrases(e.cote.phrases)}
    </aside>` : '<span></span>'}
  </div>
  ${i < CARTE.etapes.length - 1 ? `<div class="fleche-bas">${picto('fleche-bas', 'Puis')}</div>` : ''}
`).join('')}
</div>

<section>
  <h2>Les 8 situations de vie</h2>
  ${phrases(['La dernière case mène à votre situation.', 'Choisissez la vôtre.'])}
  <ul class="liste">
    ${SIT.map((s) => `<li><a href="../pour-vous/${esc(s.id)}/">${esc(s.titre)}</a></li>`).join('')}
  </ul>
</section>
</div>`;
  h += pied(1);
  ecrire('la-carte/index.html', h);
}

/* ============================================================= LES MOTS === */
function lesMots() {
  const tries = MOTS.slice().sort((a, b) => a.mot.localeCompare(b.mot, 'fr'));
  const lettres = [...new Set(tries.map((m) => m.mot[0].toUpperCase()))];
  const ld = [
    {
      '@context': 'https://schema.org', '@type': 'DefinedTermSet',
      name: 'Les mots difficiles du budget belge, expliqués simplement',
      inLanguage: 'fr-BE', url: SITE.url + 'les-mots/',
      hasDefinedTerm: tries.map((m) => ({
        '@type': 'DefinedTerm', name: m.mot, description: m.definition.join(' '),
        url: SITE.url + 'les-mots/#' + m.id
      }))
    },
    filAriane([{ n: 'Accueil', u: SITE.url }, { n: 'Les mots difficiles', u: SITE.url + 'les-mots/' }])
  ];
  let h = tete({
    titre: 'Les mots difficiles — ' + SITE.nom,
    desc: `${MOTS.length} mots du budget belge expliqués en phrases courtes : conclave, déficit, dette, index, cotisation, CPAS, TVA, pension et beaucoup d'autres.`,
    chemin: 'les-mots/', depth: 1, nav: 'les-mots/', ld
  });
  h += `<div class="bloc">
<p class="fil"><a href="../">Accueil</a> › Les mots difficiles</p>
<h1>Les mots difficiles</h1>
${phrases(['Voici ' + MOTS.length + ' mots expliqués.', 'Chaque mot a un exemple.', 'Cliquez sur une lettre pour aller plus vite.'], 'intro')}

<nav class="abecedaire" aria-label="Aller à une lettre">
  ${lettres.map((l) => `<a href="#lettre-${esc(l)}">${esc(l)}</a>`).join('')}
</nav>

${lettres.map((l) => `<section id="lettre-${esc(l)}">
  <h2>${esc(l)}</h2>
  <div class="grille deux">
  ${tries.filter((m) => m.mot[0].toUpperCase() === l).map((m) => `<article class="mot" id="${esc(m.id)}">
    <h3>${picto(m.picto)} ${esc(m.mot)}</h3>
    ${phrases(m.definition)}
    <p class="exemple"><strong>Exemple</strong>${esc(m.exemple)}</p>
  </article>`).join('')}
  </div>
</section>`).join('')}
</div>`;
  h += pied(1);
  ecrire('les-mots/index.html', h);
}

/* ============================================================ LES INFOS === */
function lesInfos() {
  const ld = [filAriane([{ n: 'Accueil', u: SITE.url }, { n: "D'où viennent les infos", u: SITE.url + 'les-infos/' }])];
  let h = tete({
    titre: "D'où viennent les infos — " + SITE.nom,
    desc: `Les ${SRC.sources.length} sources de ce site, classées par type : documents officiels, journaux, partis politiques et syndicats.`,
    chemin: 'les-infos/', depth: 1, nav: 'les-infos/', ld
  });
  h += `<div class="bloc">
<p class="fil"><a href="../">Accueil</a> › D'où viennent les infos</p>
<h1>D'où viennent les infos</h1>
${phrases(['Chaque information de ce site vient d\u2019une source.', 'Voici la liste complète.', 'Les liens vous emmènent vers le document d\u2019origine.'], 'intro')}

${Object.entries(SRC.familles).map(([cle, f]) => {
    const liste = SRC.sources.filter((s) => s.type === cle);
    if (!liste.length) return '';
    return `<section>
  <h2>${picto(f.picto)} ${esc(f.titre)}</h2>
  ${phrases(f.phrases)}
  <div class="grille deux">
  ${liste.map((s) => `<article class="source">
    <p class="ref">${esc(s.id)} · <time datetime="${esc(s.date)}">${esc(dateFr(s.date))}</time></p>
    <h3><a href="${esc(s.url)}" rel="noopener nofollow">${esc(s.titre)}</a></h3>
    <p>${esc(s.qui)}</p>
    <p class="barre-note">${esc(s.cest)}</p>
  </article>`).join('')}
  </div>
</section>`;
  }).join('')}
</div>`;
  h += pied(1);
  ecrire('les-infos/index.html', h);
}

/* ==================================================== COMMENT C'EST FAIT == */
function commentCestFait() {
  const M = PAGES.comment_c_est_fait;
  const ld = [filAriane([{ n: 'Accueil', u: SITE.url }, { n: 'Comment ce site est fait', u: SITE.url + 'comment-c-est-fait/' }])];
  let h = tete({
    titre: 'Comment ce site est fait — ' + SITE.nom,
    desc: "Les règles d'écriture FALC suivies par ce site, les 3 étiquettes utilisées, les limites assumées et qui l'a écrit.",
    chemin: 'comment-c-est-fait/', depth: 1, nav: 'comment-c-est-fait/', ld
  });
  h += `<div class="bloc">
<p class="fil"><a href="../">Accueil</a> › Comment ce site est fait</p>
<h1>${esc(M.titre)}</h1>
${M.sections.map((s) => `<section>
  <h2>${picto(s.picto)} ${esc(s.titre)}</h2>
  ${phrases(s.phrases)}
</section>`).join('')}
<section>
  <div class="encadre orange">
    <h2>${picto('attention')}${esc(M.limites.titre)}</h2>
    ${phrases(M.limites.phrases)}
  </div>
</section>
<section>
  <h2>${picto('outils')} Les données du site</h2>
  ${phrases(['Toutes les données sont publiques.', 'Vous pouvez les télécharger.'])}
  <ul class="liste">
    <li><a href="../data/situations.json">Les 8 situations de vie</a></li>
    <li><a href="../data/chiffres.json">Les chiffres du futur</a></li>
    <li><a href="../data/calendrier.json">Le calendrier</a></li>
    <li><a href="../data/mots.json">Les mots difficiles</a></li>
    <li><a href="../data/sources.json">Les sources</a></li>
  </ul>
</section>
</div>`;
  h += pied(1);
  ecrire('comment-c-est-fait/index.html', h);
}

/* ================================================================== 404 === */
function page404() {
  let h = tete({
    titre: 'Page introuvable — ' + SITE.nom,
    desc: "Cette page n'existe pas sur le site du conclave budgétaire belge expliqué simplement. Revenez à l'accueil pour retrouver votre chemin.",
    chemin: '404.html', depth: 0, nav: ''
  });
  h += `<div class="bloc">
<h1>Cette page n'existe pas</h1>
${phrases(['Désolé.', 'La page que vous cherchez n\u2019existe pas.', 'Voici comment continuer.'], 'intro')}
<ul class="liste">
  <li><a href="./">Retourner à l'accueil</a></li>
  <li><a href="./pour-vous/">Voir ce qui change pour vous</a></li>
  <li><a href="./les-mots/">Voir les mots difficiles</a></li>
</ul>
</div>`;
  h += pied(0);
  ecrire('404.html', h);
}

/* ========================================================= FICHIERS META === */
function meta() {
  const urls = pages.filter((p) => p.endsWith('index.html')).map((p) => SITE.url + p.replace(/index\.html$/, ''));
  fs.writeFileSync(path.join(ROOT, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    urls.map((u) => `  <url><loc>${u}</loc><lastmod>${SITE.arrete}</lastmod><changefreq>weekly</changefreq><priority>${u === SITE.url ? '1.0' : '0.8'}</priority></url>`).join('\n') +
    `\n</urlset>\n`);
  fs.writeFileSync(path.join(ROOT, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE.url}sitemap.xml\n`);
  fs.writeFileSync(path.join(ROOT, '.nojekyll'), '');
  console.log('sitemap.xml, robots.txt et .nojekyll écrits');
}

accueil();
leConclave();
pourVous();
lesChiffres();
les3Choix();
calendrier();
carte();
lesMots();
lesInfos();
commentCestFait();
page404();
meta();
console.log(pages.length + ' pages générées.');
