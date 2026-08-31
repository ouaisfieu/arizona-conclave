#!/usr/bin/env node
/**
 * Vérificateur du site.
 *  1. Règles FALC sur le texte source (data/*.json)
 *  2. Liens internes, JSON-LD, titres et descriptions uniques (HTML généré)
 *   node tools/check.js
 */
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');

const MAX_MOTS = 15;      // objectif FALC
const DUR_MOTS = 20;      // au-delà : échec

let echecs = 0, alertes = 0;
const dire = (t, m) => { if (t === 'ECHEC') echecs++; else alertes++; console.log(`  [${t}] ${m}`); };

/* ---------------------------------------------------------- 1. FALC ------ */
const MOTS = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/mots.json'), 'utf8')).mots;

/* Sigles autorisés : ceux expliqués dans le glossaire, plus les noms propres. */
const SIGLES_OK = new Set([
  ...MOTS.map((m) => m.mot.toUpperCase()),
  'CPAS', 'BIM', 'TVA', 'PIB', 'OTAN', 'DIES', 'APE', 'FALC', 'JSON', 'HTML', 'CSS',
  'FGTB', 'CSC', 'CGSLB', 'INAMI', 'BOSA', 'SPF', 'RTBF', 'AFP', 'DH', 'MR', 'PS',
  'PTB', 'PVDA', 'CD&V', 'N-VA', 'VVPR', 'SEC', 'OLO', 'FWB', 'UE', 'IPP', 'ONSS',
  'CCT', 'PLCI', 'AVIQ', 'ONE', 'ARES', 'DSA', 'PSMT', 'CFP', 'ETS2', 'CVD', 'MIT',
  'CC', 'BY', 'PDE', 'USBA'
]);

function motsDe(p) { return p.trim().split(/\s+/).filter(Boolean).length; }

/** Parcourt récursivement un objet et rend les chaînes avec leur chemin. */
function chaines(obj, chemin, sortie) {
  sortie = sortie || [];
  if (typeof obj === 'string') { sortie.push([chemin, obj]); return sortie; }
  if (Array.isArray(obj)) { obj.forEach((v, i) => chaines(v, chemin + '[' + i + ']', sortie)); return sortie; }
  if (obj && typeof obj === 'object') {
    Object.entries(obj).forEach(([k, v]) => {
      if (k === 'url' || k === '_meta' || k === 'id' || k === 'picto') return;
      chaines(v, chemin + '.' + k, sortie);
    });
  }
  return sortie;
}

console.log('\n1. Règles FALC (texte source)');
const FICHIERS_TEXTE = ['pages.json', 'situations.json', 'chiffres.json', 'choix.json', 'calendrier.json', 'carte.json', 'mots.json', 'site.json'];
let nbPhrases = 0, longues = 0, total = 0;

for (const f of FICHIERS_TEXTE) {
  const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', f), 'utf8'));
  for (const [chemin, texte] of chaines(data, f)) {
    if (chemin.includes('.url') || /^https?:/.test(texte)) continue;

    /* pourcentages interdits : on écrit « pour 100 » */
    if (texte.includes('%')) dire('ECHEC', `${chemin} — signe % interdit : « ${texte.slice(0, 60)} »`);

    /* majuscules criées */
    const crie = texte.match(/\b[A-ZÀ-Ý]{4,}\b/g);
    if (crie) crie.filter((m) => !SIGLES_OK.has(m)).forEach((m) => dire('ECHEC', `${chemin} — mot tout en majuscules : ${m}`));

    /* sigles non expliqués */
    const sigles = texte.match(/\b[A-ZÀ-Ý][A-ZÀ-Ý&-]{1,}\b/g) || [];
    sigles.forEach((s) => { if (!SIGLES_OK.has(s) && s.length >= 2 && s === s.toUpperCase()) dire('ALERTE', `${chemin} — sigle peut-être non expliqué : ${s}`); });

    /* longueur des phrases : chaque entrée de tableau doit être une seule phrase */
    if (/^(pages|situations|chiffres|choix|calendrier|carte|mots)\.json/.test(chemin) &&
        /(phrases|definition|intro|resume|comment|consequences|a_surveiller|limites|explication|conclusion)/.test(chemin)) {
      nbPhrases++;
      const n = motsDe(texte);
      total += n;
      if (n > DUR_MOTS) { dire('ECHEC', `${chemin} — ${n} mots (maximum ${DUR_MOTS}) : « ${texte} »`); longues++; }
      else if (n > MAX_MOTS) { dire('ALERTE', `${chemin} — ${n} mots (objectif ${MAX_MOTS}) : « ${texte} »`); longues++; }
      /* deux idées dans une entrée */
      const points = (texte.match(/[.!?](\s|$)/g) || []).length;
      if (points > 1) dire('ALERTE', `${chemin} — plusieurs phrases dans une seule entrée : « ${texte} »`);
    }
  }
}
console.log(`  ${nbPhrases} phrases vérifiées, longueur moyenne ${(total / nbPhrases).toFixed(1)} mots, ${longues} au-dessus de ${MAX_MOTS}.`);

/* ------------------------------------------------------- 2. HTML --------- */
console.log('\n2. Pages générées');
function parcourir(d, out = []) {
  for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f);
    if (fs.statSync(p).isDirectory()) { if (!['.git', 'node_modules', 'data', 'tools', '.github'].includes(f)) parcourir(p, out); }
    else if (f.endsWith('.html')) out.push(p);
  }
  return out;
}
const fichiers = parcourir(ROOT);
const titres = new Map(), descs = new Map();

for (const f of fichiers) {
  const html = fs.readFileSync(f, 'utf8');
  const rel = path.relative(ROOT, f);
  const dir = path.dirname(f);

  const t = (html.match(/<title>([^<]*)<\/title>/) || [])[1];
  const d = (html.match(/<meta name="description" content="([^"]*)"/) || [])[1];
  if (t) titres.set(t, (titres.get(t) || 0) + 1);
  if (!d || d.length < 60) dire('ECHEC', `${rel} — description absente ou trop courte`);
  else descs.set(d, (descs.get(d) || 0) + 1);

  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try { JSON.parse(m[1].replace(/\\u003c/g, '<')); }
    catch (e) { dire('ECHEC', `${rel} — JSON-LD invalide : ${e.message}`); }
  }

  const h1 = (html.match(/<h1[ >]/g) || []).length;
  if (h1 !== 1) dire('ECHEC', `${rel} — ${h1} balise h1 (il en faut exactement 1)`);

  /* hiérarchie des titres */
  const niveaux = [...html.matchAll(/<h([1-4])[ >]/g)].map((m) => +m[1]);
  let prec = 0;
  for (const n of niveaux) { if (prec && n > prec + 1) { dire('ECHEC', `${rel} — saut de titre h${prec} vers h${n}`); break; } prec = n; }

  /* liens internes */
  for (const m of html.matchAll(/(?:href|src)="([^"#:]+?)"/g)) {
    let l = m[1];
    if (/^(https?:|data:|mailto:|\/\/)/.test(l)) continue;
    let cible = path.resolve(dir, l.split('?')[0]);
    if (l.endsWith('/')) cible = path.join(cible, 'index.html');
    if (!fs.existsSync(cible)) dire('ECHEC', `${rel} — lien cassé vers ${l}`);
  }

  /* pas de mise en forme interdite en FALC */
  if (/<(i|em|u)[ >]/.test(html)) dire('ECHEC', `${rel} — italique ou soulignement interdit en FALC`);
  if (/text-align:\s*justify/.test(html)) dire('ECHEC', `${rel} — texte justifié interdit en FALC`);
}

for (const [t, n] of titres) if (n > 1) dire('ECHEC', `titre dupliqué ${n} fois : ${t}`);
for (const [d, n] of descs) if (n > 1) dire('ECHEC', `description dupliquée ${n} fois : ${d.slice(0, 60)}`);
console.log(`  ${fichiers.length} pages vérifiées.`);

/* ------------------------------------------------------- 3. CSS ---------- */
console.log('\n3. Feuille de style');
const css = fs.readFileSync(path.join(ROOT, 'assets/css/style.css'), 'utf8');
if (/text-align:\s*justify/.test(css)) dire('ECHEC', 'la feuille de style justifie le texte');
if (!/font-size:\s*calc\(112\.5%/.test(css)) dire('ALERTE', 'la taille de base ne semble plus être de 18 px');
if (!/@media \(forced-colors: active\)/.test(css)) dire('ALERTE', 'pas de prise en charge du mode contrastes forcés');
console.log('  feuille de style vérifiée.');

console.log(`\n${echecs} échec(s), ${alertes} alerte(s).`);
process.exit(echecs ? 1 : 0);
