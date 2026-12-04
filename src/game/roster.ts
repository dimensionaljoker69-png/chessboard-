import { Piece, PieceTemplate, PieceType, PolarityEye } from './types';

export const ROLE_NAMES: Record<PieceType, string> = {
  K: 'King',
  Q: 'Queen',
  R: 'Rook',
  B: 'Bishop',
  N: 'Knight',
  P: 'Pawn',
};

export const PIECE_VALUES: Record<PieceType, number> = {
  P: 100,
  N: 320,
  B: 330,
  R: 500,
  Q: 900,
  K: 20000,
};

export const MATERIAL_DISPLAY_VALUES: Record<PieceType, number> = {
  P: 1,
  N: 3,
  B: 3,
  R: 5,
  Q: 9,
  K: 0,
};

export const LIGHT_BACK: PieceTemplate[] = [
  { id: 'absolute', type: 'R', name: 'Absolute', power: 'Indestructible Kinetic Shield' },
  { id: 'saberwolf', type: 'N', name: 'Saberwolf', power: 'Lycanthrope Sonic Howl' },
  { id: 'enigma', type: 'B', name: 'Enigma', power: 'Time, Dreams & Arcane Code' },
  { id: 'toymaker', type: 'Q', name: 'Toymaker', power: 'Tech & Illusion Mastery' },
  { id: 'dim_joker', type: 'K', name: 'Dim. Joker', power: 'Reality Bending Architect' },
  { id: 'moonbeam', type: 'B', name: 'Moonbeam', power: 'Lunar Shield & Healing Aura' },
  { id: 'coffee_queen', type: 'N', name: 'Coffee Queen', power: 'Hyper-Speed Energy Blasts' },
  { id: 'techtonic', type: 'R', name: 'Techtonic', power: 'Earthquake & Terrain Control' },
];

export const LIGHT_PAWNS: PieceTemplate[] = [
  { id: 'glitch', type: 'P', name: 'Glitch', power: 'Digital Phase & System Hack' },
  { id: 'hellscream', type: 'P', name: 'Hellscream', power: 'Mountain-Shattering Sonic Roar' },
  { id: 'boomer', type: 'P', name: 'Boomer', power: 'Concussive Explosive Force' },
  { id: 'typhoon', type: 'P', name: 'Typhoon', power: 'Storm & Lightning Conduit' },
  { id: 'dragon_wisp', type: 'P', name: 'Dragon Wisp', power: 'Ancient Dragonfire Constructs' },
  { id: 'smokey', type: 'P', name: 'Smokey', power: 'Smoke Vortex & Barrier' },
  { id: 'lilac', type: 'P', name: 'Lilac', power: 'Matter Morph & Stealth' },
  { id: 'legion', type: 'P', name: 'Legion', power: 'Infinite Tactical Clones' },
];

export const LIGHT_PROMO: PieceTemplate[] = [
  { id: 'turbo_tinker', type: 'Q', name: 'Turbo Tinker', power: 'Atomic Deconstruct (Queen)' },
  { id: 'cringer', type: 'R', name: 'Cringer', power: 'Liquid Courage (Rook)' },
  { id: 'slow_mo', type: 'B', name: 'Slow-mo', power: 'Time Field (Bishop)' },
  { id: 'hendrix', type: 'N', name: 'Hendrix', power: 'Mini Legion Strike (Knight)' },
];

export const DARK_BACK: PieceTemplate[] = [
  { id: 'tyran', type: 'R', name: 'Tyran', power: 'Dark Mirror Telekinetic Force' },
  { id: 'corruptor', type: 'N', name: 'Corruptor', power: 'Teleport & Soul Corruption' },
  { id: 'siren', type: 'B', name: 'The Siren', power: 'Energy Siphon & Allure' },
  { id: 'twisted_toymaker', type: 'Q', name: 'Twisted Toy', power: 'Fractured Guilt & Nightmares' },
  { id: 'puppeteer', type: 'K', name: 'Puppeteer', power: 'Mind Control & Invisible Strings' },
  { id: 'enchantress', type: 'B', name: 'Enchantress', power: 'Devouring Chaos Vortex' },
  { id: 'hollow_man', type: 'N', name: 'Hollow Man', power: 'Invisibility & Building Shockwave' },
  { id: 'brute', type: 'R', name: 'The Brute', power: 'Relentless Superhuman Strength' },
];

export const DARK_PAWNS: PieceTemplate[] = [
  { id: 'despairling', type: 'P', name: 'Despairling', power: 'Vortex of Agony' },
  { id: 'twisted_hunter', type: 'P', name: 'Twisted Hnt', power: 'Unmaking Shadow Predator' },
  { id: 'corpse_fly', type: 'P', name: 'Corpse Fly', power: 'Swarm of Dark Thoughts' },
  { id: 'despair_leech', type: 'P', name: 'Desp. Leech', power: 'Emotional Residue Drain' },
  { id: 'clock_beast', type: 'P', name: 'Clock Beast', power: 'Corrupted Gear Construct' },
  { id: 'dark_ooze', type: 'P', name: 'Dark Ooze', power: 'Reality Rot Construct' },
  { id: 'shadow_minion', type: 'P', name: 'Shdw Minion', power: 'Puppeteer Carnival Drone' },
  { id: 'void_echo', type: 'P', name: 'Void Echo', power: 'Anti-Knowledge Distortion' },
];

export const DARK_PROMO: PieceTemplate[] = [
  { id: 'shadow_scourge', type: 'Q', name: 'Shadow Scourge', power: 'Avatar of Despair (Queen)' },
  { id: 'void_warden', type: 'R', name: 'Void Warden', power: 'Dark Bastion (Rook)' },
  { id: 'nightmare', type: 'B', name: 'Nightmare', power: 'Mind Fracture (Bishop)' },
  { id: 'dark_stalker', type: 'N', name: 'Dark Stalker', power: 'Shadow Leap (Knight)' },
];

export const POLARITY_RULES: Record<PolarityEye, { label: string; summary: string }> = {
  BALANCED: {
    label: 'Balanced',
    summary: 'Standard FIDE rhythm. Roll the 6 dice before moving to charge Rift & Polarity.',
  },
  LIGHT: {
    label: 'Light — Radiance',
    summary: 'Captures this turn grant +20% bonus Rift Charge and +4 Commitment.',
  },
  VOID: {
    label: 'Void — Siphon',
    summary: 'Drains 15% from the opposing faction Rift meter immediately upon rolling.',
  },
  CHAOS: {
    label: 'Chaos — Surge',
    summary: 'Doubles the Chaos dice Rift gain (2x C1+C2) and modulates DJ filter.',
  },
  TRUTH: {
    label: 'Truth — Oracle Sight',
    summary: 'Highlights the engine-recommended tactical move directly on the 3D board.',
  },
  MIRROR: {
    label: 'Mirror — Echo Step',
    summary: 'Moving the same piece class your opponent just moved grants +18% Rift.',
  },
  OMEGA: {
    label: 'Omega — Overdrive',
    summary: 'Surges +22% immediate Rift energy toward unlocking a God Mode Warp.',
  },
};

export function buildMiniatureSVG(piece: Pick<Piece, 'type' | 'faction'>): string {
  const isL = piece.faction === 'light';
  const c1 = isL ? '#9ab574' : '#d65252';
  const c2 = isL ? '#253119' : '#431111';
  const acc = isL ? '#ebc570' : '#ff9494';
  let body = '';

  if (piece.type === 'K') {
    body = isL
      ? `<path d="M10 44 L8 18 L21 28 L32 6 L43 28 L56 18 L54 44 Z" fill="${c2}" stroke="#ebc570" stroke-width="2.8"/>
         <circle cx="8" cy="16" r="4" fill="#ebc570"/><circle cx="32" cy="5" r="4.5" fill="#ebc570"/><circle cx="56" cy="16" r="4" fill="#ebc570"/>
         <polygon points="32,22 41,33 32,44 23,33" fill="${acc}"/>
         <rect x="12" y="46" width="40" height="10" rx="3" fill="${c1}" stroke="#ebc570" stroke-width="1.8"/>`
      : `<line x1="10" y1="12" x2="54" y2="12" stroke="#ebc570" stroke-width="4" stroke-linecap="round"/>
         <line x1="32" y1="3" x2="32" y2="21" stroke="#ebc570" stroke-width="3.6"/>
         <line x1="16" y1="12" x2="20" y2="38" stroke="${acc}" stroke-width="1.4" stroke-dasharray="2,2"/>
         <line x1="48" y1="12" x2="44" y2="38" stroke="${acc}" stroke-width="1.4" stroke-dasharray="2,2"/>
         <path d="M18 24 L32 18 L46 24 L44 48 L20 48 Z" fill="${c2}" stroke="${c1}" stroke-width="2.6"/>
         <circle cx="26" cy="34" r="2.8" fill="#ebc570"/><circle cx="38" cy="34" r="2.8" fill="#ebc570"/>
         <rect x="14" y="48" width="36" height="8" rx="3" fill="${c1}" stroke="#ebc570" stroke-width="1.6"/>`;
  } else if (piece.type === 'Q') {
    body = isL
      ? `<path d="M12 44 L8 18 L20 29 L26 11 L32 27 L38 11 L44 29 L56 18 L52 44 Z" fill="${c2}" stroke="${c1}" stroke-width="2.5"/>
         <circle cx="32" cy="36" r="6.5" fill="${acc}" stroke="#07090b" stroke-width="1.5"/>
         <rect x="14" y="46" width="36" height="9" rx="3" fill="${c1}"/>`
      : `<path d="M12 44 L8 16 L20 28 L27 10 L32 26 L37 10 L44 28 L56 16 L52 44 Z" fill="${c2}" stroke="${c1}" stroke-width="2.5"/>
         <path d="M33 20 L28 32 L35 37 L29 46" fill="none" stroke="${acc}" stroke-width="2.2"/>
         <rect x="14" y="46" width="36" height="9" rx="3" fill="${c1}"/>`;
  } else if (piece.type === 'R') {
    body = `<path d="M12 12 H22 V20 H28 V12 H36 V20 H42 V12 H52 V28 L47 32 V50 H52 V56 H12 V50 H17 V32 L12 28 Z" fill="${c2}" stroke="${c1}" stroke-width="2.6" stroke-linejoin="round"/>
            <rect x="26" y="33" width="12" height="15" rx="2" fill="${acc}" opacity="0.9"/>`;
  } else if (piece.type === 'B') {
    body = `<circle cx="32" cy="8" r="4.5" fill="${acc}"/>
            <path d="M32 13 C44 19 46 33 41 46 H23 C18 33 20 19 32 13 Z" fill="${c2}" stroke="${c1}" stroke-width="2.6"/>
            <line x1="25" y1="22" x2="39" y2="34" stroke="${acc}" stroke-width="3.2" stroke-linecap="round"/>
            <rect x="18" y="47" width="28" height="8" rx="3" fill="${c1}"/>`;
  } else if (piece.type === 'N') {
    body = isL
      ? `<path d="M16 54 H48 V48 L43 44 C46 33 44 20 35 13 L33 6 L26 13 L13 21 L15 29 L24 27 L21 38 L16 48 Z" fill="${c2}" stroke="${c1}" stroke-width="2.6" stroke-linejoin="round"/>
         <polygon points="24,18 31,19 27,23" fill="${acc}"/>
         <path d="M35 18 Q40 28 36 42" fill="none" stroke="${acc}" stroke-width="2"/>`
      : `<path d="M16 54 H48 V48 L43 44 C46 33 44 20 35 13 L40 5 L28 12 L12 20 L15 29 L25 27 L21 38 L16 48 Z" fill="${c2}" stroke="${c1}" stroke-width="2.6" stroke-linejoin="round"/>
         <circle cx="26" cy="20" r="2.6" fill="${acc}"/>
         <path d="M35 18 Q41 28 37 42" fill="none" stroke="${acc}" stroke-width="2"/>`;
  } else {
    body = `<circle cx="32" cy="22" r="10.5" fill="${c2}" stroke="${c1}" stroke-width="2.6"/>
            <path d="M22 33 H42 L47 52 H17 Z" fill="${c2}" stroke="${c1}" stroke-width="2.5" stroke-linejoin="round"/>
            <circle cx="32" cy="22" r="3.6" fill="${acc}"/>`;
  }
  return `<svg viewBox="0 0 64 60" aria-hidden="true">${body}</svg>`;
}
