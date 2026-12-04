import { ArrowLeft, CheckCircle2, ShieldAlert, Cpu, Dices } from 'lucide-react';
import { POLARITY_RULES } from '../game/roster';
import { PolarityEye } from '../game/types';

interface LogicReviewViewProps {
  onBackToArena: () => void;
}

const AUDIT_SECTIONS = [
  {
    title: '01. FIDE Chess Rule Bug Fixes',
    icon: ShieldAlert,
    items: [
      {
        heading: 'En Passant Checkmate & Stalemate Bug Fixed',
        detail:
          'Previously, hasAnyLegalMoves() passed enPassant = null, causing false Checkmates or Stalemates whenever an en passant capture was the only legal move to escape check or move at all. En passant is now propagated everywhere, including inside AI search nodes.',
      },
      {
        heading: 'Exact FIDE Threefold Repetition Key',
        detail:
          'computePositionKey() now encodes castling rights (KQkq) and legally capturable en passant squares alongside piece coordinates and side to move, matching official FIDE laws.',
      },
      {
        heading: '50-Move Rule & Insufficient Material Draws',
        detail:
          'Added halfMoveClock (auto-draw at 100 plies without a pawn move or capture) and automatic Insufficient Material detection (K vs K, K+B vs K, K+N vs K, and same-color K+B vs K+B).',
      },
      {
        heading: 'Standard Algebraic Notation (SAN) & Full Undo Stack',
        detail:
          'Every move is recorded with disambiguated SAN (e.g. Nbd2, O-O, e8=Q+, Qh7#) and full state snapshots allow clean Undo/Takeback in both AI and 2-Player modes.',
      },
    ],
  },
  {
    title: '02. Chess AI Engine Overhaul',
    icon: Cpu,
    items: [
      {
        heading: 'Quiescence Search Eliminates Horizon Blunders',
        detail:
          'Added capture-resolution quiescence search at leaf nodes (depth 0) so the AI no longer stops searching mid-exchange and blunders Queens or Rooks into immediate recaptures.',
      },
      {
        heading: 'Iterative Deepening with Clean Timeout Safety',
        detail:
          'Previously, hitting the deadline mid-tree returned raw evaluateBoard(), corrupting alpha-beta bounds. Iterative deepening now aborts cleanly via sentinel exception and commits only the last fully completed depth.',
      },
      {
        heading: 'Piece-Square Tables & Endgame King Interpolation',
        detail:
          'Upgraded static evaluation with middlegame/endgame piece-square tables, Bishop Pair bonuses, and smooth King centralization as material decreases, plus Knight underpromotion awareness.',
      },
      {
        heading: 'Contempt-Aware Repetition & Session Cancellation',
        detail:
          'AI avoids repeating moves when ahead in material, welcomes repetition draws when losing, and cancels pending AI timers or clash animations immediately on New Match or Undo.',
      },
    ],
  },
  {
    title: '03. 6-Dice Cause & Effect & God Mode Balance',
    icon: Dices,
    items: [
      {
        heading: 'Sovereign Ward & Self-Check Safety in God Mode',
        detail:
          'God Mode Warps can no longer teleport-snipe an unchecked King on Turn 1 (Sovereign Ward: enemy King must already be in Check for Ascended Annihilation) and can no longer accidentally leave your own King in check.',
      },
      {
        heading: 'Per-Faction Rift & God Charges (No Cross-Turn Leak)',
        detail:
          'God Mode unlocks and Rift Charge meters are now tracked per faction (Light vs Dark), preventing an unspent God Mode roll from leaking to the opponent on the next turn.',
      },
      {
        heading: 'Every 8-Eye Polarity Has Real Tactical Impact',
        detail:
          'Instead of cosmetic text, each 8-Eye face now triggers a crisp mechanic (Truth illuminates the engine-computed Oracle move on the 3D board, Void drains enemy Rift, Chaos doubles Rift gain, Mirror rewards matching piece classes, Light boosts captures, Omega surges Rift).',
      },
      {
        heading: 'Scoped Keyboard Shortcuts (Fixed F-Key & Synth Collision)',
        detail:
          'Keyboard synth pads (Q–I, A–K) and scratch macros (Z–.) are now cleanly scoped to the DJ Studio view so typing or pressing F in the Chess Arena no longer fires unintended synth audio or blocks the F synth pad.',
      },
    ],
  },
];

export function LogicReviewView({ onBackToArena }: LogicReviewViewProps) {
  const polarities: PolarityEye[] = ['LIGHT', 'VOID', 'CHAOS', 'TRUTH', 'MIRROR', 'OMEGA'];

  return (
    <div className="mx-auto max-w-[1200px] space-y-8 p-4 lg:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#f2f6f9]">
            Gameplay Logic Review &amp; Engine Upgrades
          </h1>
          <p className="mt-1 text-sm text-[#8da0ac]">
            Summary of FIDE correctness fixes, AI search improvements, and balanced 6-Dice Cause &amp; Effect rules.
          </p>
        </div>
        <button
          type="button"
          onClick={onBackToArena}
          className="inline-flex items-center gap-2 rounded-md border border-[#d4a64a] bg-[#8c6821] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#a67b26] whitespace-nowrap"
        >
          <ArrowLeft className="h-4 w-4" />
          Return to Arena
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {AUDIT_SECTIONS.map((sec) => {
          const Icon = sec.icon;
          return (
            <section
              key={sec.title}
              className="flex flex-col gap-4 rounded-lg border border-white/10 bg-[#0e141a] p-5"
            >
              <div className="flex items-center gap-2.5 border-b border-white/10 pb-3">
                <Icon className="h-4 w-4 text-[#d4a64a]" />
                <h2 className="text-sm font-semibold text-[#f0f5f8]">{sec.title}</h2>
              </div>
              <div className="space-y-4">
                {sec.items.map((item) => (
                  <div key={item.heading} className="space-y-1">
                    <div className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#8da668]" />
                      <h3 className="text-xs font-semibold text-[#e6eef3]">{item.heading}</h3>
                    </div>
                    <p className="pl-5 text-xs leading-relaxed text-[#8da0ac]">{item.detail}</p>
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </div>

      {/* 8-Eye Polarity Reference Table */}
      <section className="rounded-lg border border-white/10 bg-[#0e141a] p-5">
        <div className="mb-4 border-b border-white/10 pb-3">
          <h2 className="text-sm font-semibold text-[#f0f5f8]">6-Dice 8-Eye Polarity Reference</h2>
          <p className="mt-0.5 text-xs text-[#7c909d]">
            Active when Tactical Dice Rules are enabled in the Chess Arena (can be toggled to Pure FIDE anytime).
          </p>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {polarities.map((eye) => (
            <div key={eye} className="rounded-md border border-white/10 bg-[#121a22] p-3.5">
              <div className="text-xs font-semibold text-[#d4a64a]">{POLARITY_RULES[eye].label}</div>
              <p className="mt-1 text-xs leading-relaxed text-[#9fb1bc]">{POLARITY_RULES[eye].summary}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
