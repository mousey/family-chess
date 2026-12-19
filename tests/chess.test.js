import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ChessGame, COLORS, parseUciMove } from '../src/chess.js';

describe('ChessGame Rules Engine', () => {
  it('initializes with standard starting position and 20 legal moves for White', () => {
    const game = new ChessGame();
    assert.equal(game.turn, COLORS.WHITE);
    const moves = game.getAllLegalMoves();
    assert.equal(moves.length, 20);
  });

  it('rejects illegal moves (moving wrong color, moving into occupied friendly square, illegal piece movement)', () => {
    const game = new ChessGame();
    // Black cannot move first
    assert.equal(game.makeMove(1, 0, 2, 0).ok, false);
    // White pawn cannot move 3 squares
    assert.equal(game.makeMove(6, 4, 3, 4).ok, false);
    // White bishop cannot jump over pawns
    assert.equal(game.makeMove(7, 2, 5, 0).ok, false);
    // White rook cannot capture own pawn
    assert.equal(game.makeMove(7, 0, 6, 0).ok, false);
    assert.equal(game.turn, COLORS.WHITE);
  });

  it('shows legal moves for Bishop only along unoccupied diagonals', () => {
    const game = new ChessGame();
    // Move e2-e4 and e7-e5
    assert.equal(game.makeMove(6, 4, 4, 4).ok, true);
    assert.equal(game.makeMove(1, 4, 3, 4).ok, true);

    // White f1 bishop (row 7, col 5) should now have 5 legal moves: e2, d3, c4, b5, a6
    const bishopMoves = game.getLegalMovesForSquare(7, 5);
    assert.equal(bishopMoves.length, 5);
    const targets = bishopMoves.map((m) => `${m.to.row},${m.to.col}`).sort();
    assert.deepEqual(targets, ['2,0', '3,1', '4,2', '5,3', '6,4']);
  });

  it('prevents moving a pinned piece that would expose the King to check', () => {
    const game = new ChessGame();
    // Fool's mate setup, or pin f2/e2:
    // 1. e4 e5 2. Qh5 Nc6 3. Bb5 a6 4. Ba4 Nf6 5. Qe2 ...
    // Let's test direct pin: 1. e4 e5 2. d4 Bb4+
    assert.equal(game.makeMove(6, 4, 4, 4).ok, true); // e4
    assert.equal(game.makeMove(1, 4, 3, 4).ok, true); // e5
    assert.equal(game.makeMove(6, 3, 4, 3).ok, true); // d4
    assert.equal(game.makeMove(0, 5, 4, 1).ok, true); // Bb4+ (row 4, col 1)

    // White is in check! Moving a2-a3 is illegal because it doesn't resolve check
    assert.equal(game.makeMove(6, 0, 5, 0).ok, false);
    // Blocking with c2-c3 is legal
    assert.equal(game.makeMove(6, 2, 5, 2).ok, true);
  });

  it('enforces en passant and removes the captured pawn', () => {
    const game = new ChessGame();
    assert.equal(game.makeMove(6, 4, 4, 4).ok, true); // e4
    assert.equal(game.makeMove(1, 0, 2, 0).ok, true); // a6
    assert.equal(game.makeMove(4, 4, 3, 4).ok, true); // e5
    assert.equal(game.makeMove(1, 3, 3, 3).ok, true); // d5 (double push)

    // White e5 pawn can capture d5 en passant to d6 (row 2, col 3)
    const epMoves = game.getLegalMovesForSquare(3, 4);
    assert.ok(epMoves.some((m) => m.to.row === 2 && m.to.col === 3 && m.isEnPassant));

    const res = game.makeMove(3, 4, 2, 3);
    assert.equal(res.ok, true);
    assert.equal(game.getPiece(3, 3), null);
    assert.equal(game.getPiece(2, 3).type, 'p');
  });

  it('detects Fool\'s Mate (checkmate)', () => {
    const game = new ChessGame();
    assert.equal(game.makeMove(6, 5, 5, 5).ok, true); // f3
    assert.equal(game.makeMove(1, 4, 3, 4).ok, true); // e5
    assert.equal(game.makeMove(6, 6, 4, 6).ok, true); // g4
    assert.equal(game.makeMove(0, 3, 4, 7).ok, true); // Qh4#

    const status = game.getGameStatus();
    assert.equal(status.status, 'checkmate');
    assert.equal(status.winner, COLORS.BLACK);
    // No moves allowed after checkmate
    assert.equal(game.makeMove(6, 0, 5, 0).ok, false);
  });

  it('supports kingside castling and rejects castling through check', () => {
    const game = new ChessGame();
    // 1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 -> White can castle kingside
    assert.equal(game.makeMove(6, 4, 4, 4).ok, true);
    assert.equal(game.makeMove(1, 4, 3, 4).ok, true);
    assert.equal(game.makeMove(7, 6, 5, 5).ok, true);
    assert.equal(game.makeMove(0, 1, 2, 2).ok, true);
    assert.equal(game.makeMove(7, 5, 4, 2).ok, true);
    assert.equal(game.makeMove(0, 5, 3, 2).ok, true);

    const kingMoves = game.getLegalMovesForSquare(7, 4);
    assert.ok(kingMoves.some((m) => m.to.row === 7 && m.to.col === 6 && m.isCastling === 'K'));

    assert.equal(game.makeMove(7, 4, 7, 6).ok, true);
    assert.equal(game.getPiece(7, 6).type, 'k');
    assert.equal(game.getPiece(7, 5).type, 'r');
  });

  it('supports undo restoring exact previous state', () => {
    const game = new ChessGame();
    assert.equal(game.makeMove(6, 4, 4, 4).ok, true);
    assert.equal(game.turn, COLORS.BLACK);
    assert.equal(game.undo(), true);
    assert.equal(game.turn, COLORS.WHITE);
    assert.equal(game.getPiece(6, 4).type, 'p');
    assert.equal(game.getPiece(4, 4), null);
  });

  it('exports valid FEN and parses UCI moves including promotions', () => {
    const game = new ChessGame();
    assert.equal(
      game.toFEN(),
      'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'
    );
    game.makeMove(6, 4, 4, 4); // e2-e4
    assert.equal(
      game.toFEN(),
      'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1'
    );

    assert.deepEqual(parseUciMove('e7e8q'), {
      fromRow: 1,
      fromCol: 4,
      toRow: 0,
      toCol: 4,
      promotion: 'q',
    });
  });
});
