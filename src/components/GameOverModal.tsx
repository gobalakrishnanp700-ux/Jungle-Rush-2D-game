import { Home, RotateCcw, Trophy } from 'lucide-react';
import { HudSnapshot } from '../game/types';

interface GameOverModalProps {
  hud: HudSnapshot;
  savedBestScore: number;
  savedTotalCoins: number;
  onRestart: () => void;
  onMainMenu: () => void;
}

export function GameOverModal({
  hud,
  savedBestScore,
  savedTotalCoins,
  onRestart,
  onMainMenu,
}: GameOverModalProps) {
  const reasonText =
    hud.crashReason === 'hole'
      ? 'You tumbled into a deep jungle ravine.'
      : 'You bumped into a jungle obstacle.';

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center bg-[#04120a]/75 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="game-over-title"
    >
      <div className="animate-modal-enter jungle-panel w-full max-w-md rounded-3xl px-6 py-7 sm:px-8 sm:py-8 text-center">
        <h2 id="game-over-title" className="font-display text-3xl sm:text-4xl font-bold text-amber-300">
          Game Over
        </h2>
        <p className="mt-1.5 text-sm text-emerald-100/80">{reasonText}</p>

        {hud.isNewBest && hud.score > 0 && (
          <div className="mt-4 flex items-center justify-center gap-2 text-sm font-semibold text-lime-300">
            <Trophy className="h-4 w-4 text-amber-300" aria-hidden="true" />
            <span>New Personal Best Record!</span>
          </div>
        )}

        {/* Score breakdown grid */}
        <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-4 border-y border-lime-200/15 py-5 text-left">
          <div>
            <div className="text-xs font-medium text-emerald-200/70">Final Score</div>
            <div className="font-display text-3xl font-bold text-amber-300 tabular-nums">
              {hud.score.toLocaleString()}
            </div>
          </div>
          <div>
            <div className="text-xs font-medium text-emerald-200/70">Best Score</div>
            <div className="font-display text-3xl font-bold text-emerald-50 tabular-nums">
              {Math.max(savedBestScore, hud.score).toLocaleString()}
            </div>
          </div>
          <div>
            <div className="text-xs font-medium text-emerald-200/70">Run Coins</div>
            <div className="font-display text-2xl font-bold text-yellow-200 tabular-nums">
              +{hud.runCoins}
            </div>
          </div>
          <div>
            <div className="text-xs font-medium text-emerald-200/70">Total Coins</div>
            <div className="font-display text-2xl font-bold text-yellow-100 tabular-nums">
              {savedTotalCoins.toLocaleString()}
            </div>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-center gap-3 text-xs text-emerald-200/75 tabular-nums">
          <span>Distance {hud.distanceMeters}m</span>
          <span aria-hidden="true">·</span>
          <span>Obstacles Cleared {hud.obstaclesCleared}</span>
          <span aria-hidden="true">·</span>
          <span>Top Pace {hud.speedMultiplier.toFixed(1)}x</span>
        </div>

        <div className="mt-6 flex flex-col gap-3">
          <button
            type="button"
            onClick={onRestart}
            className="jungle-btn-primary flex h-13 w-full items-center justify-center gap-2 rounded-2xl px-6 font-display text-lg font-bold whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-200 cursor-pointer"
          >
            <RotateCcw className="h-5 w-5" />
            <span>Play Again</span>
          </button>

          <button
            type="button"
            onClick={onMainMenu}
            className="jungle-btn-secondary flex h-11 w-full items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-200 cursor-pointer"
          >
            <Home className="h-4 w-4 text-lime-300" />
            <span>Main Menu</span>
          </button>
        </div>
      </div>
    </div>
  );
}
