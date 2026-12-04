import React, { useEffect, useRef, useState } from 'react';
import {
  CircleDot,
  Lock,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  Wand2,
} from 'lucide-react';
import {
  BASE_OMEGA,
  DeckId,
  fmtTime,
  GROOVE_PRESETS,
  PAD_KEYS,
  SEQUENCER_PRESETS,
  SequencerTrackId,
  soundEngine,
  SYNTH_BANKS,
  SYNTH_SCALES,
  SynthBank,
  SynthScaleId,
} from '../audio/soundEngine';

interface DJStudioProps {
  diceAffectsMusic: boolean;
  onToggleDiceAffectsMusic: () => void;
}

const SCRATCH_MACROS = [
  { key: 'z', label: 'Baby Scratch' },
  { key: 'x', label: 'Spinback' },
  { key: 'c', label: 'Chirp' },
  { key: 'v', label: 'Stutter' },
  { key: 'b', label: 'Brake' },
  { key: 'm', label: 'Cue Jump' },
  { key: ',', label: 'Nudge -' },
  { key: '.', label: 'Nudge +' },
];

const SEQ_TRACKS: { id: SequencerTrackId; label: string; activeCls: string }[] = [
  { id: 'kick', label: 'Kick', activeCls: 'border-[#d4a64a] bg-[#8c6821] text-white' },
  { id: 'snare', label: 'Snare', activeCls: 'border-[#e07272] bg-[#782626] text-white' },
  { id: 'hat', label: 'Hi-Hat', activeCls: 'border-[#8da668] bg-[#465732] text-white' },
  { id: 'bass', label: '808 Bass', activeCls: 'border-[#60a5fa] bg-[#1e40af] text-white' },
];

function OpenTurntableDeck({ id }: { id: DeckId }) {
  const vinylRef = useRef<HTMLDivElement | null>(null);
  const waveRef = useRef<HTMLCanvasElement | null>(null);
  const activePointerId = useRef<number | null>(null);
  const [showAdvancedEq, setShowAdvancedEq] = useState(false);
  const [, setTick] = useState(0);

  const deck = soundEngine.decks[id];
  const snap = deck.getSnapshot();
  const isLight = id === 'A';
  const otherId: DeckId = isLight ? 'B' : 'A';

  useEffect(() => {
    deck.vinylEl = vinylRef.current;
    deck.waveCanvas = waveRef.current;
    deck.rebuildWaveCache();
    deck.renderWaveWithPlayhead();
    const timer = window.setInterval(() => setTick((t) => t + 1), 90);
    const unsub = soundEngine.subscribe(() => setTick((t) => t + 1));
    return () => {
      clearInterval(timer);
      unsub();
      if (deck.vinylEl === vinylRef.current) deck.vinylEl = null;
      if (deck.waveCanvas === waveRef.current) deck.waveCanvas = null;
    };
  }, [deck]);

  const getPolar = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = vinylRef.current!;
    const r = el.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    return { ang: Math.atan2(dy, dx), dist: Math.hypot(dx, dy), radius: r.width / 2 };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!soundEngine.physicsMode || activePointerId.current !== null) return;
    e.preventDefault();
    soundEngine.ensureAudio();
    activePointerId.current = e.pointerId;
    e.currentTarget.setPointerCapture(e.pointerId);
    const { ang, dist, radius } = getPolar(e);
    deck.lastAngle = ang;
    deck.lastTouchTime = performance.now();
    deck.velHist = [];
    if (dist > radius * 0.8) {
      deck.touchMode = 'rim';
      deck.touchZone = 'Outer Ring: Pitch Bending';
    } else {
      deck.touchMode = 'scratch';
      deck.velocity = 0;
      deck.touchZone = 'Slipmat: Polar Scratching';
    }
    deck.gripped = true;
    setTick((t) => t + 1);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerId !== activePointerId.current) return;
    e.preventDefault();
    const now = performance.now();
    const dt = Math.max(0.004, (now - deck.lastTouchTime) / 1000);
    const { ang } = getPolar(e);
    let dAng = ang - deck.lastAngle;
    if (dAng > Math.PI) dAng -= Math.PI * 2;
    if (dAng < -Math.PI) dAng += Math.PI * 2;
    deck.lastAngle = ang;
    deck.lastTouchTime = now;

    if (deck.touchMode === 'rim') {
      deck.rimBend = Math.max(-0.25, Math.min(0.25, dAng * 4.5));
    } else if (deck.touchMode === 'scratch') {
      const iv = Math.max(-3.5, Math.min(3.5, dAng / dt / BASE_OMEGA));
      deck.velocity = deck.velocity * 0.35 + iv * 0.65;
      deck.velHist.push(deck.velocity);
      if (deck.velHist.length > 4) deck.velHist.shift();
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerId !== activePointerId.current) return;
    if (deck.touchMode === 'scratch' && deck.velHist.length && performance.now() - deck.lastTouchTime < 75) {
      deck.velocity = deck.velHist.reduce((a, b) => a + b, 0) / deck.velHist.length;
    }
    activePointerId.current = null;
    deck.touchMode = null;
    deck.gripped = false;
    deck.touchZone = 'Touch platter to scratch · Outer ring to pitch bend';
    setTick((t) => t + 1);
  };

  const handleWaveClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!deck.buffer || !waveRef.current) return;
    const r = waveRef.current.getBoundingClientRect();
    const ratio = (e.clientX - r.left) / r.width;
    soundEngine.jumpDeckTo(id, ratio * deck.buffer.duration);
  };

  const beatFlash = snap.motorOn && snap.beatPhase < 0.22;

  return (
    <div className="flex flex-col gap-3">
      {/* Clean unboxed Deck Header */}
      <div className="flex items-center justify-between border-b border-white/10 pb-2">
        <div className="flex items-center gap-2">
          <span className={`text-sm font-semibold ${isLight ? 'text-[#b8d194]' : 'text-[#f09595]'}`}>
            Deck {id}
          </span>
          <span className="text-xs text-[#7c909d]">· {isLight ? 'Light Platter' : 'Dark Platter'}</span>
        </div>
        <span className="font-mono-num text-xs text-[#d4a64a]">
          {snap.rpm.toFixed(1)} RPM · {snap.effBpm.toFixed(1)} BPM
        </span>
      </div>

      {/* Free-Floating Open Circular Platter (Zero Rectangular Box Container!) */}
      <div className="platter-open-stage">
        <div
          className={`vinyl-bezel ${id === 'B' ? 'deck-b-bezel' : ''} ${
            snap.motorOn ? 'spinning' : ''
          }`}
          style={{
            transform: beatFlash ? 'scale(1.012)' : 'scale(1)',
            transition: 'transform 100ms ease-out, box-shadow 250ms ease',
          }}
        >
          <div className="vinyl-shell">
            <div
              ref={vinylRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className={`vinyl ${id === 'B' ? 'deck-b' : ''} ${snap.gripped ? 'gripped' : ''}`}
            />
            <div className={`tonearm ${snap.motorOn ? 'engaged' : ''}`} />
          </div>
        </div>
        <div className="mt-2 flex w-full items-center justify-between px-1 text-[11px] text-[#7c909d]">
          <span>{snap.touchZone}</span>
          <span className="font-mono-num text-[#d4a64a]">{fmtTime(snap.playhead)}</span>
        </div>
      </div>

      {/* Built-in Beat Selector + Local Audio Upload */}
      <div className="flex items-center gap-2">
        <select
          aria-label={`Deck ${id} groove preset`}
          value={snap.presetId}
          onChange={(e) => soundEngine.loadDeckPreset(id, e.target.value)}
          className="min-w-0 flex-1 rounded-md border border-white/15 bg-[#121920] px-2.5 py-2 text-xs text-[#e6eef3]"
        >
          {GROOVE_PRESETS.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} ({p.bpm} BPM)
            </option>
          ))}
        </select>

        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-white/15 bg-[#141d25] px-3 py-2 text-xs font-medium text-[#dbe4ea] hover:border-[#d4a64a] whitespace-nowrap shrink-0">
          <Upload className="h-3.5 w-3.5" />
          Load File
          <input
            type="file"
            accept="audio/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) soundEngine.loadDeckFile(id, file);
            }}
          />
        </label>
      </div>

      {/* Primary Transport & One-Click Beat Sync */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => soundEngine.toggleDeck(id)}
          className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-md border px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
            snap.motorOn
              ? isLight
                ? 'border-[#8da668] bg-[#465732] text-white'
                : 'border-[#c44a4a] bg-[#6b2222] text-white'
              : 'border-white/15 bg-[#141d25] text-[#dbe4ea] hover:border-[#d4a64a]'
          }`}
        >
          {snap.motorOn ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          {snap.motorOn ? 'Pause' : 'Play'}
        </button>

        <button
          type="button"
          onClick={() => soundEngine.syncDecks(id)}
          title={`Match Deck ${id} BPM and beat phase to Deck ${otherId}`}
          className="inline-flex items-center gap-1.5 rounded-md border border-[#d4a64a]/70 bg-[#8c6821]/30 px-3 py-2 text-xs font-semibold text-[#f5dfa6] transition-colors hover:bg-[#8c6821] hover:text-white whitespace-nowrap"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Sync to {otherId}
        </button>

        <button
          type="button"
          onClick={() => soundEngine.setDeckParam(id, 'reversed', !snap.reversed)}
          className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-2 text-xs font-medium whitespace-nowrap ${
            snap.reversed
              ? 'border-[#d4a64a] bg-[#8c6821] text-white'
              : 'border-white/12 bg-[#141d25] text-[#b5c4ce] hover:border-[#d4a64a]'
          }`}
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Rev
        </button>
      </div>

      {/* Waveform Scrubber with Beat Grid */}
      <canvas
        ref={waveRef}
        width={460}
        height={44}
        onClick={handleWaveClick}
        className="h-11 w-full cursor-pointer rounded border border-white/10 bg-[#06090d]"
      />

      {/* Quick Cue, Loop & Hook Clip Strip */}
      <div className="grid grid-cols-5 gap-1.5 text-[11px]">
        <button
          type="button"
          onClick={() => soundEngine.setDeckCue(id)}
          className="rounded border border-white/12 bg-[#121920] py-1.5 text-[#b5c4ce] hover:border-[#d4a64a]"
        >
          Set Cue
        </button>
        <button
          type="button"
          onClick={() => soundEngine.jumpDeckCue(id)}
          className="rounded border border-white/12 bg-[#121920] py-1.5 text-[#b5c4ce] hover:border-[#d4a64a]"
        >
          Cue
        </button>
        <button
          type="button"
          onClick={() => soundEngine.markDeckPoint(id, 'in')}
          className="rounded border border-white/12 bg-[#121920] py-1.5 text-[#d4a64a] hover:border-[#d4a64a]"
        >
          Mark In
        </button>
        <button
          type="button"
          onClick={() => soundEngine.markDeckPoint(id, 'out')}
          className="rounded border border-white/12 bg-[#121920] py-1.5 text-[#d4a64a] hover:border-[#d4a64a]"
        >
          Mark Out
        </button>
        <button
          type="button"
          onClick={() => soundEngine.clipDeckToHook(id)}
          className="rounded border border-[#465732] bg-[#121920] py-1.5 text-[#a9c284] hover:border-[#8da668]"
        >
          Clip Hook
        </button>
      </div>

      {/* Speed & Filter (Simple Primary Controls) + Optional Advanced EQ Drawer */}
      <div className="space-y-2 text-xs text-[#8da0ac]">
        <div className="grid grid-cols-2 gap-3">
          <label className="flex items-center gap-2">
            <span className="w-10 shrink-0">Speed</span>
            <input
              type="range"
              min={0.5}
              max={1.6}
              step={0.01}
              value={snap.speed}
              onChange={(e) => soundEngine.setDeckParam(id, 'speed', parseFloat(e.target.value))}
              className="citadel-range w-full"
            />
          </label>
          <label className="flex items-center gap-2">
            <span className="w-10 shrink-0">Filter</span>
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={snap.filterPct}
              onChange={(e) => soundEngine.setDeckParam(id, 'filterPct', parseFloat(e.target.value))}
              className="citadel-range w-full"
            />
          </label>
        </div>

        <div className="flex items-center justify-between pt-0.5">
          <button
            type="button"
            onClick={() => setShowAdvancedEq((v) => !v)}
            className="text-[11px] font-medium text-[#d4a64a] hover:underline"
          >
            {showAdvancedEq ? 'Hide EQ & Torque Controls' : 'Show Manual EQ & Torque'}
          </button>
          <button
            type="button"
            onClick={() => soundEngine.setDeckParam(id, 'looping', !snap.looping)}
            className="text-[11px] text-[#8da0ac] hover:text-white"
          >
            Loop: {snap.looping ? 'On' : 'Off'}
          </button>
        </div>

        {showAdvancedEq && (
          <div className="space-y-2 border-t border-white/10 pt-2">
            <div className="flex items-center gap-2">
              <span className="w-12 shrink-0">Torque</span>
              <input
                type="range"
                min={0.04}
                max={0.28}
                step={0.01}
                value={snap.torque}
                onChange={(e) => soundEngine.setDeckParam(id, 'torque', parseFloat(e.target.value))}
                className="citadel-range flex-1"
              />
              <span className="w-8 shrink-0 text-right">BPM</span>
              <input
                type="number"
                min={50}
                max={220}
                value={snap.baseBpm}
                onChange={(e) => soundEngine.setDeckParam(id, 'baseBpm', Number(e.target.value) || 120)}
                className="font-mono-num w-14 rounded border border-white/15 bg-[#070a0e] px-2 py-0.5 text-right text-xs text-[#e6eef3]"
              />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <label className="flex items-center gap-1.5">
                <span>Low</span>
                <input
                  type="range"
                  min={-24}
                  max={12}
                  step={1}
                  value={snap.eqLow}
                  onChange={(e) => soundEngine.setDeckParam(id, 'eqLow', parseFloat(e.target.value))}
                  className="citadel-range w-full"
                />
              </label>
              <label className="flex items-center gap-1.5">
                <span>Mid</span>
                <input
                  type="range"
                  min={-24}
                  max={12}
                  step={1}
                  value={snap.eqMid}
                  onChange={(e) => soundEngine.setDeckParam(id, 'eqMid', parseFloat(e.target.value))}
                  className="citadel-range w-full"
                />
              </label>
              <label className="flex items-center gap-1.5">
                <span>High</span>
                <input
                  type="range"
                  min={-24}
                  max={12}
                  step={1}
                  value={snap.eqHigh}
                  onChange={(e) => soundEngine.setDeckParam(id, 'eqHigh', parseFloat(e.target.value))}
                  className="citadel-range w-full"
                />
              </label>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function DJStudio({ diceAffectsMusic, onToggleDiceAffectsMusic }: DJStudioProps) {
  const specRef = useRef<HTMLCanvasElement | null>(null);
  const [bank, setBank] = useState<SynthBank>('synth');
  const [hitKey, setHitKey] = useState<string | null>(null);
  const [, setTick] = useState(0);

  useEffect(() => {
    soundEngine.specCanvas = specRef.current;
    const unsub = soundEngine.subscribe(() => setTick((t) => t + 1));
    const poll = window.setInterval(() => {
      if (soundEngine.autoMixActive || soundEngine.seqPlaying) {
        setTick((t) => t + 1);
      }
    }, 100);
    return () => {
      clearInterval(poll);
      unsub();
      if (soundEngine.specCanvas === specRef.current) {
        soundEngine.specCanvas = null;
      }
    };
  }, []);

  // Scoped keyboard shortcuts for DJ Studio only
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if ((target && (target.tagName === 'INPUT' || target.tagName === 'SELECT')) || e.repeat) return;
      const k = e.key.toLowerCase();

      const padIdx = PAD_KEYS.indexOf(k);
      if (padIdx !== -1) {
        e.preventDefault();
        soundEngine.playSynth(bank, padIdx);
        setHitKey(`pad-${k}`);
        setTimeout(() => setHitKey((cur) => (cur === `pad-${k}` ? null : cur)), 110);
        return;
      }

      if (SCRATCH_MACROS.some((m) => m.key === k) && soundEngine.physicsMode) {
        e.preventDefault();
        soundEngine.runScratchMacro(k);
        setHitKey(`scr-${k}`);
        setTimeout(() => setHitKey((cur) => (cur === `scr-${k}` ? null : cur)), 130);
        return;
      }

      const hooks = soundEngine.getHookStates();
      const hkIdx = hooks.findIndex((h) => h.key === k);
      if (hkIdx !== -1) {
        e.preventDefault();
        soundEngine.triggerHook(hkIdx, e.shiftKey);
        return;
      }

      if (k === '-') {
        soundEngine.setCrossfader(soundEngine.crossfader - 0.1);
      } else if (k === '=') {
        soundEngine.setCrossfader(soundEngine.crossfader + 0.1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [bank]);

  const hooks = soundEngine.getHookStates();
  const synced = soundEngine.isBeatSynced();
  const nextAutoMixTarget: DeckId = soundEngine.crossfader <= 0.5 ? 'B' : 'A';
  const activeStep = soundEngine.seqPlaying ? (soundEngine.seqStep + 15) % 16 : -1;

  return (
    <div className="mx-auto max-w-[1520px] space-y-6 p-4 lg:p-6">
      {/* Studio Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div>
          <h1 className="font-display text-xl font-bold text-[#f0f5f8]">
            DJ Booth, Beat Sequencer &amp; 432Hz Synthesizer
          </h1>
          <p className="text-xs text-[#7c909d]">
            Open-air direct-drive platters with Auto-Mix Bass-Guard, 16-step beat maker, and 48 key-locked synth voices
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              soundEngine.physicsMode = !soundEngine.physicsMode;
              setTick((t) => t + 1);
            }}
            className={`rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              soundEngine.physicsMode
                ? 'border-[#d4a64a] bg-[#8c6821] text-white'
                : 'border-white/15 bg-[#141d25] text-[#b5c4ce]'
            }`}
          >
            Platter Scratch: {soundEngine.physicsMode ? 'On' : 'Locked'}
          </button>
          <button
            type="button"
            onClick={onToggleDiceAffectsMusic}
            className={`rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              diceAffectsMusic
                ? 'border-[#8da668] bg-[#465732] text-white'
                : 'border-white/15 bg-[#141d25] text-[#b5c4ce]'
            }`}
          >
            Dice Modulates FX: {diceAffectsMusic ? 'On' : 'Off'}
          </button>
          <button
            type="button"
            onClick={() => soundEngine.toggleRecordMix()}
            className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              soundEngine.isRecording
                ? 'border-[#c44a4a] bg-[#6b2222] text-white'
                : 'border-[#6b2222] bg-[#141d25] text-[#e08282] hover:border-[#c44a4a]'
            }`}
          >
            <CircleDot className="h-3.5 w-3.5" />
            {soundEngine.isRecording ? 'Stop Recording' : 'Record Mix'}
          </button>
        </div>
      </div>

      {/* OPEN-AIR 3-COLUMN DJ BOOTH: Deck A (Open) | Smart Dummy-Proof Mixer | Deck B (Open) */}
      <section className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[1fr_320px_1fr]">
        <OpenTurntableDeck id="A" />

        {/* CENTER SMART MIXER CONSOLE */}
        <div className="flex flex-col gap-4 rounded-lg border border-white/10 bg-[#0d1319]/95 p-4 lg:mt-6">
          <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
            <h2 className="text-sm font-semibold text-[#f0f5f8]">Smart Auto-Mixer</h2>
            <span className={`font-mono-num text-xs font-semibold ${synced ? 'text-[#8da668]' : 'text-[#d4a64a]'}`}>
              {synced ? 'Decks In Sync' : 'Tap Sync'}
            </span>
          </div>

          {/* Primary Dummy-Proof Action: One-Click Auto-Mix */}
          <div className="space-y-2">
            {soundEngine.autoMixActive ? (
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => soundEngine.cancelAutoMix()}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-[#ebc570] bg-[#9c701b] px-4 py-2.5 text-xs font-semibold text-white shadow-[0_0_16px_rgba(235,197,112,0.4)]"
                >
                  <Wand2 className="h-4 w-4" />
                  Mixing into Deck {soundEngine.autoMixTarget}... ({Math.round(soundEngine.autoMixProgress * 100)}%)
                </button>
                <div className="h-1.5 w-full overflow-hidden rounded bg-[#06090d]">
                  <div
                    className="h-full bg-[#ebc570] transition-all duration-100"
                    style={{ width: `${Math.round(soundEngine.autoMixProgress * 100)}%` }}
                  />
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => soundEngine.triggerAutoMix(nextAutoMixTarget)}
                className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-[#d4a64a] bg-[#8c6821] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#a67b26]"
              >
                <Wand2 className="h-4 w-4" />
                Auto-Mix Smoothly to Deck {nextAutoMixTarget}
              </button>
            )}
            <p className="text-[11px] leading-relaxed text-[#7c909d]">
              Automatically matches BPM, aligns the beat grid, starts Deck {nextAutoMixTarget}, swaps bass cleanly, and glides the crossfader.
            </p>
          </div>

          {/* Smart Guardrail Toggles */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => soundEngine.setSmartBassGuard(!soundEngine.smartBassGuard)}
              className={`inline-flex items-center justify-center gap-1.5 rounded-md border px-2.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                soundEngine.smartBassGuard
                  ? 'border-[#8da668] bg-[#465732]/60 text-[#ebf7dc]'
                  : 'border-white/12 bg-[#141d25] text-[#8da0ac]'
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Bass Guard: {soundEngine.smartBassGuard ? 'On' : 'Off'}
            </button>

            <button
              type="button"
              onClick={() => soundEngine.setHarmonicLock(!soundEngine.harmonicLock)}
              className={`inline-flex items-center justify-center gap-1.5 rounded-md border px-2.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                soundEngine.harmonicLock
                  ? 'border-[#d4a64a] bg-[#8c6821]/50 text-[#f5dfa6]'
                  : 'border-white/12 bg-[#141d25] text-[#8da0ac]'
              }`}
            >
              <Lock className="h-3.5 w-3.5" />
              432Hz Lock: {soundEngine.harmonicLock ? 'On' : 'Off'}
            </button>
          </div>

          {/* Master Crossfader */}
          <div className="space-y-1.5 border-t border-white/10 pt-3">
            <div className="flex items-center justify-between text-xs font-semibold">
              <button
                type="button"
                onClick={() => soundEngine.setCrossfader(0)}
                className="text-[#8da668] hover:underline"
              >
                Full A
              </button>
              <button
                type="button"
                onClick={() => soundEngine.setCrossfader(0.5)}
                className="text-[11px] font-medium text-[#7c909d] hover:text-white"
              >
                Blend 50/50
              </button>
              <button
                type="button"
                onClick={() => soundEngine.setCrossfader(1)}
                className="text-[#e07272] hover:underline"
              >
                Full B
              </button>
            </div>
            <input
              type="range"
              aria-label="Master Crossfader"
              min={0}
              max={1}
              step={0.01}
              value={soundEngine.crossfader}
              onChange={(e) => soundEngine.setCrossfader(parseFloat(e.target.value))}
              className="citadel-range w-full"
            />
          </div>

          {/* Master Oscilloscope / Spectrum */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px] text-[#7c909d]">
              <span>Master Output</span>
              <button
                type="button"
                onClick={() => {
                  soundEngine.vizMode = soundEngine.vizMode === 'scope' ? 'bars' : 'scope';
                  setTick((t) => t + 1);
                }}
                className="font-medium text-[#d4a64a] hover:underline"
              >
                {soundEngine.vizMode === 'scope' ? 'Oscilloscope' : 'Spectrum'}
              </button>
            </div>
            <canvas
              ref={specRef}
              width={290}
              height={58}
              onClick={() => {
                soundEngine.vizMode = soundEngine.vizMode === 'scope' ? 'bars' : 'scope';
                setTick((t) => t + 1);
              }}
              className="h-14 w-full cursor-pointer rounded border border-white/10 bg-[#06090d]"
            />
          </div>

          {/* Scratch Macros */}
          <div className="border-t border-white/10 pt-3">
            <div className="mb-2 text-xs font-semibold text-[#e6eef3]">Instant Scratch Macros (Z–.)</div>
            <div className="grid grid-cols-4 gap-1.5">
              {SCRATCH_MACROS.map((m) => (
                <button
                  key={m.key}
                  type="button"
                  onPointerDown={(e) => {
                    e.preventDefault();
                    soundEngine.runScratchMacro(m.key);
                    setHitKey(`scr-${m.key}`);
                    setTimeout(() => setHitKey(null), 130);
                  }}
                  className={`rounded border px-1 py-2 text-center transition-transform active:scale-95 ${
                    hitKey === `scr-${m.key}`
                      ? 'border-[#c44a4a] bg-[#301515] text-white'
                      : 'border-white/10 bg-[#141d25] text-[#cbd6dd] hover:border-[#c44a4a]/60'
                  }`}
                >
                  <span className="font-mono-num block text-[11px] font-bold text-[#e08282]">
                    {m.key.toUpperCase()}
                  </span>
                  <span className="block truncate text-[10px]">{m.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <OpenTurntableDeck id="B" />
      </section>

      {/* EXPANDED BEAT SEQUENCER + 432Hz MULTI-VOICE SYNTHESIZER */}
      <section className="grid grid-cols-1 gap-6 border-t border-white/10 pt-6 lg:grid-cols-2">
        {/* LEFT: Live 16-Step Beat Engine + Hook Samplers */}
        <div className="flex flex-col gap-5 rounded-lg border border-white/10 bg-[#0d1319] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
            <div>
              <h2 className="text-sm font-semibold text-[#f0f5f8]">16-Step Live Beat Engine</h2>
              <p className="text-[11px] text-[#7c909d]">
                Layer custom drums &amp; 808 bassline live over your decks
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => soundEngine.toggleSequencer()}
                className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-semibold whitespace-nowrap ${
                  soundEngine.seqPlaying
                    ? 'border-[#8da668] bg-[#465732] text-white'
                    : 'border-white/15 bg-[#141d25] text-[#e6eef3] hover:border-[#8da668]'
                }`}
              >
                {soundEngine.seqPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                {soundEngine.seqPlaying ? 'Stop Beat' : 'Play Beat'}
              </button>
              <button
                type="button"
                onClick={() => soundEngine.syncSeqToActiveDeck()}
                className="rounded-md border border-[#d4a64a]/60 bg-[#141d25] px-2.5 py-1.5 text-xs font-medium text-[#ebc570] hover:border-[#d4a64a] whitespace-nowrap"
              >
                Sync BPM
              </button>
              <button
                type="button"
                onClick={() => soundEngine.clearSeqPattern()}
                title="Clear all steps"
                className="rounded-md border border-white/12 bg-[#141d25] p-1.5 text-[#8da0ac] hover:border-[#c44a4a] hover:text-[#f09595]"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Preset Patterns + Tempo & Volume */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {SEQUENCER_PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => soundEngine.loadSeqPreset(p.id)}
                  className={`rounded border px-2.5 py-1 text-xs font-medium transition-colors ${
                    soundEngine.seqPresetId === p.id
                      ? 'border-[#d4a64a] bg-[#8c6821]/50 text-[#f5dfa6]'
                      : 'border-white/12 bg-[#141d25] text-[#8da0ac] hover:text-white'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3 text-xs text-[#8da0ac]">
              <label className="flex items-center gap-1.5">
                <span>BPM</span>
                <input
                  type="range"
                  min={70}
                  max={180}
                  step={1}
                  value={soundEngine.seqBpm}
                  onChange={(e) => soundEngine.setSeqBpm(Number(e.target.value))}
                  className="citadel-range w-20"
                />
                <span className="font-mono-num w-8 text-[#d4a64a]">{soundEngine.seqBpm}</span>
              </label>
              <label className="flex items-center gap-1.5">
                <span>Vol</span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.02}
                  value={soundEngine.seqVolume}
                  onChange={(e) => soundEngine.setSeqVolume(parseFloat(e.target.value))}
                  className="citadel-range w-16"
                />
              </label>
            </div>
          </div>

          {/* 4x16 Clickable Beat Grid */}
          <div className="space-y-2 overflow-x-auto pb-1">
            {SEQ_TRACKS.map((track) => (
              <div key={track.id} className="grid min-w-[460px] grid-cols-[66px_repeat(16,1fr)] items-center gap-1">
                <span className="text-xs font-medium text-[#b5c4ce]">{track.label}</span>
                {soundEngine.seqPattern[track.id].map((on, stepIdx) => {
                  const isCurrent = activeStep === stepIdx;
                  const isDownbeat = stepIdx % 4 === 0;
                  return (
                    <button
                      key={stepIdx}
                      type="button"
                      aria-label={`${track.label} step ${stepIdx + 1}`}
                      onClick={() => soundEngine.toggleSeqStep(track.id, stepIdx)}
                      className={`h-7 rounded border transition-all ${
                        on
                          ? track.activeCls
                          : isDownbeat
                            ? 'border-white/15 bg-[#151e27] hover:border-white/30'
                            : 'border-white/8 bg-[#0a0f14] hover:border-white/25'
                      } ${isCurrent ? 'ring-2 ring-[#f5dfa6]' : ''}`}
                    />
                  );
                })}
              </div>
            ))}
          </div>

          {/* Repeatable Hook Samplers */}
          <div className="border-t border-white/10 pt-3">
            <div className="mb-2.5 flex items-center justify-between">
              <h3 className="text-xs font-semibold text-[#e6eef3]">Repeatable Hook Clips (Keys 5–0)</h3>
              <button
                type="button"
                onClick={() => soundEngine.stopAllHooks()}
                className="rounded border border-[#6b2222] bg-[#141d25] px-2.5 py-1 text-xs text-[#e08282] hover:border-[#c44a4a]"
              >
                Stop Hooks
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {hooks.map((hk, i) => (
                <div
                  key={hk.key}
                  className={`rounded-md border p-2 text-xs ${
                    hk.looping
                      ? 'border-[#8da668] bg-[#172114]'
                      : hk.loaded
                        ? 'border-[#8c6821] bg-[#11181f]'
                        : 'border-white/10 bg-[#0a0f14]'
                  }`}
                >
                  <div className="mb-1 flex justify-between font-mono-num text-[11px] text-[#d4a64a]">
                    <span>Hook {i + 1} [{hk.key}]</span>
                    <span>{hk.looping ? 'Loop' : '1-Shot'}</span>
                  </div>
                  <div className="mb-2 truncate text-[11px] text-[#7c909d]">{hk.label}</div>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      disabled={!hk.loaded}
                      onClick={() => soundEngine.triggerHook(i, false)}
                      className="flex-1 rounded border border-white/15 bg-[#141d25] py-1 text-[11px] text-[#dbe4ea] disabled:opacity-40"
                    >
                      Play
                    </button>
                    <button
                      type="button"
                      disabled={!hk.loaded}
                      onClick={() => soundEngine.triggerHook(i, true)}
                      className={`flex-1 rounded border py-1 text-[11px] disabled:opacity-40 ${
                        hk.looping
                          ? 'border-[#8da668] bg-[#465732] text-white'
                          : 'border-white/15 bg-[#141d25] text-[#dbe4ea]'
                      }`}
                    >
                      Loop
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT: Expanded Multi-Voice 432Hz Synthesizer & Scale Lock */}
        <div className="flex flex-col gap-4 rounded-lg border border-white/10 bg-[#0d1319] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
            <div>
              <h2 className="text-sm font-semibold text-[#f0f5f8]">Multi-Voice Synthesizer (Q–I / A–K)</h2>
              <p className="text-[11px] text-[#7c909d]">
                Key-locked harmonic pads — impossible to hit a sour note
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => soundEngine.toggleSynthArp()}
                className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap ${
                  soundEngine.synthArpOn
                    ? 'border-[#d4a64a] bg-[#8c6821] text-white'
                    : 'border-white/15 bg-[#141d25] text-[#cbd6dd] hover:border-[#d4a64a]'
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" />
                Arp: {soundEngine.synthArpOn ? 'On' : 'Off'}
              </button>
              <select
                aria-label="Synth sound bank"
                value={bank}
                onChange={(e) => setBank(e.target.value as SynthBank)}
                className="rounded-md border border-white/15 bg-[#141d25] px-2.5 py-1.5 text-xs text-[#e6eef3]"
              >
                <option value="synth">Synth &amp; Bass (16 Voices)</option>
                <option value="drums">Drum Machine (16 Kits)</option>
                <option value="chaos">Chaos FX (16 Impacts)</option>
              </select>
            </div>
          </div>

          {/* Harmonic Scale Selector */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-[#8da0ac]">Harmonic Key Lock</span>
            <select
              aria-label="Harmonic scale lock"
              value={soundEngine.synthScale}
              onChange={(e) => soundEngine.setSynthScale(e.target.value as SynthScaleId)}
              className="rounded-md border border-[#d4a64a]/45 bg-[#121920] px-2.5 py-1 text-xs text-[#f5dfa6]"
            >
              {(Object.keys(SYNTH_SCALES) as SynthScaleId[]).map((id) => (
                <option key={id} value={id}>
                  {SYNTH_SCALES[id].label}
                </option>
              ))}
            </select>
          </div>

          {/* 16 Velocity-Feel Synth Pads */}
          <div className="grid grid-cols-4 gap-2">
            {PAD_KEYS.map((k, idx) => (
              <button
                key={k}
                type="button"
                onPointerDown={(e) => {
                  e.preventDefault();
                  soundEngine.playSynth(bank, idx);
                  setHitKey(`pad-${k}`);
                  setTimeout(() => setHitKey(null), 110);
                }}
                className={`rounded-md border px-2 py-3 text-center transition-transform active:scale-95 ${
                  hitKey === `pad-${k}`
                    ? 'border-[#8da668] bg-[#21301b] text-white'
                    : 'border-white/12 bg-[#141d25] text-[#cbd6dd] hover:border-[#d4a64a]/70'
                }`}
              >
                <span className="font-mono-num block text-xs font-bold text-[#d4a64a]">
                  {k.toUpperCase()}
                </span>
                <span className="block truncate text-[11px]">{SYNTH_BANKS[bank][idx]}</span>
              </button>
            ))}
          </div>

          {/* Live Synth FX Rack */}
          <div className="border-t border-white/10 pt-3">
            <h3 className="mb-3 text-xs font-semibold text-[#e6eef3]">Live Synth FX Rack</h3>
            <div className="grid grid-cols-2 gap-3 text-xs text-[#8da0ac]">
              <label className="flex items-center gap-2">
                <span className="w-12 shrink-0">Cutoff</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={soundEngine.synthCut}
                  onChange={(e) => soundEngine.setSynthFX('synthCut', parseFloat(e.target.value))}
                  className="citadel-range w-full"
                />
              </label>
              <label className="flex items-center gap-2">
                <span className="w-12 shrink-0">Reson.</span>
                <input
                  type="range"
                  min={0.5}
                  max={16}
                  step={0.5}
                  value={soundEngine.synthRes}
                  onChange={(e) => soundEngine.setSynthFX('synthRes', parseFloat(e.target.value))}
                  className="citadel-range w-full"
                />
              </label>
              <label className="flex items-center gap-2">
                <span className="w-12 shrink-0">Drive</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={soundEngine.synthDrive}
                  onChange={(e) => soundEngine.setSynthFX('synthDrive', parseFloat(e.target.value))}
                  className="citadel-range w-full"
                />
              </label>
              <label className="flex items-center gap-2">
                <span className="w-12 shrink-0">Delay</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={soundEngine.synthDelayPct}
                  onChange={(e) => soundEngine.setSynthFX('synthDelayPct', parseFloat(e.target.value))}
                  className="citadel-range w-full"
                />
              </label>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
