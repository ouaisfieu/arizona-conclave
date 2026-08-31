/* Pictogrammes dessinés à la main. Un seul sprite SVG, inséré une fois par page.
   Trait de 1.8, extrémités arrondies, boîte 24x24, couleur héritée du texte. */
'use strict';

const D = {
  maison:      '<path d="M3 11 12 4l9 7"/><path d="M5.5 9.8V20h13V9.8"/><path d="M10 20v-5.5h4V20"/>',
  question:    '<circle cx="12" cy="12" r="9"/><path d="M9.2 9.3a2.9 2.9 0 1 1 2.9 3.1v1.4"/><circle cx="12.1" cy="17" r="1.05" fill="currentColor" stroke="none"/>',
  personne:    '<circle cx="12" cy="7.8" r="3.6"/><path d="M4.8 20.2c0-4 3.2-6.4 7.2-6.4s7.2 2.4 7.2 6.4"/>',
  graphique:   '<path d="M4 3.8v16.4h16.2"/><path d="M8 20.2v-4.6M12.2 20.2v-8.4M16.4 20.2v-12"/>',
  balance:     '<path d="M12 4.6v15M7 19.6h10M3.8 8.2h16.4"/><path d="M6.4 8.2 3.6 14.2h5.6zM17.6 8.2l-2.8 6h5.6z"/>',
  calendrier:  '<rect x="3.2" y="5" width="17.6" height="15.4" rx="2.2"/><path d="M3.2 9.6h17.6M8.2 2.8v4M15.8 2.8v4"/><circle cx="8.4" cy="13.6" r="1.05" fill="currentColor" stroke="none"/><circle cx="12" cy="13.6" r="1.05" fill="currentColor" stroke="none"/><circle cx="15.6" cy="13.6" r="1.05" fill="currentColor" stroke="none"/>',
  carte:       '<path d="M9 4.2 3.4 6.1v13.7L9 17.9l6 2 5.6-1.9V4.3l-5.6 1.9z"/><path d="M9 4.2v13.7M15 6.2v13.7"/>',
  livre:       '<path d="M12 6.3C10 4.8 7.4 4.3 4.8 4.8v13.4c2.6-.5 5.2 0 7.2 1.5"/><path d="M12 6.3c2-1.5 4.6-2 7.2-1.5v13.4c-2.6-.5-5.2 0-7.2 1.5"/><path d="M12 6.3v13.4"/>',
  loupe:       '<circle cx="10.6" cy="10.6" r="6.4"/><path d="M15.3 15.3 20.6 20.6"/>',
  outils:      '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.6v2.6M12 18.8v2.6M2.6 12h2.6M18.8 12h2.6M5.4 5.4l1.9 1.9M16.7 16.7l1.9 1.9M18.6 5.4l-1.9 1.9M7.3 16.7l-1.9 1.9"/>',
  coche:       '<circle cx="12" cy="12" r="9"/><path d="M7.9 12.3l2.9 2.9 5.3-5.9"/>',
  attention:   '<path d="M12 3.8 21.4 20H2.6z"/><path d="M12 9.8v4.3"/><circle cx="12" cy="17" r="1.05" fill="currentColor" stroke="none"/>',
  piece:       '<circle cx="12" cy="12" r="8.2"/><path d="M14.9 9.3a3.9 3.9 0 1 0 0 5.5"/><path d="M8.9 11.1h5M8.9 13.1h5"/>',
  trou:        '<path d="M12 3v8.4"/><path d="M8.4 8l3.6 3.6L15.6 8"/><ellipse cx="12" cy="17.2" rx="7.2" ry="3"/>',
  dette:       '<ellipse cx="12" cy="7.4" rx="7" ry="2.6"/><path d="M5 7.4v4.2c0 1.4 3.1 2.6 7 2.6s7-1.2 7-2.6V7.4"/><path d="M5 11.6v4.2c0 1.4 3.1 2.6 7 2.6s7-1.2 7-2.6v-4.2"/>',
  reunion:     '<ellipse cx="12" cy="16.4" rx="8" ry="3.4"/><circle cx="6.6" cy="8.4" r="2.1"/><circle cx="12" cy="6.6" r="2.1"/><circle cx="17.4" cy="8.4" r="2.1"/>',
  coeur:       '<path d="M12 19.6S4.4 15 4.4 10.2a3.9 3.9 0 0 1 7.6-1.4 3.9 3.9 0 0 1 7.6 1.4c0 4.8-7.6 9.4-7.6 9.4z"/>',
  'fleche-haut':'<path d="M12 20.2V4.6"/><path d="M6.2 10.4 12 4.6l5.8 5.8"/>',
  'fleche-bas':'<path d="M12 3.8v15.6"/><path d="M6.2 13.6 12 19.4l5.8-5.8"/>',
  'personne-agee':'<circle cx="9.4" cy="6.2" r="2.6"/><path d="M9.4 9v6.6"/><path d="M9.4 15.6 7.2 20.6M9.4 15.6l2.4 4.4"/><path d="M16.4 10.4v10.2M14.6 10.4h3.4"/>',
  sante:       '<circle cx="12" cy="12" r="8.4"/><path d="M12 7.8v8.4M7.8 12h8.4"/>',
  bouclier:    '<path d="M12 3.2 19.4 6v6c0 4.5-3.2 7.8-7.4 9-4.2-1.2-7.4-4.5-7.4-9V6z"/>',
  'recherche-travail':'<rect x="2.8" y="7.8" width="12.8" height="9.6" rx="2"/><path d="M7.2 7.8V6.4a1.5 1.5 0 0 1 1.5-1.5h2a1.5 1.5 0 0 1 1.5 1.5v1.4"/><circle cx="18" cy="15.4" r="3.3"/><path d="M20.4 17.8 22.4 19.8"/>',
  travail:     '<path d="M2.9 16.9h18.2"/><path d="M5.7 16.9v-2.7a6.3 6.3 0 0 1 12.6 0v2.7"/><path d="M9.5 8.7v6.1M14.5 8.7v6.1"/>',
  valise:      '<rect x="3" y="7.2" width="18" height="12" rx="2.2"/><path d="M8.2 7.2V5.6a1.6 1.6 0 0 1 1.6-1.6h4.4a1.6 1.6 0 0 1 1.6 1.6v1.6"/><path d="M3 12.4h18"/>',
  panier:      '<path d="M3.8 8h16.4l-1.7 10.6a2 2 0 0 1-2 1.6H7.5a2 2 0 0 1-2-1.6z"/><path d="M8.6 8 10.2 3.8M15.4 8 13.8 3.8"/>',
  coffre:      '<rect x="3.4" y="6.8" width="17.2" height="12.4" rx="2.2"/><circle cx="12" cy="12.6" r="2.4"/><path d="M12 15v2.2"/>',
  europe:      '<circle cx="12" cy="12" r="8.4"/><path d="M3.7 9.4h16.6M3.7 14.6h16.6"/><ellipse cx="12" cy="12" rx="4" ry="8.4"/>',
  regle:       '<rect x="2.6" y="8.2" width="18.8" height="7.6" rx="1.6"/><path d="M6.6 8.2v3M10.2 8.2v4.2M13.8 8.2v3M17.4 8.2v4.2"/>',
  groupe:      '<circle cx="8" cy="7.6" r="2.7"/><circle cx="16" cy="7.6" r="2.7"/><path d="M2.8 18.4c0-3.2 2.3-5.2 5.2-5.2 1.3 0 2.5.4 3.4 1.1"/><path d="M12.6 14.3c.9-.7 2.1-1.1 3.4-1.1 2.9 0 5.2 2 5.2 5.2"/>',
  batiment:    '<path d="M2.8 20.2h18.4"/><path d="M5 20.2V9.2L12 4.2l7 5v11"/><path d="M9.6 12.4h1.2M13.2 12.4h1.2M9.6 16h1.2M13.2 16h1.2"/>',
  journal:     '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M6.8 9.2h6.4M6.8 12h6.4M6.8 14.8h4.2M16.2 9.2h1.8M16.2 12h1.8"/>',
  ciseaux:     '<circle cx="6.2" cy="17.8" r="2.5"/><circle cx="17.8" cy="17.8" r="2.5"/><path d="M7.9 15.9 18.2 4.2M16.1 15.9 5.8 4.2"/>',
  sablier:     '<path d="M6.2 3.4h11.6M6.2 20.6h11.6"/><path d="M7.2 3.4c0 5 4.8 5.8 4.8 8.6s-4.8 3.6-4.8 8.6"/><path d="M16.8 3.4c0 5-4.8 5.8-4.8 8.6s4.8 3.6 4.8 8.6"/>',
  point:       '<circle cx="12" cy="12" r="8.6"/><circle cx="12" cy="12" r="4" fill="currentColor" stroke="none"/>',
  haut_parleur:'<path d="M4 9.4h3.4L12 5.4v13.2l-4.6-4H4z"/><path d="M15.6 9.6a3.6 3.6 0 0 1 0 4.8M18.2 7.2a7.2 7.2 0 0 1 0 9.6"/>',
  stop:        '<rect x="5" y="5" width="14" height="14" rx="3"/>',
  soleil:      '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.6v2.4M12 19v2.4M2.6 12H5M19 12h2.4M5.4 5.4l1.7 1.7M16.9 16.9l1.7 1.7M18.6 5.4l-1.7 1.7M7.1 16.9l-1.7 1.7"/>',
  lune:        '<path d="M20 13.6A8.4 8.4 0 0 1 10.4 4a8.4 8.4 0 1 0 9.6 9.6z"/>',
  texte:       '<path d="M4 19.4 10 4.6l6 14.8"/><path d="M6.4 14.4h7.2"/><path d="M17.6 19.4 21 10.6"/>'
};

function sprite() {
  const symbols = Object.entries(D)
    .map(([id, body]) => `<symbol id="p-${id}" viewBox="0 0 24 24">${body}</symbol>`)
    .join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" style="display:none" aria-hidden="true" focusable="false"><defs>` +
    `<style>symbol{fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}</style>` +
    `</defs>${symbols}</svg>`;
}

/** Rend un pictogramme. `titre` non vide = image porteuse de sens ; sinon décoratif. */
function picto(nom, titre) {
  if (!D[nom]) throw new Error('Pictogramme inconnu : ' + nom);
  if (titre) {
    return `<svg class="picto" role="img" aria-label="${titre.replace(/"/g, '&quot;')}"><use href="#p-${nom}"/></svg>`;
  }
  return `<svg class="picto" aria-hidden="true" focusable="false"><use href="#p-${nom}"/></svg>`;
}

module.exports = { sprite, picto, noms: Object.keys(D) };
