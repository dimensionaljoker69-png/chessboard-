import React from 'react';
import { Palette, RotateCcw, Shuffle, Sparkles, X } from 'lucide-react';
import {
  ArenaCustomization,
  BOARD_THEMES,
  buildCustomPieceSVG,
  DARK_PALETTES,
  DEFAULT_CUSTOMIZATION,
  GalaxyIntensity,
  LIGHT_PALETTES,
  PedestalStyleId,
  PIECE_STYLES,
  PieceScaleId,
} from '../game/customization';

interface ArenaCustomizerProps {
  custom: ArenaCustomization;
  onChange: (next: ArenaCustomization) => void;
  onClose: () => void;
}

export function ArenaCustomizer({ custom, onChange, onClose }: ArenaCustomizerProps) {
  const randomizeDesign = () => {
    const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
    onChange({
      pieceStyle: pick(PIECE_STYLES).id,
      lightPalette: pick(LIGHT_PALETTES).id,
      darkPalette: pick(DARK_PALETTES).id,
      pedestalStyle: pick<PedestalStyleId>(['astral', 'ring', 'hex']),
      pieceScale: custom.pieceScale,
      boardTheme: pick(BOARD_THEMES).id,
      galaxyIntensity: custom.galaxyIntensity,
    });
  };

  return (
    <div className="mb-3 rounded-lg border border-[#d4a64a]/35 bg-[#0c121b]/95 p-4 shadow-xl">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
        <div className="flex items-center gap-2">
          <Palette className="h-4 w-4 text-[#d4a64a]" />
          <h2 className="text-sm font-semibold text-[#eef4f8]">Piece &amp; Galaxy Board Studio</h2>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={randomizeDesign}
            className="inline-flex items-center gap-1 rounded-md border border-white/12 bg-[#141d29] px-2.5 py-1 text-xs font-medium text-[#dbe4ea] transition-colors hover:border-[#d4a64a]/60 whitespace-nowrap"
          >
            <Shuffle className="h-3.5 w-3.5 text-[#d4a64a]" />
            Randomize
          </button>
          <button
            type="button"
            onClick={() => onChange(DEFAULT_CUSTOMIZATION)}
            className="inline-flex items-center gap-1 rounded-md border border-white/12 bg-[#141d29] px-2.5 py-1 text-xs font-medium text-[#9fb2bf] transition-colors hover:text-white whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close studio"
            className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-[#192332] px-2.5 py-1 text-xs font-medium text-white hover:border-[#d4a64a] whitespace-nowrap"
          >
            <X className="h-3.5 w-3.5" />
            Done
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Column 1: Piece Design Silhouette Set */}
        <div className="lg:col-span-5">
          <div className="mb-2 text-xs font-semibold text-[#cbd6dd]">Piece Sculpture Style</div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
            {PIECE_STYLES.map((style) => {
              const active = custom.pieceStyle === style.id;
              const previewCfg: ArenaCustomization = { ...custom, pieceStyle: style.id };
              return (
                <button
                  key={style.id}
                  type="button"
                  onClick={() => onChange({ ...custom, pieceStyle: style.id })}
                  title={style.note}
                  className={`flex flex-col items-center gap-1.5 rounded-md border p-2 text-center transition-colors ${
                    active
                      ? 'border-[#ebc570] bg-[#1e2636] text-white'
                      : 'border-white/10 bg-[#090e15] text-[#9fb2bf] hover:border-white/25 hover:text-white'
                  }`}
                >
                  <div className="flex items-end justify-center gap-0.5">
                    <div
                      className="h-8 w-8"
                      dangerouslySetInnerHTML={{
                        __html: buildCustomPieceSVG({ type: 'K', faction: 'light' }, previewCfg),
                      }}
                    />
                    <div
                      className="h-7 w-7"
                      dangerouslySetInnerHTML={{
                        __html: buildCustomPieceSVG({ type: 'N', faction: 'dark' }, previewCfg),
                      }}
                    />
                  </div>
                  <span className="text-[11px] font-medium leading-tight">{style.label}</span>
                </button>
              );
            })}
          </div>

          {/* Pedestal Base & Piece Presence */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2.5">
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-medium text-[#8da0ac]">Base:</span>
              <div className="flex items-center rounded-md bg-[#080c12] p-0.5">
                {(
                  [
                    { id: 'astral', label: 'Astral Halo' },
                    { id: 'ring', label: 'Classic Ring' },
                    { id: 'hex', label: 'Hex Crest' },
                  ] as { id: PedestalStyleId; label: string }[]
                ).map((base) => (
                  <button
                    key={base.id}
                    type="button"
                    onClick={() => onChange({ ...custom, pedestalStyle: base.id })}
                    className={`rounded px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                      custom.pedestalStyle === base.id
                        ? 'bg-[#8c6821] text-white'
                        : 'text-[#8da0ac] hover:text-white'
                    }`}
                  >
                    {base.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-medium text-[#8da0ac]">Scale:</span>
              <div className="flex items-center rounded-md bg-[#080c12] p-0.5">
                {(
                  [
                    { id: 'standard', label: 'Standard' },
                    { id: 'heroic', label: 'Heroic' },
                  ] as { id: PieceScaleId; label: string }[]
                ).map((sc) => (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => onChange({ ...custom, pieceScale: sc.id })}
                    className={`rounded px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                      custom.pieceScale === sc.id
                        ? 'bg-[#2a3b52] text-white'
                        : 'text-[#8da0ac] hover:text-white'
                    }`}
                  >
                    {sc.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Column 2: Light & Dark Faction Color Finishes */}
        <div className="space-y-3 border-t border-white/10 pt-3 lg:col-span-3 lg:border-l lg:border-t-0 lg:pl-4 lg:pt-0">
          <div>
            <div className="mb-1.5 text-xs font-semibold text-[#cbd6dd]">Light Army Finish</div>
            <div className="grid grid-cols-3 gap-1.5">
              {LIGHT_PALETTES.map((pal) => {
                const active = custom.lightPalette === pal.id;
                return (
                  <button
                    key={pal.id}
                    type="button"
                    onClick={() => onChange({ ...custom, lightPalette: pal.id })}
                    className={`flex items-center gap-1.5 rounded border px-2 py-1.5 text-left text-[11px] transition-colors ${
                      active
                        ? 'border-[#ebc570] bg-[#1c2636] text-white'
                        : 'border-white/10 bg-[#090e15] text-[#9fb2bf] hover:border-white/25'
                    }`}
                  >
                    <span
                      className="h-3.5 w-3.5 shrink-0 rounded-full border border-white/40"
                      style={{
                        background: `linear-gradient(135deg, ${pal.primary}, ${pal.accent})`,
                      }}
                    />
                    <span className="truncate">{pal.label.split(' ')[0]}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="mb-1.5 text-xs font-semibold text-[#cbd6dd]">Dark Army Finish</div>
            <div className="grid grid-cols-3 gap-1.5">
              {DARK_PALETTES.map((pal) => {
                const active = custom.darkPalette === pal.id;
                return (
                  <button
                    key={pal.id}
                    type="button"
                    onClick={() => onChange({ ...custom, darkPalette: pal.id })}
                    className={`flex items-center gap-1.5 rounded border px-2 py-1.5 text-left text-[11px] transition-colors ${
                      active
                        ? 'border-[#ebc570] bg-[#1c2636] text-white'
                        : 'border-white/10 bg-[#090e15] text-[#9fb2bf] hover:border-white/25'
                    }`}
                  >
                    <span
                      className="h-3.5 w-3.5 shrink-0 rounded-full border border-white/30"
                      style={{
                        background: `linear-gradient(135deg, ${pal.primary}, ${pal.body})`,
                      }}
                    />
                    <span className="truncate">{pal.label.split(' ')[0]}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Column 3: Galaxy & Board Surface Themes */}
        <div className="border-t border-white/10 pt-3 lg:col-span-4 lg:border-l lg:border-t-0 lg:pl-4 lg:pt-0">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-semibold text-[#cbd6dd]">Board Surface Theme</span>
            <span className="inline-flex items-center gap-1 text-[11px] text-[#d4a64a]">
              <Sparkles className="h-3 w-3" />
              Galaxy Ready
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {BOARD_THEMES.map((theme) => {
              const active = custom.boardTheme === theme.id;
              return (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => onChange({ ...custom, boardTheme: theme.id })}
                  className={`flex items-center gap-2.5 rounded-md border p-2 text-left transition-colors ${
                    active
                      ? 'border-[#ebc570] bg-[#1b2436] text-white'
                      : 'border-white/10 bg-[#090e15] text-[#9fb2bf] hover:border-white/25 hover:text-white'
                  }`}
                >
                  <span
                    className="h-8 w-8 shrink-0 rounded border border-white/25 shadow-inner"
                    style={{ background: theme.swatch }}
                  />
                  <div className="min-w-0">
                    <div className="truncate text-xs font-semibold">{theme.label}</div>
                    <div className="truncate text-[10px] text-[#7c909d]">
                      {theme.isCosmic ? 'Starfield + Nebula' : 'Matte Carved Slate'}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Starfield Motion Intensity */}
          <div className="mt-3 flex items-center justify-between gap-2 border-t border-white/10 pt-2.5">
            <span className="text-[11px] font-medium text-[#8da0ac]">Starfield Motion:</span>
            <div className="flex items-center rounded-md bg-[#080c12] p-0.5">
              {(
                [
                  { id: 'calm', label: 'Calm' },
                  { id: 'vivid', label: 'Vivid' },
                  { id: 'warp', label: 'Warp' },
                ] as { id: GalaxyIntensity; label: string }[]
              ).map((lvl) => (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => onChange({ ...custom, galaxyIntensity: lvl.id })}
                  className={`rounded px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                    custom.galaxyIntensity === lvl.id
                      ? 'bg-[#364e85] text-white'
                      : 'text-[#8da0ac] hover:text-white'
                  }`}
                >
                  {lvl.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
