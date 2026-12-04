import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Dices,
  Eye,
  FlipVertical2,
  Maximize2,
  Minimize2,
  Palette,
  Play,
  Radio,
  RotateCcw,
  Sparkles,
  Swords,
  Undo2,
} from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { findBestMove } from '../game/chessAI';
import {
  applyMoveOnClone,
  cloneBoard,
  computePositionKey,
  createInitialBoard,
  FILES,
  findKing,
  formatSAN,
  getLegalMovesForSquare,
  getMaterialBalance,
  getNextEnPassant,
  hasAnyLegalMoves,
  isInCheck,
  isInsufficientMaterial,
  oppositeFaction,
  squareName,
} from '../game/chessEngine';
import {
  ArenaCustomization,
  BOARD_THEMES,
  buildCustomPieceSVG,
  GALAXY_NEBULA_IMAGE,
  getFactionPalette,
  loadCustomization,
  saveCustomization,
} from '../game/customization';
import {
  cryptoRand,
  DICE_SLOT_NAMES,
  DiceResolutionResult,
  EYES,
  generateDigitalRoll,
  makeUUID,
  parseQuickRollInput,
  resolveDiceRoll,
} from '../game/diceEngine';
import {
  DARK_PROMO,
  LIGHT_PROMO,
  MATERIAL_DISPLAY_VALUES,
  POLARITY_RULES,
  ROLE_NAMES,
} from '../game/roster';
import { ArenaCustomizer } from './ArenaCustomizer';
import { InteractiveDiceTray } from './InteractiveDiceTray';
import {
  AISkillMode,
  Board,
  CamMode,
  DiceRollPayload,
  Faction,
  GameSnapshot,
  LogEntry,
  Move,
  MoveRecord,
  Piece,
  PieceTemplate,
  PieceType,
  PlayerProfile,
  PolarityEye,
  SquareCoord,
  TagMode,
} from '../game/types';

interface ChessArenaProps {
  isActive: boolean;
  resetSignal: number;
  diceAffectsMusic: boolean;
  onOpenRadio: () => void;
}

interface VfxRing {
  x: number;
  y: number;
  r: number;
  alpha: number;
  color: string;
}

interface VfxParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  decay: number;
  size: number;
  color: string;
}

interface VfxBeam {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  alpha: number;
  color: string;
}

interface FloatingCallout {
  id: string;
  x: number;
  y: number;
  text: string;
  color: string;
}

interface ClashState {
  attacker: Piece;
  defender: Piece;
  title: string;
  sub: string;
}

interface PendingPromotion {
  r: number;
  c: number;
  faction: Faction;
  usedGodBend: boolean;
  boardBefore: Board;
  move: Move;
  epBefore: SquareCoord | null;
  vx: number;
  vy: number;
}

const CAM_PRESETS: Record<CamMode, { rx: number; rz: number }> = {
  '3d': { rx: 40, rz: 0 },
  iso: { rx: 46, rz: -24 },
  top: { rx: 0, rz: 0 },
};

const STORAGE_PLAYERS_KEY = 'wolf_citadel_players_v5';
const STORAGE_AI_LVL_KEY = 'wolf_citadel_ai_level_v5';

function loadPlayers(): Record<string, PlayerProfile> {
  try {
    const raw = localStorage.getItem(STORAGE_PLAYERS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function getProfileElo(map: Record<string, PlayerProfile>, name: string): number {
  const key = (name || 'Guest').trim().toLowerCase();
  return map[key]?.elo ?? 1200;
}

function sortCaptured(pieces: Piece[]): Piece[] {
  return [...pieces].sort(
    (a, b) => MATERIAL_DISPLAY_VALUES[b.type] - MATERIAL_DISPLAY_VALUES[a.type]
  );
}

export function ChessArena({ isActive, resetSignal, diceAffectsMusic, onOpenRadio }: ChessArenaProps) {
  // Core chess state
  const [board, setBoard] = useState<Board>(() => createInitialBoard());
  const [turn, setTurn] = useState<Faction>('light');
  const [selected, setSelected] = useState<SquareCoord | null>(null);
  const [cursor, setCursor] = useState<SquareCoord>({ r: 6, c: 4 });
  const [enPassant, setEnPassant] = useState<SquareCoord | null>(null);
  const [lastMove, setLastMove] = useState<{ fr: number; fc: number; tr: number; tc: number } | null>(null);
  const [arrivedSq, setArrivedSq] = useState<SquareCoord | null>(null);
  const [hiddenSq, setHiddenSq] = useState<SquareCoord | null>(null);
  const [halfMoveClock, setHalfMoveClock] = useState(0);
  const [movesCount, setMovesCount] = useState(0);
  const [godRollsCount, setGodRollsCount] = useState(0);
  const [positionHistory, setPositionHistory] = useState<Record<string, number>>(() => {
    const init = createInitialBoard();
    return { [computePositionKey(init, 'light', null)]: 1 };
  });
  const [lastMovedPieceType, setLastMovedPieceType] = useState<Record<Faction, PieceType | null>>({
    light: null,
    dark: null,
  });

  // Per-faction 6-Dice & God Mode state (fixes cross-turn leak!)
  const [riftCharge, setRiftCharge] = useState<Record<Faction, number>>({ light: 0, dark: 0 });
  const [godCharges, setGodCharges] = useState<Record<Faction, number>>({ light: 0, dark: 0 });
  const [commitment, setCommitment] = useState<Record<Faction, number>>({ light: 0, dark: 0 });
  const [godBendArmed, setGodBendArmed] = useState(false);
  const [turnRollLocked, setTurnRollLocked] = useState(false);
  const [activePolarity, setActivePolarity] = useState<PolarityEye>('BALANCED');
  const [lastDuel, setLastDuel] = useState({ act: 10, fate: 10 });
  const [diceDisplay, setDiceDisplay] = useState<string[]>(['--', '--', '--', '--', '--', '--']);
  const [diceCritFlags, setDiceCritFlags] = useState<boolean[]>([false, false, false, false, false, false]);
  const [rollingSlots, setRollingSlots] = useState<boolean[]>([false, false, false, false, false, false]);
  const [isDiceRolling, setIsDiceRolling] = useState(false);
  const [lastRollPayload, setLastRollPayload] = useState<DiceRollPayload | null>(null);
  const [lastRollResult, setLastRollResult] = useState<DiceResolutionResult | null>(null);
  const [fateSparks, setFateSparks] = useState<Record<Faction, number>>({ light: 2, dark: 2 });
  const [boardDicePulse, setBoardDicePulse] = useState(false);
  const [oracleHint, setOracleHint] = useState<{ fr: number; fc: number; r: number; c: number } | null>(null);

  // Piece & Galaxy Board Customization (persisted)
  const [custom, setCustom] = useState<ArenaCustomization>(() => loadCustomization());
  const [customizerOpen, setCustomizerOpen] = useState(false);

  // Captured, history, and undo stack
  const [capturedLight, setCapturedLight] = useState<Piece[]>([]);
  const [capturedDark, setCapturedDark] = useState<Piece[]>([]);
  const [moveHistory, setMoveHistory] = useState<MoveRecord[]>([]);
  const [undoStack, setUndoStack] = useState<GameSnapshot[]>([]);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [rightTab, setRightTab] = useState<'moves' | 'log'>('moves');

  // Mode toggles & UI controls
  const [vsDarkAI, setVsDarkAI] = useState(true);
  const [aiSkillMode, setAiSkillMode] = useState<AISkillMode>('adaptive');
  const [adaptiveLevel, setAdaptiveLevel] = useState<1 | 2 | 3>(() => {
    const saved = Number(localStorage.getItem(STORAGE_AI_LVL_KEY) || '2');
    return saved === 1 || saved === 2 || saved === 3 ? saved : 2;
  });
  const [tacticalDiceRules, setTacticalDiceRules] = useState(true);
  const [physicalDiceMode, setPhysicalDiceMode] = useState(false);
  const [physDrawerOpen, setPhysDrawerOpen] = useState(false);
  const [physVals, setPhysVals] = useState<(number | string | null)[]>([null, null, null, null, null, null]);
  const [activePhysSlot, setActivePhysSlot] = useState(0);
  const [quickRollText, setQuickRollText] = useState('');

  const [clashFullMode, setClashFullMode] = useState(true);
  const [equalizerOn, setEqualizerOn] = useState(true);
  const [tagMode, setTagMode] = useState<TagMode>('role');
  const [camMode, setCamMode] = useState<CamMode>('3d');
  const [boardFlipped, setBoardFlipped] = useState(false);
  const [theaterMode, setTheaterMode] = useState(false);

  // Players & ELO
  const [playerLightName, setPlayerLightName] = useState('Anandaji');
  const [playerDarkName, setPlayerDarkName] = useState('Puppeteer AI');
  const [playersMap, setPlayersMap] = useState<Record<string, PlayerProfile>>(loadPlayers);

  // Modals, animations & Inspector
  const [inspected, setInspected] = useState<Piece | null>(() => createInitialBoard()[7][4]);
  const [pendingPromo, setPendingPromo] = useState<PendingPromotion | null>(null);
  const [endState, setEndState] = useState<{ title: string; sub: string } | null>(null);
  const [clashBanner, setClashBanner] = useState<ClashState | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);
  const [arenaShake, setArenaShake] = useState(false);
  const [callouts, setCallouts] = useState<FloatingCallout[]>([]);
  const [aiThinking, setAiThinking] = useState(false);

  // Refs for VFX canvas, Starfield canvas & session cancellation
  const arenaWrapRef = useRef<HTMLDivElement | null>(null);
  const vfxCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const starfieldCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const starWarpBoostRef = useRef(0);
  const particlesRef = useRef<VfxParticle[]>([]);
  const ringsRef = useRef<VfxRing[]>([]);
  const beamsRef = useRef<VfxBeam[]>([]);
  const sessionRef = useRef(0);
  const aiTimerRef = useRef<number | null>(null);
  const clashTimerRef = useRef<number | null>(null);
  const diceTimersRef = useRef<number[]>([]);

  const pushLog = useCallback((text: string, tone: LogEntry['tone'] = 'muted') => {
    const entry: LogEntry = {
      id: makeUUID(),
      time: new Date().toLocaleTimeString([], { hour12: false }),
      text,
      tone,
    };
    setLogs((prev) => [entry, ...prev].slice(0, 60));
  }, []);

  // Derived values
  const lightElo = getProfileElo(playersMap, playerLightName);
  const darkElo = getProfileElo(playersMap, playerDarkName);
  const eloGap = Math.abs(lightElo - darkElo);
  const equalizerBonusFor = (fac: Faction) => {
    if (!equalizerOn || eloGap < 40) return 0;
    const underdog = lightElo < darkElo ? 'light' : 'dark';
    return fac === underdog ? Math.min(4, Math.floor(eloGap / 60)) : 0;
  };

  const effectiveAiLevel: 1 | 2 | 3 =
    aiSkillMode === 'adaptive'
      ? adaptiveLevel
      : aiSkillMode === 'rookie'
        ? 1
        : aiSkillMode === 'warrior'
          ? 2
          : 3;

  const activeGodAvailable = tacticalDiceRules && godCharges[turn] > 0;
  const legalMoves = useMemo(() => {
    if (!selected || endState || pendingPromo) return [];
    const piece = board[selected.r][selected.c];
    if (!piece || piece.faction !== turn) return [];
    return getLegalMovesForSquare(selected.r, selected.c, board, enPassant, {
      armed: activeGodAvailable && godBendArmed,
      activeTurn: turn,
    });
  }, [selected, board, enPassant, activeGodAvailable, godBendArmed, turn, endState, pendingPromo]);

  const lightKingCheck = useMemo(
    () => (isInCheck(board, 'light') ? findKing(board, 'light') : null),
    [board]
  );
  const darkKingCheck = useMemo(
    () => (isInCheck(board, 'dark') ? findKing(board, 'dark') : null),
    [board]
  );
  const materialBalance = useMemo(() => getMaterialBalance(board), [board]);

  // Camera & Custom Piece Palette CSS variable sync
  useEffect(() => {
    const preset = CAM_PRESETS[camMode];
    document.documentElement.style.setProperty('--cam-rx', `${preset.rx}deg`);
    document.documentElement.style.setProperty('--cam-rz', `${preset.rz + (boardFlipped ? 180 : 0)}deg`);
  }, [camMode, boardFlipped]);

  useEffect(() => {
    saveCustomization(custom);
    const lPal = getFactionPalette('light', custom);
    const dPal = getFactionPalette('dark', custom);
    const root = document.documentElement.style;
    root.setProperty('--custom-light-primary', lPal.primary);
    root.setProperty('--custom-light-base', lPal.baseBg);
    root.setProperty('--custom-light-badge', lPal.badgeText);
    root.setProperty('--custom-dark-primary', dPal.primary);
    root.setProperty('--custom-dark-base', dPal.baseBg);
    root.setProperty('--custom-dark-badge', dPal.badgeText);
  }, [custom]);

  useEffect(() => {
    document.body.classList.toggle('theater-mode', theaterMode);
    return () => document.body.classList.remove('theater-mode');
  }, [theaterMode]);

  const isCosmicTheme = useMemo(
    () => BOARD_THEMES.find((t) => t.id === custom.boardTheme)?.isCosmic ?? true,
    [custom.boardTheme]
  );

  // Animated Deep-Space Starfield & Shooting Stars Canvas for Galaxy Board Themes
  useEffect(() => {
    const canvas = starfieldCanvasRef.current;
    const wrap = arenaWrapRef.current;
    if (!canvas || !wrap || !isCosmicTheme) return;

    const resize = () => {
      const r = wrap.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) {
        canvas.width = r.width;
        canvas.height = r.height;
      }
    };
    resize();
    window.addEventListener('resize', resize);

    const starCount = custom.galaxyIntensity === 'calm' ? 95 : custom.galaxyIntensity === 'vivid' ? 165 : 230;
    const baseSpeed = custom.galaxyIntensity === 'calm' ? 0.14 : custom.galaxyIntensity === 'vivid' ? 0.34 : 0.72;
    const palette =
      custom.boardTheme === 'supernova'
        ? ['#fff4d6', '#fcd34d', '#fb923c', '#f9a8d4']
        : custom.boardTheme === 'deep_cosmos'
          ? ['#e0f2fe', '#7dd3fc', '#38bdf8', '#a5f3fc']
          : ['#ffffff', '#dbeafe', '#c4b5fd', '#fde68a', '#93c5fd'];

    const stars = Array.from({ length: starCount }, () => ({
      x: Math.random() * Math.max(400, canvas.width),
      y: Math.random() * Math.max(400, canvas.height),
      r: 0.55 + Math.random() * 1.65,
      phase: Math.random() * Math.PI * 2,
      twinkle: 0.015 + Math.random() * 0.035,
      vx: (Math.random() - 0.5) * baseSpeed,
      vy: 0.08 + Math.random() * baseSpeed,
      color: palette[Math.floor(Math.random() * palette.length)],
    }));

    const shooters: { x: number; y: number; vx: number; vy: number; life: number; color: string }[] = [];
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;

    const draw = () => {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        const w = canvas.width;
        const h = canvas.height;
        const cx = w / 2;
        const cy = h / 2;
        const boost = starWarpBoostRef.current;
        if (boost > 0.01) starWarpBoostRef.current *= 0.94;

        // Soft ambient nebula halo behind the 3D chessboard
        const halo = ctx.createRadialGradient(cx, cy, 30, cx, cy, Math.max(w, h) * 0.58);
        if (custom.boardTheme === 'supernova') {
          halo.addColorStop(0, 'rgba(235, 165, 70, 0.16)');
          halo.addColorStop(0.5, 'rgba(128, 38, 68, 0.11)');
          halo.addColorStop(1, 'rgba(5, 4, 10, 0)');
        } else if (custom.boardTheme === 'deep_cosmos') {
          halo.addColorStop(0, 'rgba(56, 189, 248, 0.16)');
          halo.addColorStop(0.5, 'rgba(20, 62, 118, 0.12)');
          halo.addColorStop(1, 'rgba(3, 8, 20, 0)');
        } else {
          halo.addColorStop(0, 'rgba(130, 110, 235, 0.16)');
          halo.addColorStop(0.45, 'rgba(52, 92, 182, 0.12)');
          halo.addColorStop(1, 'rgba(4, 6, 16, 0)');
        }
        ctx.fillStyle = halo;
        ctx.fillRect(0, 0, w, h);

        // Render twinkling drifting stars
        for (const s of stars) {
          if (!reducedMotion) {
            s.phase += s.twinkle;
            const speedMul = 1 + boost * 4.5;
            s.x += s.vx * speedMul;
            s.y += s.vy * speedMul;
            if (s.x < 0) s.x = w;
            if (s.x > w) s.x = 0;
            if (s.y > h) {
              s.y = 0;
              s.x = Math.random() * w;
            }
          }
          const alpha = 0.32 + 0.68 * (0.5 + 0.5 * Math.sin(s.phase));
          ctx.globalAlpha = alpha;
          ctx.fillStyle = s.color;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx.fill();

          if (boost > 0.25 && !reducedMotion) {
            ctx.strokeStyle = s.color;
            ctx.lineWidth = s.r * 0.9;
            ctx.globalAlpha = alpha * 0.55;
            ctx.beginPath();
            ctx.moveTo(s.x, s.y);
            ctx.lineTo(s.x - s.vx * boost * 14, s.y - s.vy * boost * 14);
            ctx.stroke();
          }
        }

        // Occasional shooting stars (more frequent on vivid/warp or during dice bursts)
        const shootChance =
          custom.galaxyIntensity === 'calm' ? 0.004 : custom.galaxyIntensity === 'vivid' ? 0.011 : 0.025;
        if (!reducedMotion && Math.random() < shootChance + boost * 0.04) {
          shooters.push({
            x: Math.random() * w,
            y: Math.random() * h * 0.45,
            vx: 5 + Math.random() * 6,
            vy: 2.5 + Math.random() * 4,
            life: 1,
            color: palette[Math.floor(Math.random() * palette.length)],
          });
        }

        for (let i = shooters.length - 1; i >= 0; i--) {
          const sh = shooters[i];
          sh.x += sh.vx;
          sh.y += sh.vy;
          sh.life -= 0.032;
          if (sh.life <= 0) {
            shooters.splice(i, 1);
            continue;
          }
          const grad = ctx.createLinearGradient(sh.x, sh.y, sh.x - sh.vx * 6, sh.y - sh.vy * 6);
          grad.addColorStop(0, sh.color);
          grad.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.globalAlpha = sh.life;
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(sh.x, sh.y);
          ctx.lineTo(sh.x - sh.vx * 6, sh.y - sh.vy * 6);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }
      if (!reducedMotion) {
        rafId = requestAnimationFrame(draw);
      }
    };
    draw();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [custom.boardTheme, custom.galaxyIntensity, isCosmicTheme, theaterMode]);

  // VFX Animation Loop
  useEffect(() => {
    const canvas = vfxCanvasRef.current;
    const wrap = arenaWrapRef.current;
    if (!canvas || !wrap) return;

    const resize = () => {
      const r = wrap.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) {
        canvas.width = r.width;
        canvas.height = r.height;
      }
    };
    resize();
    window.addEventListener('resize', resize);

    let rafId = 0;
    const renderVfx = () => {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        beamsRef.current = beamsRef.current.filter((bm) => {
          bm.alpha -= 0.045;
          if (bm.alpha <= 0) return false;
          ctx.beginPath();
          ctx.moveTo(bm.x1, bm.y1);
          ctx.lineTo(bm.x2, bm.y2);
          ctx.strokeStyle = bm.color;
          ctx.globalAlpha = bm.alpha;
          ctx.lineWidth = 4 * bm.alpha;
          ctx.stroke();
          return true;
        });

        ringsRef.current = ringsRef.current.filter((rg) => {
          rg.r += 4.2;
          rg.alpha -= 0.032;
          if (rg.alpha <= 0) return false;
          ctx.beginPath();
          ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2);
          ctx.strokeStyle = rg.color;
          ctx.globalAlpha = rg.alpha;
          ctx.lineWidth = 2.6;
          ctx.stroke();
          return true;
        });

        particlesRef.current = particlesRef.current.filter((pt) => {
          pt.x += pt.vx;
          pt.y += pt.vy;
          pt.vx *= 0.96;
          pt.vy *= 0.96;
          pt.life -= pt.decay;
          if (pt.life <= 0) return false;
          ctx.fillStyle = pt.color;
          ctx.globalAlpha = pt.life;
          ctx.fillRect(pt.x, pt.y, pt.size, pt.size);
          return true;
        });

        ctx.globalAlpha = 1;
      }
      rafId = requestAnimationFrame(renderVfx);
    };
    rafId = requestAnimationFrame(renderVfx);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [theaterMode]);

  const spawnShockwave = useCallback((x: number, y: number, color: string, count = 20) => {
    ringsRef.current.push({ x, y, r: 8, alpha: 1, color });
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const s = 1.8 + Math.random() * 4.8;
      particlesRef.current.push({
        x,
        y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s,
        life: 1,
        decay: 0.024,
        size: 2.8,
        color,
      });
    }
  }, []);

  const fireLoreVFX = useCallback(
    (piece: Piece, vx: number, vy: number, isGod: boolean) => {
      const col = isGod ? '#ebc570' : piece.faction === 'light' ? '#9ab574' : '#e07272';
      if (piece.id === 'hellscream' || piece.id === 'saberwolf') {
        for (let i = 0; i < 3; i++) {
          window.setTimeout(() => {
            ringsRef.current.push({ x: vx, y: vy, r: 10 + i * 14, alpha: 1, color: col });
          }, i * 70);
        }
      } else if (piece.id === 'dragon_wisp' || piece.id === 'boomer') {
        spawnShockwave(vx, vy, '#ebc570', 40);
      } else if (piece.id === 'glitch' || piece.id === 'toymaker') {
        for (let i = 0; i < 24; i++) {
          particlesRef.current.push({
            x: vx,
            y: vy,
            vx: (Math.random() - 0.5) * 9,
            vy: (Math.random() - 0.5) * 9,
            life: 1,
            decay: 0.03,
            size: 5,
            color: '#d4a64a',
          });
        }
      } else {
        spawnShockwave(vx, vy, col, 30);
      }
    },
    [spawnShockwave]
  );

  const spawnCallout = useCallback((x: number, y: number, text: string, color: string) => {
    const id = makeUUID();
    setCallouts((prev) => [...prev, { id, x, y, text, color }]);
    window.setTimeout(() => {
      setCallouts((prev) => prev.filter((c) => c.id !== id));
    }, 1100);
  }, []);

  const getSquareCenter = useCallback((r: number, c: number) => {
    const wrap = arenaWrapRef.current;
    if (!wrap) return { x: 240, y: 240 };
    const ar = wrap.getBoundingClientRect();
    const sqEl = wrap.querySelector(`.sq[data-r="${r}"][data-c="${c}"]`);
    if (!sqEl) return { x: ar.width * ((c + 0.5) / 8), y: ar.height * ((r + 0.5) / 8) };
    const sr = sqEl.getBoundingClientRect();
    return { x: sr.left + sr.width / 2 - ar.left, y: sr.top + sr.height / 2 - ar.top };
  }, []);

  const clearDiceTimers = useCallback(() => {
    diceTimersRef.current.forEach((id) => clearTimeout(id));
    diceTimersRef.current = [];
    setRollingSlots([false, false, false, false, false, false]);
    setIsDiceRolling(false);
  }, []);

  const cancelAsyncWork = useCallback(() => {
    sessionRef.current++;
    if (aiTimerRef.current !== null) {
      clearTimeout(aiTimerRef.current);
      aiTimerRef.current = null;
    }
    if (clashTimerRef.current !== null) {
      clearTimeout(clashTimerRef.current);
      clashTimerRef.current = null;
    }
    clearDiceTimers();
    setClashBanner(null);
    setIsAnimating(false);
    setAiThinking(false);
    setHiddenSq(null);
  }, [clearDiceTimers]);

  const resetGame = useCallback(() => {
    cancelAsyncWork();
    const freshBoard = createInitialBoard();
    const initKey = computePositionKey(freshBoard, 'light', null);
    const startUnderdogRift =
      equalizerOn && eloGap >= 40 ? Math.min(40, Math.floor(eloGap / 4)) : 0;
    const initRift: Record<Faction, number> = {
      light: lightElo < darkElo ? startUnderdogRift : 0,
      dark: darkElo < lightElo ? startUnderdogRift : 0,
    };

    setBoard(freshBoard);
    setTurn('light');
    setSelected(null);
    setEnPassant(null);
    setLastMove(null);
    setArrivedSq(null);
    setHalfMoveClock(0);
    setMovesCount(0);
    setGodRollsCount(0);
    setPositionHistory({ [initKey]: 1 });
    setLastMovedPieceType({ light: null, dark: null });
    setRiftCharge(initRift);
    setGodCharges({ light: 0, dark: 0 });
    setCommitment({ light: 0, dark: 0 });
    setGodBendArmed(false);
    setTurnRollLocked(false);
    setActivePolarity('BALANCED');
    setLastDuel({ act: 10, fate: 10 });
    setDiceDisplay(['--', '--', '--', '--', '--', '--']);
    setDiceCritFlags([false, false, false, false, false, false]);
    setLastRollPayload(null);
    setLastRollResult(null);
    setFateSparks({ light: 2, dark: 2 });
    setOracleHint(null);
    setCapturedLight([]);
    setCapturedDark([]);
    setMoveHistory([]);
    setUndoStack([]);
    setPendingPromo(null);
    setEndState(null);
    setInspected(freshBoard[7][4]);
    setPhysDrawerOpen(false);
    setLogs([
      {
        id: makeUUID(),
        time: new Date().toLocaleTimeString([], { hour12: false }),
        text: 'Match initialized. Strict FIDE + Quiescence AI + Balanced 6-Dice Polarity active.',
        tone: 'light',
      },
    ]);
  }, [cancelAsyncWork, darkElo, eloGap, equalizerOn, lightElo]);

  // Respond to top-bar New Match click
  const prevResetSignal = useRef(resetSignal);
  useEffect(() => {
    if (resetSignal !== prevResetSignal.current) {
      prevResetSignal.current = resetSignal;
      resetGame();
    }
  }, [resetSignal, resetGame]);

  // Cleanup timers on unmount
  useEffect(() => () => cancelAsyncWork(), [cancelAsyncWork]);

  const recordMatchOutcome = useCallback(
    (winner: 'LIGHT' | 'DARK' | 'DRAW') => {
      if (vsDarkAI) {
        setAdaptiveLevel((prev) => {
          const next: 1 | 2 | 3 =
            winner === 'LIGHT'
              ? (Math.min(3, prev + 1) as 1 | 2 | 3)
              : winner === 'DARK'
                ? (Math.max(1, prev - 1) as 1 | 2 | 3)
                : prev;
          localStorage.setItem(STORAGE_AI_LVL_KEY, String(next));
          return next;
        });
      }

      setPlayersMap((prev) => {
        const lk = (playerLightName.trim() || 'Light').toLowerCase();
        const dk = (playerDarkName.trim() || 'Dark').toLowerCase();
        const pL = prev[lk] || { elo: 1200, wins: 0, losses: 0, draws: 0 };
        const pD = prev[dk] || { elo: 1200, wins: 0, losses: 0, draws: 0 };

        const expL = 1 / (1 + Math.pow(10, (pD.elo - pL.elo) / 400));
        const scoreL = winner === 'LIGHT' ? 1 : winner === 'DRAW' ? 0.5 : 0;
        const newL = Math.round(pL.elo + 32 * (scoreL - expL));
        const newD = Math.round(pD.elo + 32 * (1 - scoreL - (1 - expL)));

        const updated: Record<string, PlayerProfile> = {
          ...prev,
          [lk]: {
            elo: newL,
            wins: pL.wins + (winner === 'LIGHT' ? 1 : 0),
            losses: pL.losses + (winner === 'DARK' ? 1 : 0),
            draws: pL.draws + (winner === 'DRAW' ? 1 : 0),
          },
          [dk]: {
            elo: newD,
            wins: pD.wins + (winner === 'DARK' ? 1 : 0),
            losses: pD.losses + (winner === 'LIGHT' ? 1 : 0),
            draws: pD.draws + (winner === 'DRAW' ? 1 : 0),
          },
        };
        localStorage.setItem(STORAGE_PLAYERS_KEY, JSON.stringify(updated));
        return updated;
      });
    },
    [playerDarkName, playerLightName, vsDarkAI]
  );

  // Interactive Board-Wide VFX triggered when the 6 Dice finish rolling!
  const triggerDiceBoardVFX = useCallback(
    (
      roll: DiceRollPayload,
      res: DiceResolutionResult,
      oracleMove: { fr: number; fc: number; r: number; c: number } | null
    ) => {
      const wrap = arenaWrapRef.current;
      const w = wrap ? wrap.getBoundingClientRect().width : 520;
      const h = wrap ? wrap.getBoundingClientRect().height : 520;
      const cx = w / 2;
      const cy = h / 2;

      // Boost Galaxy starfield warp speed & pulse the board frame!
      starWarpBoostRef.current = res.unlockedGodByInfinity || res.isCrit ? 1.5 : 0.85;
      setBoardDicePulse(true);
      window.setTimeout(() => setBoardDicePulse(false), 680);

      soundEngine.playPolarityBurst(roll.eye);

      if (res.unlockedGodByInfinity || roll.eye === 'OMEGA') {
        spawnShockwave(cx, cy, '#ebc570', 48);
        window.setTimeout(() => spawnShockwave(cx, cy, '#fef08a', 28), 110);
        setArenaShake(true);
        window.setTimeout(() => setArenaShake(false), 300);
      } else if (roll.eye === 'VOID') {
        // Purple gravitational siphon rings + inward pull particles
        ringsRef.current.push({ x: cx, y: cy, r: 16, alpha: 1, color: '#c084fc' });
        ringsRef.current.push({ x: cx, y: cy, r: 44, alpha: 0.85, color: '#818cf8' });
        for (let i = 0; i < 32; i++) {
          const ang = (Math.PI * 2 * i) / 32;
          const dist = 120 + Math.random() * 80;
          particlesRef.current.push({
            x: cx + Math.cos(ang) * dist,
            y: cy + Math.sin(ang) * dist,
            vx: -Math.cos(ang) * 4.5,
            vy: -Math.sin(ang) * 4.5,
            life: 1,
            decay: 0.028,
            size: 3.2,
            color: i % 2 === 0 ? '#c084fc' : '#6366f1',
          });
        }
      } else if (roll.eye === 'CHAOS') {
        // Crackling erratic lightning arcs jumping across squares
        for (let i = 0; i < 5; i++) {
          const p1 = getSquareCenter(Math.floor(Math.random() * 8), Math.floor(Math.random() * 8));
          const p2 = getSquareCenter(Math.floor(Math.random() * 8), Math.floor(Math.random() * 8));
          beamsRef.current.push({
            x1: p1.x,
            y1: p1.y,
            x2: p2.x,
            y2: p2.y,
            alpha: 1,
            color: i % 2 === 0 ? '#f87171' : '#ebc570',
          });
        }
        spawnShockwave(cx, cy, '#f87171', 28);
      } else if (roll.eye === 'TRUTH') {
        if (oracleMove) {
          const fromPt = getSquareCenter(oracleMove.fr, oracleMove.fc);
          const toPt = getSquareCenter(oracleMove.r, oracleMove.c);
          beamsRef.current.push({
            x1: fromPt.x,
            y1: fromPt.y,
            x2: toPt.x,
            y2: toPt.y,
            alpha: 1,
            color: '#38bdf8',
          });
          spawnShockwave(toPt.x, toPt.y, '#38bdf8', 24);
        } else {
          spawnShockwave(cx, cy, '#38bdf8', 24);
        }
      } else if (roll.eye === 'MIRROR') {
        spawnShockwave(cx, h * 0.32, '#67e8f9', 20);
        spawnShockwave(cx, h * 0.68, '#67e8f9', 20);
      } else {
        // LIGHT Radiance
        spawnShockwave(cx, cy, '#fde68a', 32);
      }
    },
    [getSquareCenter, spawnShockwave]
  );

  // Apply 6-Dice roll with real tactical rules & per-faction Rift
  const applyDiceRoll = useCallback(
    (
      roll: DiceRollPayload,
      currentBoard: Board,
      currentEp: SquareCoord | null,
      currentHist: Record<string, number>,
      prevResForDelta?: DiceResolutionResult | null
    ) => {
      const roller = roll.roller;
      const enemy = oppositeFaction(roller);
      const eqEdge = equalizerBonusFor(roller);
      const res = resolveDiceRoll(roll, eqEdge);

      setLastDuel({ act: res.effectiveAct, fate: roll.d2 });
      setActivePolarity(roll.eye);
      setLastRollPayload(roll);
      setLastRollResult(res);
      setDiceDisplay([
        String(res.effectiveAct),
        String(roll.d2),
        roll.eye,
        roll.tens === 0 ? '00 ∞' : String(roll.tens),
        String(roll.c1),
        String(roll.c2),
      ]);
      setDiceCritFlags([
        res.effectiveAct === 20,
        roll.d2 === 20,
        roll.eye === 'OMEGA',
        roll.tens === 0,
        roll.c1 === 6,
        roll.c2 === 6,
      ]);
      setTurnRollLocked(true);

      // Compute delta if this is a Fate Spark single-die reroll so we don't double-count
      const deltaSelfRift = prevResForDelta ? res.riftGainSelf - prevResForDelta.riftGainSelf : res.riftGainSelf;
      const deltaEnemyDrain = prevResForDelta ? res.riftDrainEnemy - prevResForDelta.riftDrainEnemy : res.riftDrainEnemy;
      const deltaCommit = prevResForDelta ? res.commitmentGain - prevResForDelta.commitmentGain : res.commitmentGain;
      const newlyUnlockedInf = prevResForDelta
        ? res.unlockedGodByInfinity && !prevResForDelta.unlockedGodByInfinity
        : res.unlockedGodByInfinity;

      let unlockedFromRift = false;
      setRiftCharge((prev) => {
        const nextSelf = Math.max(0, prev[roller] + deltaSelfRift);
        const nextEnemy = Math.max(0, Math.min(100, prev[enemy] - deltaEnemyDrain));
        if (nextSelf >= 100 && !newlyUnlockedInf) {
          unlockedFromRift = true;
          return { ...prev, [roller]: nextSelf - 100, [enemy]: nextEnemy };
        }
        return { ...prev, [roller]: Math.min(100, nextSelf), [enemy]: nextEnemy };
      });

      if (newlyUnlockedInf || unlockedFromRift) {
        setGodCharges((prev) => ({ ...prev, [roller]: prev[roller] + 1 }));
        if (newlyUnlockedInf) setGodRollsCount((c) => c + 1);
      }

      if (deltaCommit !== 0) {
        setCommitment((prev) => ({ ...prev, [roller]: Math.max(0, prev[roller] + deltaCommit) }));
      }

      // TRUTH Polarity: compute live Oracle tactical recommendation for human player!
      let computedOracle: { fr: number; fc: number; r: number; c: number } | null = null;
      if (tacticalDiceRules && roll.eye === 'TRUTH' && !(roller === 'dark' && vsDarkAI)) {
        const best = findBestMove(currentBoard, roller, currentEp, currentHist, 2, false);
        if (best) {
          computedOracle = { fr: best.move.fr, fc: best.move.fc, r: best.move.r, c: best.move.c };
          setOracleHint(computedOracle);
          pushLog(
            `Truth Oracle illuminates ${squareName(best.move.fr, best.move.fc)} → ${squareName(best.move.r, best.move.c)}!`,
            'gold'
          );
        }
      } else {
        setOracleHint(null);
      }

      triggerDiceBoardVFX(roll, res, computedOracle);

      const wrap = arenaWrapRef.current;
      const cx = wrap ? wrap.getBoundingClientRect().width / 2 : 240;
      const cy = wrap ? wrap.getBoundingClientRect().height * 0.24 : 130;

      if (newlyUnlockedInf) {
        spawnCallout(cx, cy, `∞ ${roller.toUpperCase()} GOD WARP UNLOCKED!`, '#ebc570');
        pushLog(`${roller.toUpperCase()} rolled 00 INFINITY — +1 God Mode Warp charge!`, 'gold');
      } else {
        spawnCallout(cx, cy, `${roll.eye} · ACT ${res.effectiveAct} vs FATE ${roll.d2}`, '#ebc570');
        pushLog(
          `${roller.toUpperCase()} ${prevResForDelta ? 'Reroll' : 'Dice'}: ACT ${res.effectiveAct}/${roll.d2} · ${res.polarityNote}`,
          roller === 'light' ? 'light' : 'dark'
        );
      }

      if (diceAffectsMusic) {
        soundEngine.applyDiceMusicFX(roll.eye, roll.tens, res.effectiveAct);
      }
    },
    [
      diceAffectsMusic,
      equalizerBonusFor,
      pushLog,
      spawnCallout,
      tacticalDiceRules,
      triggerDiceBoardVFX,
      vsDarkAI,
    ]
  );

  // Staged kinetic 3D tumbling dice launch (sequential landings with sound & board sparks!)
  const launchAnimatedDiceRoll = useCallback(
    (
      roll: DiceRollPayload,
      power: number,
      currentBoard: Board,
      currentEp: SquareCoord | null,
      currentHist: Record<string, number>,
      fastMode = false
    ) => {
      clearDiceTimers();
      const sessionId = sessionRef.current;
      const eqEdge = equalizerBonusFor(roll.roller);
      const previewRes = resolveDiceRoll(roll, eqEdge);

      const finalFaces = [
        String(previewRes.effectiveAct),
        String(roll.d2),
        roll.eye,
        roll.tens === 0 ? '00 ∞' : String(roll.tens),
        String(roll.c1),
        String(roll.c2),
      ];
      const finalCrits = [
        previewRes.effectiveAct === 20,
        roll.d2 === 20,
        roll.eye === 'OMEGA',
        roll.tens === 0,
        roll.c1 === 6,
        roll.c2 === 6,
      ];

      setIsDiceRolling(true);
      setRollingSlots([true, true, true, true, true, true]);
      soundEngine.playDiceShakeTick(0.8);

      const baseDelay = fastMode ? 80 : Math.round(160 + power * 120);
      const stepGap = fastMode ? 45 : Math.round(78 + power * 38);

      for (let idx = 0; idx < 6; idx++) {
        const timerId = window.setTimeout(() => {
          if (sessionId !== sessionRef.current) return;
          setRollingSlots((prev) => {
            const next = [...prev];
            next[idx] = false;
            return next;
          });
          setDiceDisplay((prev) => {
            const next = [...prev];
            next[idx] = finalFaces[idx];
            return next;
          });
          setDiceCritFlags((prev) => {
            const next = [...prev];
            next[idx] = finalCrits[idx];
            return next;
          });
          soundEngine.playDiceLand(idx, finalCrits[idx], idx === 3 && roll.tens === 0);

          if (idx === 5) {
            setIsDiceRolling(false);
            applyDiceRoll(roll, currentBoard, currentEp, currentHist);
          }
        }, baseDelay + idx * stepGap);
        diceTimersRef.current.push(timerId);
      }
    },
    [applyDiceRoll, clearDiceTimers, equalizerBonusFor]
  );

  // Interactive Fate Spark: Click any landed die to tumble & reroll that single die!
  const handleRerollSingleDie = useCallback(
    (slotIndex: number) => {
      if (!lastRollPayload || !lastRollResult || isDiceRolling || endState || aiThinking) return;
      if (fateSparks[turn] <= 0 || lastRollPayload.roller !== turn) return;

      const sessionId = sessionRef.current;
      setFateSparks((prev) => ({ ...prev, [turn]: Math.max(0, prev[turn] - 1) }));

      const updated: DiceRollPayload = { ...lastRollPayload, rollUuid: makeUUID() };
      if (slotIndex === 0) {
        let next = cryptoRand(1, 20);
        if (next === updated.d1) next = (next % 20) + 1;
        updated.d1 = next;
      } else if (slotIndex === 1) {
        let next = cryptoRand(1, 20);
        if (next === updated.d2) next = (next % 20) + 1;
        updated.d2 = next;
      } else if (slotIndex === 2) {
        const others = EYES.filter((e) => e !== updated.eye);
        updated.eye = others[cryptoRand(0, others.length - 1)];
      } else if (slotIndex === 3) {
        let next = cryptoRand(0, 9) * 10;
        if (next === updated.tens) next = ((next / 10 + 1) % 10) * 10;
        updated.tens = next;
      } else if (slotIndex === 4) {
        let next = cryptoRand(1, 6);
        if (next === updated.c1) next = (next % 6) + 1;
        updated.c1 = next;
      } else {
        let next = cryptoRand(1, 6);
        if (next === updated.c2) next = (next % 6) + 1;
        updated.c2 = next;
      }

      setIsDiceRolling(true);
      setRollingSlots((prev) => prev.map((_, i) => i === slotIndex));
      soundEngine.playDiceShakeTick(0.75);

      const prevResSnapshot = lastRollResult;
      const tid = window.setTimeout(() => {
        if (sessionId !== sessionRef.current) return;
        setRollingSlots([false, false, false, false, false, false]);
        setIsDiceRolling(false);
        soundEngine.playDiceLand(
          slotIndex,
          (slotIndex === 0 && updated.d1 === 20) || (slotIndex === 1 && updated.d2 === 20),
          slotIndex === 3 && updated.tens === 0
        );
        applyDiceRoll(updated, board, enPassant, positionHistory, prevResSnapshot);
      }, 380);
      diceTimersRef.current.push(tid);
    },
    [
      aiThinking,
      applyDiceRoll,
      board,
      enPassant,
      endState,
      fateSparks,
      isDiceRolling,
      lastRollPayload,
      lastRollResult,
      positionHistory,
      turn,
    ]
  );

  // Ref for invoking AI turn cleanly after state settles
  const scheduleAITurnRef = useRef<
    (nextBoard: Board, nextEp: SquareCoord | null, nextHist: Record<string, number>, sessionId: number) => void
  >(() => {});

  const completeTurnTransition = useCallback(
    (
      nextBoard: Board,
      mover: Piece,
      move: Move,
      boardBefore: Board,
      epBefore: SquareCoord | null,
      nextEp: SquareCoord | null,
      nextHalfMove: number,
      usedGodBend: boolean,
      capturedPiece: Piece | null,
      promotedTo: PieceType | undefined,
      currentPosHist: Record<string, number>,
      sessionId: number
    ) => {
      if (sessionId !== sessionRef.current) return;

      const enemy = oppositeFaction(mover.faction);
      const san = formatSAN(boardBefore, nextBoard, move, epBefore, nextEp, promotedTo);
      const newMoveNum = Math.floor(movesCount / 2) + 1;

      setMoveHistory((prev) => [
        ...prev,
        {
          moveNumber: newMoveNum,
          faction: mover.faction,
          san,
          pieceName: mover.name,
          pieceType: mover.type,
          capturedName: capturedPiece?.name,
          capturedType: capturedPiece?.type,
          godBend: usedGodBend,
        },
      ]);

      setLastMovedPieceType((prev) => ({ ...prev, [mover.faction]: mover.type }));
      setOracleHint(null);
      setTurnRollLocked(false);
      setLastRollPayload(null);
      setLastRollResult(null);

      // Recharge +1 Fate Spark every 4 full moves (capped at 3)
      if ((movesCount + 1) % 8 === 0) {
        setFateSparks((prev) => ({
          light: Math.min(3, prev.light + 1),
          dark: Math.min(3, prev.dark + 1),
        }));
      }

      if (usedGodBend) {
        setGodBendArmed(false);
        setGodCharges((prev) => ({
          ...prev,
          [mover.faction]: Math.max(0, prev[mover.faction] - 1),
        }));
        pushLog(`∞ ${mover.faction.toUpperCase()} spent God Mode Warp — Strict FIDE restored.`, 'gold');
      }

      // Apply post-move Polarity bonuses (LIGHT capture bonus, MIRROR echo bonus)
      if (tacticalDiceRules) {
        let bonusRift = 0;
        let bonusCommit = 0;
        if (activePolarity === 'LIGHT' && capturedPiece) {
          bonusRift += 20;
          bonusCommit += 4;
          pushLog(`Light Radiance triggered: +20% Rift & +4 Commitment!`, 'gold');
        }
        if (activePolarity === 'MIRROR' && lastMovedPieceType[enemy] === mover.type) {
          bonusRift += 18;
          bonusCommit += 2;
          pushLog(`Mirror Echo matched ${ROLE_NAMES[mover.type]}: +18% Rift!`, 'gold');
        }
        if (bonusRift > 0) {
          setRiftCharge((prev) => {
            const total = prev[mover.faction] + bonusRift;
            if (total >= 100) {
              setGodCharges((gc) => ({ ...gc, [mover.faction]: gc[mover.faction] + 1 }));
              pushLog(`${mover.faction.toUpperCase()} Rift reached 100% — +1 God Mode Warp!`, 'gold');
              return { ...prev, [mover.faction]: total - 100 };
            }
            return { ...prev, [mover.faction]: total };
          });
        }
        if (bonusCommit > 0) {
          setCommitment((prev) => ({ ...prev, [mover.faction]: prev[mover.faction] + bonusCommit }));
        }
      }

      // Check Ascended Annihilation (God Mode captured a Checked King)
      if (!findKing(nextBoard, enemy)) {
        const title = 'Ascended Annihilation';
        const sub = `${mover.name} erased the opposing Sovereign in check!`;
        setEndState({ title, sub });
        pushLog(`${title} — ${sub}`, 'gold');
        recordMatchOutcome(mover.faction === 'light' ? 'LIGHT' : 'DARK');
        return;
      }

      // Update FIDE position history (including castling & valid en passant)
      const nextKey = computePositionKey(nextBoard, enemy, nextEp);
      const nextHist = { ...currentPosHist, [nextKey]: (currentPosHist[nextKey] || 0) + 1 };
      setPositionHistory(nextHist);

      // 1. Threefold Repetition
      if (nextHist[nextKey] >= 3) {
        const title = 'Draw — Threefold Repetition';
        const sub = 'Identical position (with castling & en passant rights) occurred 3 times.';
        setEndState({ title, sub });
        pushLog(`${title}`, 'gold');
        recordMatchOutcome('DRAW');
        return;
      }

      // 2. 50-Move Rule
      if (nextHalfMove >= 100) {
        const title = 'Draw — 50-Move Rule';
        const sub = '50 full moves completed without a pawn advance or capture.';
        setEndState({ title, sub });
        pushLog(`${title}`, 'gold');
        recordMatchOutcome('DRAW');
        return;
      }

      // 3. Insufficient Material
      if (isInsufficientMaterial(nextBoard)) {
        const title = 'Draw — Insufficient Material';
        const sub = 'Neither side has enough force to deliver checkmate.';
        setEndState({ title, sub });
        pushLog(`${title}`, 'gold');
        recordMatchOutcome('DRAW');
        return;
      }

      // 4. Checkmate / Stalemate (properly passing nextEp!)
      const enemyInCheck = isInCheck(nextBoard, enemy);
      const enemyHasMoves = hasAnyLegalMoves(enemy, nextBoard, nextEp);

      if (enemyInCheck) {
        const kPos = findKing(nextBoard, enemy);
        if (kPos) {
          const pt = getSquareCenter(kPos.r, kPos.c);
          spawnCallout(pt.x, pt.y - 16, enemyHasMoves ? 'CHECK!' : 'CHECKMATE!', '#f08585');
        }
      }

      if (!enemyHasMoves) {
        if (enemyInCheck) {
          const winnerLabel = mover.faction === 'light' ? playerLightName : playerDarkName;
          const title = 'Checkmate';
          const sub = `${winnerLabel} (${mover.faction.toUpperCase()}) claims the Citadel in ${newMoveNum} moves.`;
          setEndState({ title, sub });
          pushLog(`${title} — ${sub}`, 'gold');
          recordMatchOutcome(mover.faction === 'light' ? 'LIGHT' : 'DARK');
        } else {
          const title = 'Draw — Stalemate';
          const sub = `${enemy.toUpperCase()} has zero legal moves and is not in check.`;
          setEndState({ title, sub });
          pushLog(`${title}`, 'gold');
          recordMatchOutcome('DRAW');
        }
        return;
      }

      setTurn(enemy);
      if (enemy === 'dark' && vsDarkAI) {
        scheduleAITurnRef.current(nextBoard, nextEp, nextHist, sessionId);
      }
    },
    [
      activePolarity,
      getSquareCenter,
      lastMovedPieceType,
      movesCount,
      playerDarkName,
      playerLightName,
      pushLog,
      recordMatchOutcome,
      spawnCallout,
      tacticalDiceRules,
      vsDarkAI,
    ]
  );

  // Execute a move with flight animation + clash banner + snapshot capture for Undo
  const executeMove = useCallback(
    (fr: number, fc: number, move: Move, boardSnapshot?: Board, epSnapshot?: SquareCoord | null, histSnapshot?: Record<string, number>) => {
      const curBoard = boardSnapshot || board;
      const curEp = epSnapshot !== undefined ? epSnapshot : enPassant;
      const curHist = histSnapshot || positionHistory;
      const mover = curBoard[fr][fc];
      if (!mover) return;

      const sessionId = sessionRef.current;
      const targetPiece = move.epCapture
        ? curBoard[move.epCapture.r][move.epCapture.c]
        : curBoard[move.r][move.c];

      // Save full snapshot for Undo before mutating
      const snapshot: GameSnapshot = {
        board: cloneBoard(curBoard),
        turn: mover.faction,
        enPassant: curEp ? { ...curEp } : null,
        lastMove: lastMove ? { ...lastMove } : null,
        lastMovedPieceType: { ...lastMovedPieceType },
        halfMoveClock,
        movesCount,
        godRollsCount,
        positionHistory: { ...curHist },
        riftCharge: { ...riftCharge },
        godCharges: { ...godCharges },
        commitment: { ...commitment },
        activePolarity,
        lastDuel: { ...lastDuel },
        capturedLight: [...capturedLight],
        capturedDark: [...capturedDark],
        moveHistory: [...moveHistory],
        turnRollLocked,
      };
      setUndoStack((prev) => [...prev.slice(-29), snapshot]);

      setSelected(null);
      setIsAnimating(true);
      setHiddenSq({ r: fr, c: fc });

      const fromPt = getSquareCenter(fr, fc);
      const toPt = getSquareCenter(move.r, move.c);
      const isCapture = !!targetPiece;
      const isGod = !!move.godBend;

      if (isCapture || isGod) {
        beamsRef.current.push({
          x1: fromPt.x,
          y1: fromPt.y,
          x2: toPt.x,
          y2: toPt.y,
          alpha: 0.95,
          color: isGod ? '#ebc570' : mover.faction === 'light' ? '#9ab574' : '#e07272',
        });
      }

      // Smooth DOM piece flight
      const wrap = arenaWrapRef.current;
      const dur = mover.type === 'N' || isGod ? 270 : 195;
      const arcHeight = isGod ? 64 : mover.type === 'N' ? 48 : 18;
      let flyer: HTMLDivElement | null = null;
      if (wrap) {
        flyer = document.createElement('div');
        flyer.className = `flying-piece faction-${mover.faction} rank-${mover.type} pedestal-${custom.pedestalStyle} scale-${custom.pieceScale}`;
        flyer.innerHTML = `<div class="mini-base"></div><div class="mini-figure">${buildCustomPieceSVG(mover, custom)}</div>`;
        wrap.appendChild(flyer);
      }
      if (isCapture || isGod) {
        starWarpBoostRef.current = isGod ? 1.4 : 0.75;
      }

      const startTime = performance.now();

      const finishFlight = () => {
        if (flyer) flyer.remove();
        if (sessionId !== sessionRef.current) return;
        setHiddenSq(null);
        setIsAnimating(false);

        const finalizeMove = () => {
          if (sessionId !== sessionRef.current) return;

          const nextBoard = cloneBoard(curBoard);
          const movedPiece = nextBoard[fr][fc]!;
          if (move.epCapture) {
            nextBoard[move.epCapture.r][move.epCapture.c] = null;
          }
          nextBoard[move.r][move.c] = movedPiece;
          nextBoard[fr][fc] = null;
          movedPiece.hasMoved = true;

          if (move.castle) {
            const rook = nextBoard[move.castle.fromR][move.castle.fromC];
            nextBoard[move.castle.toR][move.castle.toC] = rook;
            nextBoard[move.castle.fromR][move.castle.fromC] = null;
            if (rook) rook.hasMoved = true;
            spawnCallout(toPt.x, toPt.y - 14, 'CASTLED!', '#d4a64a');
          }

          const nextEp = getNextEnPassant(curBoard, move);
          const nextHalfMove = movedPiece.type === 'P' || targetPiece ? 0 : halfMoveClock + 1;

          setBoard(nextBoard);
          setEnPassant(nextEp);
          setHalfMoveClock(nextHalfMove);
          setMovesCount((c) => c + 1);
          setLastMove({ fr, fc, tr: move.r, tc: move.c });
          setArrivedSq({ r: move.r, c: move.c });

          if (targetPiece) {
            if (targetPiece.faction === 'dark') {
              setCapturedDark((prev) => [...prev, targetPiece]);
            } else {
              setCapturedLight((prev) => [...prev, targetPiece]);
            }
            setCommitment((prev) => ({ ...prev, [mover.faction]: prev[mover.faction] + 2 }));
            setArenaShake(true);
            window.setTimeout(() => setArenaShake(false), 300);
            spawnCallout(
              toPt.x,
              toPt.y - 12,
              isGod ? '∞ GOD SHATTER!' : move.epCapture ? 'EN PASSANT!' : 'CAPTURED!',
              isGod ? '#ebc570' : mover.faction === 'light' ? '#b8d194' : '#f08c8c'
            );
            pushLog(
              `${mover.name} (${mover.type}) captured ${targetPiece.name} (${targetPiece.type}) on ${squareName(move.r, move.c)}.`,
              mover.faction === 'light' ? 'light' : 'dark'
            );
          } else {
            setCommitment((prev) => ({ ...prev, [mover.faction]: prev[mover.faction] + 1 }));
            spawnShockwave(toPt.x, toPt.y, isGod ? '#ebc570' : '#d4a64a', 14);
            soundEngine.playSynth('synth', 0);
          }

          const enemy = oppositeFaction(mover.faction);
          if (!findKing(nextBoard, enemy)) {
            completeTurnTransition(
              nextBoard,
              movedPiece,
              move,
              curBoard,
              curEp,
              nextEp,
              nextHalfMove,
              isGod,
              targetPiece,
              undefined,
              curHist,
              sessionId
            );
            return;
          }

          // Pawn Promotion
          if (movedPiece.type === 'P' && (move.r === 0 || move.r === 7)) {
            if (movedPiece.faction === 'dark' && vsDarkAI) {
              const promoChoice =
                DARK_PROMO.find((c) => c.type === (move.promoType || 'Q')) || DARK_PROMO[0];
              nextBoard[move.r][move.c] = { ...promoChoice, faction: 'dark', hasMoved: true };
              setBoard(cloneBoard(nextBoard));
              completeTurnTransition(
                nextBoard,
                movedPiece,
                move,
                curBoard,
                curEp,
                nextEp,
                nextHalfMove,
                isGod,
                targetPiece,
                promoChoice.type,
                curHist,
                sessionId
              );
              return;
            }
            setPendingPromo({
              r: move.r,
              c: move.c,
              faction: movedPiece.faction,
              usedGodBend: isGod,
              boardBefore: curBoard,
              move,
              epBefore: curEp,
              vx: toPt.x,
              vy: toPt.y,
            });
            return;
          }

          completeTurnTransition(
            nextBoard,
            movedPiece,
            move,
            curBoard,
            curEp,
            nextEp,
            nextHalfMove,
            isGod,
            targetPiece,
            undefined,
            curHist,
            sessionId
          );
        };

        if (targetPiece) {
          fireLoreVFX(mover, toPt.x, toPt.y, isGod);
          soundEngine.playSynth('drums', 6);
          if (clashFullMode) {
            setClashBanner({
              attacker: mover,
              defender: targetPiece,
              title: isGod ? '∞ God Mode Strike' : `${mover.name} Strikes`,
              sub: `Duel D20: ACT ${lastDuel.act} vs FATE ${lastDuel.fate} · ${activePolarity}`,
            });
            clashTimerRef.current = window.setTimeout(() => {
              if (sessionId !== sessionRef.current) return;
              setClashBanner(null);
              finalizeMove();
            }, 680);
            return;
          }
        }
        finalizeMove();
      };

      const step = (now: number) => {
        if (sessionId !== sessionRef.current) {
          if (flyer) flyer.remove();
          return;
        }
        const t = Math.min(1, (now - startTime) / dur);
        const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        const cx = fromPt.x + (toPt.x - fromPt.x) * ease;
        const cy = fromPt.y + (toPt.y - fromPt.y) * ease - Math.sin(Math.PI * t) * arcHeight;
        if (flyer) {
          flyer.style.left = `${cx - flyer.offsetWidth / 2}px`;
          flyer.style.top = `${cy - flyer.offsetHeight / 2}px`;
          flyer.style.transform = `scale(${(1 + Math.sin(Math.PI * t) * 0.2).toFixed(3)})`;
        }
        if (isGod || isCapture) {
          particlesRef.current.push({
            x: cx,
            y: cy,
            vx: (Math.random() - 0.5) * 1.4,
            vy: (Math.random() - 0.5) * 1.4,
            life: 0.75,
            decay: 0.05,
            size: isGod ? 3.2 : 2.2,
            color: isGod ? '#ebc570' : mover.faction === 'light' ? '#9ab574' : '#e07272',
          });
        }
        if (t < 1) requestAnimationFrame(step);
        else finishFlight();
      };
      requestAnimationFrame(step);
    },
    [
      activePolarity,
      board,
      capturedDark,
      capturedLight,
      clashFullMode,
      commitment,
      completeTurnTransition,
      custom,
      enPassant,
      fireLoreVFX,
      getSquareCenter,
      godCharges,
      godRollsCount,
      halfMoveClock,
      lastDuel,
      lastMove,
      lastMovedPieceType,
      moveHistory,
      movesCount,
      positionHistory,
      pushLog,
      riftCharge,
      spawnCallout,
      spawnShockwave,
      turnRollLocked,
      vsDarkAI,
    ]
  );

  // Wire up AI scheduling cleanly
  useEffect(() => {
    scheduleAITurnRef.current = (nextBoard, nextEp, nextHist, sessionId) => {
      setAiThinking(true);
      aiTimerRef.current = window.setTimeout(() => {
        if (sessionId !== sessionRef.current) return;

        // AI also participates in kinetic 6-Dice Cause & Effect!
        if (tacticalDiceRules) {
          const aiRoll = generateDigitalRoll('dark');
          launchAnimatedDiceRoll(aiRoll, 0.35, nextBoard, nextEp, nextHist, true);
        }

        const result = findBestMove(nextBoard, 'dark', nextEp, nextHist, effectiveAiLevel, true);
        aiTimerRef.current = window.setTimeout(() => {
          if (sessionId !== sessionRef.current) return;
          setAiThinking(false);
          if (result) {
            executeMove(result.move.fr, result.move.fc, result.move, nextBoard, nextEp, nextHist);
          }
        }, tacticalDiceRules ? 390 : 120);
      }, 340);
    };
  }, [effectiveAiLevel, executeMove, launchAnimatedDiceRoll, tacticalDiceRules]);

  const handlePromotionChoice = (champ: PieceTemplate) => {
    if (!pendingPromo) return;
    const sessionId = sessionRef.current;
    const nextBoard = cloneBoard(board);
    const promotedPiece: Piece = { ...champ, faction: pendingPromo.faction, hasMoved: true };
    nextBoard[pendingPromo.r][pendingPromo.c] = promotedPiece;
    setBoard(nextBoard);
    soundEngine.playSynth('chaos', 5);
    spawnCallout(pendingPromo.vx, pendingPromo.vy - 14, `ASCENDED: ${champ.name.toUpperCase()}`, '#ebc570');

    const promoData = pendingPromo;
    setPendingPromo(null);
    const nextEp = getNextEnPassant(promoData.boardBefore, promoData.move);
    const target = promoData.move.epCapture
      ? promoData.boardBefore[promoData.move.epCapture.r][promoData.move.epCapture.c]
      : promoData.boardBefore[promoData.move.r][promoData.move.c];

    completeTurnTransition(
      nextBoard,
      promotedPiece,
      promoData.move,
      promoData.boardBefore,
      promoData.epBefore,
      nextEp,
      0,
      promoData.usedGodBend,
      target,
      champ.type,
      positionHistory,
      sessionId
    );
  };

  const handleUndo = useCallback(() => {
    if (undoStack.length === 0) return;
    cancelAsyncWork();
    // In VS AI mode, pop back to the player's turn (2 plies if AI already moved, 1 ply if AI was thinking)
    const stepsBack = vsDarkAI && turn === 'light' && undoStack.length >= 2 ? 2 : 1;
    const targetIdx = Math.max(0, undoStack.length - stepsBack);
    const snap = undoStack[targetIdx];

    setBoard(cloneBoard(snap.board));
    setTurn(snap.turn);
    setEnPassant(snap.enPassant);
    setLastMove(snap.lastMove);
    setLastMovedPieceType(snap.lastMovedPieceType);
    setHalfMoveClock(snap.halfMoveClock);
    setMovesCount(snap.movesCount);
    setGodRollsCount(snap.godRollsCount);
    setPositionHistory(snap.positionHistory);
    setRiftCharge(snap.riftCharge);
    setGodCharges(snap.godCharges);
    setCommitment(snap.commitment);
    setActivePolarity(snap.activePolarity);
    setLastDuel(snap.lastDuel);
    setCapturedLight(snap.capturedLight);
    setCapturedDark(snap.capturedDark);
    setMoveHistory(snap.moveHistory);
    setTurnRollLocked(snap.turnRollLocked);
    setUndoStack((prev) => prev.slice(0, targetIdx));
    setSelected(null);
    setGodBendArmed(false);
    setOracleHint(null);
    setPendingPromo(null);
    setEndState(null);
    pushLog(`Rewound ${stepsBack} ply${stepsBack > 1 ? 's' : ''}.`, 'muted');
  }, [cancelAsyncWork, pushLog, turn, undoStack, vsDarkAI]);

  const handleSquareClick = useCallback(
    (r: number, c: number) => {
      if (endState || pendingPromo || isAnimating || aiThinking) return;
      setCursor({ r, c });
      const clicked = board[r][c];
      if (clicked) setInspected(clicked);
      if (turn === 'dark' && vsDarkAI) return;

      const chosenMove = selected ? legalMoves.find((m) => m.r === r && m.c === c) : null;
      if (chosenMove && selected) {
        executeMove(selected.r, selected.c, chosenMove);
        return;
      }

      if (clicked && clicked.faction === turn) {
        setSelected({ r, c });
      } else {
        setSelected(null);
      }
    },
    [aiThinking, board, endState, executeMove, isAnimating, legalMoves, pendingPromo, selected, turn, vsDarkAI]
  );

  // Dice trigger handlers
  const handleDiceButton = useCallback(
    (power = 0.55) => {
      if (endState || aiThinking || isDiceRolling) return;
      if (turn === 'dark' && vsDarkAI) return;
      if (turnRollLocked) {
        pushLog('One dice roll per turn — make your chess move first.', 'dark');
        return;
      }
      if (physicalDiceMode) {
        setPhysDrawerOpen((o) => !o);
        setActivePhysSlot(0);
        return;
      }
      const roll = generateDigitalRoll(turn);
      launchAnimatedDiceRoll(roll, power, board, enPassant, positionHistory, false);
    },
    [
      aiThinking,
      board,
      enPassant,
      endState,
      isDiceRolling,
      launchAnimatedDiceRoll,
      physicalDiceMode,
      positionHistory,
      pushLog,
      turn,
      turnRollLocked,
      vsDarkAI,
    ]
  );

  const commitPhysicalRoll = () => {
    if (turnRollLocked) {
      pushLog('One dice roll per turn — make your chess move first.', 'dark');
      return;
    }
    if (quickRollText.trim()) {
      const parsed = parseQuickRollInput(quickRollText, turn);
      if (parsed) {
        setQuickRollText('');
        setPhysVals([null, null, null, null, null, null]);
        setPhysDrawerOpen(false);
        applyDiceRoll(parsed, board, enPassant, positionHistory);
        return;
      }
    }
    if (physVals.some((v) => v === null)) {
      pushLog('Select all 6 dice slots or type 6 values (e.g. 18 7 truth 00 4 6).', 'dark');
      return;
    }
    const roll: DiceRollPayload = {
      rollUuid: makeUUID(),
      d1: Number(physVals[0]),
      d2: Number(physVals[1]),
      eye: physVals[2] as Exclude<PolarityEye, 'BALANCED'>,
      tens: Number(physVals[3]),
      c1: Number(physVals[4]),
      c2: Number(physVals[5]),
      roller: turn,
    };
    setPhysVals([null, null, null, null, null, null]);
    setPhysDrawerOpen(false);
    applyDiceRoll(roll, board, enPassant, positionHistory);
  };

  // Arena-scoped keyboard navigation (zero collision with DJ Studio synth keys!)
  useEffect(() => {
    if (!isActive) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if ((target && (target.tagName === 'INPUT' || target.tagName === 'SELECT')) || e.repeat) return;

      if (e.key === 'Escape') {
        setSelected(null);
        setPhysDrawerOpen(false);
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        handleDiceButton();
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setCursor((c) => ({ ...c, r: (c.r + 7) % 8 }));
        return;
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setCursor((c) => ({ ...c, r: (c.r + 1) % 8 }));
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setCursor((c) => ({ ...c, c: (c.c + 7) % 8 }));
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setCursor((c) => ({ ...c, c: (c.c + 1) % 8 }));
        return;
      }
      if (e.key === 'Enter') {
        e.preventDefault();
        handleSquareClick(cursor.r, cursor.c);
        return;
      }
      if (e.key === '[') {
        setCamMode((m) => (m === '3d' ? 'top' : m === 'iso' ? '3d' : 'iso'));
      } else if (e.key === ']') {
        setCamMode((m) => (m === '3d' ? 'iso' : m === 'iso' ? 'top' : '3d'));
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        handleUndo();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [cursor.c, cursor.r, handleDiceButton, handleSquareClick, handleUndo, isActive]);

  const physChipOptions: (string | number)[] =
    activePhysSlot <= 1
      ? Array.from({ length: 20 }, (_, i) => i + 1)
      : activePhysSlot === 2
        ? EYES
        : activePhysSlot === 3
          ? ['00', '10', '20', '30', '40', '50', '60', '70', '80', '90']
          : [1, 2, 3, 4, 5, 6];

  const turnLabel = useMemo(() => {
    const inChk = isInCheck(board, turn);
    if (turn === 'light') {
      return inChk ? `${playerLightName} — In Check` : `${playerLightName} (Light) to Move`;
    }
    if (vsDarkAI) {
      return aiThinking ? 'Puppeteer AI Calculating...' : inChk ? 'Dark AI — In Check' : 'Dark AI Turn';
    }
    return inChk ? `${playerDarkName} — In Check` : `${playerDarkName} (Dark) to Move`;
  }, [aiThinking, board, playerDarkName, playerLightName, turn, vsDarkAI]);

  // Group SAN moves into pairs for clean chess notation table
  const movePairs = useMemo(() => {
    const pairs: { num: number; light?: MoveRecord; dark?: MoveRecord }[] = [];
    moveHistory.forEach((m) => {
      if (m.faction === 'light') {
        pairs.push({ num: m.moveNumber, light: m });
      } else {
        const last = pairs[pairs.length - 1];
        if (last && !last.dark) last.dark = m;
        else pairs.push({ num: m.moveNumber, dark: m });
      }
    });
    return pairs;
  }, [moveHistory]);

  return (
    <div className="mx-auto max-w-[1680px] p-3 lg:p-4">
      {/* Arena Controls Strip */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/10 bg-[#0e141a]/95 px-3 py-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <div className="flex items-center rounded-md bg-[#090d11] p-0.5">
            {(['3d', 'iso', 'top'] as CamMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setCamMode(mode)}
                className={`rounded px-2.5 py-1 text-xs font-medium uppercase transition-colors whitespace-nowrap ${
                  camMode === mode
                    ? 'bg-[#8c6821] text-white'
                    : 'text-[#8da0ac] hover:text-white'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setBoardFlipped((f) => !f)}
            className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
              boardFlipped
                ? 'border-[#d4a64a] bg-[#8c6821]/40 text-[#f5dfa6]'
                : 'border-white/12 bg-[#141d25] text-[#cbd6dd] hover:border-[#d4a64a]/60'
            }`}
          >
            <FlipVertical2 className="h-3.5 w-3.5" />
            Flip
          </button>

          <button
            type="button"
            onClick={() =>
              setTagMode((m) => (m === 'role' ? 'name' : m === 'name' ? 'off' : 'role'))
            }
            className="inline-flex items-center gap-1 rounded-md border border-white/12 bg-[#141d25] px-2.5 py-1 text-xs font-medium text-[#cbd6dd] transition-colors hover:border-[#d4a64a]/60 whitespace-nowrap"
          >
            <Eye className="h-3.5 w-3.5 text-[#8da668]" />
            Tags: {tagMode === 'role' ? 'Role' : tagMode === 'name' ? 'Name' : 'Off'}
          </button>

          <button
            type="button"
            onClick={() => setClashFullMode((v) => !v)}
            className="inline-flex items-center gap-1 rounded-md border border-white/12 bg-[#141d25] px-2.5 py-1 text-xs font-medium text-[#cbd6dd] transition-colors hover:border-[#d4a64a]/60 whitespace-nowrap"
          >
            <Swords className="h-3.5 w-3.5 text-[#d4a64a]" />
            Clash: {clashFullMode ? 'Full' : 'Fast'}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setTacticalDiceRules((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
              tacticalDiceRules
                ? 'border-[#d4a64a]/70 bg-[#8c6821]/30 text-[#f5dfa6]'
                : 'border-white/12 bg-[#141d25] text-[#8da0ac]'
            }`}
          >
            <Dices className="h-3.5 w-3.5" />
            {tacticalDiceRules ? 'Rules: FIDE + Dice' : 'Rules: Pure FIDE'}
          </button>

          <button
            type="button"
            onClick={() => setVsDarkAI((v) => !v)}
            className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
              vsDarkAI
                ? 'border-[#c44a4a]/70 bg-[#6b2222]/50 text-[#ffd8d8]'
                : 'border-[#8da668]/70 bg-[#465732]/50 text-[#e8f5d6]'
            }`}
          >
            {vsDarkAI ? 'Opponent: Dark AI' : 'Opponent: 2-Player'}
          </button>

          <button
            type="button"
            disabled={undoStack.length === 0}
            onClick={handleUndo}
            className="inline-flex items-center gap-1 rounded-md border border-white/12 bg-[#141d25] px-2.5 py-1 text-xs font-medium text-[#dbe4ea] transition-colors hover:border-[#d4a64a] disabled:opacity-35 whitespace-nowrap"
          >
            <Undo2 className="h-3.5 w-3.5" />
            Undo
          </button>

          <button
            type="button"
            onClick={() => setCustomizerOpen((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
              customizerOpen
                ? 'border-[#ebc570] bg-[#8c6821]/50 text-[#fef3c7]'
                : 'border-[#d4a64a]/50 bg-[#141d29] text-[#f3d280] hover:border-[#ebc570]'
            }`}
          >
            <Palette className="h-3.5 w-3.5" />
            Customize Pieces &amp; Board
          </button>

          <button
            type="button"
            onClick={() => setTheaterMode((v) => !v)}
            className="inline-flex items-center gap-1 rounded-md border border-white/12 bg-[#141d25] px-2.5 py-1 text-xs font-medium text-[#cbd6dd] transition-colors hover:border-[#d4a64a] whitespace-nowrap"
          >
            {theaterMode ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
            {theaterMode ? 'Exit Focus' : 'Focus'}
          </button>
        </div>
      </div>

      {/* Live Piece & Galaxy Board Customizer Studio */}
      {customizerOpen && (
        <ArenaCustomizer
          custom={custom}
          onChange={setCustom}
          onClose={() => setCustomizerOpen(false)}
        />
      )}

      {/* Main 3-Column Arena Grid */}
      <div
        className={`grid gap-3 ${
          theaterMode
            ? 'grid-cols-1'
            : 'grid-cols-1 xl:grid-cols-[290px_minmax(420px,1fr)_300px]'
        }`}
      >
        {/* LEFT DOCK: 6-Dice Cause & Effect + Skill Level & Equalizer */}
        {!theaterMode && (
          <div className="flex flex-col gap-3 rounded-lg border border-white/10 bg-[#0e141a]/95 p-4">
            {/* Interactive 3D Kinetic 6-Dice Tray */}
            <InteractiveDiceTray
              diceDisplay={diceDisplay}
              diceCritFlags={diceCritFlags}
              rollingSlots={rollingSlots}
              isRolling={isDiceRolling}
              tacticalDiceRules={tacticalDiceRules}
              turnRollLocked={turnRollLocked}
              isAiTurn={turn === 'dark' && vsDarkAI}
              physicalDiceMode={physicalDiceMode}
              physDrawerOpen={physDrawerOpen}
              activePhysSlot={activePhysSlot}
              fateSparks={fateSparks[turn]}
              hasRolledThisTurn={turnRollLocked && lastRollPayload?.roller === turn}
              lastDuel={lastDuel}
              activePolarity={activePolarity}
              onTogglePhysical={() => {
                setPhysicalDiceMode((p) => !p);
                setPhysDrawerOpen(false);
              }}
              onSelectPhysSlot={(idx) => {
                setPhysDrawerOpen(true);
                setActivePhysSlot(idx);
              }}
              onThrowRoll={(power) => handleDiceButton(power)}
              onRerollSingleDie={handleRerollSingleDie}
            />

            {/* Physical Table Input Drawer */}
            {physicalDiceMode && physDrawerOpen && (
              <div className="space-y-2 rounded-md border border-[#d4a64a]/40 bg-[#090d11] p-2.5">
                <input
                  type="text"
                  value={quickRollText}
                  onChange={(e) => setQuickRollText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      commitPhysicalRoll();
                    }
                  }}
                  placeholder="Quick: 18 7 truth 00 4 6"
                  className="font-mono-num w-full rounded border border-white/15 bg-[#121920] px-2.5 py-1.5 text-xs text-white placeholder:text-[#5c707d]"
                />
                <div className="flex items-center justify-between text-[11px] text-[#7c909d]">
                  <span>
                    Slot: <strong className="text-[#d4a64a]">{DICE_SLOT_NAMES[activePhysSlot]}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={commitPhysicalRoll}
                    className="rounded border border-[#8da668] bg-[#465732] px-2.5 py-0.5 text-[11px] font-semibold text-white"
                  >
                    Lock Roll
                  </button>
                </div>
                <div className="flex flex-wrap gap-1">
                  {physChipOptions.map((val) => (
                    <button
                      key={String(val)}
                      type="button"
                      onClick={() => {
                        const parsed = val === '00' ? 0 : activePhysSlot === 2 ? String(val) : Number(val);
                        const nextVals = [...physVals];
                        nextVals[activePhysSlot] = parsed;
                        setPhysVals(nextVals);
                        const nextDisp = [...diceDisplay];
                        nextDisp[activePhysSlot] = val === '00' ? '00 ∞' : String(val);
                        setDiceDisplay(nextDisp);
                        const nextEmpty = nextVals.findIndex((x) => x === null);
                        setActivePhysSlot(nextEmpty !== -1 ? nextEmpty : (activePhysSlot + 1) % 6);
                      }}
                      className="font-mono-num min-w-[28px] rounded border border-white/12 bg-[#141d25] px-1.5 py-1 text-[11px] text-[#dbe4ea] hover:border-[#d4a64a]"
                    >
                      {val === '00' ? '00∞' : String(val)}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Active Polarity Effect Readout */}
            <div className="rounded-md border border-white/10 bg-[#0b1015] p-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#d4a64a]">
                  {POLARITY_RULES[activePolarity].label}
                </span>
                <span className="font-mono-num text-[11px] text-[#7c909d]">
                  ACT {lastDuel.act} · FATE {lastDuel.fate}
                </span>
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-[#93a6b2]">
                {tacticalDiceRules
                  ? POLARITY_RULES[activePolarity].summary
                  : 'Pure FIDE mode active — dice modifiers disabled.'}
              </p>
            </div>

            {/* Skill Level & Equalizer */}
            <div className="mt-1 border-t border-white/10 pt-3">
              <div className="mb-2 flex items-center justify-between">
                <h2 className="text-xs font-semibold text-[#e6eef3]">AI Strength &amp; Equalizer</h2>
                <span className="font-mono-num text-[11px] text-[#d4a64a]">
                  {aiSkillMode === 'adaptive' ? `Adapt Lv.${effectiveAiLevel}` : `Lv.${effectiveAiLevel}`}
                </span>
              </div>

              <div className="space-y-2.5">
                <select
                  value={aiSkillMode}
                  onChange={(e) => setAiSkillMode(e.target.value as AISkillMode)}
                  className="w-full rounded-md border border-white/15 bg-[#141d25] px-2.5 py-1.5 text-xs text-[#e6eef3]"
                >
                  <option value="adaptive">Adaptive AI (Auto-Scales)</option>
                  <option value="rookie">Rookie (1-Ply)</option>
                  <option value="warrior">Warrior (2-Ply + Quiescence)</option>
                  <option value="master">Master (3-Ply + Quiescence)</option>
                </select>

                <div className="flex items-center gap-2 text-xs">
                  <span className="w-4 font-bold text-[#8da668]">L</span>
                  <input
                    type="text"
                    value={playerLightName}
                    onChange={(e) => setPlayerLightName(e.target.value)}
                    aria-label="Light player name"
                    className="min-w-0 flex-1 rounded border border-white/12 bg-[#090d11] px-2 py-1 text-xs text-[#e6eef3]"
                  />
                  <span className="font-mono-num w-11 text-right font-semibold text-[#d4a64a]">
                    {lightElo}
                  </span>
                </div>

                <div className="flex items-center gap-2 text-xs">
                  <span className="w-4 font-bold text-[#e07272]">D</span>
                  <input
                    type="text"
                    value={playerDarkName}
                    onChange={(e) => setPlayerDarkName(e.target.value)}
                    aria-label="Dark player name"
                    className="min-w-0 flex-1 rounded border border-white/12 bg-[#090d11] px-2 py-1 text-xs text-[#e6eef3]"
                  />
                  <span className="font-mono-num w-11 text-right font-semibold text-[#d4a64a]">
                    {darkElo}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setEqualizerOn((v) => !v)}
                  className={`w-full rounded-md border py-1.5 text-xs font-medium transition-colors ${
                    equalizerOn
                      ? 'border-[#8da668] bg-[#465732]/60 text-[#ebf7dc]'
                      : 'border-white/12 bg-[#141d25] text-[#8da0ac]'
                  }`}
                >
                  Skill Equalizer: {equalizerOn ? 'On' : 'Off'}
                </button>

                <p className="text-[11px] leading-snug text-[#7c909d]">
                  {!equalizerOn || eloGap < 40
                    ? 'Even ELO match — standard Rift & Duel rolls.'
                    : `Underdog (${lightElo < darkElo ? playerLightName : playerDarkName}) receives +${Math.min(4, Math.floor(eloGap / 60))} D20 ACT edge & +${Math.min(40, Math.floor(eloGap / 4))}% starting Rift.`}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* CENTER: 3D GALAXY CHESSBOARD STAGE */}
        <div
          ref={arenaWrapRef}
          className={`relative flex flex-col items-center justify-between overflow-hidden rounded-lg border p-3 transition-colors duration-300 ${
            isCosmicTheme
              ? 'bg-[radial-gradient(ellipse_at_center,#101733_0%,#050712_78%)]'
              : 'bg-[radial-gradient(ellipse_at_center,#131d26_0%,#06080b_78%)]'
          } ${
            turn === 'light' ? 'border-[#8da668]/45' : 'border-[#c44a4a]/50'
          } ${arenaShake ? 'arena-shake' : ''}`}
        >
          {isCosmicTheme && (
            <canvas
              ref={starfieldCanvasRef}
              className="pointer-events-none absolute inset-0 z-0 h-full w-full"
            />
          )}

          <canvas
            ref={vfxCanvasRef}
            className="pointer-events-none absolute inset-0 z-20 h-full w-full"
          />

          {/* Floating Callouts */}
          {callouts.map((c) => (
            <div
              key={c.id}
              className="float-callout"
              style={{ left: `${c.x}px`, top: `${c.y}px`, color: c.color }}
            >
              {c.text}
            </div>
          ))}

          {/* Clash Banner */}
          {clashBanner && (
            <div className="pointer-events-none absolute inset-x-0 top-[24%] z-30 flex items-center justify-around border-y-2 border-[#d4a64a] bg-[linear-gradient(90deg,rgba(70,87,50,0.94)_0%,rgba(8,11,15,0.97)_50%,rgba(107,34,34,0.94)_100%)] px-6 py-4 shadow-2xl">
              <div className="flex w-28 flex-col items-center gap-1">
                <div
                  className="h-16 w-16"
                  dangerouslySetInnerHTML={{
                    __html: buildCustomPieceSVG(clashBanner.attacker, custom),
                  }}
                />
                <span className="text-xs font-semibold text-[#cde0b0]">
                  {clashBanner.attacker.name} ({clashBanner.attacker.type})
                </span>
              </div>
              <div className="text-center">
                <div className="font-display text-base font-bold tracking-wider text-[#ebc570]">
                  {clashBanner.title}
                </div>
                <div className="mt-1 text-xs text-[#dbe4ea]">{clashBanner.sub}</div>
              </div>
              <div className="flex w-28 flex-col items-center gap-1">
                <div
                  className="h-16 w-16"
                  dangerouslySetInnerHTML={{
                    __html: buildCustomPieceSVG(clashBanner.defender, custom),
                  }}
                />
                <span className="text-xs font-semibold text-[#f0a5a5]">
                  {clashBanner.defender.name} ({clashBanner.defender.type})
                </span>
              </div>
            </div>
          )}

          {/* Pawn Promotion Modal */}
          {pendingPromo && (
            <div className="absolute inset-0 z-40 flex flex-col items-center justify-center gap-4 bg-[#06080b]/92 p-6 text-center backdrop-blur-sm">
              <h3 className="font-display text-lg font-bold text-[#ebc570]">
                Pawn Ascension — Choose Champion
              </h3>
              <div className="grid w-full max-w-sm grid-cols-2 gap-2.5">
                {(pendingPromo.faction === 'light' ? LIGHT_PROMO : DARK_PROMO).map((champ) => (
                  <button
                    key={champ.id}
                    type="button"
                    onClick={() => handlePromotionChoice(champ)}
                    className={`flex flex-col items-center gap-1 rounded-md border p-3 transition-colors ${
                      pendingPromo.faction === 'light'
                        ? 'border-[#8da668] bg-[#172114] text-[#e7f5d5] hover:bg-[#25361f]'
                        : 'border-[#c44a4a] bg-[#241010] text-[#ffdada] hover:bg-[#381717]'
                    }`}
                  >
                    <div
                      className="h-10 w-10"
                      dangerouslySetInnerHTML={{
                        __html: buildCustomPieceSVG(
                          { type: champ.type, faction: pendingPromo.faction },
                          custom
                        ),
                      }}
                    />
                    <span className="text-xs font-bold">{champ.name}</span>
                    <span className="text-[11px] text-[#9fb1bc]">{champ.power}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Game Over Modal */}
          {endState && (
            <div className="absolute inset-0 z-40 flex flex-col items-center justify-center gap-3 bg-[#06080b]/92 p-6 text-center backdrop-blur-sm">
              <h3 className="font-display text-2xl font-bold text-[#ebc570]">{endState.title}</h3>
              <p className="max-w-md text-sm text-[#b9c8d2]">{endState.sub}</p>
              <div className="mt-2 flex gap-3">
                <button
                  type="button"
                  onClick={resetGame}
                  className="inline-flex items-center gap-2 rounded-md border border-[#8da668] bg-[#465732] px-5 py-2 text-xs font-semibold text-white hover:bg-[#576d3d]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Play Again
                </button>
                {undoStack.length > 0 && (
                  <button
                    type="button"
                    onClick={handleUndo}
                    className="inline-flex items-center gap-1.5 rounded-md border border-white/20 bg-[#141d25] px-4 py-2 text-xs font-medium text-[#dbe4ea] hover:border-[#d4a64a]"
                  >
                    <Undo2 className="h-3.5 w-3.5" />
                    Undo Last Move
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Top Arena Status Row */}
          <div className="z-10 flex w-full flex-wrap items-center justify-between gap-2 px-2 text-xs">
            <div className="flex items-center gap-2">
              <span
                className={`font-semibold ${
                  turn === 'light' ? 'text-[#b8d194]' : 'text-[#f09595]'
                }`}
              >
                {turnLabel}
              </span>
              {materialBalance !== 0 && (
                <span className="font-mono-num text-[#7c909d]">
                  · Material {materialBalance > 0 ? `Light +${materialBalance}` : `Dark +${Math.abs(materialBalance)}`}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={!activeGodAvailable || (turn === 'dark' && vsDarkAI)}
                onClick={() => setGodBendArmed((v) => !v)}
                title="Warp any friendly piece without leaving your King in check. Enemy King protected by Sovereign Ward unless already in Check."
                className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold transition-all whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-40 ${
                  activeGodAvailable && godBendArmed
                    ? 'border-[#ebc570] bg-[#9c701b] text-white shadow-[0_0_14px_rgba(235,197,112,0.55)]'
                    : 'border-[#d4a64a]/60 bg-[#141d25] text-[#ebc570] hover:border-[#ebc570]'
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" />
                {!activeGodAvailable
                  ? 'God Warp: Locked'
                  : godBendArmed
                    ? `God Warp Armed (${godCharges[turn]})`
                    : `Arm God Warp (${godCharges[turn]})`}
              </button>
              <span className="font-mono-num text-[11px] text-[#7c909d]">
                {activeGodAvailable && godBendArmed ? 'Sovereign Ward' : 'Strict FIDE'}
              </span>
            </div>
          </div>

          {/* 3D Board Stage */}
          <div className="board-stage my-auto">
            <div
              className={`board-frame theme-${custom.boardTheme} ${
                activeGodAvailable && godBendArmed ? 'god-aura' : ''
              } ${boardDicePulse ? 'dice-pulse' : ''}`}
            >
              <div className="board-grid">
                {isCosmicTheme && (
                  <div className="board-galaxy-underlay" aria-hidden="true">
                    <img
                      src={GALAXY_NEBULA_IMAGE}
                      alt="Cosmic spiral galaxy board surface"
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  </div>
                )}
                {board.map((row, r) =>
                  row.map((piece, c) => {
                    const isLightSq = (r + c) % 2 === 0;
                    const isLast =
                      lastMove &&
                      ((lastMove.fr === r && lastMove.fc === c) ||
                        (lastMove.tr === r && lastMove.tc === c));
                    const isCheckSq =
                      (lightKingCheck && lightKingCheck.r === r && lightKingCheck.c === c) ||
                      (darkKingCheck && darkKingCheck.r === r && darkKingCheck.c === c);
                    const isCursor = cursor.r === r && cursor.c === c;
                    const isSelected = selected && selected.r === r && selected.c === c;
                    const lm = legalMoves.find((m) => m.r === r && m.c === c);
                    const isOracleFrom = oracleHint && oracleHint.fr === r && oracleHint.fc === c;
                    const isOracleTo = oracleHint && oracleHint.r === r && oracleHint.c === c;
                    const isHidden = hiddenSq && hiddenSq.r === r && hiddenSq.c === c;

                    const blocksSight =
                      !!piece &&
                      !!selected &&
                      !isSelected &&
                      legalMoves.length > 0 &&
                      legalMoves.some(
                        (m) =>
                          Math.abs(m.c - c) <= 1 &&
                          (boardFlipped ? r < m.r : r > m.r) &&
                          Math.abs(r - m.r) <= 2
                      );

                    const showRankCoord = boardFlipped ? c === 7 : c === 0;
                    const showFileCoord = boardFlipped ? r === 0 : r === 7;

                    return (
                      <div
                        key={`${r}-${c}`}
                        data-r={r}
                        data-c={c}
                        onClick={() => handleSquareClick(r, c)}
                        className={`sq ${isLightSq ? 'sq-light' : 'sq-dark'} ${
                          isLast ? 'last-move' : ''
                        } ${isCheckSq ? 'in-check' : ''} ${isCursor ? 'cursor' : ''} ${
                          isSelected ? 'selected' : ''
                        } ${lm ? 'legal' : ''} ${lm?.godBend ? 'god-move' : ''} ${
                          lm && (piece || lm.epCapture) ? 'has-enemy' : ''
                        } ${isOracleFrom ? 'oracle-from' : ''} ${isOracleTo ? 'oracle-to' : ''}`}
                      >
                        {showRankCoord && (
                          <span
                            className="coord-label"
                            style={{ top: 2, left: boardFlipped ? undefined : 3, right: boardFlipped ? 3 : undefined }}
                          >
                            {8 - r}
                          </span>
                        )}
                        {showFileCoord && (
                          <span
                            className="coord-label"
                            style={{ bottom: 1, right: boardFlipped ? undefined : 3, left: boardFlipped ? 3 : undefined }}
                          >
                            {FILES[c]}
                          </span>
                        )}

                        {piece && !isHidden && (
                          <div
                            className={`piece-3d faction-${piece.faction} rank-${piece.type} pedestal-${custom.pedestalStyle} scale-${custom.pieceScale} ${
                              piece.faction === turn && !endState ? 'active-turn' : ''
                            } ${arrivedSq && arrivedSq.r === r && arrivedSq.c === c ? 'arrived' : ''} ${
                              blocksSight ? 'sight-dim' : ''
                            }`}
                          >
                            {isSelected && (
                              <div className="float-nameplate">
                                {piece.name} ({ROLE_NAMES[piece.type]})
                              </div>
                            )}
                            <div className="mini-base" />
                            <div
                              className="mini-figure"
                              dangerouslySetInnerHTML={{ __html: buildCustomPieceSVG(piece, custom) }}
                            />
                            {tagMode !== 'off' && (
                              <div className={`role-badge ${tagMode === 'name' ? 'tag-name' : ''}`}>
                                {tagMode === 'name' ? piece.name : piece.type}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          {/* Bottom Piece Inspector Bar */}
          <div className="z-10 flex w-full flex-wrap items-center justify-between gap-2 rounded-md border border-white/10 bg-[#0a0f14]/95 px-3 py-2 text-xs">
            <div className="flex min-w-0 items-center gap-2">
              {inspected && (
                <>
                  <strong
                    className={`shrink-0 ${
                      inspected.faction === 'light' ? 'text-[#b8d194]' : 'text-[#f09595]'
                    }`}
                  >
                    {inspected.name} ({ROLE_NAMES[inspected.type]})
                  </strong>
                  <span className="truncate text-[#8da0ac]">· {inspected.power}</span>
                </>
              )}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onOpenRadio}
                className="inline-flex items-center gap-1 rounded border border-[#d4a64a]/50 bg-[#141d25] px-2.5 py-1 text-xs font-medium text-[#ebc570] hover:border-[#d4a64a] whitespace-nowrap"
              >
                <Radio className="h-3.5 w-3.5" />
                Radio
              </button>
              <button
                type="button"
                onClick={() => soundEngine.toggleDeck(soundEngine.activeDeck().id)}
                className="inline-flex items-center gap-1 rounded border border-[#8da668]/50 bg-[#141d25] px-2.5 py-1 text-xs font-medium text-[#b8d194] hover:border-[#8da668] whitespace-nowrap"
              >
                <Play className="h-3.5 w-3.5" />
                Deck Play
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT DOCK: Per-Faction Rift, Captured Roster, SAN Moves & Battle Log */}
        {!theaterMode && (
          <div className="flex flex-col gap-3 rounded-lg border border-white/10 bg-[#0e141a]/95 p-4">
            {/* Per-Faction Rift Meters */}
            <div className="space-y-2.5 border-b border-white/10 pb-3">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-semibold text-[#e6eef3]">Multiverse Rift &amp; Clocks</h2>
                <span className="font-mono-num text-[11px] text-[#7c909d]">
                  50-Move: {Math.floor(halfMoveClock / 2)}/50
                </span>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="font-medium text-[#b8d194]">
                    Light Rift · Commit {commitment.light}
                  </span>
                  <span className="font-mono-num text-[#d4a64a]">
                    {riftCharge.light}% {godCharges.light > 0 ? `· ∞×${godCharges.light}` : ''}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded bg-[#06090d]">
                  <div
                    className="h-full bg-gradient-to-r from-[#465732] to-[#d4a64a] transition-all duration-300"
                    style={{ width: `${Math.min(100, riftCharge.light)}%` }}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="font-medium text-[#f09595]">
                    Dark Rift · Commit {commitment.dark}
                  </span>
                  <span className="font-mono-num text-[#d4a64a]">
                    {riftCharge.dark}% {godCharges.dark > 0 ? `· ∞×${godCharges.dark}` : ''}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded bg-[#06090d]">
                  <div
                    className="h-full bg-gradient-to-r from-[#6b2222] to-[#d4a64a] transition-all duration-300"
                    style={{ width: `${Math.min(100, riftCharge.dark)}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Captured Pieces */}
            <div className="space-y-2 border-b border-white/10 pb-3 text-xs">
              <h2 className="font-semibold text-[#e6eef3]">Captured Roster</h2>
              <div>
                <div className="text-[11px] text-[#8da668]">
                  Dark Fallen ({capturedDark.length})
                </div>
                <div className="mt-0.5 text-[11px] leading-relaxed text-[#a6b8c4]">
                  {capturedDark.length
                    ? sortCaptured(capturedDark)
                        .map((p) => `${p.name}(${p.type})`)
                        .join(' · ')
                    : 'None yet'}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#e07272]">
                  Light Fallen ({capturedLight.length})
                </div>
                <div className="mt-0.5 text-[11px] leading-relaxed text-[#a6b8c4]">
                  {capturedLight.length
                    ? sortCaptured(capturedLight)
                        .map((p) => `${p.name}(${p.type})`)
                        .join(' · ')
                    : 'None yet'}
                </div>
              </div>
            </div>

            {/* Tabbed SAN Move History & Battle Log */}
            <div className="flex min-h-[220px] flex-1 flex-col">
              <div className="mb-2 flex items-center gap-1 rounded-md bg-[#090d11] p-0.5">
                <button
                  type="button"
                  onClick={() => setRightTab('moves')}
                  className={`flex-1 rounded py-1 text-xs font-medium transition-colors ${
                    rightTab === 'moves' ? 'bg-[#1a2530] text-white' : 'text-[#7c909d] hover:text-white'
                  }`}
                >
                  Moves ({moveHistory.length})
                </button>
                <button
                  type="button"
                  onClick={() => setRightTab('log')}
                  className={`flex-1 rounded py-1 text-xs font-medium transition-colors ${
                    rightTab === 'log' ? 'bg-[#1a2530] text-white' : 'text-[#7c909d] hover:text-white'
                  }`}
                >
                  Battle Log
                </button>
              </div>

              {rightTab === 'moves' ? (
                <div className="font-mono-num flex-1 overflow-y-auto rounded-md border border-white/10 bg-[#070a0e] p-2.5 text-xs max-h-[340px]">
                  {movePairs.length === 0 ? (
                    <div className="py-8 text-center text-[#5c707d]">No moves played yet.</div>
                  ) : (
                    <div className="space-y-1">
                      {movePairs.map((pair) => (
                        <div
                          key={pair.num}
                          className="grid grid-cols-[28px_1fr_1fr] items-center gap-2 border-b border-white/5 pb-1"
                        >
                          <span className="text-[#5c707d]">{pair.num}.</span>
                          <span className="text-[#cde0b0]" title={pair.light?.pieceName}>
                            {pair.light?.san || ''}
                          </span>
                          <span className="text-[#f0a5a5]" title={pair.dark?.pieceName}>
                            {pair.dark?.san || ''}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="font-mono-num flex-1 space-y-1.5 overflow-y-auto rounded-md border border-white/10 bg-[#070a0e] p-2.5 text-[11px] max-h-[340px]">
                  {logs.map((entry) => (
                    <div
                      key={entry.id}
                      className={
                        entry.tone === 'light'
                          ? 'text-[#b8d194]'
                          : entry.tone === 'dark'
                            ? 'text-[#f09595]'
                            : entry.tone === 'gold'
                              ? 'font-semibold text-[#ebc570]'
                              : 'text-[#8da0ac]'
                      }
                    >
                      <span className="text-[#556773]">[{entry.time}] </span>
                      {entry.text}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
