import { useState } from 'react';
import { ChessArena } from './components/ChessArena';
import { DJStudio } from './components/DJStudio';
import { LogicReviewView } from './components/LogicReviewView';
import { WarriorRadioDrawer } from './components/WarriorRadioDrawer';
import { ActivePage } from './game/types';

export default function App() {
  const [activePage, setActivePage] = useState<ActivePage>('arena');
  const [radioOpen, setRadioOpen] = useState(false);
  const [diceAffectsMusic, setDiceAffectsMusic] = useState(true);
  const [resetSignal, setResetSignal] = useState(0);

  return (
    <div className="min-h-dvh bg-[#080b0f] text-[#dbe4ea]">
      {/* 3-Zone Top Bar Contract: Brand Wordmark — Clean Nav Links — Single Primary Action */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0c1117]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1680px] items-center justify-between gap-8 px-4 py-3 lg:px-6">
          <button
            type="button"
            onClick={() => setActivePage('arena')}
            className="font-display text-base font-bold tracking-wider text-[#d4a64a] whitespace-nowrap shrink-0"
          >
            W.O.L.F. Citadel
          </button>

          <nav aria-label="Primary" className="flex items-center gap-6 overflow-x-auto text-xs sm:text-sm font-medium">
            <button
              type="button"
              onClick={() => setActivePage('arena')}
              className={`border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
                activePage === 'arena'
                  ? 'border-[#d4a64a] text-[#f2f6f9]'
                  : 'border-transparent text-[#8da0ac] hover:text-[#e6eef3]'
              }`}
            >
              Chess Arena
            </button>
            <button
              type="button"
              onClick={() => setActivePage('studio')}
              className={`border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
                activePage === 'studio'
                  ? 'border-[#d4a64a] text-[#f2f6f9]'
                  : 'border-transparent text-[#8da0ac] hover:text-[#e6eef3]'
              }`}
            >
              DJ Studio
            </button>
            <button
              type="button"
              onClick={() => setRadioOpen((o) => !o)}
              className={`border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
                radioOpen
                  ? 'border-[#8da668] text-[#b8d194]'
                  : 'border-transparent text-[#8da0ac] hover:text-[#e6eef3]'
              }`}
            >
              Warrior Radio
            </button>
            <button
              type="button"
              onClick={() => setActivePage('review')}
              className={`border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
                activePage === 'review'
                  ? 'border-[#d4a64a] text-[#f2f6f9]'
                  : 'border-transparent text-[#8da0ac] hover:text-[#e6eef3]'
              }`}
            >
              Logic Review
            </button>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => {
                setActivePage('arena');
                setResetSignal((s) => s + 1);
              }}
              className="rounded-md border border-[#8da668] bg-[#465732] px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#566b3d] whitespace-nowrap shrink-0"
            >
              New Match
            </button>
          </div>
        </div>
      </header>

      {/* Persistent In-Game Warrior Radio Drawer */}
      <WarriorRadioDrawer open={radioOpen} onClose={() => setRadioOpen(false)} />

      {/* Main Content Views — ChessArena stays mounted when switching to Studio so match state persists! */}
      <main>
        <div className={activePage === 'arena' ? 'block' : 'hidden'}>
          <ChessArena
            isActive={activePage === 'arena'}
            resetSignal={resetSignal}
            diceAffectsMusic={diceAffectsMusic}
            onOpenRadio={() => setRadioOpen(true)}
          />
        </div>

        {activePage === 'studio' && (
          <DJStudio
            diceAffectsMusic={diceAffectsMusic}
            onToggleDiceAffectsMusic={() => setDiceAffectsMusic((v) => !v)}
          />
        )}

        {activePage === 'review' && (
          <LogicReviewView onBackToArena={() => setActivePage('arena')} />
        )}
      </main>
    </div>
  );
}
