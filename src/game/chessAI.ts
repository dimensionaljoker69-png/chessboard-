import {
  applyMoveOnClone,
  computePositionKey,
  generateAllLegalMoves,
  getNextEnPassant,
  isInCheck,
  oppositeFaction,
} from './chessEngine';
import { PIECE_VALUES } from './roster';
import { Board, Faction, Move, SquareCoord } from './types';

// Standard Piece-Square Tables from Light's perspective (row 0 = rank 8, row 7 = rank 1)
const PST_PAWN = [
  [0, 0, 0, 0, 0, 0, 0, 0],
  [50, 50, 50, 50, 50, 50, 50, 50],
  [12, 12, 22, 32, 32, 22, 12, 12],
  [6, 6, 12, 26, 26, 12, 6, 6],
  [0, 0, 4, 22, 22, 4, 0, 0],
  [5, -4, -8, 2, 2, -8, -4, 5],
  [5, 10, 10, -20, -20, 10, 10, 5],
  [0, 0, 0, 0, 0, 0, 0, 0],
];

const PST_KNIGHT = [
  [-50, -40, -30, -30, -30, -30, -40, -50],
  [-40, -20, 0, 4, 4, 0, -20, -40],
  [-30, 4, 14, 18, 18, 14, 4, -30],
  [-30, 6, 18, 24, 24, 18, 6, -30],
  [-30, 2, 16, 22, 22, 16, 2, -30],
  [-30, 6, 12, 16, 16, 12, 6, -30],
  [-40, -20, 0, 4, 4, 0, -20, -40],
  [-50, -40, -30, -30, -30, -30, -40, -50],
];

const PST_BISHOP = [
  [-20, -10, -10, -10, -10, -10, -10, -20],
  [-10, 0, 0, 0, 0, 0, 0, -10],
  [-10, 4, 8, 12, 12, 8, 4, -10],
  [-10, 6, 10, 14, 14, 10, 6, -10],
  [-10, 2, 12, 14, 14, 12, 2, -10],
  [-10, 10, 10, 10, 10, 10, 10, -10],
  [-10, 6, 0, 0, 0, 0, 6, -10],
  [-20, -10, -10, -10, -10, -10, -10, -20],
];

const PST_ROOK = [
  [0, 0, 4, 6, 6, 4, 0, 0],
  [8, 14, 14, 14, 14, 14, 14, 8],
  [-4, 0, 0, 0, 0, 0, 0, -4],
  [-4, 0, 0, 0, 0, 0, 0, -4],
  [-4, 0, 0, 0, 0, 0, 0, -4],
  [-4, 0, 0, 0, 0, 0, 0, -4],
  [-4, 0, 0, 0, 0, 0, 0, -4],
  [0, 0, 4, 10, 10, 6, 0, 0],
];

const PST_QUEEN = [
  [-20, -10, -10, -5, -5, -10, -10, -20],
  [-10, 0, 0, 0, 0, 0, 0, -10],
  [-10, 0, 6, 6, 6, 6, 0, -10],
  [-5, 0, 6, 8, 8, 6, 0, -5],
  [0, 0, 6, 8, 8, 6, 0, -5],
  [-10, 4, 6, 6, 6, 6, 0, -10],
  [-10, 0, 4, 0, 0, 0, 0, -10],
  [-20, -10, -10, -5, -5, -10, -10, -20],
];

const PST_KING_MID = [
  [-30, -40, -40, -50, -50, -40, -40, -30],
  [-30, -40, -40, -50, -50, -40, -40, -30],
  [-30, -40, -40, -50, -50, -40, -40, -30],
  [-30, -40, -40, -50, -50, -40, -40, -30],
  [-20, -30, -30, -40, -40, -30, -30, -20],
  [-10, -20, -20, -20, -20, -20, -20, -10],
  [18, 18, 0, 0, 0, 0, 18, 18],
  [22, 32, 12, 0, 0, 12, 32, 22],
];

const PST_KING_END = [
  [-40, -30, -20, -15, -15, -20, -30, -40],
  [-25, -15, -5, 0, 0, -5, -15, -25],
  [-20, -5, 16, 22, 22, 16, -5, -20],
  [-15, 0, 22, 30, 30, 22, 0, -15],
  [-15, 0, 22, 30, 30, 22, 0, -15],
  [-20, -5, 16, 22, 22, 16, -5, -20],
  [-25, -15, -5, 0, 0, -5, -15, -25],
  [-40, -30, -20, -15, -15, -20, -30, -40],
];

/**
 * Evaluates board from Dark's perspective (positive = Dark ahead, negative = Light ahead).
 * Uses interpolated Middlegame/Endgame King PST, Bishop Pair, and Pawn structure.
 */
export function evaluateBoard(b: Board): number {
  let darkScore = 0;
  let lightScore = 0;
  let darkBishops = 0;
  let lightBishops = 0;
  let nonPawnMaterial = 0;

  // First pass: measure game phase (non-pawn material excluding kings)
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = b[r][c];
      if (p && p.type !== 'K' && p.type !== 'P') {
        nonPawnMaterial += PIECE_VALUES[p.type];
      }
    }
  }
  const endgameWeight = Math.max(0, Math.min(1, 1 - nonPawnMaterial / 5400));

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = b[r][c];
      if (!p) continue;
      // Flip row for Dark since PSTs are from Light's perspective
      const pr = p.faction === 'light' ? r : 7 - r;
      let val = PIECE_VALUES[p.type];

      if (p.type === 'P') {
        val += PST_PAWN[pr][c];
      } else if (p.type === 'N') {
        val += PST_KNIGHT[pr][c];
      } else if (p.type === 'B') {
        val += PST_BISHOP[pr][c];
        if (p.faction === 'dark') darkBishops++;
        else lightBishops++;
      } else if (p.type === 'R') {
        val += PST_ROOK[pr][c];
      } else if (p.type === 'Q') {
        val += PST_QUEEN[pr][c];
      } else if (p.type === 'K') {
        val += Math.round(
          PST_KING_MID[pr][c] * (1 - endgameWeight) + PST_KING_END[pr][c] * endgameWeight
        );
      }

      if (p.faction === 'dark') darkScore += val;
      else lightScore += val;
    }
  }

  // Bishop pair bonus
  if (darkBishops >= 2) darkScore += 35;
  if (lightBishops >= 2) lightScore += 35;

  return darkScore - lightScore;
}

class SearchTimeout extends Error {}

function checkDeadline(deadline: number, nodeCounter: { count: number }) {
  nodeCounter.count++;
  if ((nodeCounter.count & 255) === 0 && performance.now() > deadline) {
    throw new SearchTimeout();
  }
}

/**
 * Quiescence Search: resolves tactical capture chains at leaf nodes so the AI
 * does not suffer from horizon-effect blunders.
 */
function quiescence(
  b: Board,
  alpha: number,
  beta: number,
  isMax: boolean,
  qDepth: number,
  ep: SquareCoord | null,
  deadline: number,
  nodes: { count: number }
): number {
  checkDeadline(deadline, nodes);

  const standPat = evaluateBoard(b);
  if (qDepth <= 0) return standPat;

  const fac: Faction = isMax ? 'dark' : 'light';
  const inCheck = isInCheck(b, fac);

  // When in check we cannot stand pat; must search evasions
  if (!inCheck) {
    if (isMax) {
      if (standPat >= beta) return beta;
      if (standPat > alpha) alpha = standPat;
    } else {
      if (standPat <= alpha) return alpha;
      if (standPat < beta) beta = standPat;
    }
  }

  const allMoves = generateAllLegalMoves(b, fac, ep, false);
  if (allMoves.length === 0) {
    return inCheck ? (isMax ? -90000 : 90000) : 0;
  }

  const tacticalMoves = inCheck
    ? allMoves
    : allMoves.filter((m) => !!m.cap || !!m.epCapture || (b[m.fr][m.fc]?.type === 'P' && (m.r === 0 || m.r === 7)));

  if (isMax) {
    let best = inCheck ? -999999 : standPat;
    for (const m of tacticalMoves) {
      const nb = applyMoveOnClone(b, m);
      const nextEp = getNextEnPassant(b, m);
      const score = quiescence(nb, alpha, beta, false, qDepth - 1, nextEp, deadline, nodes);
      if (score > best) best = score;
      if (best > alpha) alpha = best;
      if (alpha >= beta) break;
    }
    return best;
  } else {
    let best = inCheck ? 999999 : standPat;
    for (const m of tacticalMoves) {
      const nb = applyMoveOnClone(b, m);
      const nextEp = getNextEnPassant(b, m);
      const score = quiescence(nb, alpha, beta, true, qDepth - 1, nextEp, deadline, nodes);
      if (score < best) best = score;
      if (best < beta) beta = best;
      if (alpha >= beta) break;
    }
    return best;
  }
}

function alphaBeta(
  b: Board,
  depth: number,
  alpha: number,
  beta: number,
  isMax: boolean,
  ep: SquareCoord | null,
  posHistory: Record<string, number>,
  useQuiescence: boolean,
  deadline: number,
  nodes: { count: number }
): number {
  checkDeadline(deadline, nodes);

  const fac: Faction = isMax ? 'dark' : 'light';
  const moves = generateAllLegalMoves(b, fac, ep, depth >= 1);

  if (moves.length === 0) {
    return isInCheck(b, fac) ? (isMax ? -90000 - depth : 90000 + depth) : 0;
  }

  if (depth <= 0) {
    return useQuiescence
      ? quiescence(b, alpha, beta, isMax, 4, ep, deadline, nodes)
      : evaluateBoard(b);
  }

  const nextFac = oppositeFaction(fac);

  if (isMax) {
    let best = -999999;
    for (const m of moves) {
      const nb = applyMoveOnClone(b, m);
      const nextEp = getNextEnPassant(b, m);
      const key = computePositionKey(nb, nextFac, nextEp);
      const sc =
        (posHistory[key] || 0) >= 2
          ? 0
          : alphaBeta(nb, depth - 1, alpha, beta, false, nextEp, posHistory, useQuiescence, deadline, nodes);
      if (sc > best) best = sc;
      if (best > alpha) alpha = best;
      if (alpha >= beta) break;
    }
    return best;
  } else {
    let best = 999999;
    for (const m of moves) {
      const nb = applyMoveOnClone(b, m);
      const nextEp = getNextEnPassant(b, m);
      const key = computePositionKey(nb, nextFac, nextEp);
      const sc =
        (posHistory[key] || 0) >= 2
          ? 0
          : alphaBeta(nb, depth - 1, alpha, beta, true, nextEp, posHistory, useQuiescence, deadline, nodes);
      if (sc < best) best = sc;
      if (best < beta) beta = best;
      if (alpha >= beta) break;
    }
    return best;
  }
}

export interface SearchResult {
  move: Move;
  score: number;
  depthReached: number;
}

/**
 * Finds the strongest tactical move for any faction using iterative deepening alpha-beta
 * with quiescence search and clean timeout fallback.
 */
export function findBestMove(
  b: Board,
  faction: Faction,
  ep: SquareCoord | null,
  posHistory: Record<string, number>,
  skillLevel: 1 | 2 | 3,
  allowRandomness = true
): SearchResult | null {
  const moves = generateAllLegalMoves(b, faction, ep, true);
  if (moves.length === 0) return null;
  if (moves.length === 1) return { move: moves[0], score: evaluateBoard(b), depthReached: 1 };

  const isMax = faction === 'dark';
  const nextFac = oppositeFaction(faction);
  const maxDepth = skillLevel === 1 ? 1 : skillLevel === 2 ? 2 : 3;
  const useQuiescence = skillLevel >= 2;
  const timeBudgetMs = skillLevel === 3 ? 260 : skillLevel === 2 ? 150 : 80;
  const deadline = performance.now() + timeBudgetMs;
  const nodes = { count: 0 };

  let bestMove = moves[0];
  let bestScore = isMax ? -999999 : 999999;
  let depthReached = 0;

  // Iterative deepening: discard incomplete iterations on timeout so bounds are never corrupted
  for (let d = 1; d <= maxDepth; d++) {
    try {
      let iterBestMove = moves[0];
      let iterBestScore = isMax ? -999999 : 999999;
      let alpha = -999999;
      let beta = 999999;

      // Put previous iteration's best move first for maximal alpha-beta pruning
      const ordered = d > 1
        ? [bestMove, ...moves.filter((m) => m !== bestMove)]
        : moves;

      const candidates: { move: Move; score: number }[] = [];

      for (const m of ordered) {
        const nb = applyMoveOnClone(b, m);
        const nextEp = getNextEnPassant(b, m);
        const key = computePositionKey(nb, nextFac, nextEp);
        let sc: number;
        if ((posHistory[key] || 0) >= 2) {
          // Contempt: avoid repeating if ahead, welcome draw if behind
          const curEval = evaluateBoard(b);
          const ahead = isMax ? curEval > 80 : curEval < -80;
          sc = ahead ? (isMax ? -140 : 140) : 0;
        } else {
          sc = alphaBeta(
            nb,
            d - 1,
            alpha,
            beta,
            !isMax,
            nextEp,
            posHistory,
            useQuiescence,
            deadline,
            nodes
          );
        }

        candidates.push({ move: m, score: sc });

        if (isMax) {
          if (sc > iterBestScore) {
            iterBestScore = sc;
            iterBestMove = m;
          }
          if (iterBestScore > alpha) alpha = iterBestScore;
        } else {
          if (sc < iterBestScore) {
            iterBestScore = sc;
            iterBestMove = m;
          }
          if (iterBestScore < beta) beta = iterBestScore;
        }
      }

      if (allowRandomness && skillLevel === 1) {
        // Rookie mode adds slight tactical variance among top moves
        const jittered = candidates.map((c) => ({
          move: c.move,
          score: c.score + (Math.random() - 0.5) * 110,
        }));
        jittered.sort((a, bItem) => (isMax ? bItem.score - a.score : a.score - bItem.score));
        bestMove = jittered[0].move;
        bestScore = jittered[0].score;
      } else if (allowRandomness && skillLevel === 2) {
        const jittered = candidates.map((c) => ({
          move: c.move,
          score: c.score + (Math.random() - 0.5) * 18,
        }));
        jittered.sort((a, bItem) => (isMax ? bItem.score - a.score : a.score - bItem.score));
        bestMove = jittered[0].move;
        bestScore = jittered[0].score;
      } else {
        bestMove = iterBestMove;
        bestScore = iterBestScore;
      }

      depthReached = d;
      if (Math.abs(bestScore) >= 89000) break; // Forced checkmate found
    } catch (err) {
      if (err instanceof SearchTimeout) {
        break;
      }
      throw err;
    }
  }

  return { move: bestMove, score: bestScore, depthReached };
}
