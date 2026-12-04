export type Faction = 'light' | 'dark';
export type PieceType = 'K' | 'Q' | 'R' | 'B' | 'N' | 'P';
export type PolarityEye = 'BALANCED' | 'LIGHT' | 'VOID' | 'CHAOS' | 'TRUTH' | 'MIRROR' | 'OMEGA';
export type AISkillMode = 'adaptive' | 'rookie' | 'warrior' | 'master';
export type TagMode = 'role' | 'name' | 'off';
export type CamMode = '3d' | 'iso' | 'top';
export type ActivePage = 'arena' | 'studio' | 'review';

export interface PieceTemplate {
  id: string;
  type: PieceType;
  name: string;
  power: string;
}

export interface Piece extends PieceTemplate {
  faction: Faction;
  hasMoved: boolean;
}

export type Board = (Piece | null)[][];

export interface SquareCoord {
  r: number;
  c: number;
}

export interface CastleInfo {
  fromR: number;
  fromC: number;
  toR: number;
  toC: number;
}

export interface Move {
  fr: number;
  fc: number;
  r: number;
  c: number;
  cap?: PieceType | null;
  doubleStep?: boolean;
  epCapture?: SquareCoord;
  castle?: CastleInfo;
  promoType?: PieceType;
  godBend?: boolean;
  order?: number;
}

export interface DiceRollPayload {
  rollUuid: string;
  d1: number;
  d2: number;
  eye: Exclude<PolarityEye, 'BALANCED'>;
  tens: number; // 0, 10, 20, ..., 90 (0 represents 00 Infinity)
  c1: number;
  c2: number;
  roller: Faction;
}

export interface MoveRecord {
  moveNumber: number;
  faction: Faction;
  san: string;
  pieceName: string;
  pieceType: PieceType;
  capturedName?: string;
  capturedType?: PieceType;
  godBend?: boolean;
}

export interface LogEntry {
  id: string;
  time: string;
  text: string;
  tone: 'light' | 'dark' | 'gold' | 'muted';
}

export interface GameSnapshot {
  board: Board;
  turn: Faction;
  enPassant: SquareCoord | null;
  lastMove: { fr: number; fc: number; tr: number; tc: number } | null;
  lastMovedPieceType: Record<Faction, PieceType | null>;
  halfMoveClock: number;
  movesCount: number;
  godRollsCount: number;
  positionHistory: Record<string, number>;
  riftCharge: Record<Faction, number>;
  godCharges: Record<Faction, number>;
  commitment: Record<Faction, number>;
  activePolarity: PolarityEye;
  lastDuel: { act: number; fate: number };
  capturedLight: Piece[];
  capturedDark: Piece[];
  moveHistory: MoveRecord[];
  turnRollLocked: boolean;
}

export interface PlayerProfile {
  elo: number;
  wins: number;
  losses: number;
  draws: number;
}
