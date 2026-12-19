/**
 * Complete, strict Chess Rules Engine.
 * Enforces all standard FIDE chess rules:
 * - Piece movement (Pawn, Knight, Bishop, Rook, Queen, King)
 * - Castling (kingside & queenside, checking rights, empty path, not in/through/into check)
 * - En passant
 * - Pawn promotion (Queen, Rook, Bishop, Knight)
 * - Pins & King safety (cannot make moves that leave or put own King in check)
 * - Check, Checkmate, Stalemate, Insufficient Material, 50-Move Rule, Threefold Repetition
 */

export const COLORS = {
  WHITE: 'w',
  BLACK: 'b',
};

export const PIECE_TYPES = {
  PAWN: 'p',
  KNIGHT: 'n',
  BISHOP: 'b',
  ROOK: 'r',
  QUEEN: 'q',
  KING: 'k',
};

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

export function opponent(color) {
  return color === COLORS.WHITE ? COLORS.BLACK : COLORS.WHITE;
}

export function inBounds(row, col) {
  return row >= 0 && row < 8 && col >= 0 && col < 8;
}

export function squareName(row, col) {
  return `${FILES[col]}${8 - row}`;
}

function cloneBoard(board) {
  return board.map((row) => row.map((cell) => (cell ? { ...cell } : null)));
}

function createInitialBoard() {
  const backRank = ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'];
  const board = Array.from({ length: 8 }, () => Array(8).fill(null));

  for (let c = 0; c < 8; c++) {
    board[0][c] = { color: COLORS.BLACK, type: backRank[c] };
    board[1][c] = { color: COLORS.BLACK, type: PIECE_TYPES.PAWN };
    board[6][c] = { color: COLORS.WHITE, type: PIECE_TYPES.PAWN };
    board[7][c] = { color: COLORS.WHITE, type: backRank[c] };
  }
  return board;
}

export class ChessGame {
  constructor() {
    this.reset();
  }

  reset() {
    this.board = createInitialBoard();
    this.turn = COLORS.WHITE;
    this.castling = { wK: true, wQ: true, bK: true, bQ: true };
    this.enPassant = null;
    this.halfMoveClock = 0;
    this.fullMoveNumber = 1;
    this.history = [];
    this.captured = { w: [], b: [] };
    this.positionCounts = {};
    this._recordPosition();
  }

  getPiece(row, col) {
    if (!inBounds(row, col)) return null;
    return this.board[row][col];
  }

  findKing(color, board = this.board) {
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = board[r][c];
        if (p && p.color === color && p.type === PIECE_TYPES.KING) {
          return { row: r, col: c };
        }
      }
    }
    return null;
  }

  /**
   * Returns true if square (row, col) is attacked by any piece of `attackerColor`.
   */
  isSquareAttacked(row, col, attackerColor, board = this.board) {
    // Pawn attacks
    const pawnDir = attackerColor === COLORS.WHITE ? 1 : -1; // Pawns attack from row + pawnDir
    for (const dc of [-1, 1]) {
      const pr = row + pawnDir;
      const pc = col + dc;
      if (inBounds(pr, pc)) {
        const p = board[pr][pc];
        if (p && p.color === attackerColor && p.type === PIECE_TYPES.PAWN) {
          return true;
        }
      }
    }

    // Knight attacks
    const knightOffsets = [
      [-2, -1], [-2, 1], [-1, -2], [-1, 2],
      [1, -2], [1, 2], [2, -1], [2, 1],
    ];
    for (const [dr, dc] of knightOffsets) {
      const nr = row + dr;
      const nc = col + dc;
      if (inBounds(nr, nc)) {
        const p = board[nr][nc];
        if (p && p.color === attackerColor && p.type === PIECE_TYPES.KNIGHT) {
          return true;
        }
      }
    }

    // King attacks
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const kr = row + dr;
        const kc = col + dc;
        if (inBounds(kr, kc)) {
          const p = board[kr][kc];
          if (p && p.color === attackerColor && p.type === PIECE_TYPES.KING) {
            return true;
          }
        }
      }
    }

    // Orthogonal rays (Rook / Queen)
    const orthoDirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
    for (const [dr, dc] of orthoDirs) {
      let r = row + dr;
      let c = col + dc;
      while (inBounds(r, c)) {
        const p = board[r][c];
        if (p) {
          if (
            p.color === attackerColor &&
            (p.type === PIECE_TYPES.ROOK || p.type === PIECE_TYPES.QUEEN)
          ) {
            return true;
          }
          break;
        }
        r += dr;
        c += dc;
      }
    }

    // Diagonal rays (Bishop / Queen)
    const diagDirs = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
    for (const [dr, dc] of diagDirs) {
      let r = row + dr;
      let c = col + dc;
      while (inBounds(r, c)) {
        const p = board[r][c];
        if (p) {
          if (
            p.color === attackerColor &&
            (p.type === PIECE_TYPES.BISHOP || p.type === PIECE_TYPES.QUEEN)
          ) {
            return true;
          }
          break;
        }
        r += dr;
        c += dc;
      }
    }

    return false;
  }

  isInCheck(color = this.turn, board = this.board) {
    const king = this.findKing(color, board);
    if (!king) return false;
    return this.isSquareAttacked(king.row, king.col, opponent(color), board);
  }

  /**
   * Generates pseudo-legal moves for the piece at (row, col),
   * then filters out moves that leave the moving side's King in check.
   */
  getLegalMovesForSquare(row, col) {
    const piece = this.getPiece(row, col);
    if (!piece || piece.color !== this.turn) return [];

    const pseudoMoves = this._getPseudoLegalMoves(row, col, piece);
    return pseudoMoves.filter((move) => !this._leavesKingInCheck(move));
  }

  getAllLegalMoves(color = this.turn) {
    const moves = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = this.board[r][c];
        if (p && p.color === color) {
          const pseudo = this._getPseudoLegalMoves(r, c, p);
          for (const m of pseudo) {
            if (!this._leavesKingInCheck(m)) {
              moves.push(m);
            }
          }
        }
      }
    }
    return moves;
  }

  _getPseudoLegalMoves(row, col, piece) {
    const moves = [];
    const color = piece.color;
    const enemy = opponent(color);

    const addMove = (toRow, toCol, extra = {}) => {
      moves.push({
        from: { row, col },
        to: { row: toRow, col: toCol },
        piece: { ...piece },
        captured: this.board[toRow][toCol] ? { ...this.board[toRow][toCol] } : null,
        ...extra,
      });
    };

    if (piece.type === PIECE_TYPES.PAWN) {
      const dir = color === COLORS.WHITE ? -1 : 1;
      const startRow = color === COLORS.WHITE ? 6 : 1;
      const promoRow = color === COLORS.WHITE ? 0 : 7;

      // Forward 1
      const oneRow = row + dir;
      if (inBounds(oneRow, col) && !this.board[oneRow][col]) {
        if (oneRow === promoRow) {
          for (const promo of ['q', 'r', 'b', 'n']) {
            addMove(oneRow, col, { promotion: promo });
          }
        } else {
          addMove(oneRow, col);
          // Forward 2 from starting rank
          const twoRow = row + dir * 2;
          if (row === startRow && !this.board[twoRow][col]) {
            addMove(twoRow, col, { isDoublePawnPush: true });
          }
        }
      }

      // Diagonal captures & En Passant
      for (const dc of [-1, 1]) {
        const cr = row + dir;
        const cc = col + dc;
        if (!inBounds(cr, cc)) continue;

        const target = this.board[cr][cc];
        if (target && target.color === enemy) {
          if (cr === promoRow) {
            for (const promo of ['q', 'r', 'b', 'n']) {
              addMove(cr, cc, { promotion: promo });
            }
          } else {
            addMove(cr, cc);
          }
        } else if (
          this.enPassant &&
          this.enPassant.row === cr &&
          this.enPassant.col === cc
        ) {
          const capturedPawn = this.board[row][cc];
          if (capturedPawn && capturedPawn.color === enemy && capturedPawn.type === PIECE_TYPES.PAWN) {
            addMove(cr, cc, {
              isEnPassant: true,
              captured: { ...capturedPawn },
            });
          }
        }
      }
      return moves;
    }

    if (piece.type === PIECE_TYPES.KNIGHT) {
      const offsets = [
        [-2, -1], [-2, 1], [-1, -2], [-1, 2],
        [1, -2], [1, 2], [2, -1], [2, 1],
      ];
      for (const [dr, dc] of offsets) {
        const nr = row + dr;
        const nc = col + dc;
        if (!inBounds(nr, nc)) continue;
        const target = this.board[nr][nc];
        if (!target || target.color === enemy) {
          addMove(nr, nc);
        }
      }
      return moves;
    }

    if (
      piece.type === PIECE_TYPES.BISHOP ||
      piece.type === PIECE_TYPES.ROOK ||
      piece.type === PIECE_TYPES.QUEEN
    ) {
      const dirs = [];
      if (piece.type === PIECE_TYPES.BISHOP || piece.type === PIECE_TYPES.QUEEN) {
        dirs.push([-1, -1], [-1, 1], [1, -1], [1, 1]);
      }
      if (piece.type === PIECE_TYPES.ROOK || piece.type === PIECE_TYPES.QUEEN) {
        dirs.push([-1, 0], [1, 0], [0, -1], [0, 1]);
      }
      for (const [dr, dc] of dirs) {
        let r = row + dr;
        let c = col + dc;
        while (inBounds(r, c)) {
          const target = this.board[r][c];
          if (!target) {
            addMove(r, c);
          } else {
            if (target.color === enemy) {
              addMove(r, c);
            }
            break;
          }
          r += dr;
          c += dc;
        }
      }
      return moves;
    }

    if (piece.type === PIECE_TYPES.KING) {
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          const nr = row + dr;
          const nc = col + dc;
          if (!inBounds(nr, nc)) continue;
          const target = this.board[nr][nc];
          if (!target || target.color === enemy) {
            addMove(nr, nc);
          }
        }
      }

      // Castling
      const homeRow = color === COLORS.WHITE ? 7 : 0;
      if (row === homeRow && col === 4 && !this.isInCheck(color)) {
        const canK = color === COLORS.WHITE ? this.castling.wK : this.castling.bK;
        const canQ = color === COLORS.WHITE ? this.castling.wQ : this.castling.bQ;

        // Kingside: f (col 5) and g (col 6) must be empty and not attacked
        if (
          canK &&
          !this.board[homeRow][5] &&
          !this.board[homeRow][6] &&
          this.board[homeRow][7]?.type === PIECE_TYPES.ROOK &&
          this.board[homeRow][7]?.color === color &&
          !this.isSquareAttacked(homeRow, 5, enemy) &&
          !this.isSquareAttacked(homeRow, 6, enemy)
        ) {
          addMove(homeRow, 6, { isCastling: 'K' });
        }

        // Queenside: d (col 3), c (col 2), b (col 1) empty; d and c not attacked
        if (
          canQ &&
          !this.board[homeRow][3] &&
          !this.board[homeRow][2] &&
          !this.board[homeRow][1] &&
          this.board[homeRow][0]?.type === PIECE_TYPES.ROOK &&
          this.board[homeRow][0]?.color === color &&
          !this.isSquareAttacked(homeRow, 3, enemy) &&
          !this.isSquareAttacked(homeRow, 2, enemy)
        ) {
          addMove(homeRow, 2, { isCastling: 'Q' });
        }
      }
      return moves;
    }

    return moves;
  }

  _applyMoveToBoard(board, move) {
    const next = cloneBoard(board);
    const { from, to, piece, promotion, isEnPassant, isCastling } = move;

    next[from.row][from.col] = null;
    next[to.row][to.col] = promotion
      ? { color: piece.color, type: promotion }
      : { ...piece };

    if (isEnPassant) {
      next[from.row][to.col] = null;
    }

    if (isCastling === 'K') {
      const rook = next[from.row][7];
      next[from.row][7] = null;
      next[from.row][5] = rook;
    } else if (isCastling === 'Q') {
      const rook = next[from.row][0];
      next[from.row][0] = null;
      next[from.row][3] = rook;
    }

    return next;
  }

  _leavesKingInCheck(move) {
    const nextBoard = this._applyMoveToBoard(this.board, move);
    return this.isInCheck(move.piece.color, nextBoard);
  }

  /**
   * Attempts to make a move. Rejects any illegal move without modifying state.
   */
  makeMove(fromRow, fromCol, toRow, toCol, promotionType = 'q') {
    const status = this.getGameStatus();
    if (status.status === 'checkmate' || status.status === 'stalemate' || status.status === 'draw') {
      return { ok: false, reason: 'Game is already over.' };
    }

    const piece = this.getPiece(fromRow, fromCol);
    if (!piece) {
      return { ok: false, reason: 'No piece at source square.' };
    }
    if (piece.color !== this.turn) {
      return { ok: false, reason: "It is not that player's turn." };
    }

    const legalMoves = this.getLegalMovesForSquare(fromRow, fromCol);
    const matching = legalMoves.filter((m) => m.to.row === toRow && m.to.col === toCol);

    if (matching.length === 0) {
      return { ok: false, reason: 'Illegal move.' };
    }

    let chosenMove = matching[0];
    if (matching.length > 1) {
      // Promotion move
      chosenMove = matching.find((m) => m.promotion === promotionType) || matching[0];
    }

    // Save snapshot for undo
    const snapshot = {
      board: cloneBoard(this.board),
      turn: this.turn,
      castling: { ...this.castling },
      enPassant: this.enPassant ? { ...this.enPassant } : null,
      halfMoveClock: this.halfMoveClock,
      fullMoveNumber: this.fullMoveNumber,
      captured: {
        w: this.captured.w.map((p) => ({ ...p })),
        b: this.captured.b.map((p) => ({ ...p })),
      },
      move: chosenMove,
    };

    const san = this._buildSAN(chosenMove, legalMoves);
    chosenMove.san = san;

    // Apply move
    this.board = this._applyMoveToBoard(this.board, chosenMove);

    // Track captured pieces
    if (chosenMove.captured) {
      this.captured[chosenMove.piece.color].push({ ...chosenMove.captured });
    }

    // Update castling rights
    if (chosenMove.piece.type === PIECE_TYPES.KING) {
      if (chosenMove.piece.color === COLORS.WHITE) {
        this.castling.wK = false;
        this.castling.wQ = false;
      } else {
        this.castling.bK = false;
        this.castling.bQ = false;
      }
    }
    if (chosenMove.piece.type === PIECE_TYPES.ROOK) {
      if (fromRow === 7 && fromCol === 0) this.castling.wQ = false;
      if (fromRow === 7 && fromCol === 7) this.castling.wK = false;
      if (fromRow === 0 && fromCol === 0) this.castling.bQ = false;
      if (fromRow === 0 && fromCol === 7) this.castling.bK = false;
    }
    // If a rook is captured on its home square
    if (toRow === 7 && toCol === 0) this.castling.wQ = false;
    if (toRow === 7 && toCol === 7) this.castling.wK = false;
    if (toRow === 0 && toCol === 0) this.castling.bQ = false;
    if (toRow === 0 && toCol === 7) this.castling.bK = false;

    // Update En Passant target
    if (chosenMove.isDoublePawnPush) {
      this.enPassant = {
        row: (fromRow + toRow) / 2,
        col: fromCol,
      };
    } else {
      this.enPassant = null;
    }

    // Half-move clock
    if (chosenMove.piece.type === PIECE_TYPES.PAWN || chosenMove.captured) {
      this.halfMoveClock = 0;
    } else {
      this.halfMoveClock += 1;
    }

    // Switch turn
    if (this.turn === COLORS.BLACK) {
      this.fullMoveNumber += 1;
    }
    this.turn = opponent(this.turn);

    // Append check/checkmate suffix to SAN
    const nextStatus = this.getGameStatus();
    if (nextStatus.status === 'checkmate') {
      chosenMove.san += '#';
    } else if (nextStatus.status === 'check') {
      chosenMove.san += '+';
    }

    this.history.push(snapshot);
    this._recordPosition();

    return { ok: true, move: chosenMove };
  }

  undo() {
    if (this.history.length === 0) return false;
    const posKey = this._positionKey();
    if (this.positionCounts[posKey]) {
      this.positionCounts[posKey] -= 1;
      if (this.positionCounts[posKey] <= 0) delete this.positionCounts[posKey];
    }

    const snap = this.history.pop();
    this.board = snap.board;
    this.turn = snap.turn;
    this.castling = snap.castling;
    this.enPassant = snap.enPassant;
    this.halfMoveClock = snap.halfMoveClock;
    this.fullMoveNumber = snap.fullMoveNumber;
    this.captured = snap.captured;
    return true;
  }

  _buildSAN(move) {
    if (move.isCastling === 'K') return 'O-O';
    if (move.isCastling === 'Q') return 'O-O-O';

    const pieceLetters = { p: '', n: 'N', b: 'B', r: 'R', q: 'Q', k: 'K' };
    let san = pieceLetters[move.piece.type];

    if (move.piece.type === PIECE_TYPES.PAWN) {
      if (move.captured) {
        san += FILES[move.from.col] + 'x';
      }
      san += squareName(move.to.row, move.to.col);
      if (move.promotion) {
        san += '=' + move.promotion.toUpperCase();
      }
      return san;
    }

    // Disambiguation for non-pawn pieces
    const allSameType = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (r === move.from.row && c === move.from.col) continue;
        const p = this.board[r][c];
        if (p && p.color === move.piece.color && p.type === move.piece.type) {
          const moves = this.getLegalMovesForSquare(r, c);
          if (moves.some((m) => m.to.row === move.to.row && m.to.col === move.to.col)) {
            allSameType.push({ row: r, col: c });
          }
        }
      }
    }
    if (allSameType.length > 0) {
      const sameCol = allSameType.some((s) => s.col === move.from.col);
      const sameRow = allSameType.some((s) => s.row === move.from.row);
      if (!sameCol) {
        san += FILES[move.from.col];
      } else if (!sameRow) {
        san += String(8 - move.from.row);
      } else {
        san += squareName(move.from.row, move.from.col);
      }
    }

    if (move.captured) san += 'x';
    san += squareName(move.to.row, move.to.col);
    return san;
  }

  _positionKey() {
    const rows = this.board.map((r) =>
      r.map((p) => (p ? `${p.color}${p.type}` : '.')).join('')
    );
    const c = `${this.castling.wK ? 'K' : ''}${this.castling.wQ ? 'Q' : ''}${this.castling.bK ? 'k' : ''}${this.castling.bQ ? 'q' : ''}`;
    const ep = this.enPassant ? `${this.enPassant.row},${this.enPassant.col}` : '-';
    return `${rows.join('/')}|${this.turn}|${c}|${ep}`;
  }

  _recordPosition() {
    const key = this._positionKey();
    this.positionCounts[key] = (this.positionCounts[key] || 0) + 1;
  }

  hasInsufficientMaterial() {
    const pieces = { w: [], b: [] };
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = this.board[r][c];
        if (p && p.type !== PIECE_TYPES.KING) {
          pieces[p.color].push({ type: p.type, squareColor: (r + c) % 2 });
        }
      }
    }
    const wCount = pieces.w.length;
    const bCount = pieces.b.length;

    // K vs K
    if (wCount === 0 && bCount === 0) return true;
    // K+B vs K or K+N vs K
    if (wCount === 1 && bCount === 0 && (pieces.w[0].type === 'b' || pieces.w[0].type === 'n')) {
      return true;
    }
    if (bCount === 1 && wCount === 0 && (pieces.b[0].type === 'b' || pieces.b[0].type === 'n')) {
      return true;
    }
    // K+B vs K+B on same color squares
    if (
      wCount === 1 &&
      bCount === 1 &&
      pieces.w[0].type === 'b' &&
      pieces.b[0].type === 'b' &&
      pieces.w[0].squareColor === pieces.b[0].squareColor
    ) {
      return true;
    }
    return false;
  }

  getGameStatus() {
    const legalMoves = this.getAllLegalMoves(this.turn);
    const inCheck = this.isInCheck(this.turn);

    if (legalMoves.length === 0) {
      if (inCheck) {
        return {
          status: 'checkmate',
          winner: opponent(this.turn),
          reason: 'Checkmate',
        };
      }
      return {
        status: 'stalemate',
        reason: 'Stalemate (no legal moves)',
      };
    }

    if (this.halfMoveClock >= 100) {
      return { status: 'draw', reason: '50-move rule' };
    }

    const posKey = this._positionKey();
    if ((this.positionCounts[posKey] || 0) >= 3) {
      return { status: 'draw', reason: 'Threefold repetition' };
    }

    if (this.hasInsufficientMaterial()) {
      return { status: 'draw', reason: 'Insufficient material' };
    }

    if (inCheck) {
      return { status: 'check' };
    }

    return { status: 'playing' };
  }

  toFEN() {
    const pieceRows = this.board.map((row) => {
      let str = '';
      let empty = 0;
      for (const cell of row) {
        if (!cell) {
          empty += 1;
        } else {
          if (empty > 0) {
            str += String(empty);
            empty = 0;
          }
          str += cell.color === COLORS.WHITE ? cell.type.toUpperCase() : cell.type;
        }
      }
      if (empty > 0) str += String(empty);
      return str;
    });

    const castling =
      `${this.castling.wK ? 'K' : ''}${this.castling.wQ ? 'Q' : ''}${this.castling.bK ? 'k' : ''}${this.castling.bQ ? 'q' : ''}` || '-';
    const ep = this.enPassant ? squareName(this.enPassant.row, this.enPassant.col) : '-';

    return `${pieceRows.join('/')} ${this.turn} ${castling} ${ep} ${this.halfMoveClock} ${this.fullMoveNumber}`;
  }

  toJSON() {
    return {
      board: this.board,
      turn: this.turn,
      castling: this.castling,
      enPassant: this.enPassant,
      halfMoveClock: this.halfMoveClock,
      fullMoveNumber: this.fullMoveNumber,
      history: this.history,
      captured: this.captured,
      positionCounts: this.positionCounts,
    };
  }

  static fromJSON(data) {
    const game = new ChessGame();
    game.board = data.board;
    game.turn = data.turn;
    game.castling = data.castling;
    game.enPassant = data.enPassant;
    game.halfMoveClock = data.halfMoveClock;
    game.fullMoveNumber = data.fullMoveNumber;
    game.history = data.history || [];
    game.captured = data.captured || { w: [], b: [] };
    game.positionCounts = data.positionCounts || {};
    return game;
  }
}

export function parseUciMove(uci) {
  if (!uci || uci.length < 4) return null;
  const fromCol = FILES.indexOf(uci[0]);
  const fromRow = 8 - Number(uci[1]);
  const toCol = FILES.indexOf(uci[2]);
  const toRow = 8 - Number(uci[3]);
  const promotion = uci.length >= 5 ? uci[4].toLowerCase() : 'q';
  if (
    fromCol < 0 || fromCol > 7 || fromRow < 0 || fromRow > 7 ||
    toCol < 0 || toCol > 7 || toRow < 0 || toRow > 7
  ) {
    return null;
  }
  return { fromRow, fromCol, toRow, toCol, promotion };
}

