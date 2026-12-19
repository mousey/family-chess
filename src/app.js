import { ChessGame, COLORS } from './chess.js';
import { StockfishAI, AI_DIFFICULTIES } from './ai.js';
import { playCaptureBattle } from './battle.js';
import {
  BOARD_THEMES,
  PIECE_KEYS,
  PIECE_LABELS,
  getAllPieceThemes,
  saveCustomTheme,
  deleteCustomTheme,
  renderPieceMarkup,
  generateSampleThemeJson,
} from './themes.js';

const STORAGE_GAME_KEY = 'family_chess_game_v1';
const STORAGE_SETTINGS_KEY = 'family_chess_settings_v1';

const DEFAULT_SETTINGS = {
  mode: 'pvp', // 'pvp' | 'ai'
  aiDifficulty: 'medium',
  playerColor: 'w',
  showHints: true,
  autoFlip: false,
  captureAnimation: false,
  sound: true,
  whitePieceTheme: 'classic',
  blackPieceTheme: 'classic',
  boardTheme: 'tournament',
};

// State
let game = loadGame();
let settings = loadSettings();
let flipped = settings.mode === 'ai' && settings.playerColor === 'b';
let editingThemeSide = 'w';
let selectedSquare = null; // { row, col }
let legalMovesForSelected = [];
let pendingPromotion = null; // { from, to }
let customDraftPieces = {};
let deferredInstallPrompt = null;
let audioCtx = null;
const ai = new StockfishAI();
let aiThinking = false;

// DOM Elements
const boardEl = document.getElementById('board');
const statusBannerEl = document.getElementById('statusBanner');
const topPlayerBar = document.getElementById('topPlayerBar');
const bottomPlayerBar = document.getElementById('bottomPlayerBar');
const topCapturedEl = document.getElementById('topCaptured');
const bottomCapturedEl = document.getElementById('bottomCaptured');
const toastEl = document.getElementById('toast');

const installBtn = document.getElementById('installBtn');
const updateBtn = document.getElementById('updateBtn');
const undoBtn = document.getElementById('undoBtn');
const flipBtn = document.getElementById('flipBtn');
const newGameBtn = document.getElementById('newGameBtn');
const settingsBtn = document.getElementById('settingsBtn');

const promotionModal = document.getElementById('promotionModal');
const promotionChoicesEl = document.getElementById('promotionChoices');

const settingsModal = document.getElementById('settingsModal');
const closeSettingsBtn = document.getElementById('closeSettingsBtn');
const modeSelectGroup = document.getElementById('modeSelectGroup');
const aiOptionsPanel = document.getElementById('aiOptionsPanel');
const difficultySelectGroup = document.getElementById('difficultySelectGroup');
const playerColorSelectGroup = document.getElementById('playerColorSelectGroup');
const showHintsToggle = document.getElementById('showHintsToggle');
const autoFlipToggle = document.getElementById('autoFlipToggle');
const captureAnimToggle = document.getElementById('captureAnimToggle');
const soundToggle = document.getElementById('soundToggle');
const themeSideGroup = document.getElementById('themeSideGroup');
const applyThemeBothBtn = document.getElementById('applyThemeBothBtn');
const pieceThemeGrid = document.getElementById('pieceThemeGrid');
const boardThemeGrid = document.getElementById('boardThemeGrid');
const openCustomThemeBtn = document.getElementById('openCustomThemeBtn');

const customThemeModal = document.getElementById('customThemeModal');
const closeCustomThemeBtn = document.getElementById('closeCustomThemeBtn');
const jsonThemeInput = document.getElementById('jsonThemeInput');
const downloadTemplateBtn = document.getElementById('downloadTemplateBtn');
const customThemeNameInput = document.getElementById('customThemeName');
const customPieceUploadsEl = document.getElementById('customPieceUploads');
const saveCustomThemeBtn = document.getElementById('saveCustomThemeBtn');

const gameOverModal = document.getElementById('gameOverModal');
const gameOverTitleEl = document.getElementById('gameOverTitle');
const gameOverMessageEl = document.getElementById('gameOverMessage');
const gameOverUndoBtn = document.getElementById('gameOverUndoBtn');
const gameOverNewBtn = document.getElementById('gameOverNewBtn');

const battleModal = document.getElementById('battleModal');
const battleStage = document.getElementById('battleStage');

function loadGame() {
  try {
    const raw = localStorage.getItem(STORAGE_GAME_KEY);
    if (raw) return ChessGame.fromJSON(JSON.parse(raw));
  } catch {
    // ignore corrupted storage
  }
  return new ChessGame();
}

function saveGame() {
  try {
    localStorage.setItem(STORAGE_GAME_KEY, JSON.stringify(game.toJSON()));
  } catch {
    // ignore quota errors
  }
}

function loadSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_SETTINGS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      // Migrate legacy single pieceTheme to whitePieceTheme & blackPieceTheme
      if (parsed.pieceTheme && !parsed.whitePieceTheme && !parsed.blackPieceTheme) {
        parsed.whitePieceTheme = parsed.pieceTheme;
        parsed.blackPieceTheme = parsed.pieceTheme;
      }
      return { ...DEFAULT_SETTINGS, ...parsed };
    }
  } catch {
    // ignore
  }
  return { ...DEFAULT_SETTINGS };
}

function getPieceThemeForColor(color) {
  return color === COLORS.WHITE ? settings.whitePieceTheme : settings.blackPieceTheme;
}

function saveSettings() {
  try {
    localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // ignore
  }
}

function applyBoardTheme() {
  const theme = BOARD_THEMES[settings.boardTheme] || BOARD_THEMES.tournament;
  const root = document.documentElement;
  root.style.setProperty('--sq-light', theme.light);
  root.style.setProperty('--sq-dark', theme.dark);
  root.style.setProperty('--sq-highlight', theme.highlight);
  root.style.setProperty('--sq-last-move', theme.lastMove);
}

let toastTimer = null;
function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.add('hidden'), 1800);
}

function playSound(type) {
  if (!settings.sound) return;
  try {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      audioCtx = new Ctx();
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);

    const now = audioCtx.currentTime;
    if (type === 'move') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(180, now + 0.06);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      osc.start(now);
      osc.stop(now + 0.07);
    } else if (type === 'capture') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(480, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.09);
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      osc.start(now);
      osc.stop(now + 0.1);
    } else if (type === 'check') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(660, now);
      osc.frequency.setValueAtTime(880, now + 0.08);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.start(now);
      osc.stop(now + 0.18);
    } else if (type === 'illegal') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(140, now);
      gain.gain.setValueAtTime(0.07, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      osc.start(now);
      osc.stop(now + 0.1);
    }
  } catch {
    // ignore audio errors
  }
}

function render() {
  applyBoardTheme();
  renderBoard();
  renderStatusAndBars();
  undoBtn.disabled = game.history.length === 0;
}

function renderBoard() {
  boardEl.innerHTML = '';
  const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  const lastSnap = game.history[game.history.length - 1];
  const lastMove = lastSnap ? lastSnap.move : null;
  const status = game.getGameStatus();
  const checkedKing =
    status.status === 'check' || status.status === 'checkmate'
      ? game.findKing(game.turn)
      : null;

  for (let viewR = 0; viewR < 8; viewR++) {
    for (let viewC = 0; viewC < 8; viewC++) {
      const row = flipped ? 7 - viewR : viewR;
      const col = flipped ? 7 - viewC : viewC;

      const sq = document.createElement('div');
      const isLight = (row + col) % 2 === 0;
      sq.className = `square ${isLight ? 'light' : 'dark'}`;
      sq.dataset.row = String(row);
      sq.dataset.col = String(col);

      if (
        lastMove &&
        ((lastMove.from.row === row && lastMove.from.col === col) ||
          (lastMove.to.row === row && lastMove.to.col === col))
      ) {
        sq.classList.add('last-move');
      }

      if (selectedSquare && selectedSquare.row === row && selectedSquare.col === col) {
        sq.classList.add('selected');
      }

      if (checkedKing && checkedKing.row === row && checkedKing.col === col) {
        sq.classList.add('in-check');
      }

      // Coordinate labels on outer edges
      if (viewC === 0) {
        const rankLabel = document.createElement('span');
        rankLabel.className = 'coord-rank';
        rankLabel.textContent = String(8 - row);
        sq.appendChild(rankLabel);
      }
      if (viewR === 7) {
        const fileLabel = document.createElement('span');
        fileLabel.className = 'coord-file';
        fileLabel.textContent = files[col];
        sq.appendChild(fileLabel);
      }

      const piece = game.getPiece(row, col);
      if (piece) {
        const wrap = document.createElement('div');
        wrap.className = 'piece-wrap';
        wrap.innerHTML = renderPieceMarkup(getPieceThemeForColor(piece.color), piece.color, piece.type);
        sq.appendChild(wrap);
      }

      // Legal move hints (if enabled in settings)
      if (settings.showHints && selectedSquare) {
        const hintMove = legalMovesForSelected.find(
          (m) => m.to.row === row && m.to.col === col
        );
        if (hintMove) {
          const hint = document.createElement('span');
          hint.className = hintMove.captured ? 'hint-capture' : 'hint-dot';
          sq.appendChild(hint);
        }
      }

      sq.addEventListener('click', () => handleSquareTap(row, col));
      boardEl.appendChild(sq);
    }
  }
}

function renderStatusAndBars() {
  const status = game.getGameStatus();
  const turnName = game.turn === COLORS.WHITE ? 'White' : 'Black';

  statusBannerEl.classList.remove('in-check', 'game-over');
  if (status.status === 'checkmate') {
    const winner = status.winner === COLORS.WHITE ? 'White' : 'Black';
    statusBannerEl.textContent = `Checkmate! ${winner} Wins!`;
    statusBannerEl.classList.add('game-over');
  } else if (status.status === 'stalemate' || status.status === 'draw') {
    statusBannerEl.textContent = `Draw — ${status.reason}`;
    statusBannerEl.classList.add('game-over');
  } else if (aiThinking) {
    statusBannerEl.textContent = 'Computer is thinking…';
  } else if (status.status === 'check') {
    statusBannerEl.textContent = `${turnName} is in Check!`;
    statusBannerEl.classList.add('in-check');
  } else {
    statusBannerEl.textContent = `${turnName}'s Turn`;
  }

  const topColor = flipped ? COLORS.WHITE : COLORS.BLACK;
  const bottomColor = flipped ? COLORS.BLACK : COLORS.WHITE;

  updatePlayerBar(topPlayerBar, topCapturedEl, topColor);
  updatePlayerBar(bottomPlayerBar, bottomCapturedEl, bottomColor);
}

function updatePlayerBar(barEl, capturedEl, color) {
  const nameEl = barEl.querySelector('.player-name');
  const baseName = color === COLORS.WHITE ? 'White' : 'Black';
  if (settings.mode === 'ai') {
    if (color === settings.playerColor) {
      nameEl.textContent = `${baseName} (You)`;
    } else {
      const diffLabel = (AI_DIFFICULTIES[settings.aiDifficulty] || AI_DIFFICULTIES.medium).label;
      nameEl.textContent = `${baseName} (Stockfish · ${diffLabel})`;
    }
  } else {
    nameEl.textContent = baseName;
  }
  const isActive = game.turn === color && !isGameOver();
  barEl.classList.toggle('active', isActive);

  capturedEl.innerHTML = '';
  const list = game.captured[color] || [];
  for (const p of list) {
    const mini = document.createElement('span');
    mini.className = 'captured-mini';
    mini.innerHTML = renderPieceMarkup(getPieceThemeForColor(p.color), p.color, p.type);
    capturedEl.appendChild(mini);
  }
}

function isGameOver() {
  const s = game.getGameStatus().status;
  return s === 'checkmate' || s === 'stalemate' || s === 'draw';
}

function isAiTurn() {
  return settings.mode === 'ai' && game.turn !== settings.playerColor && !isGameOver();
}

function handleSquareTap(row, col) {
  if (isGameOver() || aiThinking || isAiTurn()) return;

  const clickedPiece = game.getPiece(row, col);

  // If a piece is already selected:
  if (selectedSquare) {
    // Tapping the same square deselects
    if (selectedSquare.row === row && selectedSquare.col === col) {
      clearSelection();
      renderBoard();
      return;
    }

    // Tapping another friendly piece switches selection
    if (clickedPiece && clickedPiece.color === game.turn) {
      selectSquare(row, col);
      return;
    }

    // Attempt move from selectedSquare -> (row, col)
    const matching = legalMovesForSelected.filter(
      (m) => m.to.row === row && m.to.col === col
    );

    if (matching.length === 0) {
      playSound('illegal');
      showToast('Illegal move');
      clearSelection();
      renderBoard();
      return;
    }

    // Check for pawn promotion
    if (matching.some((m) => m.promotion)) {
      pendingPromotion = {
        from: { ...selectedSquare },
        to: { row, col },
      };
      openPromotionModal(game.turn);
      return;
    }

    executeMove(selectedSquare.row, selectedSquare.col, row, col);
    return;
  }

  // No square selected yet
  if (clickedPiece) {
    if (clickedPiece.color !== game.turn) {
      const turnName = game.turn === COLORS.WHITE ? 'White' : 'Black';
      showToast(`It's ${turnName}'s turn`);
      return;
    }
    selectSquare(row, col);
  }
}

function selectSquare(row, col) {
  selectedSquare = { row, col };
  legalMovesForSelected = game.getLegalMovesForSquare(row, col);
  renderBoard();
}

function clearSelection() {
  selectedSquare = null;
  legalMovesForSelected = [];
}

async function executeMove(fromRow, fromCol, toRow, toCol, promotionType = 'q') {
  const result = game.makeMove(fromRow, fromCol, toRow, toCol, promotionType);
  if (!result.ok) {
    playSound('illegal');
    showToast(result.reason || 'Illegal move');
    clearSelection();
    renderBoard();
    return;
  }

  clearSelection();
  if (settings.mode === 'pvp' && settings.autoFlip) {
    flipped = game.turn === COLORS.BLACK;
  }
  saveGame();

  const status = game.getGameStatus();
  if (status.status === 'check' || status.status === 'checkmate') {
    playSound('check');
  } else if (result.move.captured) {
    playSound('capture');
  } else {
    playSound('move');
  }

  render();

  if (settings.captureAnimation && result.move.captured) {
    await playCaptureBattle({
      modalEl: battleModal,
      stageEl: battleStage,
      attacker: result.move.piece,
      defender: result.move.captured,
      attackerThemeId: getPieceThemeForColor(result.move.piece.color),
      defenderThemeId: getPieceThemeForColor(result.move.captured.color),
    });
  }

  if (isGameOver()) {
    setTimeout(() => showGameOverModal(status), 250);
  } else {
    maybeTriggerAiMove();
  }
}

async function maybeTriggerAiMove() {
  if (!isAiTurn() || aiThinking) return;
  aiThinking = true;
  renderStatusAndBars();

  try {
    const move = await ai.getBestMove(game.toFEN(), settings.aiDifficulty);
    aiThinking = false;
    if (!move || !isAiTurn()) {
      renderStatusAndBars();
      return;
    }
    await executeMove(move.fromRow, move.fromCol, move.toRow, move.toCol, move.promotion);
  } catch {
    aiThinking = false;
    showToast('Could not start Stockfish engine');
    renderStatusAndBars();
  }
}

function openPromotionModal(color) {
  promotionChoicesEl.innerHTML = '';
  for (const type of ['q', 'r', 'b', 'n']) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'promo-btn';
    btn.innerHTML = renderPieceMarkup(getPieceThemeForColor(color), color, type);
    btn.addEventListener('click', () => {
      promotionModal.classList.add('hidden');
      if (pendingPromotion) {
        const { from, to } = pendingPromotion;
        pendingPromotion = null;
        executeMove(from.row, from.col, to.row, to.col, type);
      }
    });
    promotionChoicesEl.appendChild(btn);
  }
  promotionModal.classList.remove('hidden');
}

function showGameOverModal(status) {
  if (status.status === 'checkmate') {
    const winner = status.winner === COLORS.WHITE ? 'White' : 'Black';
    gameOverTitleEl.textContent = `${winner} Wins!`;
    gameOverMessageEl.textContent = 'Checkmate! Great game.';
  } else {
    gameOverTitleEl.textContent = 'Draw';
    gameOverMessageEl.textContent = status.reason || 'The game ended in a draw.';
  }
  gameOverModal.classList.remove('hidden');
}

// Settings UI
function syncAiSettingsUI() {
  for (const btn of modeSelectGroup.querySelectorAll('.seg-btn')) {
    btn.classList.toggle('active', btn.dataset.mode === settings.mode);
  }
  aiOptionsPanel.classList.toggle('hidden', settings.mode !== 'ai');

  for (const btn of difficultySelectGroup.querySelectorAll('.seg-btn')) {
    btn.classList.toggle('active', btn.dataset.difficulty === settings.aiDifficulty);
  }
  for (const btn of playerColorSelectGroup.querySelectorAll('.seg-btn')) {
    btn.classList.toggle('active', btn.dataset.color === settings.playerColor);
  }
}

function openSettings() {
  syncAiSettingsUI();
  for (const btn of themeSideGroup.querySelectorAll('.seg-btn')) {
    btn.classList.toggle('active', btn.dataset.side === editingThemeSide);
  }
  showHintsToggle.checked = settings.showHints;
  autoFlipToggle.checked = settings.autoFlip;
  captureAnimToggle.checked = settings.captureAnimation;
  soundToggle.checked = settings.sound;
  renderThemeGrids();
  settingsModal.classList.remove('hidden');
}

function renderThemeGrids() {
  const pieceThemes = getAllPieceThemes();
  if (!pieceThemes[settings.whitePieceTheme]) {
    settings.whitePieceTheme = 'classic';
    saveSettings();
  }
  if (!pieceThemes[settings.blackPieceTheme]) {
    settings.blackPieceTheme = 'classic';
    saveSettings();
  }

  const activeThemeId = getPieceThemeForColor(editingThemeSide);

  pieceThemeGrid.innerHTML = '';
  for (const theme of Object.values(pieceThemes)) {
    const card = document.createElement('div');
    card.className = `theme-card ${activeThemeId === theme.id ? 'active' : ''}`;
    card.role = 'button';
    card.tabIndex = 0;

    const preview = document.createElement('div');
    preview.className = 'theme-preview';
    for (const t of ['n', 'q']) {
      const p = document.createElement('div');
      p.className = 'theme-preview-piece';
      p.innerHTML = renderPieceMarkup(theme.id, editingThemeSide, t);
      preview.appendChild(p);
    }

    const label = document.createElement('span');
    label.textContent = theme.name;

    card.appendChild(preview);
    card.appendChild(label);

    if (!theme.builtin) {
      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'delete-theme-btn';
      del.title = 'Delete custom theme';
      del.textContent = '✕';
      del.addEventListener('click', (e) => {
        e.stopPropagation();
        deleteCustomTheme(theme.id);
        if (settings.whitePieceTheme === theme.id) settings.whitePieceTheme = 'classic';
        if (settings.blackPieceTheme === theme.id) settings.blackPieceTheme = 'classic';
        saveSettings();
        renderThemeGrids();
        render();
      });
      card.appendChild(del);
    }

    card.addEventListener('click', () => {
      if (editingThemeSide === COLORS.WHITE) {
        settings.whitePieceTheme = theme.id;
      } else {
        settings.blackPieceTheme = theme.id;
      }
      saveSettings();
      renderThemeGrids();
      render();
    });

    pieceThemeGrid.appendChild(card);
  }

  boardThemeGrid.innerHTML = '';
  for (const bTheme of Object.values(BOARD_THEMES)) {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = `theme-card ${settings.boardTheme === bTheme.id ? 'active' : ''}`;

    const swatch = document.createElement('div');
    swatch.className = 'board-swatch';
    swatch.innerHTML = `
      <div style="background:${bTheme.light}"></div>
      <div style="background:${bTheme.dark}"></div>
      <div style="background:${bTheme.dark}"></div>
      <div style="background:${bTheme.light}"></div>
    `;

    const label = document.createElement('span');
    label.textContent = bTheme.name;

    card.appendChild(swatch);
    card.appendChild(label);
    card.addEventListener('click', () => {
      settings.boardTheme = bTheme.id;
      saveSettings();
      renderThemeGrids();
      render();
    });
    boardThemeGrid.appendChild(card);
  }
}

// Custom Theme Loader
function openCustomThemeModal() {
  customDraftPieces = {};
  customThemeNameInput.value = '';
  renderCustomPieceSlots();
  customThemeModal.classList.remove('hidden');
}

function renderCustomPieceSlots() {
  customPieceUploadsEl.innerHTML = '';
  for (const key of PIECE_KEYS) {
    const slot = document.createElement('label');
    slot.className = `custom-piece-slot ${customDraftPieces[key] ? 'has-asset' : ''}`;

    const preview = document.createElement('div');
    preview.className = 'custom-piece-slot-preview';
    if (customDraftPieces[key]) {
      const val = customDraftPieces[key];
      if (val.trim().startsWith('<svg')) {
        preview.innerHTML = val;
      } else {
        preview.innerHTML = `<img src="${val.replace(/"/g, '&quot;')}" alt="${key}" />`;
      }
    } else {
      preview.innerHTML = renderPieceMarkup('classic', key[0], key[1]);
      preview.style.opacity = '0.35';
    }

    const label = document.createElement('span');
    label.textContent = PIECE_LABELS[key];

    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.svg,.png,.webp,.jpg,.jpeg,image/*';
    input.hidden = true;
    input.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      if (file.type === 'image/svg+xml' || file.name.endsWith('.svg')) {
        customDraftPieces[key] = await file.text();
      } else {
        customDraftPieces[key] = await readFileAsDataUrl(file);
      }
      renderCustomPieceSlots();
    });

    slot.appendChild(preview);
    slot.appendChild(label);
    slot.appendChild(input);
    customPieceUploadsEl.appendChild(slot);
  }
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// Event Listeners
undoBtn.addEventListener('click', () => {
  if (aiThinking) {
    ai.cancel();
    aiThinking = false;
  }
  let undone = false;
  if (settings.mode === 'ai' && game.turn === settings.playerColor && game.history.length >= 2) {
    undone = game.undo() && game.undo();
  } else {
    undone = game.undo();
  }
  if (undone) {
    clearSelection();
    if (settings.mode === 'pvp' && settings.autoFlip) {
      flipped = game.turn === COLORS.BLACK;
    }
    saveGame();
    render();
    maybeTriggerAiMove();
  }
});

flipBtn.addEventListener('click', () => {
  flipped = !flipped;
  render();
});

newGameBtn.addEventListener('click', () => {
  if (game.history.length > 0 && !isGameOver()) {
    if (!confirm('Start a new game?')) return;
  }
  ai.cancel();
  aiThinking = false;
  game.reset();
  clearSelection();
  flipped = settings.mode === 'ai' ? settings.playerColor === COLORS.BLACK : false;
  saveGame();
  render();
  maybeTriggerAiMove();
});

settingsBtn.addEventListener('click', openSettings);
closeSettingsBtn.addEventListener('click', () => settingsModal.classList.add('hidden'));
settingsModal.addEventListener('click', (e) => {
  if (e.target === settingsModal) settingsModal.classList.add('hidden');
});

modeSelectGroup.addEventListener('click', (e) => {
  const btn = e.target.closest('.seg-btn');
  if (!btn || !btn.dataset.mode) return;
  settings.mode = btn.dataset.mode;
  saveSettings();
  syncAiSettingsUI();
  if (settings.mode === 'ai') {
    flipped = settings.playerColor === COLORS.BLACK;
  } else {
    ai.cancel();
    aiThinking = false;
  }
  render();
  maybeTriggerAiMove();
});

difficultySelectGroup.addEventListener('click', (e) => {
  const btn = e.target.closest('.seg-btn');
  if (!btn || !btn.dataset.difficulty) return;
  settings.aiDifficulty = btn.dataset.difficulty;
  saveSettings();
  syncAiSettingsUI();
  renderStatusAndBars();
});

playerColorSelectGroup.addEventListener('click', (e) => {
  const btn = e.target.closest('.seg-btn');
  if (!btn || !btn.dataset.color) return;
  ai.cancel();
  aiThinking = false;
  settings.playerColor = btn.dataset.color;
  saveSettings();
  syncAiSettingsUI();
  flipped = settings.playerColor === COLORS.BLACK;
  render();
  maybeTriggerAiMove();
});

showHintsToggle.addEventListener('change', () => {
  settings.showHints = showHintsToggle.checked;
  saveSettings();
  renderBoard();
});

autoFlipToggle.addEventListener('change', () => {
  settings.autoFlip = autoFlipToggle.checked;
  saveSettings();
});

captureAnimToggle.addEventListener('change', () => {
  settings.captureAnimation = captureAnimToggle.checked;
  saveSettings();
});

soundToggle.addEventListener('change', () => {
  settings.sound = soundToggle.checked;
  saveSettings();
});

themeSideGroup.addEventListener('click', (e) => {
  const btn = e.target.closest('.seg-btn');
  if (!btn || !btn.dataset.side) return;
  editingThemeSide = btn.dataset.side;
  for (const b of themeSideGroup.querySelectorAll('.seg-btn')) {
    b.classList.toggle('active', b.dataset.side === editingThemeSide);
  }
  renderThemeGrids();
});

applyThemeBothBtn.addEventListener('click', () => {
  const activeId = getPieceThemeForColor(editingThemeSide);
  settings.whitePieceTheme = activeId;
  settings.blackPieceTheme = activeId;
  saveSettings();
  renderThemeGrids();
  render();
  showToast('Applied theme to both White & Black');
});

openCustomThemeBtn.addEventListener('click', openCustomThemeModal);
closeCustomThemeBtn.addEventListener('click', () => customThemeModal.classList.add('hidden'));

downloadTemplateBtn.addEventListener('click', () => {
  const blob = new Blob([generateSampleThemeJson()], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'sample-chess-theme.json';
  a.click();
  URL.revokeObjectURL(url);
});

jsonThemeInput.addEventListener('change', async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    if (!data || typeof data.pieces !== 'object') {
      showToast('Invalid theme JSON format');
      return;
    }
    customThemeNameInput.value = data.name || file.name.replace(/\.json$/i, '');
    customDraftPieces = {};
    for (const key of PIECE_KEYS) {
      if (typeof data.pieces[key] === 'string') {
        customDraftPieces[key] = data.pieces[key];
      }
    }
    renderCustomPieceSlots();
    showToast('JSON loaded! Click Save & Use Theme.');
  } catch {
    showToast('Could not parse JSON file');
  } finally {
    jsonThemeInput.value = '';
  }
});

saveCustomThemeBtn.addEventListener('click', () => {
  const count = Object.keys(customDraftPieces).length;
  if (count === 0) {
    showToast('Upload at least one piece or import a JSON pack');
    return;
  }
  const name = customThemeNameInput.value.trim() || 'Custom Theme';
  const id = `custom_${Date.now()}`;
  saveCustomTheme({
    id,
    name,
    builtin: false,
    pieces: { ...customDraftPieces },
  });
  if (editingThemeSide === COLORS.WHITE) {
    settings.whitePieceTheme = id;
  } else {
    settings.blackPieceTheme = id;
  }
  saveSettings();
  customThemeModal.classList.add('hidden');
  renderThemeGrids();
  render();
  showToast(`Loaded "${name}"!`);
});

gameOverUndoBtn.addEventListener('click', () => {
  gameOverModal.classList.add('hidden');
  if (game.undo()) {
    clearSelection();
    saveGame();
    render();
  }
});

gameOverNewBtn.addEventListener('click', () => {
  gameOverModal.classList.add('hidden');
  game.reset();
  clearSelection();
  if (settings.autoFlip) flipped = false;
  saveGame();
  render();
});

// PWA Install & Service Worker
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
  installBtn.classList.remove('hidden');
});

installBtn.addEventListener('click', async () => {
  if (!deferredInstallPrompt) return;
  deferredInstallPrompt.prompt();
  await deferredInstallPrompt.userChoice;
  deferredInstallPrompt = null;
  installBtn.classList.add('hidden');
});

updateBtn.addEventListener('click', () => {
  window.location.reload();
});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('./sw.js')
      .then((reg) => {
        const notifyUpdate = () => {
          updateBtn.classList.remove('hidden');
          showToast('Update available — tap Update');
        };

        reg.addEventListener('updatefound', () => {
          const newWorker = reg.installing;
          if (!newWorker) return;
          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'activated' && navigator.serviceWorker.controller) {
              notifyUpdate();
            }
          });
        });

        // Check for updates whenever the installed PWA returns to the foreground
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'visible') {
            reg.update().catch(() => {});
          }
        });
      })
      .catch(() => {
        // ignore registration failure in non-HTTPS/dev contexts
      });
  });
}

// Initial render
render();
maybeTriggerAiMove();
