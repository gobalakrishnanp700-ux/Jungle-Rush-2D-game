import { X } from 'lucide-react';

interface HowToPlayModalProps {
  onClose: () => void;
}

export function HowToPlayModal({ onClose }: HowToPlayModalProps) {
  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#04120a]/75 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="how-to-play-title"
      onClick={onClose}
    >
      <div
        className="animate-modal-enter jungle-panel max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl p-6 sm:p-8 text-left"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-lime-200/15 pb-4">
          <h2 id="how-to-play-title" className="font-display text-2xl sm:text-3xl font-bold text-amber-300">
            How to Play
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close instructions"
            className="jungle-btn-secondary flex h-10 w-10 items-center justify-center rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-200 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-6 text-sm text-emerald-50/90">
          {/* Desktop Controls */}
          <section>
            <h3 className="font-display text-base font-bold text-lime-300">Desktop Controls</h3>
            <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5">
              <div className="flex items-center justify-between border-b border-lime-200/10 pb-1.5">
                <span className="text-emerald-100/80">Jump</span>
                <kbd className="font-mono text-xs font-semibold text-amber-200">Space / Up / W</kbd>
              </div>
              <div className="flex items-center justify-between border-b border-lime-200/10 pb-1.5">
                <span className="text-emerald-100/80">Slide &amp; Fast-Fall</span>
                <kbd className="font-mono text-xs font-semibold text-amber-200">Down / S</kbd>
              </div>
              <div className="flex items-center justify-between border-b border-lime-200/10 pb-1.5">
                <span className="text-emerald-100/80">Move Left / Right</span>
                <kbd className="font-mono text-xs font-semibold text-amber-200">Left / Right / A / D</kbd>
              </div>
              <div className="flex items-center justify-between border-b border-lime-200/10 pb-1.5">
                <span className="text-emerald-100/80">Pause / Resume</span>
                <kbd className="font-mono text-xs font-semibold text-amber-200">Esc / P</kbd>
              </div>
            </div>
          </section>

          {/* Mobile Controls */}
          <section>
            <h3 className="font-display text-base font-bold text-lime-300">Touch &amp; Mobile</h3>
            <p className="mt-1.5 leading-relaxed text-emerald-100/85">
              Swipe up anywhere on the screen to jump, swipe down to slide under branches, or use the on-screen
              movement and action buttons along the bottom corners.
            </p>
          </section>

          {/* Obstacles & Coins */}
          <section>
            <h3 className="font-display text-base font-bold text-lime-300">Jungle Hazards &amp; Treasure</h3>
            <ul className="mt-2 space-y-2 text-emerald-100/85">
              <li>
                <strong className="text-amber-200">Rocks, Wooden Logs &amp; Tree Stumps:</strong> Jump cleanly over
                them to keep your stride.
              </li>
              <li>
                <strong className="text-amber-200">Hanging Branches:</strong> Slide low underneath the mossy vines to
                avoid bumping your hat.
              </li>
              <li>
                <strong className="text-amber-200">Ground Holes:</strong> Watch the bright turf edge markers and leap
                across deep jungle ravines.
              </li>
              <li>
                <strong className="text-amber-200">Golden Coins:</strong> Each coin adds +15 bonus points and saves to
                your lifetime coin vault.
              </li>
            </ul>
          </section>
        </div>

        <div className="mt-7 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="jungle-btn-primary h-11 rounded-xl px-6 font-display text-base font-bold whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-200 cursor-pointer"
          >
            Got It
          </button>
        </div>
      </div>
    </div>
  );
}
