# Arizona Conclave

Un site **FALC** (Facile À Lire et à Comprendre) sur le conclave budgétaire fédéral belge
de l'automne 2026 et le budget 2027.

> Le conclave n'a pas encore eu lieu. Ce site dit ce qui est **décidé**, ce qui **n'est pas
> encore décidé**, et ce que **personne ne sait**. Il explique aussi ce que cela peut changer
> pour vous.

**Informations arrêtées au 31 août 2026.**

## Les pages

| Page | Contenu |
| --- | --- |
| `/` | Trois choses à savoir, et les portes d'entrée du site |
| `/le-conclave/` | Ce qu'est un conclave, en 6 étapes |
| `/pour-vous/` | **8 situations de vie** : travail, recherche d'emploi, maladie, pension, études, indépendant, petit revenu, service public |
| `/les-chiffres/` | Les projections 2026 → 2031 en barres simples, avec équivalents par personne |
| `/les-3-choix/` | Les 3 façons possibles de faire le budget, et leurs conséquences |
| `/le-calendrier/` | 13 dates, de juillet 2026 à 2035 |
| `/la-carte/` | Comment tout est relié, du haut vers le bas |
| `/les-mots/` | 40 mots difficiles, expliqués avec un exemple |
| `/les-infos/` | Les 35 sources, classées par type |
| `/comment-c-est-fait/` | Les règles suivies, les limites assumées, qui a écrit |

## Les 3 étiquettes

Chaque information du site porte une étiquette, jamais une couleur seule :
un pictogramme et un mot l'accompagnent toujours.

| Étiquette | Ce que ça veut dire |
| --- | --- |
| ✔ **C'est décidé** | Le gouvernement a déjà dit oui |
| ? **Ce n'est pas encore décidé** | Quelqu'un l'a proposé, le gouvernement n'a pas tranché |
| ! **On ne sait pas** | Personne ne peut le dire aujourd'hui |

## Les règles FALC appliquées

- une idée par phrase, **15 mots au maximum** — moyenne actuelle : **7,7 mots** ;
- une phrase par paragraphe, jamais de phrase coupée entre deux lignes ;
- pas de signe `%` : on écrit « 2 pour 100 » ;
- pas d'italique, pas de soulignement décoratif, pas de mot tout en majuscules ;
- les sigles sont expliqués dans le glossaire, et liés depuis chaque page ;
- les grands nombres sont accompagnés d'un équivalent par personne, clairement signalé
  comme un calcul du site ;
- texte à 18 px, aligné à gauche, lignes de 60 signes environ, contraste minimum 6:1 ;
- trois outils de lecture sur chaque page : **taille du texte**, **fond clair ou sombre**,
  **écouter la page**.

`tools/check.js` vérifie ces règles automatiquement et échoue si elles sont cassées.

### Ce site n'a pas le logo européen « Facile à lire »

Ce logo demande une relecture par des personnes en situation de handicap intellectuel.
Cette relecture n'a pas eu lieu. Le site suit les règles, mais ne se déclare pas validé.
C'est écrit noir sur blanc dans `/comment-c-est-fait/`.

## Architecture

Site **statique pur** : HTML, CSS et JavaScript vanilla, aucune dépendance à l'exécution,
aucune requête vers un service extérieur, aucun cookie, aucun traceur.

```
data/                 la source de vérité, en JSON
  site.json             réglages, menu, les 3 étiquettes
  pages.json            textes de l'accueil, du conclave, de la page méthode
  situations.json       les 8 situations de vie et leurs 53 blocs
  chiffres.json         les tuiles et les 4 graphiques
  choix.json            les 3 scénarios
  calendrier.json       les 13 dates
  carte.json            la carte du dossier
  mots.json             les 40 mots difficiles
  sources.json          les 35 sources
tools/
  build.js              générateur des pages
  pictos.js             les 40 pictogrammes dessinés (sprite SVG)
  check.js              vérificateur FALC + liens + JSON-LD + hiérarchie des titres
assets/
  css/style.css         feuille de style unique
  js/app.js             taille du texte, couleurs, lecture à voix haute
```

### Fabriquer le site

```bash
node tools/build.js           # écrit les pages, sitemap.xml, robots.txt
node tools/check.js           # vérifie les règles FALC et les liens
python3 -m http.server 8000   # prévisualiser sur http://localhost:8000
```

Node 18 ou plus. Aucun `npm install` : le générateur n'utilise que la bibliothèque standard.

### Mettre à jour après le conclave

1. Dans `data/situations.json`, faire passer les blocs de `pas-decide` à `decide`,
   compléter `quand` et `sources`.
2. Dans `data/calendrier.json`, passer les étapes de `prevu` ou `pas-sur` à `fait`.
3. Ajouter les nouvelles références dans `data/sources.json`.
4. Mettre à jour `arrete` dans `data/site.json`.
5. `node tools/build.js && node tools/check.js`, puis commit.

Le déploiement GitHub Pages régénère et vérifie le site à chaque push sur `main`.
Si une phrase dépasse 20 mots, la vérification échoue et le déploiement s'arrête.

## Couleurs et graphiques

Palette validée avec le validateur de daltonisme avant usage, en mode clair et en mode sombre :
bande de clarté, chroma minimum, écart entre couleurs voisines (deutan et tritan),
et contraste avec le fond. Tous les tests passent.

- Clair : `#2e7d52` vert, `#6d4fbe` lilas, `#b4531f` orange, sur fond `#f7f9f5`
- Sombre : `#4aa96b`, `#8f78d8`, `#c9743c`, sur fond `#101512`

Les graphiques d'évolution dans le temps utilisent **une seule couleur** : c'est la longueur
de la barre qui porte l'information. Seules les parts d'un même total reçoivent des couleurs
différentes, toujours avec une étiquette écrite à côté. Chaque graphique propose aussi
un tableau de chiffres.

## SEO et web sémantique

Titre, description et URL canonique uniques par page (vérifié automatiquement).
JSON-LD : `WebSite`, `Article`, `ItemList`, `Event`, `Dataset`, `DefinedTermSet`,
`FAQPage`, `BreadcrumbList`, avec un `audience` déclarant le public FALC.
`sitemap.xml` et `robots.txt` générés. Données brutes publiées en JSON.

## Licence

Textes et données : [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.fr).
Code : MIT (voir `LICENSE`).

Recherche et écriture : **Claude** (Anthropic). L'éditeur du site reste anonyme.
Ce site n'appartient à aucun parti et à aucune administration.
