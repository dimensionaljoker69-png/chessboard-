import { DiceRollPayload, Faction, PolarityEye } from './types';

export const EYES: Exclude<PolarityEye, 'BALANCED'>[] = [
  'LIGHT',
  'VOID',
  'CHAOS',
  'TRUTH',
  'MIRROR',
  'OMEGA',
];

export const DICE_SLOT_NAMES = [
  'D20 ACT',
  'D20 FATE',
  '8-EYE',
  '00 INF',
  'CHAOS 1',
  'CHAOS 2',
] as const;

export function cryptoRand(min: number, max: number): number {
  const range = max - min + 1;
  const arr = new Uint32Array(1);
  const maxValid = Math.floor(0xffffffff / range) * range;
  let v: number;
  do {
    crypto.getRandomValues(arr);
    v = arr[0];
  } while (v >= maxValid);
  return min + (v % range);
}

export function makeUUID(): string {
  return typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function generateDigitalRoll(roller: Faction): DiceRollPayload {
  return {
    rollUuid: makeUUID(),
    d1: cryptoRand(1, 20),
    d2: cryptoRand(1, 20),
    eye: EYES[cryptoRand(0, EYES.length - 1)],
    tens: cryptoRand(0, 9) * 10,
    c1: cryptoRand(1, 6),
    c2: cryptoRand(1, 6),
    roller,
  };
}

export function parseQuickRollInput(raw: string, roller: Faction): DiceRollPayload | null {
  const parts = raw.trim().split(/[\s,]+/);
  if (parts.length < 6) return null;
  const d1 = Math.max(1, Math.min(20, parseInt(parts[0], 10) || 1));
  const d2 = Math.max(1, Math.min(20, parseInt(parts[1], 10) || 1));
  const eye = EYES.find((e) => e.startsWith(parts[2].toUpperCase())) || 'LIGHT';
  const tens =
    parts[3] === '00' || parts[3] === '0'
      ? 0
      : Math.max(0, Math.min(90, Math.floor((parseInt(parts[3], 10) || 0) / 10) * 10));
  const c1 = Math.max(1, Math.min(6, parseInt(parts[4], 10) || 1));
  const c2 = Math.max(1, Math.min(6, parseInt(parts[5], 10) || 1));

  return {
    rollUuid: makeUUID(),
    d1,
    d2,
    eye,
    tens,
    c1,
    c2,
    roller,
  };
}

export interface DiceResolutionResult {
  effectiveAct: number;
  duelWon: boolean;
  isCrit: boolean;
  riftGainSelf: number;
  riftDrainEnemy: number;
  commitmentGain: number;
  unlockedGodByInfinity: boolean;
  polarityNote: string;
}

/**
 * Pure, deterministic resolver for the 6-Dice Cause & Effect engine.
 * Every single die (D20 ACT, D20 FATE, 8-EYE, 00 INF, CHAOS 1 & 2) has a concrete effect.
 */
export function resolveDiceRoll(
  roll: DiceRollPayload,
  equalizerEdge: number
): DiceResolutionResult {
  const effectiveAct = Math.min(20, roll.d1 + equalizerEdge);
  const duelWon = effectiveAct >= roll.d2;
  const isCrit = effectiveAct === 20;

  let chaosSum = roll.c1 + roll.c2;
  let riftGainSelf = chaosSum;
  let riftDrainEnemy = 0;
  let commitmentGain = duelWon ? (isCrit ? 5 : 2) : 0;
  let polarityNote = '';

  // Duel momentum & underdog comeback protection
  if (isCrit) {
    riftGainSelf += 15;
  } else if (!duelWon) {
    // Losing the duel fuels a +8% underdog comeback charge
    riftGainSelf += 8;
  }

  switch (roll.eye) {
    case 'CHAOS':
      riftGainSelf += chaosSum; // Doubles chaos dice contribution
      polarityNote = `Chaos Surge: +${chaosSum * 2}% Rift from doubled Chaos dice.`;
      break;
    case 'VOID':
      riftDrainEnemy = 15;
      polarityNote = 'Void Siphon: Drained 15% from enemy Rift Charge.';
      break;
    case 'OMEGA':
      riftGainSelf += 22;
      polarityNote = 'Omega Overdrive: +22% bonus Rift surge.';
      break;
    case 'TRUTH':
      polarityNote = 'Truth Oracle: Tactical recommendation illuminated on board.';
      break;
    case 'LIGHT':
      polarityNote = 'Light Radiance: Next capture grants +20% bonus Rift & +4 Commitment.';
      break;
    case 'MIRROR':
      polarityNote = 'Mirror Echo: Moving the same piece type as enemy last turn grants +18% Rift.';
      break;
  }

  return {
    effectiveAct,
    duelWon,
    isCrit,
    riftGainSelf,
    riftDrainEnemy,
    commitmentGain,
    unlockedGodByInfinity: roll.tens === 0,
    polarityNote,
  };
}
