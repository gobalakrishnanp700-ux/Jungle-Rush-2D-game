import { Pause, Volume2, VolumeX } from 'lucide-react';
import { HudSnapshot } from '../game/types';

interface HUDProps {
  hud: HudSnapshot;
  muted: boolean;
  onPause: () => void;
  onToggleMute: () => void;
}

export function HUD({ hud, muted, onPause, onToggleMute }: HUDProps) {
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-20 flex items-start justify-between gap-4 px-4 py-3 sm:px-6 sm:py-4">
      {/* Left: Score, Best & Pace */}
      <div className="pointer-events-auto flex flex-col gap-0.5 rounded-2xl bg-[#0c2617]/80 px-4 py-2.5 backdrop-blur-sm border border-lime-200/20 shadow-lg">
        <div className="flex items-baseline gap-3">
          <span className="text-xs font-semibold text-lime-200/80">Score</span>
          <span className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-amber-300 tabular-nums leading-none">
            {hud.score.toLocaleString()}
          </span>
        </div>
        <div className="flex items-center gap-2 text-xs font-medium text-emerald-100/80 tabular-nums">
          <span>Best {hud.bestScore.toLocaleString()}</span>
          <span aria-hidden="true" className="text-emerald-300/50">·</span>
          <span>{hud.distanceMeters}m</span>
          <span aria-hidden="true" className="text-emerald-300/50">·</span>
          <span>{hud.speedMultiplier.toFixed(1)}x</span>
        </div>
      </div>

      {/* Right: Coins & Action Controls */}
      <div className="pointer-events-auto flex items-center gap-2.5 sm:gap-3">
        <div
          className="flex items-center gap-2 rounded-2xl bg-[#0c2617]/80 px-3.5 py-2.5 backdrop-blur-sm border border-lime-200/20 shadow-lg"
          aria-label={`Coins collected: ${hud.runCoins}`}
        >
          <span
            aria-hidden="true"
            className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-b from-yellow-200 via-amber-400 to-amber-600 text-xs font-bold text-amber-950 shadow-inner ring-1 ring-amber-800/60"
          >
            ◆
          </span>
          <span className="font-display text-xl sm:text-2xl font-bold text-yellow-200 tabular-nums leading-none">
            {hud.runCoins}
          </span>
        </div>

        <button
          type="button"
          onClick={onToggleMute}
          aria-label={muted ? 'Unmute audio' : 'Mute audio'}
          title={muted ? 'Unmute audio' : 'Mute audio'}
          className="jungle-btn-secondary flex h-11 w-11 items-center justify-center rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 cursor-pointer"
        >
          {muted ? <VolumeX className="h-5 w-5 text-amber-300" /> : <Volume2 className="h-5 w-5 text-lime-200" />}
        </button>

        <button
          type="button"
          onClick={onPause}
          aria-label="Pause game"
          title="Pause (ESC)"
          className="jungle-btn-secondary flex h-11 items-center gap-2 rounded-xl px-3.5 text-sm font-semibold whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 cursor-pointer"
        >
          <Pause className="h-4 w-4 text-amber-300" />
          <span className="hidden sm:inline">Pause</span>
        </button>
      </div>
    </header>
  );
}
