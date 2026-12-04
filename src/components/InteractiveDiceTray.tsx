import React, { useEffect, useRef, useState } from 'react';
import { Dices, RefreshCw, Sparkles } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { DICE_SLOT_NAMES, EYES } from '../game/diceEngine';
import { PolarityEye } from '../game/types';

interface InteractiveDiceTrayProps {
  diceDisplay: string[];
  diceCritFlags: boolean[];
  rollingSlots: boolean[];
  isRolling: boolean;
  tacticalDiceRules: boolean;
  turnRollLocked: boolean;
  isAiTurn: boolean;
  physicalDiceMode: boolean;
  physDrawerOpen: boolean;
  activePhysSlot: number;
  fateSparks: number;
  hasRolledThisTurn: boolean;
  lastDuel: { act: number; fate: number };
  activePolarity: PolarityEye;
  onTogglePhysical: () => void;
  onSelectPhysSlot: (idx: number) => void;
  onThrowRoll: (power: number) => void;
  onRerollSingleDie: (slotIndex: number) => void;
}

const DIE_SHAPES = ['d20', 'd20', 'd8', 'd10', 'd6', 'd6'] as const;

const DIE_TYPE_META = [
  { short: 'D20', title: 'Action Duel Die', desc: 'Competes against Fate D20. Rolling 20 grants +15% Rift & Crit.' },
  { short: 'D20', title: 'Fate Resistance Die', desc: 'Target difficulty. Losing still grants +8% underdog Rift.' },
  { short: 'D8', title: 'Polarity Eye', desc: 'Activates board-wide Light, Void, Chaos, Truth, Mirror, or Omega.' },
  { short: 'D10', title: 'Infinity Percentile', desc: 'Landing 00 ∞ immediately unlocks a God Mode Warp charge!' },
  { short: 'D6', title: 'Chaos Surge 1', desc: 'Adds directly to Rift charge (doubled under Chaos Polarity).' },
  { short: 'D6', title: 'Chaos Surge 2', desc: 'Adds directly to Rift charge (doubled under Chaos Polarity).' },
] as const;

function DiePipSVG({ value }: { value: number }) {
  const pipCoords: Record<number, [number, number][]> = {
    1: [[20, 20]],
    2: [[12, 12], [28, 28]],
    3: [[12, 12], [20, 20], [28, 28]],
    4: [[12, 12], [28, 12], [12, 28], [28, 28]],
    5: [[12, 12], [28, 12], [20, 20], [12, 28], [28, 28]],
    6: [[12, 10], [28, 10], [12, 20], [28, 20], [12, 30], [28, 30]],
  };
  const pips = pipCoords[value] || [];
  return (
    <svg viewBox="0 0 40 40" className="h-9 w-9" aria-hidden="true">
      <rect
        x="4"
        y="4"
        width="32"
        height="32"
        rx="7"
        fill="rgba(16, 24, 38, 0.85)"
        stroke="currentColor"
        strokeWidth="2"
      />
      {pips.map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r="3" fill="#f3d280" />
      ))}
    </svg>
  );
}

function PolyhedralFacetBg({ shape, accent }: { shape: (typeof DIE_SHAPES)[number]; accent: string }) {
  if (shape === 'd20') {
    return (
      <svg viewBox="0 0 64 64" className="pointer-events-none absolute inset-0 h-full w-full opacity-45" aria-hidden="true">
        <polygon points="32,3 58,18 58,46 32,61 6,46 6,18" fill="none" stroke={accent} strokeWidth="1.6" />
        <polygon points="32,12 50,43 14,43" fill="none" stroke={accent} strokeWidth="1" opacity="0.65" />
        <line x1="32" y1="3" x2="32" y2="12" stroke={accent} strokeWidth="1" opacity="0.5" />
        <line x1="58" y1="18" x2="50" y2="43" stroke={accent} strokeWidth="1" opacity="0.45" />
        <line x1="6" y1="18" x2="14" y2="43" stroke={accent} strokeWidth="1" opacity="0.45" />
      </svg>
    );
  }
  if (shape === 'd8') {
    return (
      <svg viewBox="0 0 64 64" className="pointer-events-none absolute inset-0 h-full w-full opacity-50" aria-hidden="true">
        <polygon points="32,3 60,32 32,61 4,32" fill="none" stroke={accent} strokeWidth="1.7" />
        <polygon points="32,14 48,32 32,50 16,32" fill="none" stroke={accent} strokeWidth="1" opacity="0.55" />
      </svg>
    );
  }
  if (shape === 'd10') {
    return (
      <svg viewBox="0 0 64 64" className="pointer-events-none absolute inset-0 h-full w-full opacity-50" aria-hidden="true">
        <polygon points="32,3 58,28 32,61 6,28" fill="none" stroke={accent} strokeWidth="1.7" />
        <line x1="6" y1="28" x2="58" y2="28" stroke={accent} strokeWidth="1" opacity="0.5" />
        <line x1="32" y1="3" x2="32" y2="61" stroke={accent} strokeWidth="1" opacity="0.35" />
      </svg>
    );
  }
  return null;
}

export function InteractiveDiceTray({
  diceDisplay,
  diceCritFlags,
  rollingSlots,
  isRolling,
  tacticalDiceRules,
  turnRollLocked,
  isAiTurn,
  physicalDiceMode,
  physDrawerOpen,
  activePhysSlot,
  fateSparks,
  hasRolledThisTurn,
  lastDuel,
  activePolarity,
  onTogglePhysical,
  onSelectPhysSlot,
  onThrowRoll,
  onRerollSingleDie,
}: InteractiveDiceTrayProps) {
  const [selectedDie, setSelectedDie] = useState<number | null>(null);
  const [charging, setCharging] = useState(false);
  const [chargePower, setChargePower] = useState(0);
  const [scrambleFaces, setScrambleFaces] = useState<string[]>(['20', '14', 'OMEGA', '00 ∞', '6', '6']);

  const chargeTimerRef = useRef<number | null>(null);
  const chargePowerRef = useRef(0);
  const dragStartRef = useRef<{ x: number; y: number } | null>(null);

  const canRoll = tacticalDiceRules && !turnRollLocked && !isAiTurn && !isRolling;

  // Live face-scrambling while individual dice are mid-tumble
  useEffect(() => {
    if (!isRolling) return;
    const iv = window.setInterval(() => {
      setScrambleFaces([
        String(Math.floor(Math.random() * 20) + 1),
        String(Math.floor(Math.random() * 20) + 1),
        EYES[Math.floor(Math.random() * EYES.length)],
        Math.random() < 0.14 ? '00 ∞' : String(Math.floor(Math.random() * 9) * 10 + 10),
        String(Math.floor(Math.random() * 6) + 1),
        String(Math.floor(Math.random() * 6) + 1),
      ]);
    }, 55);
    return () => clearInterval(iv);
  }, [isRolling]);

  const stopCharging = (triggerThrow: boolean) => {
    if (chargeTimerRef.current !== null) {
      clearInterval(chargeTimerRef.current);
      chargeTimerRef.current = null;
    }
    const power = chargePowerRef.current;
    setCharging(false);
    setChargePower(0);
    chargePowerRef.current = 0;
    if (triggerThrow && canRoll) {
      onThrowRoll(Math.max(0.25, power));
    }
  };

  useEffect(() => {
    return () => {
      if (chargeTimerRef.current !== null) clearInterval(chargeTimerRef.current);
    };
  }, []);

  const startCharge = () => {
    if (!canRoll || physicalDiceMode) {
      if (canRoll && physicalDiceMode) onThrowRoll(0.5);
      return;
    }
    setCharging(true);
    chargePowerRef.current = 0.25;
    setChargePower(0.25);
    soundEngine.playDiceShakeTick(0.35);

    chargeTimerRef.current = window.setInterval(() => {
      chargePowerRef.current = Math.min(1, chargePowerRef.current + 0.12);
      setChargePower(chargePowerRef.current);
      soundEngine.playDiceShakeTick(chargePowerRef.current);
    }, 85);
  };

  // Drag / Flick across tray to throw dice!
  const handleTrayPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!canRoll || physicalDiceMode) return;
    dragStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleTrayPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    const dist = Math.hypot(dx, dy);
    dragStartRef.current = null;
    if (dist > 34 && canRoll && !physicalDiceMode) {
      const flickPower = Math.min(1, dist / 140);
      soundEngine.playDiceShakeTick(flickPower);
      onThrowRoll(flickPower);
    }
  };

  const polarityAccent =
    activePolarity === 'VOID'
      ? '#c084fc'
      : activePolarity === 'TRUTH'
        ? '#38bdf8'
        : activePolarity === 'CHAOS'
          ? '#f87171'
          : activePolarity === 'LIGHT'
            ? '#a3e635'
            : activePolarity === 'MIRROR'
              ? '#67e8f9'
              : '#ebc570';

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between border-b border-white/10 pb-2">
        <div className="flex items-center gap-1.5">
          <Dices className="h-3.5 w-3.5 text-[#d4a64a]" />
          <h2 className="text-xs font-semibold tracking-wide text-[#e6eef3]">6-Dice Kinetic Tray</h2>
        </div>
        <button
          type="button"
          onClick={onTogglePhysical}
          className="text-xs font-medium text-[#d4a64a] hover:underline"
        >
          {physicalDiceMode ? 'Physical' : 'Digital'}
        </button>
      </div>

      {/* Interactive 3D Polyhedral Dice Tray (supports flick-to-roll!) */}
      <div
        onPointerDown={handleTrayPointerDown}
        onPointerUp={handleTrayPointerUp}
        className={`dice-tray-surface relative rounded-lg border p-2 transition-colors ${
          charging
            ? 'border-[#ebc570] bg-[#161c2c]'
            : isRolling
              ? 'border-[#7c94d4]/60 bg-[#0d1424]'
              : 'border-white/10 bg-[#090e17]'
        }`}
        title={canRoll && !physicalDiceMode ? 'Flick across tray or hold Roll button to shake & throw' : undefined}
      >
        <div className="grid grid-cols-2 gap-2">
          {DICE_SLOT_NAMES.map((label, idx) => {
            const shape = DIE_SHAPES[idx];
            const isTumbling = rollingSlots[idx];
            const rawVal = isTumbling ? scrambleFaces[idx] : diceDisplay[idx];
            const isCrit = !isTumbling && diceCritFlags[idx];
            const isD6Numeric = shape === 'd6' && /^[1-6]$/.test(rawVal);
            const isSelected = selectedDie === idx;
            const accent = isCrit ? '#ebc570' : idx === 2 ? polarityAccent : '#7b95ba';

            return (
              <button
                key={label}
                type="button"
                onClick={() => {
                  if (physicalDiceMode) {
                    onSelectPhysSlot(idx);
                    return;
                  }
                  setSelectedDie((prev) => (prev === idx ? null : idx));
                  soundEngine.playDiceShakeTick(0.25);
                }}
                className={`die-tile relative flex min-h-[68px] flex-col items-center justify-center overflow-hidden rounded-md border px-2 py-2 text-center transition-all ${
                  charging ? 'die-charging' : ''
                } ${isTumbling ? 'die-tumbling' : 'die-landed'} ${
                  physicalDiceMode && physDrawerOpen && activePhysSlot === idx
                    ? 'border-[#ebc570] bg-[#1e2618]'
                    : isCrit
                      ? 'die-crit-glow border-[#ebc570] bg-[#241d0f]'
                      : isSelected
                        ? 'border-[#60a5fa] bg-[#132036]'
                        : 'border-white/12 bg-[#111927]/95 hover:border-white/30'
                }`}
                style={{ animationDelay: charging ? `${idx * 35}ms` : '0ms' }}
              >
                <PolyhedralFacetBg shape={shape} accent={accent} />

                <span className="relative z-10 text-[9px] font-semibold tracking-wider text-[#8ba0b4]">
                  {label}
                </span>

                <div className="relative z-10 mt-1 flex items-center justify-center">
                  {isD6Numeric ? (
                    <div className={isCrit ? 'text-[#ebc570]' : 'text-[#89a5cc]'}>
                      <DiePipSVG value={Number(rawVal)} />
                    </div>
                  ) : (
                    <span
                      className={`font-mono-num font-bold leading-none ${
                        idx === 2 ? 'text-xs tracking-wide' : 'text-base'
                      } ${
                        isCrit
                          ? 'text-[#fde68a]'
                          : idx === 2
                            ? 'text-[#e2eeff]'
                            : 'text-[#ebc570]'
                      }`}
                    >
                      {rawVal}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Charge velocity bar when holding Roll */}
        {charging && (
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-black/60">
            <div
              className="h-full bg-gradient-to-r from-[#60a5fa] via-[#ebc570] to-[#f87171] transition-all duration-75"
              style={{ width: `${Math.round(chargePower * 100)}%` }}
            />
          </div>
        )}
      </div>

      {/* Hold-to-Shake / Click-to-Throw Primary Action Button */}
      <button
        type="button"
        disabled={!canRoll}
        onPointerDown={startCharge}
        onPointerUp={() => stopCharging(true)}
        onPointerLeave={() => {
          if (charging) stopCharging(true);
        }}
        onKeyDown={(e) => {
          if ((e.key === 'Enter' || e.key === ' ') && canRoll) {
            e.preventDefault();
            onThrowRoll(0.65);
          }
        }}
        className={`relative w-full select-none overflow-hidden rounded-md border px-3 py-2 text-xs font-semibold text-white transition-all disabled:cursor-not-allowed disabled:opacity-40 ${
          charging
            ? 'scale-[0.98] border-[#fde68a] bg-[#b58220] shadow-[0_0_20px_rgba(235,197,112,0.5)]'
            : 'border-[#d4a64a]/80 bg-[#8c6821] hover:bg-[#a37927]'
        }`}
      >
        {isRolling
          ? 'Dice Tumbling...'
          : charging
            ? `Release to Throw (${Math.round(chargePower * 100)}%)`
            : turnRollLocked
              ? 'Rolled — Make Your Move'
              : physicalDiceMode
                ? 'Log Table Roll (Space)'
                : 'Hold to Shake · Click to Roll'}
      </button>

      {/* Interactive Single-Die Inspector & Fate Spark Reroll */}
      {!physicalDiceMode && selectedDie !== null && (
        <div className="rounded-md border border-[#60a5fa]/35 bg-[#0b1322] p-2.5 text-[11px]">
          <div className="flex items-center justify-between gap-2">
            <span className="font-semibold text-[#dbeafe]">
              {DIE_TYPE_META[selectedDie].short} · {DIE_TYPE_META[selectedDie].title}
            </span>
            <span className="font-mono-num text-[#ebc570]">{diceDisplay[selectedDie]}</span>
          </div>
          <p className="mt-1 leading-snug text-[#94a8bd]">{DIE_TYPE_META[selectedDie].desc}</p>
          {hasRolledThisTurn && !isRolling && !isAiTurn && tacticalDiceRules && (
            <div className="mt-2 flex items-center justify-between border-t border-white/10 pt-2">
              <span className="inline-flex items-center gap-1 text-[10px] text-[#94a8bd]">
                <Sparkles className="h-3 w-3 text-[#ebc570]" />
                Fate Sparks: <strong className="font-mono-num text-[#ebc570]">{fateSparks}</strong>
              </span>
              <button
                type="button"
                disabled={fateSparks <= 0}
                onClick={() => onRerollSingleDie(selectedDie)}
                className="inline-flex items-center gap-1 rounded border border-[#60a5fa]/60 bg-[#1a3357] px-2.5 py-1 text-[11px] font-semibold text-white transition-colors hover:bg-[#234473] disabled:opacity-35"
              >
                <RefreshCw className="h-3 w-3" />
                Reroll Die
              </button>
            </div>
          )}
        </div>
      )}

      {/* Subtle Fate Spark & Duel Summary Line */}
      {!physicalDiceMode && selectedDie === null && (
        <div className="flex items-center justify-between px-0.5 text-[11px] text-[#8ba0b4]">
          <span>Click any die to inspect or reroll</span>
          <span className="font-mono-num text-[#d4a64a]">
            Sparks: {fateSparks} · {lastDuel.act >= lastDuel.fate ? 'Duel Won' : 'Underdog'}
          </span>
        </div>
      )}
    </div>
  );
}
