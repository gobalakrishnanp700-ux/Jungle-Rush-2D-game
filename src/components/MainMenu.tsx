import { HelpCircle, Play, Trophy, Volume2, VolumeX } from 'lucide-react';

interface MainMenuProps {
  bestScore: number;
  totalCoins: number;
  muted: boolean;
  onStartGame: () => void;
  onOpenHowToPlay: () => void;
  onToggleMute: () => void;
}

export function MainMenu({
  bestScore,
  totalCoins,
  muted,
  onStartGame,
  onOpenHowToPlay,
  onToggleMute,
}: MainMenuProps) {
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-gradient-to-b from-[#071c10]/55 via-[#082012]/40 to-[#071c10]/70 p-4 sm:p-6">
      <div className="animate-modal-enter jungle-panel w-full max-w-lg rounded-3xl px-6 py-8 sm:px-9 sm:py-10 text-center">
        <div className="mb-6">
          <h1
            className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-amber-300 drop-shadow-[0_4px_0_rgba(12,35,20,0.95)]"
            style={{ textWrap: 'balance' }}
          >
            JUNGLE RUSH 2D
          </h1>
          <p className="mt-2.5 text-sm sm:text-base font-medium text-emerald-100/90">
            Sprint through the wild canopy, leap over ravines, slide beneath branches, and gather golden relics.
          </p>
        </div>

        {/* Clean unboxed persistent stats */}
        <div className="mb-7 flex items-center justify-center gap-6 border-y border-lime-200/15 py-3.5 text-sm">
          <div className="flex items-center gap-2">
            <Trophy className="h-4 w-4 text-amber-300 shrink-0" aria-hidden="true" />
            <span className="text-emerald-100/75">Best Score</span>
            <span className="font-display text-lg font-bold text-amber-200 tabular-nums">
              {bestScore.toLocaleString()}
            </span>
          </div>
          <span aria-hidden="true" className="text-lime-200/30">/</span>
          <div className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-amber-400 text-[10px] font-bold text-amber-950"
            >
              ◆
            </span>
            <span className="text-emerald-100/75">Total Coins</span>
            <span className="font-display text-lg font-bold text-yellow-200 tabular-nums">
              {totalCoins.toLocaleString()}
            </span>
          </div>
        </div>

        {/* Primary CTA */}
        <div className="flex flex-col gap-3">
          <button
            type="button"
            onClick={onStartGame}
            className="jungle-btn-primary flex h-14 w-full items-center justify-center gap-2.5 rounded-2xl px-6 font-display text-xl font-bold whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-200 cursor-pointer"
          >
            <Play className="h-6 w-6 fill-current" />
            <span>Start Game</span>
          </button>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={onOpenHowToPlay}
              className="jungle-btn-secondary flex h-12 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-200 cursor-pointer"
            >
              <HelpCircle className="h-4 w-4 text-lime-300 shrink-0" />
              <span>How to Play</span>
            </button>

            <button
              type="button"
              onClick={onToggleMute}
              className="jungle-btn-secondary flex h-12 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-200 cursor-pointer"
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
        </div>

        <p className="mt-6 text-xs text-emerald-100/65">
          Press Space or Up to jump · Down to slide · Left / Right to steer · Esc to pause
        </p>
      </div>
    </div>
  );
}
