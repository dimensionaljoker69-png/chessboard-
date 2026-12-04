import { useEffect, useRef, useState } from 'react';
import { Radio, Volume2, X } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';

interface WarriorRadioDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function WarriorRadioDrawer({ open, onClose }: WarriorRadioDrawerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [, setTick] = useState(0);

  useEffect(() => {
    const unsub = soundEngine.subscribe(() => setTick((t) => t + 1));
    return unsub;
  }, []);

  useEffect(() => {
    soundEngine.radioCanvas = open ? canvasRef.current : null;
    return () => {
      if (soundEngine.radioCanvas === canvasRef.current) {
        soundEngine.radioCanvas = null;
      }
    };
  }, [open]);

  return (
    <aside
      aria-label="Warrior Radio"
      className={`fixed top-16 right-4 z-50 w-[min(410px,calc(100vw-2rem))] rounded-lg border border-[#d4a64a]/45 bg-[#0d1319]/96 p-4 shadow-2xl backdrop-blur-md transition-all duration-200 ${
        open
          ? 'translate-y-0 scale-100 opacity-100 pointer-events-auto'
          : '-translate-y-3 scale-95 opacity-0 pointer-events-none'
      }`}
    >
      <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-2.5">
        <div className="flex items-center gap-2">
          <Radio className="h-4 w-4 text-[#d4a64a]" />
          <h2 className="text-sm font-semibold text-[#e6eef3]">Warrior Radio</h2>
          <span className="text-xs text-[#7c909d]">· YouTube + 432Hz</span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-1 rounded-md border border-white/10 px-2.5 py-1 text-xs text-[#b5c4ce] transition-colors hover:border-[#d4a64a]/60 hover:text-white whitespace-nowrap shrink-0"
        >
          <X className="h-3.5 w-3.5" />
          Hide
        </button>
      </div>

      <div className="mb-3 overflow-hidden rounded-md border border-white/10 bg-[#05070a]">
        <iframe
          src="https://www.youtube.com/embed/videoseries?list=PLDbSUMbdHNlMrNSLZS4-KLIx0xtCAaqzO"
          title="Warrior Radio YouTube Playlist"
          className="block h-[176px] w-full border-0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>

      <div className="mb-3 flex gap-2">
        <button
          type="button"
          onClick={() => soundEngine.toggleWarriorRadio()}
          className={`flex-1 rounded-md border px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
            soundEngine.radioOn
              ? 'border-[#8da668] bg-[#465732] text-[#f2f9e8]'
              : 'border-[#465732] bg-[#141d25] text-[#a9c284] hover:border-[#8da668]'
          }`}
        >
          {soundEngine.radioOn ? 'Stop 432Hz Synth' : 'Start 432Hz Synth'}
        </button>
        <button
          type="button"
          onClick={() => soundEngine.toggleRadioChaos()}
          className={`rounded-md border px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
            soundEngine.radioChaos
              ? 'border-[#c44a4a] bg-[#6b2222] text-white'
              : 'border-[#6b2222] bg-[#141d25] text-[#e08282] hover:border-[#c44a4a]'
          }`}
        >
          Chaos FM: {soundEngine.radioChaos ? 'On' : 'Off'}
        </button>
      </div>

      <div className="mb-3 grid grid-cols-2 gap-3 text-xs text-[#8da0ac]">
        <label className="flex items-center gap-2">
          <Volume2 className="h-3.5 w-3.5 shrink-0 text-[#d4a64a]" />
          <span className="shrink-0">Vol</span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.02}
            value={soundEngine.radioVol}
            onChange={(e) => soundEngine.setRadioVol(parseFloat(e.target.value))}
            className="citadel-range w-full"
          />
        </label>
        <label className="flex items-center gap-2">
          <span className="shrink-0">Pulse</span>
          <input
            type="range"
            min={80}
            max={180}
            step={2}
            value={soundEngine.radioTempo}
            onChange={(e) => soundEngine.setRadioTempo(parseFloat(e.target.value))}
            className="citadel-range w-full"
          />
          <span className="font-mono-num w-8 text-right text-[#d4a64a]">{soundEngine.radioTempo}</span>
        </label>
      </div>

      <canvas
        ref={canvasRef}
        width={380}
        height={40}
        className="h-10 w-full rounded border border-white/10 bg-[#05070a]"
      />
    </aside>
  );
}
