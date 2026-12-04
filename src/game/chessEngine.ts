import { DARK_BACK, DARK_PAWNS, LIGHT_BACK, LIGHT_PAWNS, MATERIAL_DISPLAY_VALUES, PIECE_VALUES } from './roster';
import { Board, Faction, Move, Piece, PieceType, SquareCoord } from './types';

export const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

export function squareName(r: number, c: number): string {
  return `${FILES[c]}${8 - r}`;
}

export function oppositeFaction(f: Faction): Faction {
  return f === 'light' ? 'dark' : 'light';
}

export function inBounds(r: number, c: number): boolean {
  return r >= 0 && r < 8 && c >= 0 && c < 8;
}

export function cloneBoard(b: Board): Board {
  return b.map((row) => row.map((cell) => (cell ? { ...cell } : null)));
}

export function createInitialBoard(): Board {
  const board: Board = Array.from({ length: 8 }, () => Array<Piece | null>(8).fill(null));
  for (let c = 0; c < 8; c++) {
    board[0][c] = { ...DARK_BACK[c], faction: 'dark', hasMoved: false };
    board[1][c] = { ...DARK_PAWNS[c], faction: 'dark', hasMoved: false };
    board[6][c] = { ...LIGHT_PAWNS[c], faction: 'light', hasMoved: false };
    board[7][c] = { ...LIGHT_BACK[c], faction: 'light', hasMoved: false };
  }
  return board;
}

export function findKing(b: Board, faction: Faction): SquareCoord | null {
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = b[r][c];
      if (p && p.faction === faction && p.type === 'K') {
        return { r, c };
      }
    }
  }
  return null;
}

export function isSquareAttacked(b: Board, tr: number, tc: number, byFaction: Faction): boolean {
  const pawnDir = byFaction === 'light' ? 1 : -1;
  for (const dc of [-1, 1]) {
    const pr = tr + pawnDir;
    const pc = tc + dc;
    if (inBounds(pr, pc)) {
      const p = b[pr][pc];
      if (p && p.faction === byFaction && p.type === 'P') return true;
    }
  }

  const knightOffsets: [number, number][] = [
    [-2, -1], [-2, 1], [-1, -2], [-1, 2],
    [1, -2], [1, 2], [2, -1], [2, 1],
  ];
  for (const [dr, dc] of knightOffsets) {
    const nr = tr + dr;
    const nc = tc + dc;
    if (inBounds(nr, nc)) {
      const p = b[nr][nc];
      if (p && p.faction === byFaction && p.type === 'N') return true;
    }
  }

  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (!dr && !dc) continue;
      const nr = tr + dr;
      const nc = tc + dc;
      if (inBounds(nr, nc)) {
        const p = b[nr][nc];
        if (p && p.faction === byFaction && p.type === 'K') return true;
      }
    }
  }

  const diagDirs: [number, number][] = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  for (const [dr, dc] of diagDirs) {
    let nr = tr + dr;
    let nc = tc + dc;
    while (inBounds(nr, nc)) {
      const p = b[nr][nc];
      if (p) {
        if (p.faction === byFaction && (p.type === 'B' || p.type === 'Q')) return true;
        break;
      }
      nr += dr;
      nc += dc;
    }
  }

  const orthoDirs: [number, number][] = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  for (const [dr, dc] of orthoDirs) {
    let nr = tr + dr;
    let nc = tc + dc;
    while (inBounds(nr, nc)) {
      const p = b[nr][nc];
      if (p) {
        if (p.faction === byFaction && (p.type === 'R' || p.type === 'Q')) return true;
        break;
      }
      nr += dr;
      nc += dc;
    }
  }

  return false;
}

export function isInCheck(b: Board, faction: Faction): boolean {
  const k = findKing(b, faction);
  return k ? isSquareAttacked(b, k.r, k.c, oppositeFaction(faction)) : false;
}

/**
 * Full FIDE-compliant position key for Threefold Repetition:
 * Includes board pieces, active turn, castling availability, and valid en passant square.
 */
export function computePositionKey(b: Board, turn: Faction, ep: SquareCoord | null): string {
  let key = `${turn[0]}:`;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = b[r][c];
      key += p ? (p.faction === 'dark' ? p.type : p.type.toLowerCase()) : '.';
    }
  }

  // Castling rights
  let castleRights = '';
  const lk = b[7][4];
  if (lk && lk.faction === 'light' && lk.type === 'K' && !lk.hasMoved) {
    const lrK = b[7][7];
    const lrQ = b[7][0];
    if (lrK && lrK.faction === 'light' && lrK.type === 'R' && !lrK.hasMoved) castleRights += 'K';
    if (lrQ && lrQ.faction === 'light' && lrQ.type === 'R' && !lrQ.hasMoved) castleRights += 'Q';
  }
  const dk = b[0][4];
  if (dk && dk.faction === 'dark' && dk.type === 'K' && !dk.hasMoved) {
    const drK = b[0][7];
    const drQ = b[0][0];
    if (drK && drK.faction === 'dark' && drK.type === 'R' && !drK.hasMoved) castleRights += 'k';
    if (drQ && drQ.faction === 'dark' && drQ.type === 'R' && !drQ.hasMoved) castleRights += 'q';
  }
  key += `:${castleRights || '-'}`;

  // En passant square only counts toward repetition if an opposing pawn can legally capture it
  let epStr = '-';
  if (ep) {
    const pawnRow = turn === 'light' ? ep.r + 1 : ep.r - 1;
    for (const dc of [-1, 1]) {
      const pc = ep.c + dc;
      if (inBounds(pawnRow, pc)) {
        const p = b[pawnRow][pc];
        if (p && p.faction === turn && p.type === 'P') {
          const testMove: Move = {
            fr: pawnRow,
            fc: pc,
            r: ep.r,
            c: ep.c,
            cap: 'P',
            epCapture: { r: pawnRow, c: ep.c },
          };
          if (!isInCheck(applyMoveOnClone(b, testMove), turn)) {
            epStr = `${ep.r}${ep.c}`;
            break;
          }
        }
      }
    }
  }
  return `${key}:${epStr}`;
}

export function applyMoveOnClone(b: Board, move: Move): Board {
  const nb = cloneBoard(b);
  const mover = nb[move.fr][move.fc];
  if (!mover) return nb;

  if (move.epCapture) {
    nb[move.epCapture.r][move.epCapture.c] = null;
  }
  nb[move.r][move.c] = mover;
  nb[move.fr][move.fc] = null;
  mover.hasMoved = true;

  if (move.castle) {
    const rook = nb[move.castle.fromR][move.castle.fromC];
    nb[move.castle.toR][move.castle.toC] = rook;
    nb[move.castle.fromR][move.castle.fromC] = null;
    if (rook) rook.hasMoved = true;
  }

  if (mover.type === 'P' && (move.r === 0 || move.r === 7)) {
    mover.type = move.promoType || 'Q';
  }

  return nb;
}

export function getNextEnPassant(b: Board, move: Move): SquareCoord | null {
  const mover = b[move.fr][move.fc];
  if (mover && mover.type === 'P' && move.doubleStep) {
    return { r: (move.fr + move.r) / 2, c: move.fc };
  }
  return null;
}

export interface GodContext {
  armed: boolean;
  activeTurn: Faction;
}

/**
 * Generates strict FIDE legal moves, or Sovereign-Warded God Mode Warp moves when armed.
 * Sovereign Ward: prevents unfair Turn-1 instant teleport King-snipes (enemy King can only
 * be warp-captured if already in Check), AND prevents illegal self-check/king-suicide.
 */
export function getLegalMovesForSquare(
  r: number,
  c: number,
  b: Board,
  ep: SquareCoord | null,
  godCtx?: GodContext
): Move[] {
  const p = b[r][c];
  if (!p) return [];
  const enemy = oppositeFaction(p.faction);

  if (godCtx && godCtx.armed && p.faction === godCtx.activeTurn) {
    const enemyInCheck = isInCheck(b, enemy);
    const godMoves: Move[] = [];
    for (let nr = 0; nr < 8; nr++) {
      for (let nc = 0; nc < 8; nc++) {
        if (nr === r && nc === c) continue;
        const target = b[nr][nc];
        if (target && target.faction === p.faction) continue;
        // Sovereign Ward: cannot teleport-snipe an unchecked King directly
        if (target && target.type === 'K' && !enemyInCheck) continue;

        const m: Move = {
          fr: r,
          fc: c,
          r: nr,
          c: nc,
          cap: target ? target.type : null,
          godBend: true,
        };
        // Capturing a checked King ends the game immediately (Ascended Annihilation)
        if (target && target.type === 'K') {
          godMoves.push(m);
        } else {
          const nb = applyMoveOnClone(b, m);
          if (!isInCheck(nb, p.faction)) {
            godMoves.push(m);
          }
        }
      }
    }
    return godMoves;
  }

  const pseudo: Move[] = [];
  const slide = (dirs: [number, number][]) => {
    for (const [dr, dc] of dirs) {
      let nr = r + dr;
      let nc = c + dc;
      while (inBounds(nr, nc)) {
        const occ = b[nr][nc];
        if (!occ) {
          pseudo.push({ fr: r, fc: c, r: nr, c: nc });
        } else {
          if (occ.faction === enemy) {
            pseudo.push({ fr: r, fc: c, r: nr, c: nc, cap: occ.type });
          }
          break;
        }
        nr += dr;
        nc += dc;
      }
    }
  };

  if (p.type === 'P') {
    const dir = p.faction === 'light' ? -1 : 1;
    const startRow = p.faction === 'light' ? 6 : 1;
    const oneStepR = r + dir;
    if (inBounds(oneStepR, c) && !b[oneStepR][c]) {
      pseudo.push({ fr: r, fc: c, r: oneStepR, c });
      const twoStepR = r + dir * 2;
      if (r === startRow && inBounds(twoStepR, c) && !b[twoStepR][c]) {
        pseudo.push({ fr: r, fc: c, r: twoStepR, c, doubleStep: true });
      }
    }
    for (const dc of [-1, 1]) {
      const nr = r + dir;
      const nc = c + dc;
      if (!inBounds(nr, nc)) continue;
      const target = b[nr][nc];
      if (target && target.faction === enemy) {
        pseudo.push({ fr: r, fc: c, r: nr, c: nc, cap: target.type });
      } else if (ep && ep.r === nr && ep.c === nc) {
        // Verify opposing pawn sits adjacent on rank r
        const epPawn = b[r][nc];
        if (epPawn && epPawn.faction === enemy && epPawn.type === 'P') {
          pseudo.push({ fr: r, fc: c, r: nr, c: nc, cap: 'P', epCapture: { r, c: nc } });
        }
      }
    }
  } else if (p.type === 'N') {
    const knightOffsets: [number, number][] = [
      [-2, -1], [-2, 1], [-1, -2], [-1, 2],
      [1, -2], [1, 2], [2, -1], [2, 1],
    ];
    for (const [dr, dc] of knightOffsets) {
      const nr = r + dr;
      const nc = c + dc;
      if (inBounds(nr, nc)) {
        const target = b[nr][nc];
        if (!target || target.faction === enemy) {
          pseudo.push({ fr: r, fc: c, r: nr, c: nc, cap: target ? target.type : null });
        }
      }
    }
  } else if (p.type === 'B') {
    slide([[-1, -1], [-1, 1], [1, -1], [1, 1]]);
  } else if (p.type === 'R') {
    slide([[-1, 0], [1, 0], [0, -1], [0, 1]]);
  } else if (p.type === 'Q') {
    slide([[-1, -1], [-1, 1], [1, -1], [1, 1], [-1, 0], [1, 0], [0, -1], [0, 1]]);
  } else if (p.type === 'K') {
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (!dr && !dc) continue;
        const nr = r + dr;
        const nc = c + dc;
        if (inBounds(nr, nc)) {
          const target = b[nr][nc];
          if (!target || target.faction === enemy) {
            pseudo.push({ fr: r, fc: c, r: nr, c: nc, cap: target ? target.type : null });
          }
        }
      }
    }

    // Castling
    if (!p.hasMoved && !isInCheck(b, p.faction)) {
      const row = p.faction === 'light' ? 7 : 0;
      if (r === row && c === 4) {
        const kRook = b[row][7];
        if (
          kRook && kRook.faction === p.faction && kRook.type === 'R' && !kRook.hasMoved &&
          !b[row][5] && !b[row][6] &&
          !isSquareAttacked(b, row, 5, enemy) && !isSquareAttacked(b, row, 6, enemy)
        ) {
          pseudo.push({
            fr: r,
            fc: c,
            r: row,
            c: 6,
            castle: { fromR: row, fromC: 7, toR: row, toC: 5 },
          });
        }
        const qRook = b[row][0];
        if (
          qRook && qRook.faction === p.faction && qRook.type === 'R' && !qRook.hasMoved &&
          !b[row][1] && !b[row][2] && !b[row][3] &&
          !isSquareAttacked(b, row, 3, enemy) && !isSquareAttacked(b, row, 2, enemy)
        ) {
          pseudo.push({
            fr: r,
            fc: c,
            r: row,
            c: 2,
            castle: { fromR: row, fromC: 0, toR: row, toC: 3 },
          });
        }
      }
    }
  }

  return pseudo.filter((m) => !isInCheck(applyMoveOnClone(b, m), p.faction));
}

/**
 * Generates all legal moves for a faction (optionally expanding Queen & Knight promotions for AI search).
 */
export function generateAllLegalMoves(
  b: Board,
  faction: Faction,
  ep: SquareCoord | null,
  expandPromotions = false
): Move[] {
  const all: Move[] = [];
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = b[r][c];
      if (!p || p.faction !== faction) continue;
      const moves = getLegalMovesForSquare(r, c, b, ep);
      for (const m of moves) {
        const isPromo = p.type === 'P' && (m.r === 0 || m.r === 7);
        if (expandPromotions && isPromo) {
          const promoTypes: PieceType[] = ['Q', 'N'];
          for (const pt of promoTypes) {
            const pm: Move = { ...m, promoType: pt };
            pm.order = (pm.cap ? PIECE_VALUES[pm.cap] * 10 : 0) + (pt === 'Q' ? 8500 : 3000);
            all.push(pm);
          }
        } else {
          let score = 0;
          if (m.cap) score += PIECE_VALUES[m.cap] * 10 - PIECE_VALUES[p.type] + 1000;
          if (isPromo) score += 8500;
          if (m.castle) score += 450;
          m.order = score;
          all.push(m);
        }
      }
    }
  }
  all.sort((a, bMove) => (bMove.order || 0) - (a.order || 0));
  return all;
}

/**
 * Fixed FIDE check: passes `ep` so en passant check-evasions or stalemate-escapes are never missed!
 */
export function hasAnyLegalMoves(faction: Faction, b: Board, ep: SquareCoord | null): boolean {
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = b[r][c];
      if (p && p.faction === faction && getLegalMovesForSquare(r, c, b, ep).length > 0) {
        return true;
      }
    }
  }
  return false;
}

/**
 * FIDE Insufficient Material Draw Detection:
 * K vs K, K+B vs K, K+N vs K, and K+B vs K+B on same-colored squares.
 */
export function isInsufficientMaterial(b: Board): boolean {
  const minors: { type: PieceType; faction: Faction; color: number }[] = [];
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = b[r][c];
      if (!p || p.type === 'K') continue;
      if (p.type === 'P' || p.type === 'R' || p.type === 'Q') return false;
      minors.push({ type: p.type, faction: p.faction, color: (r + c) % 2 });
    }
  }
  if (minors.length <= 1) return true;
  if (
    minors.length === 2 &&
    minors[0].type === 'B' &&
    minors[1].type === 'B' &&
    minors[0].faction !== minors[1].faction &&
    minors[0].color === minors[1].color
  ) {
    return true;
  }
  return false;
}

/**
 * Computes material advantage in standard chess points (positive = Light ahead, negative = Dark ahead).
 */
export function getMaterialBalance(b: Board): number {
  let score = 0;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = b[r][c];
      if (!p) continue;
      const val = MATERIAL_DISPLAY_VALUES[p.type];
      score += p.faction === 'light' ? val : -val;
    }
  }
  return score;
}

/**
 * Standard Algebraic Notation (SAN) generator for move history.
 */
export function formatSAN(
  boardBefore: Board,
  boardAfter: Board,
  move: Move,
  epBefore: SquareCoord | null,
  epAfter: SquareCoord | null,
  promotedTo?: PieceType
): string {
  const mover = boardBefore[move.fr][move.fc];
  if (!mover) return `${squareName(move.fr, move.fc)}-${squareName(move.r, move.c)}`;

  const enemy = oppositeFaction(mover.faction);
  const enemyKingAlive = !!findKing(boardAfter, enemy);
  const enemyInCheck = enemyKingAlive && isInCheck(boardAfter, enemy);
  const enemyHasMoves = enemyKingAlive && hasAnyLegalMoves(enemy, boardAfter, epAfter);

  const suffix = !enemyKingAlive
    ? '!!'
    : enemyInCheck && !enemyHasMoves
      ? '#'
      : enemyInCheck
        ? '+'
        : '';

  if (move.castle) {
    const base = move.c === 6 ? 'O-O' : 'O-O-O';
    return `${base}${suffix}`;
  }

  const dest = squareName(move.r, move.c);
  const isCapture = !!move.cap || !!move.epCapture;

  if (move.godBend) {
    const sym = mover.type === 'P' ? '' : mover.type;
    return `∞${sym}${isCapture ? 'x' : '→'}${dest}${promotedTo ? `=${promotedTo}` : ''}${suffix}`;
  }

  if (mover.type === 'P') {
    const prefix = isCapture ? `${FILES[move.fc]}x` : '';
    const promo = promotedTo ? `=${promotedTo}` : '';
    return `${prefix}${dest}${promo}${suffix}`;
  }

  // Disambiguation if another identical friendly piece can also move to (move.r, move.c)
  let disambig = '';
  const ambiguous: SquareCoord[] = [];
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (r === move.fr && c === move.fc) continue;
      const other = boardBefore[r][c];
      if (other && other.faction === mover.faction && other.type === mover.type) {
        const otherMoves = getLegalMovesForSquare(r, c, boardBefore, epBefore);
        if (otherMoves.some((m) => m.r === move.r && m.c === move.c)) {
          ambiguous.push({ r, c });
        }
      }
    }
  }
  if (ambiguous.length > 0) {
    const sameFile = ambiguous.some((sq) => sq.c === move.fc);
    const sameRank = ambiguous.some((sq) => sq.r === move.fr);
    if (!sameFile) disambig = FILES[move.fc];
    else if (!sameRank) disambig = String(8 - move.fr);
    else disambig = squareName(move.fr, move.fc);
  }

  return `${mover.type}${disambig}${isCapture ? 'x' : ''}${dest}${suffix}`;
}
