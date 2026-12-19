/**
 * Chess Piece & Board Themes
 * Includes 4 built-in SVG piece sets + custom theme loader (JSON pack or individual SVG/PNG uploads).
 */

export const PIECE_KEYS = [
  'wp', 'wn', 'wb', 'wr', 'wq', 'wk',
  'bp', 'bn', 'bb', 'br', 'bq', 'bk',
];

export const PIECE_LABELS = {
  wp: 'White Pawn', wn: 'White Knight', wb: 'White Bishop',
  wr: 'White Rook', wq: 'White Queen', wk: 'White King',
  bp: 'Black Pawn', bn: 'Black Knight', bb: 'Black Bishop',
  br: 'Black Rook', bq: 'Black Queen', bk: 'Black King',
};

export const BOARD_THEMES = {
  tournament: {
    id: 'tournament',
    name: 'Tournament Green',
    light: '#eeeed2',
    dark: '#769656',
    highlight: 'rgba(246, 246, 105, 0.72)',
    lastMove: 'rgba(186, 202, 68, 0.55)',
  },
  wood: {
    id: 'wood',
    name: 'Classic Wood',
    light: '#f0d9b5',
    dark: '#b58863',
    highlight: 'rgba(255, 224, 102, 0.68)',
    lastMove: 'rgba(205, 210, 106, 0.55)',
  },
  ocean: {
    id: 'ocean',
    name: 'Ocean Blue',
    light: '#e8eef5',
    dark: '#5b82a6',
    highlight: 'rgba(255, 218, 92, 0.68)',
    lastMove: 'rgba(116, 185, 255, 0.45)',
  },
  slate: {
    id: 'slate',
    name: 'Midnight Slate',
    light: '#d5dbe3',
    dark: '#526071',
    highlight: 'rgba(250, 204, 21, 0.62)',
    lastMove: 'rgba(96, 165, 250, 0.42)',
  },
};

function wrapSvg(body, viewBox = '0 0 45 45') {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" width="100%" height="100%">${body}</svg>`;
}

/**
 * Classic Staunton-inspired crisp vector pieces
 */
function classicPiece(color, type) {
  const isW = color === 'w';
  const fill = isW ? '#ffffff' : '#26282c';
  const stroke = isW ? '#1e2024' : '#111214';
  const detail = isW ? '#1e2024' : '#e5e7eb';
  const sw = '1.8';

  switch (type) {
    case 'p':
      return wrapSvg(`
        <path d="M22.5 9c-2.2 0-4 1.8-4 4 0 1.4.7 2.6 1.8 3.3-2.5 1.1-4.3 3.6-4.3 6.5 0 2 1 3.7 2.5 4.8-3 1.2-5 4.1-5.5 7.4h19c-.5-3.3-2.5-6.2-5.5-7.4 1.5-1.1 2.5-2.8 2.5-4.8 0-2.9-1.8-5.4-4.3-6.5 1.1-.7 1.8-1.9 1.8-3.3 0-2.2-1.8-4-4-4z"
          fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>
      `);
    case 'r':
      return wrapSvg(`
        <g fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">
          <path d="M9 39h27v-3H9v3zM12 36v-4h21v4H12zM11 14V9h4v2h5V9h5v2h5V9h4v5"/>
          <path d="M34 14l-3 3H14l-3-3"/>
          <path d="M31 17v12.5H14V17"/>
          <path d="M31 29.5l1.5 2.5h-20l1.5-2.5"/>
          <path d="M11 14h23" fill="none" stroke="${detail}" stroke-width="1.3"/>
        </g>
      `);
    case 'n':
      return wrapSvg(`
        <g fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">
          <path d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21"/>
          <path d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.04-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.99-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.99 2.5-3c1 0 1 3 1 3"/>
          <circle cx="15" cy="15.5" r="1.2" fill="${detail}" stroke="none"/>
        </g>
      `);
    case 'b':
      return wrapSvg(`
        <g fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">
          <path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.35.49-2.32.47-3-.5 1.35-1.46 3-2 3-2z"/>
          <path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z"/>
          <circle cx="22.5" cy="8" r="2.5"/>
          <path d="M17.5 26h10M15 30h15m-7.5-14.5v5M20 18h5" fill="none" stroke="${detail}" stroke-width="1.5"/>
        </g>
      `);
    case 'q':
      return wrapSvg(`
        <g fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="6" cy="12" r="2.5"/><circle cx="14" cy="9" r="2.5"/>
          <circle cx="22.5" cy="8" r="2.5"/><circle cx="31" cy="9" r="2.5"/>
          <circle cx="39" cy="12" r="2.5"/>
          <path d="M9 26c8.5-1.5 21-1.5 27 0l2.5-12.5L31 25l-.3-14.1-5.2 13.6-3-14.5-3 14.5-5.2-13.6L14 25 6.5 13.5 9 26z"/>
          <path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z"/>
          <path d="M11.5 30c3.5-1 18.5-1 22 0M12 33.5c6-1 15-1 21 0" fill="none" stroke="${detail}" stroke-width="1.4"/>
        </g>
      `);
    case 'k':
      return wrapSvg(`
        <g fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">
          <path d="M22.5 11.63V6M20 8h5" fill="none" stroke="${stroke}" stroke-width="2"/>
          <path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5"/>
          <path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z"/>
          <path d="M11.5 30c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0" fill="none" stroke="${detail}" stroke-width="1.4"/>
        </g>
      `);
  }
}

/**
 * Modern Minimalist Geometric pieces
 */
function modernPiece(color, type) {
  const isW = color === 'w';
  const fill = isW ? '#f8fafc' : '#1e293b';
  const stroke = isW ? '#0f172a' : '#020617';
  const accent = isW ? '#334155' : '#cbd5e1';

  switch (type) {
    case 'p':
      return wrapSvg(`
        <circle cx="22.5" cy="14" r="5.5" fill="${fill}" stroke="${stroke}" stroke-width="2.2"/>
        <path d="M13 36c0-6.5 4.2-11 9.5-11s9.5 4.5 9.5 11H13z" fill="${fill}" stroke="${stroke}" stroke-width="2.2" stroke-linejoin="round"/>
      `);
    case 'r':
      return wrapSvg(`
        <path d="M12 10h5v4h3v-4h5v4h3v-4h5v9l-3 3v11l3 4H12l3-4V22l-3-3v-9z" fill="${fill}" stroke="${stroke}" stroke-width="2.2" stroke-linejoin="round"/>
        <line x1="15" y1="33" x2="30" y2="33" stroke="${accent}" stroke-width="1.8"/>
      `);
    case 'n':
      return wrapSvg(`
        <path d="M13 37l2-11-5-2 4-9 6-5 3 2c6 1 11 7 11 17v8H13z" fill="${fill}" stroke="${stroke}" stroke-width="2.2" stroke-linejoin="round"/>
        <circle cx="18" cy="17" r="1.6" fill="${accent}"/>
      `);
    case 'b':
      return wrapSvg(`
        <circle cx="22.5" cy="7.5" r="2.5" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
        <path d="M22.5 11c-6 4.5-8 11-5 17l-4.5 8h19l-4.5-8c3-6 1-12.5-5-17z" fill="${fill}" stroke="${stroke}" stroke-width="2.2" stroke-linejoin="round"/>
        <line x1="19" y1="20" x2="26" y2="20" stroke="${accent}" stroke-width="2" stroke-linecap="round"/>
        <line x1="22.5" y1="16.5" x2="22.5" y2="23.5" stroke="${accent}" stroke-width="2" stroke-linecap="round"/>
      `);
    case 'q':
      return wrapSvg(`
        <path d="M8 14l7 10 7.5-12 7.5 12 7-10-3 17H11L8 14z" fill="${fill}" stroke="${stroke}" stroke-width="2.2" stroke-linejoin="round"/>
        <rect x="11" y="33" width="23" height="4" rx="1.5" fill="${fill}" stroke="${stroke}" stroke-width="2.2"/>
        <circle cx="8" cy="12" r="2" fill="${accent}"/><circle cx="22.5" cy="9.5" r="2.2" fill="${accent}"/><circle cx="37" cy="12" r="2" fill="${accent}"/>
      `);
    case 'k':
      return wrapSvg(`
        <line x1="22.5" y1="6" x2="22.5" y2="14" stroke="${stroke}" stroke-width="2.8" stroke-linecap="round"/>
        <line x1="18.5" y1="9.5" x2="26.5" y2="9.5" stroke="${stroke}" stroke-width="2.8" stroke-linecap="round"/>
        <path d="M13 18c0-3 4.5-4.5 9.5-4.5s9.5 1.5 9.5 4.5l-3 14H16l-3-14z" fill="${fill}" stroke="${stroke}" stroke-width="2.2" stroke-linejoin="round"/>
        <rect x="12" y="33" width="21" height="4.5" rx="1.5" fill="${fill}" stroke="${stroke}" stroke-width="2.2"/>
      `);
  }
}

/**
 * Playful Toy / Kid-friendly pieces with warm colors & expressive details
 */
function playfulPiece(color, type) {
  const isW = color === 'w';
  const fill = isW ? '#fffbeb' : '#312e81';
  const stroke = isW ? '#92400e' : '#1e1b4b';
  const accent = isW ? '#f59e0b' : '#818cf8';

  switch (type) {
    case 'p':
      return wrapSvg(`
        <rect x="12" y="32" width="21" height="6" rx="3" fill="${accent}" stroke="${stroke}" stroke-width="2"/>
        <path d="M15 32c0-6 3-10 7.5-10s7.5 4 7.5 10z" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
        <circle cx="22.5" cy="15" r="6.5" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
      `);
    case 'r':
      return wrapSvg(`
        <rect x="10" y="32" width="25" height="6" rx="2.5" fill="${accent}" stroke="${stroke}" stroke-width="2"/>
        <rect x="14" y="17" width="17" height="15" rx="2" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
        <path d="M11 10h5v4h4v-4h5v4h4v-4h5v8H11v-8z" fill="${fill}" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>
      `);
    case 'n':
      return wrapSvg(`
        <rect x="11" y="32" width="23" height="6" rx="3" fill="${accent}" stroke="${stroke}" stroke-width="2"/>
        <path d="M14 32c0-9 5-13 5-17-3 1-6 3-7 5-2-3 0-9 6-11 2-1 4-2 5-3 2 2 2 4 2 4 7 1 11 8 10 22H14z" fill="${fill}" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>
        <circle cx="19" cy="14" r="1.8" fill="${stroke}"/>
      `);
    case 'b':
      return wrapSvg(`
        <rect x="11" y="32" width="23" height="6" rx="3" fill="${accent}" stroke="${stroke}" stroke-width="2"/>
        <path d="M14 32c-2-7 1-14 8.5-19 7.5 5 10.5 12 8.5 19H14z" fill="${fill}" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>
        <circle cx="22.5" cy="9.5" r="3" fill="${accent}" stroke="${stroke}" stroke-width="2"/>
        <circle cx="22.5" cy="22" r="2.2" fill="${accent}"/>
      `);
    case 'q':
      return wrapSvg(`
        <rect x="10" y="32" width="25" height="6" rx="3" fill="${accent}" stroke="${stroke}" stroke-width="2"/>
        <path d="M9 15l7 9 6.5-11 6.5 11 7-9-3 17H12L9 15z" fill="${fill}" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>
        <circle cx="9" cy="13" r="2.4" fill="${accent}" stroke="${stroke}" stroke-width="1.6"/>
        <circle cx="22.5" cy="10" r="2.8" fill="${accent}" stroke="${stroke}" stroke-width="1.6"/>
        <circle cx="36" cy="13" r="2.4" fill="${accent}" stroke="${stroke}" stroke-width="1.6"/>
      `);
    case 'k':
      return wrapSvg(`
        <rect x="10" y="32" width="25" height="6" rx="3" fill="${accent}" stroke="${stroke}" stroke-width="2"/>
        <path d="M13 32l-2-14c4-4 8-3 11.5 0 3.5-3 7.5-4 11.5 0l-2 14H13z" fill="${fill}" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>
        <path d="M20.5 6h4v4h4v4h-4v4h-4v-4h-4v-4h4V6z" fill="${accent}" stroke="${stroke}" stroke-width="1.8" stroke-linejoin="round"/>
      `);
  }
}

/**
 * High-Contrast Bold pieces (great visibility outdoors / small screens)
 */
function highContrastPiece(color, type) {
  const isW = color === 'w';
  const fill = isW ? '#ffffff' : '#000000';
  const stroke = isW ? '#000000' : '#ffffff';
  const baseSvg = classicPiece(color, type);
  // Enhance stroke contrast for black pieces with white outline halo
  if (!isW) {
    return baseSvg
      .replaceAll('stroke="#111214"', 'stroke="#f8fafc"')
      .replaceAll('fill="#26282c"', `fill="${fill}"`)
      .replaceAll('stroke-width="1.8"', 'stroke-width="2.1"')
      .replaceAll('stroke="#e5e7eb"', `stroke="${stroke}"`);
  }
  return baseSvg.replaceAll('stroke-width="1.8"', 'stroke-width="2.4"');
}

/**
 * Pokémon-inspired pieces (Electric/Gold vs Shadow/Psychic)
 */
function pokemonPiece(color, type) {
  const isW = color === 'w';
  const main = isW ? '#facc15' : '#4c1d95';
  const accent = isW ? '#ef4444' : '#a855f7';
  const stroke = isW ? '#713f12' : '#0f0720';
  const eye = isW ? '#1e293b' : '#f43f5e';
  const base = isW ? '#fef08a' : '#2e1065';

  switch (type) {
    case 'p':
      // Pokéball / Orb buddy
      return wrapSvg(`
        <circle cx="22.5" cy="23" r="13" fill="${isW ? '#ffffff' : '#1e1b4b'}" stroke="${stroke}" stroke-width="2.2"/>
        <path d="M9.5 23a13 13 0 0 1 26 0z" fill="${accent}" stroke="${stroke}" stroke-width="2.2"/>
        <line x1="9.5" y1="23" x2="35.5" y2="23" stroke="${stroke}" stroke-width="2.6"/>
        <circle cx="22.5" cy="23" r="4.2" fill="${base}" stroke="${stroke}" stroke-width="2.2"/>
        <circle cx="22.5" cy="23" r="1.8" fill="${eye}"/>
      `);
    case 'n':
      // Electric / Shadow Fox-Hound with lightning/moon ears
      return wrapSvg(`
        <rect x="11" y="33" width="23" height="5.5" rx="2.5" fill="${accent}" stroke="${stroke}" stroke-width="2"/>
        <path d="M13 33c0-8 4-13 5-16l-4-8 6 4 5-6 1 7c6 2 9 8 8 19H13z" fill="${main}" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>
        <circle cx="19" cy="18" r="1.8" fill="${eye}"/>
        <circle cx="25" cy="22" r="2.2" fill="${accent}"/>
      `);
    case 'b':
      // Mystic Psychic / Ghost with gem & pointed ears
      return wrapSvg(`
        <rect x="11" y="33" width="23" height="5.5" rx="2.5" fill="${accent}" stroke="${stroke}" stroke-width="2"/>
        <path d="M13 33c-1-7 2-13 5-16l-3-7 7 4 7-4-3 7c3 3 6 9 5 16H13z" fill="${main}" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>
        <circle cx="22.5" cy="17" r="2.4" fill="${accent}" stroke="${stroke}" stroke-width="1.4"/>
        <circle cx="18.5" cy="22.5" r="1.6" fill="${eye}"/>
        <circle cx="26.5" cy="22.5" r="1.6" fill="${eye}"/>
      `);
    case 'r':
      // Armored Rock / Bastion Guardian
      return wrapSvg(`
        <rect x="9" y="33" width="27" height="5.5" rx="2" fill="${accent}" stroke="${stroke}" stroke-width="2"/>
        <path d="M11 13l5-4 6.5 3 6.5-3 5 4-2 20H13l-2-20z" fill="${main}" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>
        <rect x="15" y="18" width="4.5" height="3.5" rx="1" fill="${eye}"/>
        <rect x="25.5" y="18" width="4.5" height="3.5" rx="1" fill="${eye}"/>
        <path d="M17 26h11" stroke="${stroke}" stroke-width="2.2" stroke-linecap="round"/>
      `);
    case 'q':
      // Crowned Star/Ribbon Champion
      return wrapSvg(`
        <rect x="10" y="33" width="25" height="5.5" rx="2.5" fill="${accent}" stroke="${stroke}" stroke-width="2"/>
        <path d="M10 15l6 7 6.5-10 6.5 10 6-7-2.5 18h-20L10 15z" fill="${main}" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>
        <polygon points="22.5,18 24.2,22 28.5,22 25,24.5 26.2,28.5 22.5,26 18.8,28.5 20,24.5 16.5,22 20.8,22" fill="${base}" stroke="${stroke}" stroke-width="1.3"/>
      `);
    case 'k':
      // Crowned Mascot / Legend with bolt/crest
      return wrapSvg(`
        <rect x="10" y="33" width="25" height="5.5" rx="2.5" fill="${accent}" stroke="${stroke}" stroke-width="2"/>
        <path d="M14 33c-1-7 1-13 4-16l-4-9 6 5h5l6-5-4 9c3 3 5 9 4 16H14z" fill="${main}" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>
        <circle cx="18.5" cy="20" r="1.8" fill="${eye}"/>
        <circle cx="26.5" cy="20" r="1.8" fill="${eye}"/>
        <path d="M23 23l-3 4h3l-1.5 4 4.5-5h-3l2-3z" fill="${accent}" stroke="${stroke}" stroke-width="1"/>
      `);
  }
}

/**
 * Harry Potter / Wizarding World inspired pieces (Gryffindor Gold/Crimson vs Slytherin Emerald/Dark)
 */
function wizardingPiece(color, type) {
  const isW = color === 'w';
  const robe = isW ? '#991b1b' : '#064e3b';
  const trim = isW ? '#fbbf24' : '#34d399';
  const skin = isW ? '#fde68a' : '#cbd5e1';
  const stroke = '#0f172a';
  const hat = isW ? '#78350f' : '#1e293b';

  switch (type) {
    case 'p':
      // Wizard Student with round glasses & scarf
      return wrapSvg(`
        <path d="M13 38c0-6 4-10 9.5-10s9.5 4 9.5 10H13z" fill="${robe}" stroke="${stroke}" stroke-width="2"/>
        <rect x="17" y="27" width="11" height="3.5" rx="1.5" fill="${trim}" stroke="${stroke}" stroke-width="1.4"/>
        <circle cx="22.5" cy="18.5" r="7" fill="${skin}" stroke="${stroke}" stroke-width="2"/>
        <circle cx="19.5" cy="18.5" r="2.3" fill="none" stroke="${stroke}" stroke-width="1.5"/>
        <circle cx="25.5" cy="18.5" r="2.3" fill="none" stroke="${stroke}" stroke-width="1.5"/>
        <line x1="21.8" y1="18.5" x2="23.2" y2="18.5" stroke="${stroke}" stroke-width="1.5"/>
        <path d="M22.5 12.5l-1.5 2h2l-1 2" fill="none" stroke="${trim}" stroke-width="1.5" stroke-linecap="round"/>
      `);
    case 'n':
      // Broomstick Seeker / Snitch Rider
      return wrapSvg(`
        <line x1="8" y1="31" x2="36" y2="23" stroke="#78350f" stroke-width="3" stroke-linecap="round"/>
        <path d="M8 31l-4 3 3 2 3-3z" fill="${trim}" stroke="${stroke}" stroke-width="1.4"/>
        <path d="M17 27l3-9 6-1 3 8-12 2z" fill="${robe}" stroke="${stroke}" stroke-width="1.8" stroke-linejoin="round"/>
        <circle cx="23.5" cy="13.5" r="4.5" fill="${skin}" stroke="${stroke}" stroke-width="1.8"/>
        <circle cx="34" cy="14" r="3" fill="${trim}" stroke="${stroke}" stroke-width="1.5"/>
        <path d="M30 12l-4-2M38 12l4-2" stroke="#f8fafc" stroke-width="1.6" stroke-linecap="round"/>
      `);
    case 'b':
      // Pointed Wizard Hat / Sorting Hat
      return wrapSvg(`
        <ellipse cx="22.5" cy="34" rx="14" ry="4" fill="${hat}" stroke="${stroke}" stroke-width="2"/>
        <path d="M13 33l7-23 5 4 4-4-1 10 4 13H13z" fill="${hat}" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>
        <path d="M15 29c5 1.5 10 1.5 15 0" stroke="${trim}" stroke-width="2.5" fill="none"/>
        <circle cx="22.5" cy="21" r="1.5" fill="${trim}"/>
      `);
    case 'r':
      // Hogwarts / Dark Tower Turret with banner
      return wrapSvg(`
        <rect x="11" y="34" width="23" height="5" rx="1.5" fill="${trim}" stroke="${stroke}" stroke-width="2"/>
        <path d="M14 34V16h17v18H14z" fill="${isW ? '#cbd5e1' : '#334155'}" stroke="${stroke}" stroke-width="2"/>
        <path d="M12 16l10.5-9L33 16H12z" fill="${robe}" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>
        <rect x="20" y="22" width="5" height="8" rx="2.5" fill="${trim}" stroke="${stroke}" stroke-width="1.5"/>
      `);
    case 'q':
      // Witch with starry tiara & wand
      return wrapSvg(`
        <path d="M11 38l4-13h15l4 13H11z" fill="${robe}" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>
        <circle cx="22.5" cy="17.5" r="6" fill="${skin}" stroke="${stroke}" stroke-width="2"/>
        <path d="M16 14l3-5 3.5 3.5L26 9l3 5H16z" fill="${trim}" stroke="${stroke}" stroke-width="1.6" stroke-linejoin="round"/>
        <line x1="32" y1="29" x2="38" y2="16" stroke="#fde047" stroke-width="2.2" stroke-linecap="round"/>
        <circle cx="38" cy="15" r="2" fill="${trim}"/>
      `);
    case 'k':
      // Arch-Wizard / Dark Lord with wand & crest
      return wrapSvg(`
        <path d="M10 38l4-14h17l4 14H10z" fill="${robe}" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>
        <circle cx="22.5" cy="16.5" r="6.5" fill="${skin}" stroke="${stroke}" stroke-width="2"/>
        ${isW ? `<path d="M17 20c2 6 9 6 11 0z" fill="#e2e8f0" stroke="${stroke}" stroke-width="1.5"/>` : `<path d="M16 12c3-4 10-4 13 0" fill="none" stroke="${trim}" stroke-width="2"/>`}
        <path d="M15 12l7.5-6 7.5 6" fill="${hat}" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>
        <line x1="33" y1="30" x2="39" y2="14" stroke="${trim}" stroke-width="2.4" stroke-linecap="round"/>
      `);
  }
}

/**
 * Medieval Human Set (Real people in medieval attire)
 */
function medievalPiece(color, type) {
  const isW = color === 'w';
  const tunic = isW ? '#e2e8f0' : '#334155';
  const armor = isW ? '#f8fafc' : '#1e293b';
  const trim = isW ? '#d97706' : '#ef4444';
  const skin = isW ? '#fde68a' : '#d6b48c';
  const stroke = '#0f172a';

  switch (type) {
    case 'p':
      // Medieval Foot Soldier / Peasant with cap & tunic
      return wrapSvg(`
        <path d="M12 38c0-6 4.5-11 10.5-11S33 32 33 38H12z" fill="${tunic}" stroke="${stroke}" stroke-width="2"/>
        <circle cx="22.5" cy="18" r="6.5" fill="${skin}" stroke="${stroke}" stroke-width="2"/>
        <path d="M15.5 16.5c1-5 13-5 14 0H15.5z" fill="${trim}" stroke="${stroke}" stroke-width="1.8"/>
        <circle cx="20" cy="18.5" r="1.2" fill="${stroke}"/>
        <circle cx="25" cy="18.5" r="1.2" fill="${stroke}"/>
      `);
    case 'n':
      // Armored Medieval Knight with visored helm & plume
      return wrapSvg(`
        <path d="M11 38l3-11h17l3 11H11z" fill="${armor}" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>
        <path d="M15 26V15c0-4 3.5-6.5 7.5-6.5s7.5 2.5 7.5 6.5v11H15z" fill="${armor}" stroke="${stroke}" stroke-width="2"/>
        <path d="M18 17h9v3h-9z" fill="${stroke}"/>
        <path d="M22.5 8.5c0-3 4-4 7-2.5-2 1.5-2 3-1 4.5" fill="${trim}" stroke="${stroke}" stroke-width="1.6"/>
        <line x1="22.5" y1="20" x2="22.5" y2="25" stroke="${trim}" stroke-width="1.8"/>
      `);
    case 'b':
      // Medieval Cleric / Bishop with mitre hat & vestments
      return wrapSvg(`
        <path d="M11 38l4-12h15l4 12H11z" fill="${tunic}" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>
        <path d="M20 26l2.5 12L25 26" fill="${trim}" stroke="${stroke}" stroke-width="1.4"/>
        <circle cx="22.5" cy="19.5" r="5.5" fill="${skin}" stroke="${stroke}" stroke-width="2"/>
        <path d="M16 16l6.5-9 6.5 9H16z" fill="${trim}" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>
        <line x1="22.5" y1="10" x2="22.5" y2="14" stroke="${armor}" stroke-width="1.6"/>
        <line x1="20.5" y1="12" x2="24.5" y2="12" stroke="${armor}" stroke-width="1.6"/>
      `);
    case 'r':
      // Castle Guard / Warden with chainmail coif & shield
      return wrapSvg(`
        <path d="M11 38l3-12h17l3 12H11z" fill="${armor}" stroke="${stroke}" stroke-width="2"/>
        <circle cx="22.5" cy="17.5" r="6" fill="${skin}" stroke="${stroke}" stroke-width="2"/>
        <path d="M15 17c0-5 3.5-8 7.5-8s7.5 3 7.5 8v8h-3v-7h-9v7h-3v-8z" fill="${tunic}" stroke="${stroke}" stroke-width="1.8"/>
        <path d="M29 24h7v7c0 3-3.5 5-3.5 5S29 34 29 31v-7z" fill="${trim}" stroke="${stroke}" stroke-width="1.8"/>
      `);
    case 'q':
      // Medieval Queen in royal gown & coronet
      return wrapSvg(`
        <path d="M9 38l5-13h17l5 13H9z" fill="${trim}" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>
        <path d="M17 25l5.5 13L28 25" fill="${tunic}" stroke="${stroke}" stroke-width="1.5"/>
        <circle cx="22.5" cy="17.5" r="5.8" fill="${skin}" stroke="${stroke}" stroke-width="2"/>
        <path d="M16 13.5l2.5-4.5 4 3 4-3 2.5 4.5H16z" fill="#fbbf24" stroke="${stroke}" stroke-width="1.6" stroke-linejoin="round"/>
      `);
    case 'k':
      // Medieval King with ermine cloak, beard & crown
      return wrapSvg(`
        <path d="M9 38l4-13h19l4 13H9z" fill="${trim}" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>
        <rect x="19" y="25" width="7" height="13" fill="${armor}" stroke="${stroke}" stroke-width="1.5"/>
        <circle cx="22.5" cy="17" r="6" fill="${skin}" stroke="${stroke}" stroke-width="2"/>
        <path d="M17.5 19c1.5 4.5 8.5 4.5 10 0" fill="#cbd5e1" stroke="${stroke}" stroke-width="1.4"/>
        <path d="M15.5 13l2-5 5 3.5L27.5 8l2 5H15.5z" fill="#fbbf24" stroke="${stroke}" stroke-width="1.8" stroke-linejoin="round"/>
      `);
  }
}

export const BUILTIN_PIECE_THEMES = {
  classic: {
    id: 'classic',
    name: 'Classic Staunton',
    builtin: true,
    getSvg: classicPiece,
  },
  modern: {
    id: 'modern',
    name: 'Modern Minimal',
    builtin: true,
    getSvg: modernPiece,
  },
  playful: {
    id: 'playful',
    name: 'Playful Toy',
    builtin: true,
    getSvg: playfulPiece,
  },
  highContrast: {
    id: 'highContrast',
    name: 'High Contrast',
    builtin: true,
    getSvg: highContrastPiece,
  },
  pokemon: {
    id: 'pokemon',
    name: 'Pokémon Style',
    builtin: true,
    getSvg: pokemonPiece,
  },
  wizarding: {
    id: 'wizarding',
    name: 'Wizarding World',
    builtin: true,
    getSvg: wizardingPiece,
  },
  medieval: {
    id: 'medieval',
    name: 'Medieval Humans',
    builtin: true,
    getSvg: medievalPiece,
  },
};

const CUSTOM_THEMES_STORAGE_KEY = 'chess_custom_piece_themes_v1';

export function loadCustomThemes() {
  try {
    const raw = localStorage.getItem(CUSTOM_THEMES_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return typeof parsed === 'object' && parsed !== null ? parsed : {};
  } catch {
    return {};
  }
}

export function saveCustomTheme(theme) {
  const themes = loadCustomThemes();
  themes[theme.id] = theme;
  localStorage.setItem(CUSTOM_THEMES_STORAGE_KEY, JSON.stringify(themes));
  return themes;
}

export function deleteCustomTheme(themeId) {
  const themes = loadCustomThemes();
  delete themes[themeId];
  localStorage.setItem(CUSTOM_THEMES_STORAGE_KEY, JSON.stringify(themes));
  return themes;
}

export function getAllPieceThemes() {
  const custom = loadCustomThemes();
  return { ...BUILTIN_PIECE_THEMES, ...custom };
}

/**
 * Renders a piece into an HTML element or returns HTML/SVG string.
 * Supports built-in SVG generators AND custom themes (SVG string or image data URL / URL).
 */
export function renderPieceMarkup(themeId, color, type) {
  const themes = getAllPieceThemes();
  const theme = themes[themeId] || BUILTIN_PIECE_THEMES.classic;

  if (theme.builtin && typeof theme.getSvg === 'function') {
    return theme.getSvg(color, type);
  }

  const key = `${color}${type}`;
  const asset = theme.pieces?.[key];
  if (!asset) {
    // Fallback to classic if a custom theme omitted a piece
    return BUILTIN_PIECE_THEMES.classic.getSvg(color, type);
  }

  const trimmed = asset.trim();
  if (trimmed.startsWith('<svg')) {
    return trimmed;
  }
  // Image URL or data:image/... URL
  const safeSrc = trimmed.replace(/"/g, '&quot;');
  return `<img src="${safeSrc}" alt="${PIECE_LABELS[key] || key}" class="custom-piece-img" draggable="false" />`;
}

/**
 * Generates a sample JSON theme template the user can download and customize.
 */
export function generateSampleThemeJson() {
  const pieces = {};
  for (const key of PIECE_KEYS) {
    const color = key[0];
    const type = key[1];
    pieces[key] = BUILTIN_PIECE_THEMES.playful.getSvg(color, type);
  }
  return JSON.stringify(
    {
      name: 'My Custom Chess Theme',
      pieces,
    },
    null,
    2
  );
}
