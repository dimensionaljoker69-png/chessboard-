import { Faction, Piece, PieceType } from './types';

export type PieceStyleId = 'citadel' | 'celestial' | 'staunton' | 'cyber' | 'obsidian';
export type BoardThemeId = 'galaxy' | 'deep_cosmos' | 'supernova' | 'citadel_slate';
export type PedestalStyleId = 'astral' | 'ring' | 'hex';
export type PieceScaleId = 'standard' | 'heroic';
export type GalaxyIntensity = 'calm' | 'vivid' | 'warp';

export interface FactionPalette {
  id: string;
  label: string;
  primary: string;   // stroke / rim / bright trim
  body: string;      // main silhouette fill
  accent: string;    // core gem / highlight
  baseBg: string;    // pedestal radial fill
  badgeText: string; // role tag text color
}

export interface ArenaCustomization {
  pieceStyle: PieceStyleId;
  lightPalette: string;
  darkPalette: string;
  pedestalStyle: PedestalStyleId;
  pieceScale: PieceScaleId;
  boardTheme: BoardThemeId;
  galaxyIntensity: GalaxyIntensity;
}

export const GALAXY_NEBULA_IMAGE = '/src/assets/images/galaxy_board_nebula_1796343032025.jpg';

export const DEFAULT_CUSTOMIZATION: ArenaCustomization = {
  pieceStyle: 'celestial',
  lightPalette: 'starlight_ivory',
  darkPalette: 'crimson_obsidian',
  pedestalStyle: 'astral',
  pieceScale: 'standard',
  boardTheme: 'galaxy',
  galaxyIntensity: 'vivid',
};

export const PIECE_STYLES: { id: PieceStyleId; label: string; note: string }[] = [
  { id: 'celestial', label: 'Astral Sovereign', note: 'Star-forged orbital crowns & comet silhouettes' },
  { id: 'citadel', label: 'Citadel Relics', note: 'Original Wolf Citadel sculpted miniatures' },
  { id: 'staunton', label: 'Grandmaster', note: 'Classic tournament Staunton architectural profiles' },
  { id: 'cyber', label: 'Mecha Vanguard', note: 'Armored angular plates & reactor visors' },
  { id: 'obsidian', label: 'Runic Crystal', note: 'Faceted shards & floating prism cores' },
];

export const BOARD_THEMES: {
  id: BoardThemeId;
  label: string;
  note: string;
  swatch: string;
  isCosmic: boolean;
}[] = [
  {
    id: 'galaxy',
    label: 'Spiral Galaxy',
    note: 'Swirling nebula arms shining through starlight glass tiles',
    swatch: 'linear-gradient(135deg, #1b2d5e 0%, #5b3b8c 50%, #e0ae56 100%)',
    isCosmic: true,
  },
  {
    id: 'deep_cosmos',
    label: 'Abyssal Nebula',
    note: 'Deep indigo void with teal aurora & constellations',
    swatch: 'linear-gradient(135deg, #06142e 0%, #0f4c6b 55%, #38bdf8 100%)',
    isCosmic: true,
  },
  {
    id: 'supernova',
    label: 'Supernova Gold',
    note: 'Solar corona nebula with warm amber-bronze cosmic tiles',
    swatch: 'linear-gradient(135deg, #2b1226 0%, #7d2f3c 50%, #f0b84c 100%)',
    isCosmic: true,
  },
  {
    id: 'citadel_slate',
    label: 'Citadel Slate',
    note: 'Classic dark carved stone & matte steel board',
    swatch: 'linear-gradient(135deg, #21313c 0%, #0d1318 100%)',
    isCosmic: false,
  },
];

export const LIGHT_PALETTES: FactionPalette[] = [
  {
    id: 'starlight_ivory',
    label: 'Starlight Ivory',
    primary: '#eef6ff',
    body: '#3a4a63',
    accent: '#f5cf76',
    baseBg: 'radial-gradient(circle, #7f97ba 0%, #2a374d 72%, #0c121e 100%)',
    badgeText: '#f4f9ff',
  },
  {
    id: 'emerald_gold',
    label: 'Citadel Sage',
    primary: '#9ab574',
    body: '#253119',
    accent: '#ebc570',
    baseBg: 'radial-gradient(circle, #657949 0%, #27311a 75%, #0d1208 100%)',
    badgeText: '#eaf6da',
  },
  {
    id: 'astral_cyan',
    label: 'Astral Cyan',
    primary: '#67e8f9',
    body: '#12384a',
    accent: '#e0faff',
    baseBg: 'radial-gradient(circle, #2b7b94 0%, #0e2e3d 75%, #051218 100%)',
    badgeText: '#dcfafe',
  },
  {
    id: 'solar_amber',
    label: 'Solar Gold',
    primary: '#fbbf24',
    body: '#422c0d',
    accent: '#fef08a',
    baseBg: 'radial-gradient(circle, #9c6d1a 0%, #422b09 75%, #170e03 100%)',
    badgeText: '#fef3c7',
  },
  {
    id: 'rose_quartz',
    label: 'Rose Quartz',
    primary: '#f9a8d4',
    body: '#471d37',
    accent: '#fde68a',
    baseBg: 'radial-gradient(circle, #9d4b7b 0%, #421931 75%, #170711 100%)',
    badgeText: '#fce7f3',
  },
  {
    id: 'plasma_mint',
    label: 'Aurora Mint',
    primary: '#6ee7b7',
    body: '#113a2f',
    accent: '#d1fae5',
    baseBg: 'radial-gradient(circle, #287a61 0%, #0d3328 75%, #04140f 100%)',
    badgeText: '#d1fae5',
  },
];

export const DARK_PALETTES: FactionPalette[] = [
  {
    id: 'crimson_obsidian',
    label: 'Crimson Void',
    primary: '#e05a5a',
    body: '#431111',
    accent: '#ff9e9e',
    baseBg: 'radial-gradient(circle, #822b2b 0%, #371010 75%, #120404 100%)',
    badgeText: '#ffdada',
  },
  {
    id: 'void_amethyst',
    label: 'Void Amethyst',
    primary: '#c084fc',
    body: '#2a1242',
    accent: '#f0abfc',
    baseBg: 'radial-gradient(circle, #6d339e 0%, #2b1045 75%, #0e0418 100%)',
    badgeText: '#f3e8ff',
  },
  {
    id: 'nebula_magenta',
    label: 'Nebula Flare',
    primary: '#f43f5e',
    body: '#3e0c20',
    accent: '#fda4af',
    baseBg: 'radial-gradient(circle, #8f1d3e 0%, #3d0a1a 75%, #140309 100%)',
    badgeText: '#ffe4e6',
  },
  {
    id: 'eclipse_indigo',
    label: 'Eclipse Cobalt',
    primary: '#818cf8',
    body: '#181c4a',
    accent: '#c7d2fe',
    baseBg: 'radial-gradient(circle, #3f489e 0%, #171b45 75%, #07091a 100%)',
    badgeText: '#e0e7ff',
  },
  {
    id: 'molten_ember',
    label: 'Molten Ember',
    primary: '#fb923c',
    body: '#421909',
    accent: '#fed7aa',
    baseBg: 'radial-gradient(circle, #9a3f15 0%, #401706 75%, #170702 100%)',
    badgeText: '#ffedd5',
  },
  {
    id: 'abyssal_teal',
    label: 'Abyssal Chrome',
    primary: '#2dd4bf',
    body: '#0c2c30',
    accent: '#99f6e4',
    baseBg: 'radial-gradient(circle, #176661 0%, #092a2b 75%, #031012 100%)',
    badgeText: '#ccfbf1',
  },
];

const STORAGE_CUSTOM_KEY = 'wolf_citadel_custom_v6';

export function loadCustomization(): ArenaCustomization {
  try {
    const raw = localStorage.getItem(STORAGE_CUSTOM_KEY);
    if (!raw) return DEFAULT_CUSTOMIZATION;
    const parsed = JSON.parse(raw) as Partial<ArenaCustomization>;
    return {
      pieceStyle: PIECE_STYLES.some((s) => s.id === parsed.pieceStyle)
        ? (parsed.pieceStyle as PieceStyleId)
        : DEFAULT_CUSTOMIZATION.pieceStyle,
      lightPalette: LIGHT_PALETTES.some((p) => p.id === parsed.lightPalette)
        ? (parsed.lightPalette as string)
        : DEFAULT_CUSTOMIZATION.lightPalette,
      darkPalette: DARK_PALETTES.some((p) => p.id === parsed.darkPalette)
        ? (parsed.darkPalette as string)
        : DEFAULT_CUSTOMIZATION.darkPalette,
      pedestalStyle:
        parsed.pedestalStyle === 'astral' || parsed.pedestalStyle === 'ring' || parsed.pedestalStyle === 'hex'
          ? parsed.pedestalStyle
          : DEFAULT_CUSTOMIZATION.pedestalStyle,
      pieceScale:
        parsed.pieceScale === 'standard' || parsed.pieceScale === 'heroic'
          ? parsed.pieceScale
          : DEFAULT_CUSTOMIZATION.pieceScale,
      boardTheme: BOARD_THEMES.some((b) => b.id === parsed.boardTheme)
        ? (parsed.boardTheme as BoardThemeId)
        : DEFAULT_CUSTOMIZATION.boardTheme,
      galaxyIntensity:
        parsed.galaxyIntensity === 'calm' ||
        parsed.galaxyIntensity === 'vivid' ||
        parsed.galaxyIntensity === 'warp'
          ? parsed.galaxyIntensity
          : DEFAULT_CUSTOMIZATION.galaxyIntensity,
    };
  } catch {
    return DEFAULT_CUSTOMIZATION;
  }
}

export function saveCustomization(custom: ArenaCustomization): void {
  try {
    localStorage.setItem(STORAGE_CUSTOM_KEY, JSON.stringify(custom));
  } catch {
    // ignore storage errors
  }
}

export function getFactionPalette(faction: Faction, custom: ArenaCustomization): FactionPalette {
  if (faction === 'light') {
    return LIGHT_PALETTES.find((p) => p.id === custom.lightPalette) || LIGHT_PALETTES[0];
  }
  return DARK_PALETTES.find((p) => p.id === custom.darkPalette) || DARK_PALETTES[0];
}

function buildCitadelBody(type: PieceType, isL: boolean, c1: string, c2: string, acc: string): string {
  if (type === 'K') {
    return isL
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
  }
  if (type === 'Q') {
    return isL
      ? `<path d="M12 44 L8 18 L20 29 L26 11 L32 27 L38 11 L44 29 L56 18 L52 44 Z" fill="${c2}" stroke="${c1}" stroke-width="2.5"/>
         <circle cx="32" cy="36" r="6.5" fill="${acc}" stroke="#07090b" stroke-width="1.5"/>
         <rect x="14" y="46" width="36" height="9" rx="3" fill="${c1}"/>`
      : `<path d="M12 44 L8 16 L20 28 L27 10 L32 26 L37 10 L44 28 L56 16 L52 44 Z" fill="${c2}" stroke="${c1}" stroke-width="2.5"/>
         <path d="M33 20 L28 32 L35 37 L29 46" fill="none" stroke="${acc}" stroke-width="2.2"/>
         <rect x="14" y="46" width="36" height="9" rx="3" fill="${c1}"/>`;
  }
  if (type === 'R') {
    return `<path d="M12 12 H22 V20 H28 V12 H36 V20 H42 V12 H52 V28 L47 32 V50 H52 V56 H12 V50 H17 V32 L12 28 Z" fill="${c2}" stroke="${c1}" stroke-width="2.6" stroke-linejoin="round"/>
            <rect x="26" y="33" width="12" height="15" rx="2" fill="${acc}" opacity="0.9"/>`;
  }
  if (type === 'B') {
    return `<circle cx="32" cy="8" r="4.5" fill="${acc}"/>
            <path d="M32 13 C44 19 46 33 41 46 H23 C18 33 20 19 32 13 Z" fill="${c2}" stroke="${c1}" stroke-width="2.6"/>
            <line x1="25" y1="22" x2="39" y2="34" stroke="${acc}" stroke-width="3.2" stroke-linecap="round"/>
            <rect x="18" y="47" width="28" height="8" rx="3" fill="${c1}"/>`;
  }
  if (type === 'N') {
    return isL
      ? `<path d="M16 54 H48 V48 L43 44 C46 33 44 20 35 13 L33 6 L26 13 L13 21 L15 29 L24 27 L21 38 L16 48 Z" fill="${c2}" stroke="${c1}" stroke-width="2.6" stroke-linejoin="round"/>
         <polygon points="24,18 31,19 27,23" fill="${acc}"/>
         <path d="M35 18 Q40 28 36 42" fill="none" stroke="${acc}" stroke-width="2"/>`
      : `<path d="M16 54 H48 V48 L43 44 C46 33 44 20 35 13 L40 5 L28 12 L12 20 L15 29 L25 27 L21 38 L16 48 Z" fill="${c2}" stroke="${c1}" stroke-width="2.6" stroke-linejoin="round"/>
         <circle cx="26" cy="20" r="2.6" fill="${acc}"/>
         <path d="M35 18 Q41 28 37 42" fill="none" stroke="${acc}" stroke-width="2"/>`;
  }
  return `<circle cx="32" cy="22" r="10.5" fill="${c2}" stroke="${c1}" stroke-width="2.6"/>
          <path d="M22 33 H42 L47 52 H17 Z" fill="${c2}" stroke="${c1}" stroke-width="2.5" stroke-linejoin="round"/>
          <circle cx="32" cy="22" r="3.6" fill="${acc}"/>`;
}

function buildCelestialBody(type: PieceType, c1: string, c2: string, acc: string): string {
  if (type === 'K') {
    return `<ellipse cx="32" cy="14" rx="22" ry="6" fill="none" stroke="${acc}" stroke-width="2" opacity="0.85"/>
            <polygon points="32,2 36,12 46,14 36,16 32,26 28,16 18,14 28,12" fill="${acc}"/>
            <path d="M18 46 L22 24 L32 18 L42 24 L46 46 Z" fill="${c2}" stroke="${c1}" stroke-width="2.6" stroke-linejoin="round"/>
            <polygon points="32,27 38,36 32,44 26,36" fill="${acc}"/>
            <path d="M12 47 H52 L48 56 H16 Z" fill="${c1}" stroke="${acc}" stroke-width="1.6"/>`;
  }
  if (type === 'Q') {
    return `<path d="M20 14 A13 13 0 1 0 44 14 A10 10 0 1 1 20 14 Z" fill="${acc}"/>
            <circle cx="32" cy="12" r="4" fill="${c1}"/>
            <path d="M14 46 L11 22 L23 30 L32 18 L41 30 L53 22 L50 46 Z" fill="${c2}" stroke="${c1}" stroke-width="2.5" stroke-linejoin="round"/>
            <circle cx="32" cy="36" r="5" fill="${acc}"/>
            <rect x="15" y="47" width="34" height="8" rx="4" fill="${c1}"/>`;
  }
  if (type === 'R') {
    return `<polygon points="16,10 24,10 24,18 28,18 28,8 36,8 36,18 40,18 40,10 48,10 51,26 44,30 46,48 18,48 20,30 13,26" fill="${c2}" stroke="${c1}" stroke-width="2.5" stroke-linejoin="round"/>
            <polygon points="32,24 37,35 32,45 27,35" fill="${acc}"/>
            <rect x="14" y="49" width="36" height="7" rx="2.5" fill="${c1}"/>`;
  }
  if (type === 'B') {
    return `<circle cx="32" cy="13" r="8" fill="none" stroke="${acc}" stroke-width="2.2"/>
            <circle cx="32" cy="13" r="3" fill="${acc}"/>
            <path d="M32 16 C43 23 45 35 41 47 H23 C19 35 21 23 32 16 Z" fill="${c2}" stroke="${c1}" stroke-width="2.5"/>
            <path d="M26 30 L32 23 L38 30 L32 41 Z" fill="${acc}" opacity="0.9"/>
            <rect x="17" y="48" width="30" height="7" rx="3.5" fill="${c1}"/>`;
  }
  if (type === 'N') {
    return `<path d="M17 54 H48 L44 45 C47 32 45 19 35 11 L37 4 L27 10 L13 18 L15 27 L25 25 L22 36 L17 47 Z" fill="${c2}" stroke="${c1}" stroke-width="2.5" stroke-linejoin="round"/>
            <path d="M36 14 C46 16 52 24 54 32 C47 29 43 26 39 27" fill="none" stroke="${acc}" stroke-width="2.4" stroke-linecap="round"/>
            <polygon points="24,16 30,17 26,21" fill="${acc}"/>
            <circle cx="48" cy="21" r="2.2" fill="${acc}"/>`;
  }
  return `<polygon points="32,10 42,24 32,33 22,24" fill="${c2}" stroke="${c1}" stroke-width="2.5" stroke-linejoin="round"/>
          <polygon points="32,16 36,24 32,28 28,24" fill="${acc}"/>
          <path d="M23 34 H41 L46 52 H18 Z" fill="${c2}" stroke="${c1}" stroke-width="2.4" stroke-linejoin="round"/>`;
}

function buildStauntonBody(type: PieceType, c1: string, c2: string, acc: string): string {
  if (type === 'K') {
    return `<path d="M32 4 V16 M26 9 H38" stroke="${acc}" stroke-width="3.2" stroke-linecap="round"/>
            <path d="M22 17 C22 14 42 14 42 17 L45 26 C40 31 39 39 42 46 H22 C25 39 24 31 19 26 Z" fill="${c2}" stroke="${c1}" stroke-width="2.5" stroke-linejoin="round"/>
            <rect x="19" y="25" width="26" height="4" rx="2" fill="${acc}"/>
            <path d="M14 47 H50 C52 47 52 55 48 55 H16 C12 55 12 47 14 47 Z" fill="${c1}"/>`;
  }
  if (type === 'Q') {
    return `<circle cx="13" cy="14" r="3" fill="${acc}"/><circle cx="23" cy="9" r="3" fill="${acc}"/><circle cx="32" cy="7" r="3.4" fill="${acc}"/><circle cx="41" cy="9" r="3" fill="${acc}"/><circle cx="51" cy="14" r="3" fill="${acc}"/>
            <path d="M14 17 L20 30 L24 13 L30 28 L32 11 L34 28 L40 13 L44 30 L50 17 L46 46 H18 Z" fill="${c2}" stroke="${c1}" stroke-width="2.4" stroke-linejoin="round"/>
            <rect x="16" y="47" width="32" height="8" rx="3" fill="${c1}" stroke="${acc}" stroke-width="1.3"/>`;
  }
  if (type === 'R') {
    return `<path d="M14 10 H22 V17 H28 V10 H36 V17 H42 V10 H50 V23 L45 27 V46 H49 V55 H15 V46 H19 V27 L14 23 Z" fill="${c2}" stroke="${c1}" stroke-width="2.5" stroke-linejoin="round"/>
            <line x1="19" y1="27" x2="45" y2="27" stroke="${acc}" stroke-width="2.4"/>
            <line x1="18" y1="46" x2="46" y2="46" stroke="${acc}" stroke-width="2.4"/>`;
  }
  if (type === 'B') {
    return `<circle cx="32" cy="8" r="3.8" fill="${acc}"/>
            <path d="M32 12 C42 18 45 29 41 42 L44 46 H20 L23 42 C19 29 22 18 32 12 Z" fill="${c2}" stroke="${c1}" stroke-width="2.5"/>
            <line x1="27" y1="21" x2="38" y2="32" stroke="${acc}" stroke-width="2.8" stroke-linecap="round"/>
            <path d="M16 47 H48 L46 55 H18 Z" fill="${c1}"/>`;
  }
  if (type === 'N') {
    return `<path d="M17 54 H48 V48 L43 44 C46 34 45 21 36 13 L33 7 L27 12 C21 15 15 21 13 28 L19 31 L25 27 C24 34 20 40 17 48 Z" fill="${c2}" stroke="${c1}" stroke-width="2.5" stroke-linejoin="round"/>
            <circle cx="24" cy="20" r="2.2" fill="${acc}"/>
            <path d="M35 16 C40 22 41 33 38 44" fill="none" stroke="${acc}" stroke-width="2.2" stroke-linecap="round"/>`;
  }
  return `<circle cx="32" cy="18" r="8.5" fill="${c2}" stroke="${c1}" stroke-width="2.5"/>
          <rect x="21" y="27" width="22" height="4" rx="2" fill="${acc}"/>
          <path d="M24 31 H40 L45 48 H19 Z" fill="${c2}" stroke="${c1}" stroke-width="2.4" stroke-linejoin="round"/>
          <rect x="16" y="48" width="32" height="6" rx="2.5" fill="${c1}"/>`;
}

function buildCyberBody(type: PieceType, c1: string, c2: string, acc: string): string {
  if (type === 'K') {
    return `<polygon points="32,4 44,12 52,24 46,47 18,47 12,24 20,12" fill="${c2}" stroke="${c1}" stroke-width="2.6" stroke-linejoin="round"/>
            <polygon points="20,23 44,23 40,29 24,29" fill="${acc}"/>
            <polygon points="32,33 38,40 32,46 26,40" fill="${c1}"/>
            <polygon points="12,49 52,49 48,56 16,56" fill="${c1}" stroke="${acc}" stroke-width="1.4"/>`;
  }
  if (type === 'Q') {
    return `<polygon points="14,14 23,24 32,7 41,24 50,14 48,46 16,46" fill="${c2}" stroke="${c1}" stroke-width="2.5" stroke-linejoin="round"/>
            <polygon points="23,30 32,24 41,30 32,38" fill="${acc}"/>
            <line x1="16" y1="41" x2="48" y2="41" stroke="${acc}" stroke-width="2"/>
            <polygon points="14,48 50,48 46,55 18,55" fill="${c1}"/>`;
  }
  if (type === 'R') {
    return `<polygon points="12,11 24,11 24,19 40,19 40,11 52,11 52,29 45,33 47,49 17,49 19,33 12,29" fill="${c2}" stroke="${c1}" stroke-width="2.5" stroke-linejoin="round"/>
            <rect x="22" y="25" width="20" height="5" fill="${acc}"/>
            <rect x="27" y="34" width="10" height="11" fill="${acc}" opacity="0.8"/>
            <rect x="13" y="50" width="38" height="6" fill="${c1}"/>`;
  }
  if (type === 'B') {
    return `<polygon points="32,6 46,24 41,47 23,47 18,24" fill="${c2}" stroke="${c1}" stroke-width="2.5" stroke-linejoin="round"/>
            <polygon points="32,14 39,25 32,38 25,25" fill="${acc}"/>
            <polygon points="17,48 47,48 44,55 20,55" fill="${c1}"/>`;
  }
  if (type === 'N') {
    return `<polygon points="17,53 48,53 44,44 46,24 36,10 24,12 11,22 14,30 25,27 21,39" fill="${c2}" stroke="${c1}" stroke-width="2.5" stroke-linejoin="round"/>
            <polygon points="21,19 33,18 30,23 19,23" fill="${acc}"/>
            <line x1="36" y1="18" x2="40" y2="40" stroke="${acc}" stroke-width="2.4"/>`;
  }
  return `<polygon points="32,12 43,21 39,31 25,31 21,21" fill="${c2}" stroke="${c1}" stroke-width="2.5"/>
          <rect x="25" y="20" width="14" height="4" fill="${acc}"/>
          <polygon points="22,33 42,33 47,52 17,52" fill="${c2}" stroke="${c1}" stroke-width="2.4"/>`;
}

function buildObsidianBody(type: PieceType, c1: string, c2: string, acc: string): string {
  if (type === 'K') {
    return `<polygon points="32,3 42,17 54,13 46,45 18,45 10,13 22,17" fill="${c2}" stroke="${c1}" stroke-width="2.4" stroke-linejoin="round"/>
            <polygon points="32,12 39,29 32,42 25,29" fill="${acc}"/>
            <line x1="32" y1="3" x2="32" y2="45" stroke="#ffffff" stroke-width="1" opacity="0.45"/>
            <polygon points="14,47 50,47 45,56 19,56" fill="${c1}" stroke="${acc}" stroke-width="1.5"/>`;
  }
  if (type === 'Q') {
    return `<polygon points="32,6 39,22 53,16 45,46 19,46 11,16 25,22" fill="${c2}" stroke="${c1}" stroke-width="2.4" stroke-linejoin="round"/>
            <polygon points="32,18 38,31 32,41 26,31" fill="${acc}"/>
            <polygon points="16,47 48,47 44,55 20,55" fill="${c1}"/>`;
  }
  if (type === 'R') {
    return `<polygon points="16,10 26,15 32,8 38,15 48,10 46,47 18,47" fill="${c2}" stroke="${c1}" stroke-width="2.4" stroke-linejoin="round"/>
            <polygon points="32,18 39,32 32,44 25,32" fill="${acc}"/>
            <polygon points="15,48 49,48 46,55 18,55" fill="${c1}"/>`;
  }
  if (type === 'B') {
    return `<polygon points="32,5 45,28 38,47 26,47 19,28" fill="${c2}" stroke="${c1}" stroke-width="2.4" stroke-linejoin="round"/>
            <polygon points="32,14 37,28 32,41 27,28" fill="${acc}"/>
            <polygon points="18,48 46,48 43,55 21,55" fill="${c1}"/>`;
  }
  if (type === 'N') {
    return `<polygon points="16,54 47,54 43,43 47,26 37,7 26,14 12,21 16,30 26,27 21,40" fill="${c2}" stroke="${c1}" stroke-width="2.4" stroke-linejoin="round"/>
            <polygon points="27,17 34,20 29,26 22,22" fill="${acc}"/>
            <polygon points="37,16 43,27 38,39 34,28" fill="${acc}" opacity="0.65"/>`;
  }
  return `<polygon points="32,11 42,24 38,34 26,34 22,24" fill="${c2}" stroke="${c1}" stroke-width="2.4"/>
          <polygon points="32,17 36,24 32,30 28,24" fill="${acc}"/>
          <polygon points="23,36 41,36 46,52 18,52" fill="${c2}" stroke="${c1}" stroke-width="2.3"/>`;
}

export function buildCustomPieceSVG(
  piece: Pick<Piece, 'type' | 'faction'>,
  custom: ArenaCustomization
): string {
  const isL = piece.faction === 'light';
  const pal = getFactionPalette(piece.faction, custom);
  let body = '';

  switch (custom.pieceStyle) {
    case 'celestial':
      body = buildCelestialBody(piece.type, pal.primary, pal.body, pal.accent);
      break;
    case 'staunton':
      body = buildStauntonBody(piece.type, pal.primary, pal.body, pal.accent);
      break;
    case 'cyber':
      body = buildCyberBody(piece.type, pal.primary, pal.body, pal.accent);
      break;
    case 'obsidian':
      body = buildObsidianBody(piece.type, pal.primary, pal.body, pal.accent);
      break;
    case 'citadel':
    default:
      body = buildCitadelBody(piece.type, isL, pal.primary, pal.body, pal.accent);
      break;
  }

  return `<svg viewBox="0 0 64 60" aria-hidden="true">${body}</svg>`;
}
