import { HelpCircle, Home, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { HudSnapshot } from '../game/types';

interface PauseModalProps {
  hud: HudSnapshot;
  muted: boolean;
  onResume: () => void;
  onRestart: () => void;
  onOpenHowToPlay: () => void;
  onToggleMute: () => void;
  onMainMenu: () => void;
}

export function PauseModal({
  hud,
  muted,
  onResume,
  onRestart,
  onOpenHowToPlay,
  onToggleMute,
  onMainMenu,
}: PauseModalProps) {
  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center bg-[#04120a]/72 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pause-title"
    >
      <div className="animate-modal-enter jungle-panel w-full max-w-md rounded-3xl px-6 py-7 sm:px-8 sm:py-8 text-center">
        <h2 id="pause-title" className="font-display text-3xl font-bold text-amber-300">
          Game Paused
        </h2>

        <div className="mt-4 flex items-center justify-center gap-4 border-y border-lime-200/15 py-3 text-sm tabular-nums text-emerald-100/85">
          <span>
            Score <strong className="font-display text-base text-amber-200">{hud.score.toLocaleString()}</strong>
          </span>
          <span aria-hidden="true" className="text-lime-200/30">·</span>
          <span>
            Coins <strong className="font-display text-base text-yellow-200">{hud.runCoins}</strong>
          </span>
          <span aria-hidden="true" className="text-lime-200/30">·</span>
          <span>{hud.distanceMeters}m</span>
        </div>

        <div className="mt-6 flex flex-col gap-3">
          <button
            type="button"
            onClick={onResume}
            className="jungle-btn-primary flex h-13 w-full items-center justify-center gap-2 rounded-2xl px-6 font-display text-lg font-bold whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-200 cursor-pointer"
          >
            <Play className="h-5 w-5 fill-current" />
            <span>Resume</span>
          </button>

          <button
            type="button"
            onClick={onRestart}
            className="jungle-btn-secondary flex h-12 w-full items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-200 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4 text-amber-300" />
            <span>Restart Run</span>
          </button>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={onOpenHowToPlay}
              className="jungle-btn-secondary flex h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-200 cursor-pointer"
            >
              <HelpCircle className="h-4 w-4 text-lime-300 shrink-0" />
              <span>How to Play</span>
            </button>

            <button
              type="button"
              onClick={onToggleMute}
              className="jungle-btn-secondary flex h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-200 cursor-pointer"
            >
              {muted ? (
                <>
                  <VolumeX className="h-4 w-4 text-amber-300 shrink-0" />
                  <span>Sound Off</span>
                </>
              ) : (
                <>
                  <Volume2 className="h-4 w-4 text-lime-300 shrink-0" />
                  <span>Sound On</span>
                </>
              )}
            </button>
          </div>

          <button
            type="button"
            onClick={onMainMenu}
            className="mt-1 flex h-10 items-center justify-center gap-2 rounded-xl text-sm font-medium text-emerald-200/80 transition-colors hover:text-amber-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-200 cursor-pointer"
          >
            <Home className="h-4 w-4" />
            <span>Back to Main Menu</span>
          </button>
        </div>
      </div>
    </div>
  );
}
