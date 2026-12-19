import { parseUciMove } from './chess.js';

export const AI_DIFFICULTIES = {
  easy: { id: 'easy', label: 'Easy', skillLevel: 1, depth: 2, movetime: 200 },
  medium: { id: 'medium', label: 'Medium', skillLevel: 6, depth: 6, movetime: 450 },
  hard: { id: 'hard', label: 'Hard', skillLevel: 13, depth: 12, movetime: 900 },
  expert: { id: 'expert', label: 'Expert', skillLevel: 20, depth: 16, movetime: 1500 },
};

export class StockfishAI {
  constructor() {
    this.worker = null;
    this.readyPromise = null;
    this.pendingResolve = null;
    this.pendingReject = null;
    this.requestId = 0;
  }

  _ensureWorker() {
    if (this.readyPromise) return this.readyPromise;

    this.readyPromise = new Promise((resolve, reject) => {
      try {
        this.worker = new Worker('./vendor/stockfish-19-lite-single.js');
      } catch (err) {
        reject(err);
        return;
      }

      let isReady = false;
      this.worker.onmessage = (event) => {
        const line = typeof event.data === 'string' ? event.data : String(event.data || '');

        if (!isReady) {
          if (line === 'uciok') {
            this.worker.postMessage('isready');
          } else if (line === 'readyok') {
            isReady = true;
            resolve();
          }
          return;
        }

        if (line.startsWith('bestmove ')) {
          const parts = line.split(/\s+/);
          const uci = parts[1];
          const resolver = this.pendingResolve;
          this.pendingResolve = null;
          this.pendingReject = null;
          if (resolver) {
            resolver(uci && uci !== '(none)' ? parseUciMove(uci) : null);
          }
        }
      };

      this.worker.onerror = (err) => {
        if (!isReady) {
          reject(err);
        } else if (this.pendingReject) {
          const rej = this.pendingReject;
          this.pendingResolve = null;
          this.pendingReject = null;
          rej(err);
        }
      };

      this.worker.postMessage('uci');
    });

    return this.readyPromise;
  }

  cancel() {
    this.requestId += 1;
    if (this.worker && this.pendingResolve) {
      this.worker.postMessage('stop');
    }
    this.pendingResolve = null;
    this.pendingReject = null;
  }

  async getBestMove(fen, difficultyId = 'medium') {
    const myRequestId = ++this.requestId;
    await this._ensureWorker();

    if (myRequestId !== this.requestId) return null;

    const preset = AI_DIFFICULTIES[difficultyId] || AI_DIFFICULTIES.medium;

    return new Promise((resolve, reject) => {
      this.pendingResolve = (move) => {
        if (myRequestId !== this.requestId) {
          resolve(null);
        } else {
          resolve(move);
        }
      };
      this.pendingReject = reject;

      this.worker.postMessage(`setoption name Skill Level value ${preset.skillLevel}`);
      this.worker.postMessage(`position fen ${fen}`);
      this.worker.postMessage(`go depth ${preset.depth} movetime ${preset.movetime}`);
    });
  }
}
