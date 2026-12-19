import { renderPieceMarkup } from './themes.js';

const PIECE_NAMES = {
  p: 'Pawn',
  n: 'Knight',
  b: 'Bishop',
  r: 'Rook',
  q: 'Queen',
  k: 'King',
};

function pieceTitle(piece) {
  const side = piece.color === 'w' ? 'White' : 'Black';
  return `${side} ${PIECE_NAMES[piece.type] || 'Piece'}`;
}

function resolveArenaType(attackerThemeId, defenderThemeId) {
  const special = new Set(['pokemon', 'wizarding', 'medieval']);
  if (special.has(attackerThemeId)) return attackerThemeId;
  if (special.has(defenderThemeId)) return defenderThemeId;
  return 'standard';
}

export function playCaptureBattle({
  modalEl,
  stageEl,
  attacker,
  defender,
  attackerThemeId,
  defenderThemeId,
}) {
  const arena = resolveArenaType(attackerThemeId, defenderThemeId);
  const attackerMarkup = renderPieceMarkup(attackerThemeId, attacker.color, attacker.type);
  const defenderMarkup = renderPieceMarkup(defenderThemeId, defender.color, defender.type);
  const atkName = pieceTitle(attacker);
  const defName = pieceTitle(defender);

  if (arena === 'pokemon') {
    stageEl.className = 'battle-stage battle-pokemon';
    stageEl.innerHTML = `
      <div class="gb-hud-row">
        <div class="gb-stat-box">
          <div class="gb-name">${defName.toUpperCase()}</div>
          <div class="gb-hp-track"><div class="gb-hp-fill gb-hp-drop"></div></div>
        </div>
        <div class="battle-sprite battle-defender gb-defender">${defenderMarkup}</div>
      </div>
      <div class="gb-hud-row gb-bottom-row">
        <div class="battle-sprite battle-attacker gb-attacker">${attackerMarkup}</div>
        <div class="gb-stat-box">
          <div class="gb-name">${atkName.toUpperCase()}</div>
          <div class="gb-hp-track"><div class="gb-hp-fill"></div></div>
        </div>
      </div>
      <div class="gb-dialog">
        <span>${atkName.toUpperCase()} used TAKEDOWN!</span>
        <span class="gb-sub">It's super effective!</span>
      </div>
      <div class="battle-skip">Tap to skip</div>
    `;
  } else if (arena === 'wizarding') {
    const beamClass = attacker.color === 'w' ? 'beam-gryffindor' : 'beam-slytherin';
    stageEl.className = 'battle-stage battle-wizarding';
    stageEl.innerHTML = `
      <div class="battle-arena-row">
        <div class="battle-sprite wiz-attacker">${attackerMarkup}</div>
        <div class="wiz-beam ${beamClass}"></div>
        <div class="wiz-burst"></div>
        <div class="battle-sprite wiz-defender">${defenderMarkup}</div>
      </div>
      <div class="battle-caption">✨ <strong>${atkName}</strong> casts <em>Stupefy</em> on <strong>${defName}</strong>!</div>
      <div class="battle-skip">Tap to skip</div>
    `;
  } else if (arena === 'medieval') {
    stageEl.className = 'battle-stage battle-medieval';
    stageEl.innerHTML = `
      <div class="battle-arena-row">
        <div class="battle-sprite med-attacker">${attackerMarkup}</div>
        <div class="med-slash"></div>
        <div class="battle-sprite med-defender">${defenderMarkup}</div>
      </div>
      <div class="battle-caption">⚔️ <strong>${atkName}</strong> strikes down <strong>${defName}</strong>!</div>
      <div class="battle-skip">Tap to skip</div>
    `;
  } else {
    stageEl.className = 'battle-stage battle-standard';
    stageEl.innerHTML = `
      <div class="battle-arena-row">
        <div class="battle-sprite std-attacker">${attackerMarkup}</div>
        <div class="std-impact"></div>
        <div class="battle-sprite std-defender">${defenderMarkup}</div>
      </div>
      <div class="battle-caption"><strong>${atkName}</strong> captures <strong>${defName}</strong>!</div>
      <div class="battle-skip">Tap to skip</div>
    `;
  }

  modalEl.classList.remove('hidden');

  return new Promise((resolve) => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      modalEl.removeEventListener('click', finish);
      modalEl.classList.add('hidden');
      resolve();
    };

    const timer = setTimeout(finish, 1650);
    modalEl.addEventListener('click', finish);
  });
}
