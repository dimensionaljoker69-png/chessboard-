import type { PolarityEye } from '../game/types';

export type DeckId = 'A' | 'B';
export type SynthBank = 'synth' | 'drums' | 'chaos';
export type SynthScaleId = 'd_minor_432' | 'a_minor_432' | 'phrygian_432' | 'c_minor_440';

export const LOCK_432_RATIO = 432 / 440;
export const BASE_OMEGA = (33.333 / 60) * Math.PI * 2;

export const PAD_KEYS = ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'a', 's', 'd', 'f', 'g', 'h', 'j', 'k'];
export const HOOK_KEYS = ['5', '6', '7', '8', '9', '0'];

export interface GroovePreset {
  id: string;
  name: string;
  bpm: number;
  style: 'citadel' | 'trap' | 'boombap' | 'techno' | 'halftime' | 'dnb';
}

export const GROOVE_PRESETS: GroovePreset[] = [
  { id: 'citadel_432', name: '432Hz Citadel Groove', bpm: 120, style: 'citadel' },
  { id: 'shadow_trap', name: 'Shadow Trap 808', bpm: 136, style: 'trap' },
  { id: 'boombap_break', name: 'Boom Bap Vinyl Break', bpm: 94, style: 'boombap' },
  { id: 'dark_techno', name: 'Dark Warehouse Techno', bpm: 130, style: 'techno' },
  { id: 'halftime_ritual', name: 'Halftime Bass Ritual', bpm: 140, style: 'halftime' },
  { id: 'liquid_dnb', name: 'Liquid DnB Roll', bpm: 168, style: 'dnb' },
];

export const SYNTH_SCALES: Record<SynthScaleId, { label: string; freqs: number[] }> = {
  d_minor_432: {
    label: '432Hz D Minor (Heroic)',
    freqs: [72.08, 80.91, 85.72, 96.22, 108.0, 114.42, 128.43, 144.16, 161.82, 171.44, 192.43, 216.0, 228.84, 256.87, 288.33, 323.63],
  },
  a_minor_432: {
    label: '432Hz A Minor (Natural)',
    freqs: [54.0, 60.61, 64.22, 72.08, 80.91, 85.72, 96.22, 108.0, 121.23, 128.43, 144.16, 161.82, 171.44, 192.43, 216.0, 242.45],
  },
  phrygian_432: {
    label: '432Hz Phrygian (Dark)',
    freqs: [54.0, 57.21, 64.22, 72.08, 80.91, 85.72, 96.22, 108.0, 114.42, 128.43, 144.16, 161.82, 171.44, 192.43, 216.0, 228.84],
  },
  c_minor_440: {
    label: '440Hz C Minor (Club)',
    freqs: [65.41, 73.42, 77.78, 87.31, 98.0, 103.83, 116.54, 130.81, 146.83, 155.56, 174.61, 196.0, 207.65, 233.08, 261.63, 293.66],
  },
};

export const SYNTH_BANKS: Record<SynthBank, string[]> = {
  synth: [
    '808 SUB', 'REESE BASS', 'ACID 303', 'FM GROWL',
    '432 DRONE', 'SUPERSAW', 'IND CHORD', 'DARK ORGAN',
    'SUB DROP', 'PLUCK', 'HOOVER', 'WOBBLE',
    'CHIME 864', 'CHOIR PAD', 'METALLIC', 'VOID HUM',
  ],
  drums: [
    'KICK SLAM', 'TRAP SNARE', 'CL HAT', 'OP HAT',
    'CLAP', 'RIMSHOT', 'SUB DROP', 'GLITCH HIT',
    'TOM LOW', 'TOM HI', 'SHAKER', 'COWBELL',
    '808 KICK', 'CRACK SNR', 'CRASH', 'PERC ZAP',
  ],
  chaos: [
    'LASER ZAP', 'RISER UP', 'TAPE STOP', 'SIREN',
    'SONIC HOWL', 'RIFT DROP', 'VINYL HIT', 'BITCRUSH',
    'WARP DOWN', 'ALARM', 'STATIC', 'GHOST',
    'GOD PULSE', 'SCRATCH FX', 'PORTAL', 'IMPLOSION',
  ],
};

export type SequencerTrackId = 'kick' | 'snare' | 'hat' | 'bass';

export interface SequencerPreset {
  id: string;
  label: string;
  bpm: number;
  pattern: Record<SequencerTrackId, number[]>;
}

export const SEQUENCER_PRESETS: SequencerPreset[] = [
  {
    id: 'citadel_trap',
    label: 'Citadel Trap',
    bpm: 128,
    pattern: {
      kick:  [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 0],
      snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
      hat:   [1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 1],
      bass:  [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0],
    },
  },
  {
    id: 'four_floor',
    label: 'Dark Techno',
    bpm: 130,
    pattern: {
      kick:  [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0],
      snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
      hat:   [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 1],
      bass:  [0, 1, 1, 0, 0, 1, 0, 1, 0, 1, 1, 0, 0, 1, 0, 1],
    },
  },
  {
    id: 'boombap',
    label: 'Boom Bap',
    bpm: 94,
    pattern: {
      kick:  [1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0],
      snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1],
      hat:   [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0],
      bass:  [1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0],
    },
  },
  {
    id: 'dnb_break',
    label: 'DnB Roll',
    bpm: 168,
    pattern: {
      kick:  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0],
      snare: [0, 0, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 0],
      hat:   [1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1],
      bass:  [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0],
    },
  },
];

export interface HookSlotState {
  key: string;
  label: string;
  loaded: boolean;
  looping: boolean;
}

export interface DeckSnapshot {
  id: DeckId;
  trackName: string;
  presetId: string;
  motorOn: boolean;
  reversed: boolean;
  looping: boolean;
  lock432: boolean;
  speed: number;
  baseBpm: number;
  torque: number;
  filterPct: number;
  eqLow: number;
  eqMid: number;
  eqHigh: number;
  markIn: number;
  markOut: number;
  duration: number;
  rpm: number;
  effBpm: number;
  playhead: number;
  beatPhase: number; // 0..1 within current beat
  angle: number;
  touchZone: string;
  gripped: boolean;
}

function makeDistortionCurve(pct: number): Float32Array<ArrayBuffer> {
  const k = pct * 2.4;
  const n = 256;
  const curve = new Float32Array(new ArrayBuffer(n * 4));
  for (let i = 0; i < n; i++) {
    const x = (i * 2) / n - 1;
    curve[i] = k <= 0 ? x : ((3 + k) * x * 20 * (Math.PI / 180)) / (Math.PI + k * Math.abs(x));
  }
  return curve;
}

function makeReversedBuffer(ctx: AudioContext, buf: AudioBuffer): AudioBuffer {
  const rev = ctx.createBuffer(buf.numberOfChannels, buf.length, buf.sampleRate);
  for (let ch = 0; ch < buf.numberOfChannels; ch++) {
    const s = buf.getChannelData(ch);
    const d = rev.getChannelData(ch);
    for (let i = 0, j = s.length - 1; i < s.length; i++, j--) {
      d[i] = s[j];
    }
  }
  return rev;
}

export function fmtTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

/**
 * Generates rich, multi-bar studio groove AudioBuffers procedurally (4 bars seamlessly looped)
 * so every deck sounds punchy, musical, and beat-accurate immediately out of the box.
 */
function renderGrooveBuffer(ctx: AudioContext, preset: GroovePreset): AudioBuffer {
  const sr = ctx.sampleRate;
  const beatSec = 60 / preset.bpm;
  const totalBeats = 16; // 4 bars of 4/4
  const duration = beatSec * totalBeats;
  const len = Math.floor(sr * duration);
  const buf = ctx.createBuffer(2, len, sr);
  const L = buf.getChannelData(0);
  const R = buf.getChannelData(1);

  // Deterministic pseudo-noise for crisp snares/hats
  let seed = 1337;
  const nextNoise = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed / 1073741823.5) - 1;
  };

  // Scale notes in 432Hz D minor / A minor
  const bassNotes =
    preset.style === 'trap'
      ? [54.0, 54.0, 64.22, 48.11]
      : preset.style === 'techno'
        ? [54.0, 54.0, 57.21, 54.0]
        : preset.style === 'boombap'
          ? [72.08, 64.22, 54.0, 60.61]
          : preset.style === 'halftime'
            ? [48.11, 48.11, 54.0, 43.2]
            : preset.style === 'dnb'
              ? [64.22, 72.08, 80.91, 54.0]
              : [54.0, 54.0, 72.08, 64.22];

  const stepSec = beatSec / 4; // 16th note

  for (let i = 0; i < len; i++) {
    const t = i / sr;
    const totalSteps = t / stepSec;
    const stepIdx = Math.floor(totalSteps) % 64;
    const barIdx = Math.floor(stepIdx / 16) % 4;
    const stepInBar = stepIdx % 16;
    const stepPhase = (totalSteps - Math.floor(totalSteps)) * stepSec;

    let kick = 0;
    let snare = 0;
    let hat = 0;
    let bass = 0;
    let chord = 0;

    // Kick triggers per style
    let kickHit = false;
    if (preset.style === 'techno') kickHit = stepInBar % 4 === 0;
    else if (preset.style === 'trap') kickHit = stepInBar === 0 || stepInBar === 6 || stepInBar === 10 || (barIdx === 3 && stepInBar === 14);
    else if (preset.style === 'boombap') kickHit = stepInBar === 0 || stepInBar === 7 || stepInBar === 10;
    else if (preset.style === 'halftime') kickHit = stepInBar === 0 || stepInBar === 10;
    else if (preset.style === 'dnb') kickHit = stepInBar === 0 || stepInBar === 10;
    else kickHit = stepInBar === 0 || stepInBar === 4 || stepInBar === 8 || stepInBar === 12 || stepInBar === 14;

    // Compute time since last kick trigger for natural decay across step boundaries
    if (kickHit && stepPhase < 0.28) {
      const kEnv = Math.exp(-stepPhase * 16);
      const kFreq = 46 + 120 * Math.exp(-stepPhase * 34);
      kick = Math.sin(2 * Math.PI * kFreq * stepPhase) * kEnv * 0.68;
    }

    // Snare / Clap triggers
    let snareHit = false;
    if (preset.style === 'halftime') snareHit = stepInBar === 8;
    else if (preset.style === 'trap') snareHit = stepInBar === 8 || (barIdx === 3 && stepInBar === 15);
    else snareHit = stepInBar === 4 || stepInBar === 12;

    if (snareHit && stepPhase < 0.22) {
      const nEnv = Math.exp(-stepPhase * 22);
      const body = Math.sin(2 * Math.PI * 195 * stepPhase) * Math.exp(-stepPhase * 32) * 0.35;
      snare = (nextNoise() * 0.42 * nEnv + body) * 0.65;
    }

    // Hi-Hat triggers
    let hatHit = false;
    let hatDecay = 55;
    if (preset.style === 'trap') {
      hatHit = stepInBar % 2 === 0 || (barIdx % 2 === 1 && stepInBar >= 12);
      hatDecay = stepInBar === 6 ? 22 : 68;
    } else if (preset.style === 'techno') {
      hatHit = stepInBar % 4 === 2;
      hatDecay = 28;
    } else if (preset.style === 'dnb') {
      hatHit = true;
      hatDecay = stepInBar % 2 === 0 ? 55 : 90;
    } else {
      hatHit = stepInBar % 2 === 0;
      hatDecay = stepInBar === 14 ? 24 : 60;
    }

    if (hatHit && stepPhase < 0.14) {
      const hEnv = Math.exp(-stepPhase * hatDecay);
      hat = nextNoise() * hEnv * 0.16;
    }

    // Musical 432Hz Sub Bass / Acid Line
    const rootFreq = bassNotes[barIdx];
    const beatPhase = (t % beatSec) / beatSec;
    if (preset.style === 'techno') {
      const offGate = beatPhase > 0.35 && beatPhase < 0.92 ? 1 : 0.25;
      const saw = ((t * rootFreq * 2) % 1) * 2 - 1;
      bass = (Math.sin(2 * Math.PI * rootFreq * t) * 0.32 + saw * 0.12) * offGate;
    } else if (preset.style === 'halftime') {
      const wob = 0.55 + 0.45 * Math.sin(2 * Math.PI * (preset.bpm / 60) * 1.5 * t);
      bass = Math.sin(2 * Math.PI * rootFreq * t + Math.sin(2 * Math.PI * rootFreq * 2 * t) * wob) * 0.36;
    } else {
      const subEnv = Math.exp(-beatPhase * 2.4);
      bass = (Math.sin(2 * Math.PI * rootFreq * t) * 0.34 + Math.sin(2 * Math.PI * rootFreq * 2 * t) * 0.1) * (0.4 + 0.6 * subEnv);
    }

    // Atmospheric Minor Chord Stab on bar downbeats
    const barPhase = (t % (beatSec * 4));
    if (barPhase < 0.65) {
      const cEnv = Math.exp(-barPhase * 5.2) * 0.11;
      const f1 = rootFreq * 4;
      const f2 = f1 * 1.1892; // minor 3rd
      const f3 = f1 * 1.4983; // fifth
      chord = (Math.sin(2 * Math.PI * f1 * t) + Math.sin(2 * Math.PI * f2 * t) + Math.sin(2 * Math.PI * f3 * t)) * cEnv;
    }

    // Subtle stereo spread on hats & chords
    const mono = kick + snare + bass;
    const sampleL = Math.tanh((mono + hat * 0.85 + chord * 1.15) * 0.92);
    const sampleR = Math.tanh((mono + hat * 1.15 + chord * 0.85) * 0.92);
    L[i] = sampleL;
    R[i] = sampleR;
  }

  return buf;
}

export class DeckEngine {
  id: DeckId;
  buffer: AudioBuffer | null = null;
  revBuffer: AudioBuffer | null = null;
  source: AudioBufferSourceNode | null = null;
  sourceGain: GainNode | null = null;
  streamRev = false;

  low: BiquadFilterNode | null = null;
  mid: BiquadFilterNode | null = null;
  high: BiquadFilterNode | null = null;
  filter: BiquadFilterNode | null = null;
  gain: GainNode | null = null;

  trackName: string;
  presetId: string;
  motorOn = false;
  reversed = false;
  looping = true;
  lock432 = true;
  speed = 1.0;
  baseBpm = 120;
  torque = 0.14;
  filterPct = 100;
  eqLow = 0;
  eqMid = 0;
  eqHigh = 0;
  autoBassDuck = 0; // Applied by Smart Bass-Guard / Auto-Mix without mutating user slider

  cueSec = 0;
  playhead = 0;
  angle = 0;
  velocity = 0;
  rimBend = 0;
  markIn = 0;
  markOut = 2.0;

  touchMode: 'scratch' | 'rim' | null = null;
  touchZone = 'Touch platter to scratch · Outer ring to pitch bend';
  gripped = false;
  lastAngle = 0;
  lastTouchTime = 0;
  velHist: number[] = [];

  waveCache: HTMLCanvasElement | null = null;
  waveCanvas: HTMLCanvasElement | null = null;
  vinylEl: HTMLDivElement | null = null;

  constructor(id: DeckId) {
    this.id = id;
    const def = id === 'A' ? GROOVE_PRESETS[0] : GROOVE_PRESETS[1];
    this.trackName = def.name;
    this.presetId = def.id;
    this.baseBpm = def.bpm;
  }

  initNodes(ctx: AudioContext, masterGain: GainNode) {
    this.low = ctx.createBiquadFilter();
    this.low.type = 'lowshelf';
    this.low.frequency.value = 240;
    this.low.gain.value = this.eqLow;

    this.mid = ctx.createBiquadFilter();
    this.mid.type = 'peaking';
    this.mid.frequency.value = 1100;
    this.mid.gain.value = this.eqMid;

    this.high = ctx.createBiquadFilter();
    this.high.type = 'highshelf';
    this.high.frequency.value = 3400;
    this.high.gain.value = this.eqHigh;

    this.filter = ctx.createBiquadFilter();
    this.filter.type = 'lowpass';
    this.filter.frequency.value = 80 * Math.pow(200, this.filterPct / 100);

    this.gain = ctx.createGain();
    this.gain.gain.value = 0.7;

    this.low.connect(this.mid);
    this.mid.connect(this.high);
    this.high.connect(this.filter);
    this.filter.connect(this.gain);
    this.gain.connect(masterGain);
  }

  applyLowEq(ctx: AudioContext) {
    if (!this.low) return;
    const combined = Math.max(-28, Math.min(12, this.eqLow + this.autoBassDuck));
    this.low.gain.setTargetAtTime(combined, ctx.currentTime, 0.03);
  }

  setBuffer(ctx: AudioContext, buf: AudioBuffer, label: string, bpm?: number, presetId?: string) {
    this.fadeOutCurrent(ctx, 0.004);
    this.buffer = buf;
    this.revBuffer = makeReversedBuffer(ctx, buf);
    this.playhead = 0;
    this.cueSec = 0;
    this.markIn = 0;
    this.markOut = Math.min(2.5, buf.duration);
    this.trackName = label;
    if (bpm) this.baseBpm = bpm;
    if (presetId) this.presetId = presetId;
    this.rebuildWaveCache();
    this.renderWaveWithPlayhead();
    if (this.motorOn) {
      this.crossfadeToStream(ctx, this.velocity < 0);
    }
  }

  fadeOutCurrent(ctx: AudioContext, fadeSec = 0.005) {
    if (!this.source || !this.sourceGain) return;
    const oldSrc = this.source;
    const oldGain = this.sourceGain;
    this.source = null;
    this.sourceGain = null;
    oldSrc.onended = null;
    const now = ctx.currentTime;
    try {
      oldGain.gain.cancelScheduledValues(now);
      oldGain.gain.setValueAtTime(Math.max(0.0001, oldGain.gain.value), now);
      oldGain.gain.linearRampToValueAtTime(0.0001, now + fadeSec);
      oldSrc.stop(now + fadeSec + 0.002);
      oldSrc.onended = () => {
        try {
          oldSrc.disconnect();
          oldGain.disconnect();
        } catch {
          // ignore
        }
      };
    } catch {
      // ignore
    }
  }

  crossfadeToStream(ctx: AudioContext, isRev: boolean) {
    if (!this.buffer || !this.low) return;
    const now = ctx.currentTime;
    this.fadeOutCurrent(ctx, 0.005);
    const src = ctx.createBufferSource();
    const sg = ctx.createGain();
    src.buffer = isRev ? this.revBuffer : this.buffer;
    src.loop = this.looping;

    const dur = this.buffer.duration;
    const normPlayhead = ((this.playhead % dur) + dur) % dur;
    const startOff = isRev ? Math.max(0, dur - normPlayhead) : normPlayhead;

    src.playbackRate.setValueAtTime(
      Math.max(0.05, Math.min(3.5, Math.abs(this.velocity) || 0.05)),
      now
    );
    sg.gain.setValueAtTime(0.0001, now);
    sg.gain.linearRampToValueAtTime(1.0, now + 0.005);

    src.connect(sg);
    sg.connect(this.low);
    src.onended = () => {
      try {
        src.disconnect();
        sg.disconnect();
      } catch {
        // ignore
      }
      if (this.source === src) {
        this.source = null;
        this.sourceGain = null;
      }
    };
    src.start(now, startOff % dur);
    this.source = src;
    this.sourceGain = sg;
    this.streamRev = isRev;
  }

  getEffectiveBpm(): number {
    const baseSpeed = this.speed * (this.lock432 ? LOCK_432_RATIO : 1.0);
    return this.baseBpm * baseSpeed;
  }

  getBeatPhase(): number {
    const beatDur = 60 / Math.max(40, this.baseBpm);
    return (this.playhead % beatDur) / beatDur;
  }

  stepPhysics(ctx: AudioContext | null, dt: number, physicsMode: boolean) {
    if (!this.buffer || !ctx) return;
    const baseSpeed = this.speed * (this.lock432 ? LOCK_432_RATIO : 1.0);
    const targetSpeed = (baseSpeed + this.rimBend) * (this.reversed ? -1 : 1);

    if (!physicsMode) {
      this.velocity = this.motorOn ? targetSpeed : 0;
    } else if (this.touchMode === 'scratch') {
      if (performance.now() - this.lastTouchTime > 38) {
        this.velocity *= 0.65;
      }
    } else if (this.motorOn) {
      this.velocity += (targetSpeed - this.velocity) * this.torque;
    } else {
      this.velocity *= 0.935;
      if (Math.abs(this.velocity) < 0.02) this.velocity = 0;
    }

    if (this.touchMode !== 'rim') {
      this.rimBend *= 0.82;
    }

    if (Math.abs(this.velocity) > 0.04) {
      const wantRev = this.velocity < 0;
      if (!this.source || this.streamRev !== wantRev) {
        this.crossfadeToStream(ctx, wantRev);
      }
      if (this.source) {
        this.source.playbackRate.setTargetAtTime(
          Math.min(3.5, Math.abs(this.velocity)),
          ctx.currentTime,
          0.014
        );
      }
      this.playhead = (this.playhead + this.velocity * dt + this.buffer.duration) % this.buffer.duration;
      this.angle = (this.angle + this.velocity * BASE_OMEGA * (180 / Math.PI) * dt) % 360;
      if (this.vinylEl) {
        this.vinylEl.style.transform = `rotate(${this.angle}deg)`;
      }
      this.renderWaveWithPlayhead();
    } else {
      this.fadeOutCurrent(ctx, 0.005);
    }
  }

  rebuildWaveCache() {
    if (!this.buffer) return;
    if (!this.waveCache) {
      this.waveCache = document.createElement('canvas');
      this.waveCache.width = 460;
      this.waveCache.height = 44;
    }
    const c = this.waveCache;
    const wctx = c.getContext('2d');
    if (!wctx) return;

    const data = this.buffer.getChannelData(0);
    const step = Math.ceil(data.length / c.width);
    wctx.fillStyle = '#06090d';
    wctx.fillRect(0, 0, c.width, c.height);

    const inX = (this.markIn / this.buffer.duration) * c.width;
    const outX = (this.markOut / this.buffer.duration) * c.width;
    wctx.fillStyle = 'rgba(212, 166, 74, 0.24)';
    wctx.fillRect(Math.min(inX, outX), 0, Math.abs(outX - inX), c.height);

    // Subtle beat grid lines
    const beatDur = 60 / Math.max(40, this.baseBpm);
    wctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    wctx.beginPath();
    for (let bt = 0; bt < this.buffer.duration; bt += beatDur) {
      const gx = (bt / this.buffer.duration) * c.width;
      wctx.moveTo(gx, 0);
      wctx.lineTo(gx, c.height);
    }
    wctx.stroke();

    wctx.strokeStyle = this.id === 'A' ? '#8da668' : '#c44a4a';
    wctx.beginPath();
    for (let i = 0; i < c.width; i++) {
      let max = 0;
      for (let j = 0; j < step; j++) {
        const v = Math.abs(data[i * step + j] || 0);
        if (v > max) max = v;
      }
      const y = (1 - max) * (c.height / 2);
      wctx.moveTo(i, y);
      wctx.lineTo(i, c.height - y);
    }
    wctx.stroke();
  }

  renderWaveWithPlayhead() {
    if (!this.buffer || !this.waveCanvas || !this.waveCache) return;
    const c = this.waveCanvas;
    const wctx = c.getContext('2d');
    if (!wctx) return;
    wctx.drawImage(this.waveCache, 0, 0, c.width, c.height);
    wctx.fillStyle = '#ebc570';
    wctx.fillRect((this.playhead / this.buffer.duration) * c.width - 1, 0, 2, c.height);
  }

  getSnapshot(): DeckSnapshot {
    return {
      id: this.id,
      trackName: this.trackName,
      presetId: this.presetId,
      motorOn: this.motorOn,
      reversed: this.reversed,
      looping: this.looping,
      lock432: this.lock432,
      speed: this.speed,
      baseBpm: this.baseBpm,
      torque: this.torque,
      filterPct: this.filterPct,
      eqLow: this.eqLow,
      eqMid: this.eqMid,
      eqHigh: this.eqHigh,
      markIn: this.markIn,
      markOut: this.markOut,
      duration: this.buffer ? this.buffer.duration : 8,
      rpm: this.velocity * 33.33,
      effBpm: this.getEffectiveBpm(),
      playhead: this.playhead,
      beatPhase: this.getBeatPhase(),
      angle: this.angle,
      touchZone: this.touchZone,
      gripped: this.gripped,
    };
  }
}

interface InternalHook {
  key: string;
  buffer: AudioBuffer | null;
  label: string;
  looping: boolean;
  src: AudioBufferSourceNode | null;
  oneshots: Set<AudioBufferSourceNode>;
}

class CitadelSoundEngine {
  ctx: AudioContext | null = null;
  masterGain: GainNode | null = null;
  compressor: DynamicsCompressorNode | null = null;
  analyser: AnalyserNode | null = null;
  recDest: MediaStreamAudioDestinationNode | null = null;
  mediaRecorder: MediaRecorder | null = null;
  recChunks: Blob[] = [];
  isRecording = false;

  synthBus: GainNode | null = null;
  synthFilter: BiquadFilterNode | null = null;
  synthShaper: WaveShaperNode | null = null;
  synthDelay: DelayNode | null = null;
  synthDelayFb: GainNode | null = null;
  synthDelayWet: GainNode | null = null;
  cachedNoise: AudioBuffer | null = null;

  synthCut = 80;
  synthRes = 3.5;
  synthDrive = 22;
  synthDelayPct = 32;
  synthScale: SynthScaleId = 'd_minor_432';
  synthArpOn = false;
  arpTimer: number | null = null;
  arpStep = 0;

  // Step Sequencer (Beat Engine)
  seqPlaying = false;
  seqBpm = 128;
  seqSwing = 0.08;
  seqStep = 0;
  seqVolume = 0.72;
  seqPresetId = 'citadel_trap';
  seqPattern: Record<SequencerTrackId, number[]> = {
    kick:  [...SEQUENCER_PRESETS[0].pattern.kick],
    snare: [...SEQUENCER_PRESETS[0].pattern.snare],
    hat:   [...SEQUENCER_PRESETS[0].pattern.hat],
    bass:  [...SEQUENCER_PRESETS[0].pattern.bass],
  };
  seqTimer: number | null = null;

  // Smart / Dummy-Proof Mixing Controls
  crossfader = 0.0; // Starts cleanly on Deck A so beginners hear Deck A right away without mud!
  smartBassGuard = true; // Automatically ducks overlapping bass near center crossfader
  harmonicLock = true; // Keeps decks, sequencer & synth in lockstep 432Hz tuning
  autoMixActive = false;
  autoMixTarget: DeckId | null = null;
  autoMixProgress = 0;
  autoMixStartX = 0;
  autoMixEndX = 1;
  autoMixStartTime = 0;
  autoMixDurationMs = 6000;

  // Warrior Radio 432Hz
  radioGain: GainNode | null = null;
  radioFilter: BiquadFilterNode | null = null;
  radioAnalyser: AnalyserNode | null = null;
  radioOn = false;
  radioChaos = false;
  radioVol = 0.35;
  radioTempo = 128;
  radioNodes: {
    carrier: OscillatorNode;
    sub: OscillatorNode;
    fifth: OscillatorNode;
    mod: OscillatorNode;
    modGain: GainNode;
    cGain: GainNode;
    sGain: GainNode;
    fGain: GainNode;
  } | null = null;
  radioTimer: number | null = null;
  radioStep = 0;

  physicsMode = true;
  vizMode: 'scope' | 'bars' = 'scope';

  decks: Record<DeckId, DeckEngine> = {
    A: new DeckEngine('A'),
    B: new DeckEngine('B'),
  };

  hooks: InternalHook[] = HOOK_KEYS.map((k) => ({
    key: k,
    buffer: null,
    label: 'Empty',
    looping: false,
    src: null,
    oneshots: new Set(),
  }));
  nextHookIdx = 0;

  specCanvas: HTMLCanvasElement | null = null;
  radioCanvas: HTMLCanvasElement | null = null;
  private rafStarted = false;
  private lastFrame = performance.now();
  private listeners = new Set<() => void>();

  subscribe(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private notify() {
    this.listeners.forEach((fn) => fn());
  }

  ensureAudio() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return;
    }
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.86;
    this.compressor = this.ctx.createDynamicsCompressor();
    this.compressor.threshold.value = -12;
    this.compressor.ratio.value = 4;
    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 256;
    this.recDest = this.ctx.createMediaStreamDestination();

    this.masterGain.connect(this.compressor);
    this.compressor.connect(this.analyser);
    this.analyser.connect(this.ctx.destination);
    this.compressor.connect(this.recDest);

    // Radio bus
    this.radioGain = this.ctx.createGain();
    this.radioGain.gain.value = this.radioVol;
    this.radioFilter = this.ctx.createBiquadFilter();
    this.radioFilter.type = 'lowpass';
    this.radioFilter.frequency.value = 1400;
    this.radioFilter.Q.value = 2.5;
    this.radioAnalyser = this.ctx.createAnalyser();
    this.radioAnalyser.fftSize = 128;
    this.radioFilter.connect(this.radioGain);
    this.radioGain.connect(this.radioAnalyser);
    this.radioAnalyser.connect(this.masterGain);

    // Cached noise buffer
    this.cachedNoise = this.ctx.createBuffer(1, this.ctx.sampleRate, this.ctx.sampleRate);
    const nd = this.cachedNoise.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;

    // Synth FX bus
    this.synthBus = this.ctx.createGain();
    this.synthBus.gain.value = 0.78;
    this.synthShaper = this.ctx.createWaveShaper();
    this.synthShaper.oversample = '2x';
    this.synthFilter = this.ctx.createBiquadFilter();
    this.synthFilter.type = 'lowpass';
    this.synthDelay = this.ctx.createDelay(1.0);
    this.synthDelay.delayTime.value = 0.28;
    this.synthDelayFb = this.ctx.createGain();
    this.synthDelayFb.gain.value = 0.32;
    this.synthDelayWet = this.ctx.createGain();

    this.synthBus.connect(this.synthShaper);
    this.synthShaper.connect(this.synthFilter);
    this.synthFilter.connect(this.masterGain);
    this.synthFilter.connect(this.synthDelay);
    this.synthDelay.connect(this.synthDelayFb);
    this.synthDelayFb.connect(this.synthDelay);
    this.synthDelay.connect(this.synthDelayWet);
    this.synthDelayWet.connect(this.masterGain);

    this.applySynthFX();
    this.decks.A.initNodes(this.ctx, this.masterGain);
    this.decks.B.initNodes(this.ctx, this.masterGain);
    this.loadDeckPreset('A', this.decks.A.presetId);
    this.loadDeckPreset('B', this.decks.B.presetId);
    this.applyCrossfader();
    this.startLoop();
    this.notify();
  }

  loadDeckPreset(id: DeckId, presetId: string) {
    this.ensureAudio();
    if (!this.ctx) return;
    const preset = GROOVE_PRESETS.find((p) => p.id === presetId) || GROOVE_PRESETS[0];
    const buf = renderGrooveBuffer(this.ctx, preset);
    this.decks[id].setBuffer(this.ctx, buf, preset.name, preset.bpm, preset.id);
    this.notify();
  }

  private startLoop() {
    if (this.rafStarted) return;
    this.rafStarted = true;
    this.lastFrame = performance.now();

    const freqData = this.analyser ? new Uint8Array(this.analyser.frequencyBinCount) : new Uint8Array(128);
    const timeData = this.analyser ? new Uint8Array(this.analyser.frequencyBinCount) : new Uint8Array(128);
    const rData = this.radioAnalyser ? new Uint8Array(this.radioAnalyser.frequencyBinCount) : new Uint8Array(64);

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - this.lastFrame) / 1000);
      this.lastFrame = now;

      // Step Auto-Mix smooth transition + automatic bass-swap
      if (this.autoMixActive) {
        const t = Math.min(1, (now - this.autoMixStartTime) / this.autoMixDurationMs);
        // S-curve ease for silky DJ fader glide
        const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        this.autoMixProgress = t;
        this.crossfader = this.autoMixStartX + (this.autoMixEndX - this.autoMixStartX) * ease;
        this.applyCrossfader();
        if (t >= 1) {
          this.autoMixActive = false;
          this.autoMixTarget = null;
          // Gently stop the faded-out deck so it's ready for the next track
          const outgoing: DeckId = this.crossfader >= 0.98 ? 'A' : 'B';
          this.decks[outgoing].motorOn = false;
          this.notify();
        }
      }

      this.decks.A.stepPhysics(this.ctx, dt, this.physicsMode);
      this.decks.B.stepPhysics(this.ctx, dt, this.physicsMode);

      if (this.analyser) {
        this.analyser.getByteFrequencyData(freqData);
        const bass = (freqData[0] + freqData[1] + freqData[2] + freqData[3]) / (4 * 255);
        document.documentElement.style.setProperty('--bass-glow', (0.18 + bass * 0.62).toFixed(2));
      }

      if (this.radioCanvas && this.radioAnalyser) {
        const rc = this.radioCanvas;
        const rctx = rc.getContext('2d');
        if (rctx) {
          this.radioAnalyser.getByteFrequencyData(rData);
          rctx.fillStyle = '#06090d';
          rctx.fillRect(0, 0, rc.width, rc.height);
          const rbw = rc.width / rData.length;
          for (let i = 0; i < rData.length; i++) {
            const h = (rData[i] / 255) * rc.height;
            rctx.fillStyle = this.radioChaos ? '#c44a4a' : '#d4a64a';
            rctx.fillRect(i * rbw, rc.height - h, Math.max(1, rbw - 2), h);
          }
        }
      }

      if (this.specCanvas && this.analyser) {
        const sc = this.specCanvas;
        const sctx = sc.getContext('2d');
        if (sctx) {
          sctx.fillStyle = '#06090d';
          sctx.fillRect(0, 0, sc.width, sc.height);
          if (this.vizMode === 'scope') {
            this.analyser.getByteTimeDomainData(timeData);
            sctx.lineWidth = 1.8;
            sctx.strokeStyle = '#d4a64a';
            sctx.beginPath();
            const sw = sc.width / timeData.length;
            for (let i = 0; i < timeData.length; i++) {
              const y = (timeData[i] / 128) * (sc.height / 2);
              if (i === 0) sctx.moveTo(0, y);
              else sctx.lineTo(i * sw, y);
            }
            sctx.stroke();
          } else {
            const bw = sc.width / freqData.length;
            for (let i = 0; i < freqData.length; i++) {
              const h = (freqData[i] / 255) * sc.height;
              sctx.fillStyle = i < freqData.length * 0.5 ? '#8da668' : '#c44a4a';
              sctx.fillRect(i * bw, sc.height - h, Math.max(1, bw - 1), h);
            }
          }
        }
      }

      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  activeDeck(): DeckEngine {
    return this.crossfader <= 0.5 ? this.decks.A : this.decks.B;
  }

  /**
   * Dummy-Proof Beat Sync: Matches `slaveId`'s effective BPM and beat phase to `masterId`
   * (and also syncs the Step Sequencer BPM!).
   */
  syncDecks(slaveId: DeckId) {
    this.ensureAudio();
    const masterId: DeckId = slaveId === 'A' ? 'B' : 'A';
    const master = this.decks[masterId];
    const slave = this.decks[slaveId];

    const targetBpm = master.getEffectiveBpm();
    const lockFactor = slave.lock432 ? LOCK_432_RATIO : 1.0;
    const neededSpeed = targetBpm / (Math.max(40, slave.baseBpm) * lockFactor);
    slave.speed = Math.max(0.5, Math.min(1.6, Number(neededSpeed.toFixed(3))));

    // Phase-align beat grid so kicks hit together
    if (slave.buffer && master.buffer) {
      const mPhase = master.getBeatPhase();
      const sBeatDur = 60 / Math.max(40, slave.baseBpm);
      const currentBeatNum = Math.floor(slave.playhead / sBeatDur);
      const aligned = (currentBeatNum + mPhase) * sBeatDur;
      this.jumpDeckTo(slaveId, aligned);
    }

    this.seqBpm = Math.round(Math.max(70, Math.min(180, targetBpm)));
    this.notify();
  }

  /**
   * One-Click Dummy-Proof Auto-Mix:
   * 1. Starts the incoming deck if stopped.
   * 2. Beat-syncs the incoming deck to the outgoing deck (tempo + beat phase).
   * 3. Smoothly transitions crossfader with automatic Bass-Guard EQ swap over 6 seconds.
   */
  triggerAutoMix(targetDeck?: DeckId) {
    this.ensureAudio();
    const dest: DeckId = targetDeck || (this.crossfader <= 0.5 ? 'B' : 'A');
    const incoming = this.decks[dest];

    // Sync incoming to currently audible deck before bringing it in
    this.syncDecks(dest);
    if (!incoming.motorOn) {
      this.toggleDeck(dest);
    }

    this.autoMixActive = true;
    this.autoMixTarget = dest;
    this.autoMixStartX = this.crossfader;
    this.autoMixEndX = dest === 'A' ? 0 : 1;
    this.autoMixStartTime = performance.now();
    this.autoMixProgress = 0;
    this.notify();
  }

  cancelAutoMix() {
    this.autoMixActive = false;
    this.autoMixTarget = null;
    this.notify();
  }

  setSmartBassGuard(enabled: boolean) {
    this.smartBassGuard = enabled;
    this.applyCrossfader();
    this.notify();
  }

  setHarmonicLock(enabled: boolean) {
    this.harmonicLock = enabled;
    this.decks.A.lock432 = enabled;
    this.decks.B.lock432 = enabled;
    if (enabled && this.synthScale === 'c_minor_440') {
      this.synthScale = 'd_minor_432';
    }
    this.notify();
  }

  isBeatSynced(): boolean {
    return Math.abs(this.decks.A.getEffectiveBpm() - this.decks.B.getEffectiveBpm()) < 0.8;
  }

  toggleDeck(id: DeckId) {
    this.ensureAudio();
    if (!this.ctx) return;
    const d = this.decks[id];
    d.motorOn = !d.motorOn;
    if (d.motorOn && Math.abs(d.velocity) < 0.08) {
      d.velocity = d.reversed ? -0.2 : 0.2;
      d.crossfadeToStream(this.ctx, d.reversed);
    }
    // Dummy-proof helper: if only one deck is playing and crossfader is completely silent on it, center it gently
    if (d.motorOn) {
      if (id === 'A' && this.crossfader > 0.92 && !this.decks.B.motorOn) {
        this.crossfader = 0;
      } else if (id === 'B' && this.crossfader < 0.08 && !this.decks.A.motorOn) {
        this.crossfader = 1;
      }
    }
    this.applyCrossfader();
    this.notify();
  }

  jumpDeckTo(id: DeckId, sec: number) {
    this.ensureAudio();
    if (!this.ctx) return;
    const d = this.decks[id];
    if (!d.buffer) return;
    d.playhead = ((sec % d.buffer.duration) + d.buffer.duration) % d.buffer.duration;
    d.renderWaveWithPlayhead();
    if (d.motorOn || Math.abs(d.velocity) > 0.05) {
      d.crossfadeToStream(this.ctx, d.velocity < 0);
    }
    this.notify();
  }

  flingDeck(id: DeckId, impulse: number) {
    this.ensureAudio();
    if (!this.ctx || !this.physicsMode) return;
    const d = this.decks[id];
    d.velocity = impulse;
    if (!d.source && d.buffer) {
      d.crossfadeToStream(this.ctx, impulse < 0);
    }
  }

  async loadDeckFile(id: DeckId, file: File) {
    this.ensureAudio();
    if (!this.ctx) return;
    const arr = await file.arrayBuffer();
    const decoded = await this.ctx.decodeAudioData(arr);
    this.decks[id].setBuffer(this.ctx, decoded, file.name);
    this.notify();
  }

  setDeckParam(
    id: DeckId,
    param: 'speed' | 'baseBpm' | 'torque' | 'filterPct' | 'eqLow' | 'eqMid' | 'eqHigh' | 'lock432' | 'looping' | 'reversed',
    val: number | boolean
  ) {
    this.ensureAudio();
    const d = this.decks[id];
    (d as unknown as Record<string, number | boolean>)[param] = val;
    if (this.ctx) {
      if (param === 'eqLow') d.applyLowEq(this.ctx);
      if (param === 'eqMid' && d.mid) d.mid.gain.setTargetAtTime(Number(val), this.ctx.currentTime, 0.02);
      if (param === 'eqHigh' && d.high) d.high.gain.setTargetAtTime(Number(val), this.ctx.currentTime, 0.02);
      if (param === 'filterPct' && d.filter) {
        d.filter.frequency.setTargetAtTime(80 * Math.pow(200, Number(val) / 100), this.ctx.currentTime, 0.02);
      }
      if (param === 'looping' && d.source) {
        d.source.loop = Boolean(val);
      }
    }
    this.notify();
  }

  markDeckPoint(id: DeckId, which: 'in' | 'out') {
    const d = this.decks[id];
    if (which === 'in') d.markIn = d.playhead;
    else d.markOut = d.playhead;
    d.rebuildWaveCache();
    d.renderWaveWithPlayhead();
    this.notify();
  }

  setDeckCue(id: DeckId) {
    this.decks[id].cueSec = this.decks[id].playhead;
    this.notify();
  }

  jumpDeckCue(id: DeckId) {
    this.jumpDeckTo(id, this.decks[id].cueSec);
  }

  clipDeckToHook(id: DeckId) {
    this.ensureAudio();
    if (!this.ctx) return;
    const deck = this.decks[id];
    if (!deck.buffer) return;

    const start = Math.min(deck.markIn, deck.markOut);
    const dur = Math.max(0.25, Math.abs(deck.markOut - deck.markIn));
    const sr = deck.buffer.sampleRate;
    const sIdx = Math.floor(start * sr);
    const len = Math.max(1, Math.min(Math.floor(dur * sr), deck.buffer.length - sIdx));
    const clip = this.ctx.createBuffer(deck.buffer.numberOfChannels, len, sr);
    for (let ch = 0; ch < deck.buffer.numberOfChannels; ch++) {
      clip.getChannelData(ch).set(deck.buffer.getChannelData(ch).subarray(sIdx, sIdx + len));
    }

    const slot = this.hooks[this.nextHookIdx];
    if (slot.src) {
      try {
        slot.src.stop();
      } catch {
        // ignore
      }
      slot.src = null;
      slot.looping = false;
    }
    slot.buffer = clip;
    slot.label = `${deck.id}: ${start.toFixed(1)}s (${dur.toFixed(1)}s)`;
    this.nextHookIdx = (this.nextHookIdx + 1) % this.hooks.length;
    this.notify();
  }

  triggerHook(idx: number, toggleLoop: boolean) {
    this.ensureAudio();
    if (!this.ctx || !this.masterGain) return;
    const hk = this.hooks[idx];
    if (!hk || !hk.buffer) return;

    if (toggleLoop) {
      if (hk.looping) {
        if (hk.src) {
          try {
            hk.src.stop();
          } catch {
            // ignore
          }
          hk.src = null;
        }
        hk.looping = false;
      } else {
        const s = this.ctx.createBufferSource();
        s.buffer = hk.buffer;
        s.loop = true;
        s.connect(this.masterGain);
        s.start();
        hk.src = s;
        hk.looping = true;
      }
      this.notify();
      return;
    }

    const s = this.ctx.createBufferSource();
    s.buffer = hk.buffer;
    s.connect(this.masterGain);
    hk.oneshots.add(s);
    s.onended = () => {
      hk.oneshots.delete(s);
      try {
        s.disconnect();
      } catch {
        // ignore
      }
    };
    s.start();
  }

  stopAllHooks() {
    this.hooks.forEach((hk) => {
      if (hk.src) {
        try {
          hk.src.stop();
        } catch {
          // ignore
        }
        hk.src = null;
      }
      hk.oneshots.forEach((s) => {
        try {
          s.stop();
        } catch {
          // ignore
        }
      });
      hk.oneshots.clear();
      hk.looping = false;
    });
    this.notify();
  }

  getHookStates(): HookSlotState[] {
    return this.hooks.map((h) => ({
      key: h.key,
      label: h.label,
      loaded: !!h.buffer,
      looping: h.looping,
    }));
  }

  setCrossfader(val: number) {
    this.autoMixActive = false;
    this.crossfader = Math.max(0, Math.min(1, val));
    this.applyCrossfader();
    this.notify();
  }

  applyCrossfader() {
    if (!this.ctx || !this.decks.A.gain || !this.decks.B.gain) return;
    const x = this.crossfader;
    // Equal-power crossfade curve
    this.decks.A.gain.gain.setTargetAtTime(Math.cos(x * 0.5 * Math.PI), this.ctx.currentTime, 0.02);
    this.decks.B.gain.gain.setTargetAtTime(Math.cos((1 - x) * 0.5 * Math.PI), this.ctx.currentTime, 0.02);

    // Smart Bass-Guard: prevents muddy double-bass clash when mixing in the middle!
    if (this.smartBassGuard) {
      const blendOverlap = 1 - Math.abs(x * 2 - 1); // 0 at edges, 1 at exact center
      this.decks.A.autoBassDuck = x > 0.5 ? -14 * blendOverlap : -4 * blendOverlap;
      this.decks.B.autoBassDuck = x <= 0.5 ? -14 * blendOverlap : -4 * blendOverlap;
    } else {
      this.decks.A.autoBassDuck = 0;
      this.decks.B.autoBassDuck = 0;
    }
    this.decks.A.applyLowEq(this.ctx);
    this.decks.B.applyLowEq(this.ctx);
  }

  // ================= LIVE 16-STEP BEAT SEQUENCER =================
  toggleSequencer() {
    this.ensureAudio();
    if (this.seqPlaying) {
      this.stopSequencer();
    } else {
      this.startSequencer();
    }
  }

  startSequencer() {
    this.ensureAudio();
    if (this.seqPlaying) return;
    this.seqPlaying = true;
    this.seqStep = 0;

    const tickStep = () => {
      if (!this.seqPlaying) return;
      const step = this.seqStep % 16;

      if (this.seqPattern.kick[step]) this.playSynth('drums', 0, this.seqVolume);
      if (this.seqPattern.snare[step]) this.playSynth('drums', 1, this.seqVolume * 0.85);
      if (this.seqPattern.hat[step]) this.playSynth('drums', step % 4 === 2 ? 3 : 2, this.seqVolume * 0.65);
      if (this.seqPattern.bass[step]) {
        const noteIdx = [0, 0, 2, 3][Math.floor(step / 4) % 4];
        this.playSynth('synth', noteIdx, this.seqVolume * 0.72);
      }

      this.notify();
      const baseMs = 60000 / Math.max(60, this.seqBpm) / 4;
      const swingFactor = step % 2 === 0 ? 1 + this.seqSwing : 1 - this.seqSwing;
      this.seqStep = (this.seqStep + 1) % 16;
      this.seqTimer = window.setTimeout(tickStep, Math.max(40, baseMs * swingFactor));
    };

    tickStep();
    this.notify();
  }

  stopSequencer() {
    this.seqPlaying = false;
    if (this.seqTimer !== null) {
      clearTimeout(this.seqTimer);
      this.seqTimer = null;
    }
    this.notify();
  }

  toggleSeqStep(track: SequencerTrackId, idx: number) {
    this.seqPattern[track][idx] = this.seqPattern[track][idx] ? 0 : 1;
    this.notify();
  }

  loadSeqPreset(presetId: string) {
    const p = SEQUENCER_PRESETS.find((s) => s.id === presetId);
    if (!p) return;
    this.seqPresetId = p.id;
    this.seqBpm = p.bpm;
    this.seqPattern = {
      kick: [...p.pattern.kick],
      snare: [...p.pattern.snare],
      hat: [...p.pattern.hat],
      bass: [...p.pattern.bass],
    };
    this.notify();
  }

  clearSeqPattern() {
    this.seqPattern = {
      kick: Array(16).fill(0),
      snare: Array(16).fill(0),
      hat: Array(16).fill(0),
      bass: Array(16).fill(0),
    };
    this.notify();
  }

  setSeqBpm(bpm: number) {
    this.seqBpm = Math.max(70, Math.min(180, bpm));
    this.notify();
  }

  setSeqVolume(vol: number) {
    this.seqVolume = Math.max(0, Math.min(1, vol));
    this.notify();
  }

  syncSeqToActiveDeck() {
    const d = this.activeDeck();
    this.seqBpm = Math.round(Math.max(70, Math.min(180, d.getEffectiveBpm())));
    this.notify();
  }

  // ================= EXPANDED MULTI-VOICE SYNTHESIZER =================
  setSynthScale(scale: SynthScaleId) {
    this.synthScale = scale;
    this.notify();
  }

  toggleSynthArp() {
    this.ensureAudio();
    this.synthArpOn = !this.synthArpOn;
    if (this.arpTimer !== null) {
      clearTimeout(this.arpTimer);
      this.arpTimer = null;
    }
    if (this.synthArpOn) {
      const arpNotes = [0, 2, 4, 7, 4, 2, 5, 3];
      const runArp = () => {
        if (!this.synthArpOn) return;
        const nIdx = arpNotes[this.arpStep % arpNotes.length];
        this.playSynth('synth', nIdx === 0 ? 9 : 9, 0.55, nIdx);
        this.arpStep++;
        const ms = 60000 / Math.max(70, this.seqBpm) / 2;
        this.arpTimer = window.setTimeout(runArp, ms);
      };
      runArp();
    }
    this.notify();
  }

  setSynthFX(param: 'synthCut' | 'synthRes' | 'synthDrive' | 'synthDelayPct', val: number) {
    this.ensureAudio();
    this[param] = val;
    this.applySynthFX();
    this.notify();
  }

  private applySynthFX() {
    if (!this.ctx || !this.synthFilter || !this.synthShaper || !this.synthDelayWet) return;
    this.synthFilter.frequency.setTargetAtTime(80 * Math.pow(200, this.synthCut / 100), this.ctx.currentTime, 0.02);
    this.synthFilter.Q.setTargetAtTime(this.synthRes, this.ctx.currentTime, 0.02);
    this.synthShaper.curve = makeDistortionCurve(this.synthDrive);
    this.synthDelayWet.gain.setTargetAtTime((this.synthDelayPct / 100) * 0.6, this.ctx.currentTime, 0.02);
  }

  private playNoiseHit(hpFreq: number, dur: number, vol: number, band = false, q = 1.2) {
    if (!this.ctx || !this.cachedNoise || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.cachedNoise;
    const f = this.ctx.createBiquadFilter();
    f.type = band ? 'bandpass' : 'highpass';
    f.frequency.value = hpFreq;
    f.Q.value = q;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(f).connect(g).connect(this.masterGain);
    src.start(now);
    src.stop(now + dur + 0.02);
  }

  playSynth(bank: SynthBank, idx: number, volScale = 1.0, scaleNoteOverride?: number) {
    this.ensureAudio();
    if (!this.ctx || !this.synthBus || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const scaleFreqs = SYNTH_SCALES[this.synthScale].freqs;
    const noteFreq = scaleFreqs[(scaleNoteOverride ?? idx) % scaleFreqs.length];

    if (bank === 'synth') {
      switch (idx) {
        case 0: { // 808 Sub
          const o = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          o.type = 'sine';
          o.frequency.setValueAtTime(125, now);
          o.frequency.exponentialRampToValueAtTime(noteFreq * 0.75, now + 0.09);
          g.gain.setValueAtTime(0.72 * volScale, now);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.72);
          o.connect(g).connect(this.synthBus);
          o.start(now);
          o.stop(now + 0.75);
          return;
        }
        case 1: { // Reese Bass (Dual Detuned Sawtooth)
          const f = this.ctx.createBiquadFilter();
          f.type = 'lowpass';
          f.frequency.setValueAtTime(680, now);
          f.frequency.exponentialRampToValueAtTime(180, now + 0.55);
          const g = this.ctx.createGain();
          g.gain.setValueAtTime(0.32 * volScale, now);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
          [-9, 9].forEach((det) => {
            const o = this.ctx!.createOscillator();
            o.type = 'sawtooth';
            o.frequency.setValueAtTime(noteFreq, now);
            o.detune.setValueAtTime(det, now);
            o.connect(f);
            o.start(now);
            o.stop(now + 0.62);
          });
          f.connect(g).connect(this.synthBus);
          return;
        }
        case 2: { // Acid 303 Resonant Squelch
          const o = this.ctx.createOscillator();
          const f = this.ctx.createBiquadFilter();
          const g = this.ctx.createGain();
          o.type = 'sawtooth';
          o.frequency.setValueAtTime(noteFreq * 1.5, now);
          f.type = 'lowpass';
          f.Q.value = 13;
          f.frequency.setValueAtTime(2400, now);
          f.frequency.exponentialRampToValueAtTime(220, now + 0.28);
          g.gain.setValueAtTime(0.36 * volScale, now);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
          o.connect(f).connect(g).connect(this.synthBus);
          o.start(now);
          o.stop(now + 0.34);
          return;
        }
        case 3: { // FM Growl
          const c = this.ctx.createOscillator();
          const m = this.ctx.createOscillator();
          const mg = this.ctx.createGain();
          const g = this.ctx.createGain();
          c.type = 'sawtooth';
          m.type = 'sine';
          c.frequency.setValueAtTime(noteFreq, now);
          m.frequency.setValueAtTime(noteFreq * 2.5, now);
          mg.gain.setValueAtTime(420, now);
          mg.gain.exponentialRampToValueAtTime(40, now + 0.35);
          g.gain.setValueAtTime(0.35 * volScale, now);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
          m.connect(mg).connect(c.frequency);
          c.connect(g).connect(this.synthBus);
          c.start(now);
          m.start(now);
          c.stop(now + 0.44);
          m.stop(now + 0.44);
          return;
        }
        case 5:
        case 6: { // Supersaw / Minor Industrial Chord
          const ratios = idx === 5 ? [1, 1.006, 0.994, 1.5] : [1, 1.1892, 1.4983, 1.7818];
          const g = this.ctx.createGain();
          g.gain.setValueAtTime(0.24 * volScale, now);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.58);
          ratios.forEach((r) => {
            const o = this.ctx!.createOscillator();
            o.type = 'sawtooth';
            o.frequency.setValueAtTime(noteFreq * 2 * r, now);
            o.connect(g);
            o.start(now);
            o.stop(now + 0.6);
          });
          g.connect(this.synthBus);
          return;
        }
        case 9: { // Crisp Pluck (also used by Arpeggiator)
          const o = this.ctx.createOscillator();
          const f = this.ctx.createBiquadFilter();
          const g = this.ctx.createGain();
          o.type = 'triangle';
          o.frequency.setValueAtTime(noteFreq * 2, now);
          f.type = 'lowpass';
          f.frequency.setValueAtTime(3200, now);
          f.frequency.exponentialRampToValueAtTime(320, now + 0.16);
          g.gain.setValueAtTime(0.38 * volScale, now);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
          o.connect(f).connect(g).connect(this.synthBus);
          o.start(now);
          o.stop(now + 0.26);
          return;
        }
        case 11: { // Wobble Bass (LFO Filter)
          const o = this.ctx.createOscillator();
          const lfo = this.ctx.createOscillator();
          const lfoG = this.ctx.createGain();
          const f = this.ctx.createBiquadFilter();
          const g = this.ctx.createGain();
          o.type = 'sawtooth';
          o.frequency.setValueAtTime(noteFreq * 0.75, now);
          f.type = 'lowpass';
          f.frequency.value = 520;
          f.Q.value = 8;
          lfo.frequency.value = 6.5;
          lfoG.gain.value = 390;
          g.gain.setValueAtTime(0.42 * volScale, now);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
          lfo.connect(lfoG).connect(f.frequency);
          o.connect(f).connect(g).connect(this.synthBus);
          o.start(now);
          lfo.start(now);
          o.stop(now + 0.68);
          lfo.stop(now + 0.68);
          return;
        }
        case 12: { // 864Hz FM Chime
          const c = this.ctx.createOscillator();
          const m = this.ctx.createOscillator();
          const mg = this.ctx.createGain();
          const g = this.ctx.createGain();
          c.type = 'sine';
          c.frequency.setValueAtTime(noteFreq * 4, now);
          m.frequency.setValueAtTime(noteFreq * 11, now);
          mg.gain.setValueAtTime(240, now);
          mg.gain.exponentialRampToValueAtTime(1, now + 0.45);
          g.gain.setValueAtTime(0.28 * volScale, now);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.85);
          m.connect(mg).connect(c.frequency);
          c.connect(g).connect(this.synthBus);
          c.start(now);
          m.start(now);
          c.stop(now + 0.88);
          m.stop(now + 0.88);
          return;
        }
        default: { // Musical Scale Synth Voice (Drone / Organ / Sub Drop / Hoover / Choir / Void)
          const o = this.ctx.createOscillator();
          const o2 = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          o.type = idx % 2 === 0 ? 'triangle' : 'sawtooth';
          o2.type = 'sine';
          o.frequency.setValueAtTime(noteFreq * 2, now);
          o2.frequency.setValueAtTime(noteFreq, now);
          if (idx === 8) o.frequency.exponentialRampToValueAtTime(34, now + 0.55);
          if (idx === 10) o.frequency.exponentialRampToValueAtTime(noteFreq * 1.25, now + 0.28);
          g.gain.setValueAtTime(0.28 * volScale, now);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
          o.connect(g);
          o2.connect(g);
          g.connect(this.synthBus);
          o.start(now);
          o2.start(now);
          o.stop(now + 0.5);
          o2.stop(now + 0.5);
          return;
        }
      }
    }

    if (bank === 'drums') {
      switch (idx) {
        case 0:
        case 12: { // Kick Slam / 808 Kick
          const o = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          o.type = 'sine';
          o.frequency.setValueAtTime(idx === 0 ? 155 : 130, now);
          o.frequency.exponentialRampToValueAtTime(idx === 0 ? 44 : 38, now + 0.09);
          g.gain.setValueAtTime(0.82 * volScale, now);
          g.gain.exponentialRampToValueAtTime(0.001, now + (idx === 0 ? 0.34 : 0.62));
          o.connect(g).connect(this.masterGain);
          o.start(now);
          o.stop(now + 0.65);
          return;
        }
        case 1:
        case 13: { // Trap Snare / Crack Snare
          this.playNoiseHit(1500, 0.17, 0.42 * volScale, false);
          const o = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          o.type = 'triangle';
          o.frequency.setValueAtTime(215, now);
          o.frequency.exponentialRampToValueAtTime(115, now + 0.07);
          g.gain.setValueAtTime(0.35 * volScale, now);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
          o.connect(g).connect(this.masterGain);
          o.start(now);
          o.stop(now + 0.14);
          return;
        }
        case 2: // Closed Hat
          this.playNoiseHit(7600, 0.06, 0.28 * volScale, false);
          return;
        case 3: // Open Hat
          this.playNoiseHit(6800, 0.28, 0.3 * volScale, false);
          return;
        case 4: { // Multi-burst Clap
          [0, 0.014, 0.028].forEach((offset) => {
            window.setTimeout(() => this.playNoiseHit(1350, 0.11, 0.26 * volScale, true, 1.8), offset * 1000);
          });
          return;
        }
        case 6: { // Sub Drop
          const o = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          o.frequency.setValueAtTime(115, now);
          o.frequency.exponentialRampToValueAtTime(28, now + 0.85);
          g.gain.setValueAtTime(0.7 * volScale, now);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.9);
          o.connect(g).connect(this.masterGain);
          o.start(now);
          o.stop(now + 0.92);
          return;
        }
        case 11: { // 808 Cowbell
          const f = this.ctx.createBiquadFilter();
          f.type = 'bandpass';
          f.frequency.value = 680;
          f.Q.value = 3.2;
          const g = this.ctx.createGain();
          g.gain.setValueAtTime(0.36 * volScale, now);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
          [540, 800].forEach((fr) => {
            const o = this.ctx!.createOscillator();
            o.type = 'square';
            o.frequency.setValueAtTime(fr, now);
            o.connect(f);
            o.start(now);
            o.stop(now + 0.26);
          });
          f.connect(g).connect(this.masterGain);
          return;
        }
        default: { // Toms / Rimshot / Shaker / Crash / Perc Zap
          if (idx === 10 || idx === 14) {
            this.playNoiseHit(idx === 10 ? 5200 : 3800, idx === 10 ? 0.09 : 0.65, 0.3 * volScale, false);
            return;
          }
          const o = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          const startF = idx === 8 ? 140 : idx === 9 ? 230 : idx === 5 ? 480 : 620;
          o.type = idx === 7 || idx === 15 ? 'sawtooth' : 'triangle';
          o.frequency.setValueAtTime(startF, now);
          o.frequency.exponentialRampToValueAtTime(startF * 0.42, now + 0.16);
          g.gain.setValueAtTime(0.42 * volScale, now);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
          o.connect(g).connect(this.masterGain);
          o.start(now);
          o.stop(now + 0.22);
          return;
        }
      }
    }

    // Chaos FX Bank
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    const baseF = [216, 162, 432, 648, 324, 108, 540, 864][idx % 8];
    o.type = idx % 3 === 0 ? 'sawtooth' : idx % 3 === 1 ? 'square' : 'triangle';
    o.frequency.setValueAtTime(baseF, now);
    if (idx === 1 || idx === 14) {
      o.frequency.exponentialRampToValueAtTime(baseF * 3.8, now + 0.55);
    } else if (idx === 2 || idx === 8 || idx === 15) {
      o.frequency.exponentialRampToValueAtTime(28, now + 0.48);
    } else if (idx === 3 || idx === 9) {
      const lfo = this.ctx.createOscillator();
      const lg = this.ctx.createGain();
      lfo.frequency.value = 11;
      lg.gain.value = 140;
      lfo.connect(lg).connect(o.frequency);
      lfo.start(now);
      lfo.stop(now + 0.5);
    } else {
      o.frequency.exponentialRampToValueAtTime(baseF * 0.35, now + 0.32);
    }
    g.gain.setValueAtTime(0.28 * volScale, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.52);
    o.connect(g).connect(this.synthBus);
    o.start(now);
    o.stop(now + 0.54);
  }

  runScratchMacro(key: string) {
    if (!this.physicsMode) return;
    const d = this.activeDeck();
    switch (key) {
      case 'z':
        this.flingDeck(d.id, 1.9);
        window.setTimeout(() => this.flingDeck(d.id, -1.1), 110);
        window.setTimeout(() => this.flingDeck(d.id, 1.6), 220);
        break;
      case 'x':
        this.flingDeck(d.id, -3.0);
        break;
      case 'c':
        this.flingDeck(d.id, 2.2);
        window.setTimeout(() => this.flingDeck(d.id, -1.4), 95);
        break;
      case 'v':
        this.jumpDeckTo(d.id, d.playhead - 0.18);
        break;
      case 'b':
        d.motorOn = false;
        this.notify();
        break;
      case 'm':
        this.jumpDeckCue(d.id);
        break;
      case ',':
        this.flingDeck(d.id, 0.65);
        break;
      case '.':
        this.flingDeck(d.id, 1.45);
        break;
    }
  }

  applyDiceMusicFX(eye: string, tens: number, actVal: number) {
    if (!this.physicsMode) return;
    this.ensureAudio();
    const d = this.activeDeck();
    if (tens === 0) {
      this.flingDeck(d.id, -2.8);
      this.playSynth('chaos', 12);
    } else if (eye === 'CHAOS' || eye === 'VOID') {
      this.setDeckParam(d.id, 'filterPct', 45);
      this.flingDeck(d.id, 0.5);
    } else if (eye === 'LIGHT' || eye === 'TRUTH') {
      this.setDeckParam(d.id, 'filterPct', 100);
      this.playSynth('synth', 4);
    } else if (actVal >= 18) {
      this.flingDeck(d.id, 2.1);
    }
  }

  // Warrior Radio 432Hz Synth Controls
  toggleWarriorRadio() {
    if (this.radioOn) this.stopWarriorRadio();
    else this.startWarriorRadio();
  }

  startWarriorRadio() {
    this.ensureAudio();
    if (!this.ctx || !this.radioFilter || this.radioOn) return;

    const now = this.ctx.currentTime;
    const carrier = this.ctx.createOscillator();
    const sub = this.ctx.createOscillator();
    const fifth = this.ctx.createOscillator();
    const mod = this.ctx.createOscillator();
    const modGain = this.ctx.createGain();
    const cGain = this.ctx.createGain();
    const sGain = this.ctx.createGain();
    const fGain = this.ctx.createGain();

    carrier.type = 'triangle';
    carrier.frequency.setValueAtTime(432, now);
    sub.type = 'sine';
    sub.frequency.setValueAtTime(54, now);
    fifth.type = 'sine';
    fifth.frequency.setValueAtTime(108, now);
    mod.type = 'sawtooth';
    mod.frequency.setValueAtTime(this.radioChaos ? 86.4 : 4.5, now);
    modGain.gain.setValueAtTime(this.radioChaos ? 190 : 3.5, now);

    cGain.gain.value = 0.14;
    sGain.gain.value = 0.42;
    fGain.gain.value = 0.18;

    mod.connect(modGain).connect(carrier.frequency);
    carrier.connect(cGain).connect(this.radioFilter);
    sub.connect(sGain).connect(this.radioFilter);
    fifth.connect(fGain).connect(this.radioFilter);

    carrier.start(now);
    sub.start(now);
    fifth.start(now);
    mod.start(now);

    this.radioNodes = { carrier, sub, fifth, mod, modGain, cGain, sGain, fGain };
    this.radioOn = true;

    const pulseTick = () => {
      if (!this.radioOn || !this.ctx || !this.radioFilter) return;
      const stepMs = Math.round(60000 / (this.radioTempo || 128) / 2);
      const t = this.ctx.currentTime;
      const notes = this.radioChaos
        ? [108, 121.5, 162, 96, 144, 108, 81, 162]
        : [108, 108, 162, 108, 216, 162, 144, 108];
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = this.radioChaos ? 'sawtooth' : 'sine';
      o.frequency.setValueAtTime(notes[this.radioStep % notes.length], t);
      g.gain.setValueAtTime(this.radioStep % 4 === 0 ? 0.26 : 0.13, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + (stepMs / 1000) * 0.85);
      o.connect(g).connect(this.radioFilter);
      o.start(t);
      o.stop(t + stepMs / 1000);
      this.radioFilter.frequency.setTargetAtTime(
        this.radioChaos ? 420 + ((this.radioStep * 310) % 2400) : 1150,
        t,
        0.08
      );
      this.radioStep++;
      this.radioTimer = window.setTimeout(pulseTick, stepMs);
    };
    pulseTick();
    this.notify();
  }

  stopWarriorRadio() {
    this.radioOn = false;
    if (this.radioTimer !== null) {
      clearTimeout(this.radioTimer);
      this.radioTimer = null;
    }
    if (this.radioNodes) {
      Object.values(this.radioNodes).forEach((n) => {
        try {
          if ('stop' in n && typeof n.stop === 'function') n.stop();
          n.disconnect();
        } catch {
          // ignore
        }
      });
      this.radioNodes = null;
    }
    this.notify();
  }

  toggleRadioChaos() {
    this.radioChaos = !this.radioChaos;
    if (this.radioOn && this.radioNodes && this.ctx) {
      this.radioNodes.mod.frequency.setTargetAtTime(this.radioChaos ? 86.4 : 4.5, this.ctx.currentTime, 0.08);
      this.radioNodes.modGain.gain.setTargetAtTime(this.radioChaos ? 190 : 3.5, this.ctx.currentTime, 0.08);
    }
    this.notify();
  }

  setRadioVol(val: number) {
    this.radioVol = val;
    this.ensureAudio();
    if (this.radioGain && this.ctx) {
      this.radioGain.gain.setTargetAtTime(val, this.ctx.currentTime, 0.02);
    }
    this.notify();
  }

  setRadioTempo(val: number) {
    this.radioTempo = val;
    this.notify();
  }

  toggleRecordMix() {
    this.ensureAudio();
    if (!this.recDest) return;
    if (!this.mediaRecorder || this.mediaRecorder.state === 'inactive') {
      this.recChunks = [];
      const opts = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? { mimeType: 'audio/webm;codecs=opus' }
        : {};
      this.mediaRecorder = new MediaRecorder(this.recDest.stream, opts);
      this.mediaRecorder.ondataavailable = (ev) => {
        if (ev.data.size) this.recChunks.push(ev.data);
      };
      this.mediaRecorder.onstop = () => {
        const blob = new Blob(this.recChunks, {
          type: this.mediaRecorder?.mimeType || 'audio/webm',
        });
        const u = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = u;
        a.download = `wolf_citadel_mix_${Date.now()}.webm`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(u), 5000);
      };
      this.mediaRecorder.start();
      this.isRecording = true;
    } else {
      this.mediaRecorder.stop();
      this.isRecording = false;
    }
    this.notify();
  }

  /** Synthesizes a crisp tactile wooden/polyhedral dice rattle click while shaking */
  playDiceShakeTick(intensity = 0.5) {
    this.ensureAudio();
    if (!this.ctx || !this.masterGain || !this.cachedNoise) return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.cachedNoise;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1400 + Math.random() * 1400 + intensity * 600, t);
    bp.Q.value = 4.2;
    const g = this.ctx.createGain();
    const vol = 0.08 + intensity * 0.1;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.032);
    src.connect(bp).connect(g).connect(this.masterGain);
    src.start(t);
    src.stop(t + 0.036);
  }

  /** Synthesizes each die landing with pitched resonance + cosmic chord for Crits/Infinity */
  playDiceLand(slotIndex: number, isCrit = false, isInfinity = false) {
    this.ensureAudio();
    if (!this.ctx || !this.masterGain) return;
    const t = this.ctx.currentTime;

    // Tactile knock transient
    if (this.cachedNoise) {
      const n = this.ctx.createBufferSource();
      n.buffer = this.cachedNoise;
      const f = this.ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.setValueAtTime(920 + slotIndex * 180, t);
      f.Q.value = 3.0;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.16, t);
      ng.gain.exponentialRampToValueAtTime(0.001, t + 0.045);
      n.connect(f).connect(ng).connect(this.masterGain);
      n.start(t);
      n.stop(t + 0.05);
    }

    // Harmonic 432Hz-tuned crystal ping
    const scaleFreqs = [216, 256.87, 288.33, 324, 384.87, 432];
    const baseFreq = scaleFreqs[slotIndex % scaleFreqs.length];
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = isInfinity || isCrit ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(isInfinity ? 864 : isCrit ? baseFreq * 2 : baseFreq, t);
    g.gain.setValueAtTime(isInfinity || isCrit ? 0.19 : 0.09, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + (isInfinity ? 0.55 : isCrit ? 0.38 : 0.16));
    osc.connect(g).connect(this.masterGain);
    osc.start(t);
    osc.stop(t + (isInfinity ? 0.6 : 0.4));

    if (isInfinity || isCrit) {
      [1, 1.25, 1.5].forEach((mult, idx) => {
        if (!this.ctx || !this.masterGain) return;
        const o2 = this.ctx.createOscillator();
        const g2 = this.ctx.createGain();
        o2.type = 'sine';
        o2.frequency.setValueAtTime(432 * mult, t + idx * 0.045);
        g2.gain.setValueAtTime(0.11, t + idx * 0.045);
        g2.gain.exponentialRampToValueAtTime(0.001, t + 0.65);
        o2.connect(g2).connect(this.masterGain);
        o2.start(t + idx * 0.045);
        o2.stop(t + 0.7);
      });
    }
  }

  /** Plays a subtle polarity resonance sweep when all 6 dice resolve */
  playPolarityBurst(eye: PolarityEye) {
    this.ensureAudio();
    if (!this.ctx || !this.masterGain) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();

    if (eye === 'VOID') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(240, t);
      osc.frequency.exponentialRampToValueAtTime(68, t + 0.36);
    } else if (eye === 'CHAOS') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(162, t);
      osc.frequency.exponentialRampToValueAtTime(486, t + 0.24);
    } else if (eye === 'TRUTH') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(513.7, t);
      osc.frequency.exponentialRampToValueAtTime(648, t + 0.32);
    } else if (eye === 'OMEGA') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(108, t);
      osc.frequency.exponentialRampToValueAtTime(432, t + 0.42);
    } else {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(324, t);
      osc.frequency.exponentialRampToValueAtTime(432, t + 0.28);
    }

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1800, t);
    g.gain.setValueAtTime(0.12, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.44);
    osc.connect(filter).connect(g).connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.46);
  }
}

export const soundEngine = new CitadelSoundEngine();
