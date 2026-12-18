import { useEffect, useRef } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from 'lucide-react';
import { audioManager } from '../game/audio';
import {
  createInitialGameState,
  EngineCallbacks,
  getHudSnapshot,
  nudgeHorizontal,
  resetForNewRun,
  stepGame,
  triggerJump,
  triggerSlide,
} from '../game/engine';
import { renderGame } from '../game/renderer';
import { GameState, GameStatus, HudSnapshot, WORLD } from '../game/types';

interface GameCanvasProps {
  status: GameStatus;
  runId: number;
  bestScore: number;
  totalCoins: number;
  howToPlayOpen: boolean;
  onHudChange: (snapshot: HudSnapshot) => void;
  onGameOver: (snapshot: HudSnapshot) => void;
  onTogglePause: () => void;
  onAutoPause: () => void;
}

export function GameCanvas({
  status,
  runId,
  bestScore,
  totalCoins,
  howToPlayOpen,
  onHudChange,
  onGameOver,
  onTogglePause,
  onAutoPause,
}: GameCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const stateRef = useRef<GameState>(createInitialGameState(bestScore, totalCoins));
  const lastRunIdRef = useRef<number>(runId);
  const howToPlayOpenRef = useRef<boolean>(howToPlayOpen);

  // Keep latest callbacks in refs so the single animation loop never needs to restart
  const callbacksRef = useRef({
    onHudChange,
    onGameOver,
    onTogglePause,
    onAutoPause,
  });

  useEffect(() => {
    callbacksRef.current = {
      onHudChange,
      onGameOver,
      onTogglePause,
      onAutoPause,
    };
  }, [onHudChange, onGameOver, onTogglePause, onAutoPause]);

  useEffect(() => {
    howToPlayOpenRef.current = howToPlayOpen;
  }, [howToPlayOpen]);

  // Sync persisted stats & game status transitions into the engine state
  useEffect(() => {
    const state = stateRef.current;
    state.bestScore = Math.max(state.bestScore, bestScore);
    state.totalCoins = totalCoins;

    if (runId !== lastRunIdRef.current && status === 'PLAYING') {
      lastRunIdRef.current = runId;
      resetForNewRun(state, bestScore, totalCoins);
      callbacksRef.current.onHudChange(getHudSnapshot(state));
      return;
    }

    if (status === 'MENU') {
      state.status = 'MENU';
      state.obstacles = [];
      state.coins = [];
      state.popups = [];
      state.input = { left: false, right: false, down: false };
      state.player.crashed = false;
      state.player.fallingInHole = false;
      state.player.isSliding = false;
      state.player.isGrounded = true;
      state.player.height = state.player.standHeight;
      state.player.vy = 0;
      state.player.y = WORLD.groundY;
      return;
    }

    if (status === 'PAUSED' && state.status === 'PLAYING') {
      state.status = 'PAUSED';
      state.input = { left: false, right: false, down: false };
    } else if (status === 'PLAYING' && state.status === 'PAUSED') {
      state.status = 'PLAYING';
    }
  }, [status, runId, bestScore, totalCoins]);

  // Single requestAnimationFrame game loop + ResizeObserver
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let viewW = container.clientWidth || window.innerWidth;
    let viewH = container.clientHeight || window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resizeCanvas = () => {
      viewW = Math.max(1, container.clientWidth || window.innerWidth);
      viewH = Math.max(1, container.clientHeight || window.innerHeight);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(viewW * dpr);
      canvas.height = Math.round(viewH * dpr);
    };

    resizeCanvas();
    const observer = new ResizeObserver(resizeCanvas);
    observer.observe(container);

    const engineCallbacks: EngineCallbacks = {
      onJump: () => audioManager.playJump(),
      onSlide: () => audioManager.playSlide(),
      onLand: () => audioManager.playLand(),
      onCoin: (streak) => audioManager.playCoin(streak),
      onMilestone: () => audioManager.playMilestone(),
      onCrash: (reason) => {
        audioManager.stopMusic();
        audioManager.playCrash(reason);
      },
      onGameOver: (snapshot) => {
        audioManager.playGameOver();
        callbacksRef.current.onGameOver(snapshot);
      },
    };

    let active = true;
    let rafId = 0;
    let lastTimestamp = performance.now();
    let hudSyncAccum = 0;

    const frame = (now: number) => {
      if (!active) return;

      const dt = (now - lastTimestamp) / 1000;
      lastTimestamp = now;

      const state = stateRef.current;
      stepGame(state, dt, engineCallbacks);

      // Sync React HUD at ~15Hz during gameplay for smooth numbers with minimal React renders
      hudSyncAccum += dt;
      if (state.status === 'PLAYING' && hudSyncAccum >= 0.065) {
        hudSyncAccum = 0;
        callbacksRef.current.onHudChange(getHudSnapshot(state));
      }

      // Draw crisp scaled world centered inside the full viewport
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Seamless tropical sky & earth bleed behind the logical playfield so zero black bars appear
      const scale = Math.min(viewW / WORLD.width, viewH / WORLD.height);
      const renderW = WORLD.width * scale;
      const renderH = WORLD.height * scale;
      const offsetX = (viewW - renderW) * 0.5;
      const offsetY = (viewH - renderH) * 0.5;

      const skyHeight = offsetY + WORLD.groundY * scale;
      const bgSky = ctx.createLinearGradient(0, 0, 0, Math.max(1, skyHeight));
      bgSky.addColorStop(0, '#229ec7');
      bgSky.addColorStop(0.55, '#6bd3c4');
      bgSky.addColorStop(1, '#f7e594');
      ctx.fillStyle = bgSky;
      ctx.fillRect(0, 0, viewW, Math.max(0, skyHeight + 2));

      ctx.fillStyle = '#3b2110';
      ctx.fillRect(0, Math.max(0, skyHeight), viewW, Math.max(0, viewH - skyHeight + 2));

      // Clip & draw 1280x720 game world
      ctx.beginPath();
      ctx.rect(offsetX, offsetY, renderW, renderH);
      ctx.clip();
      ctx.translate(offsetX, offsetY);
      ctx.scale(scale, scale);

      renderGame(ctx, state);
      ctx.restore();

      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);

    return () => {
      active = false;
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, []);

  // Desktop keyboard controls + window blur/visibility safety
  useEffect(() => {
    const engineCallbacks: EngineCallbacks = {
      onJump: () => audioManager.playJump(),
      onSlide: () => audioManager.playSlide(),
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const code = e.code;
      const state = stateRef.current;

      if (code === 'Escape' || code === 'KeyP') {
        if (e.repeat) return;
        if (howToPlayOpenRef.current) return;
        if (state.status === 'PLAYING' || state.status === 'PAUSED') {
          e.preventDefault();
          callbacksRef.current.onTogglePause();
        }
        return;
      }

      if (state.status !== 'PLAYING') return;

      if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') {
        e.preventDefault();
        audioManager.unlock();
        if (!e.repeat) {
          triggerJump(state, engineCallbacks);
        }
      } else if (code === 'ArrowDown' || code === 'KeyS') {
        e.preventDefault();
        audioManager.unlock();
        state.input.down = true;
        if (!e.repeat) {
          triggerSlide(state, engineCallbacks);
        }
      } else if (code === 'ArrowLeft' || code === 'KeyA') {
        e.preventDefault();
        state.input.left = true;
      } else if (code === 'ArrowRight' || code === 'KeyD') {
        e.preventDefault();
        state.input.right = true;
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const state = stateRef.current;
      if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        state.input.down = false;
      } else if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        state.input.left = false;
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        state.input.right = false;
      }
    };

    const clearInputs = () => {
      stateRef.current.input = { left: false, right: false, down: false };
    };

    const handleVisibility = () => {
      clearInputs();
      if (document.hidden && stateRef.current.status === 'PLAYING') {
        callbacksRef.current.onAutoPause();
      }
    };

    window.addEventListener('keydown', handleKeyDown, { passive: false });
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', clearInputs);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', clearInputs);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  // Touch swipe gesture tracking directly on the canvas
  const touchOriginRef = useRef<{ x: number; y: number; handled: boolean } | null>(null);

  const handleTouchStart = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (stateRef.current.status !== 'PLAYING') return;
    if (e.touches.length === 0) return;
    audioManager.unlock();
    const t = e.touches[0];
    touchOriginRef.current = { x: t.clientX, y: t.clientY, handled: false };
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLCanvasElement>) => {
    const origin = touchOriginRef.current;
    if (!origin || origin.handled || stateRef.current.status !== 'PLAYING') return;
    if (e.touches.length === 0) return;

    const t = e.touches[0];
    const dx = t.clientX - origin.x;
    const dy = t.clientY - origin.y;
    const threshold = 28;

    if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > threshold) {
      origin.handled = true;
      if (dy < 0) {
        triggerJump(stateRef.current, { onJump: () => audioManager.playJump() });
      } else {
        triggerSlide(stateRef.current, { onSlide: () => audioManager.playSlide() });
      }
    } else if (Math.abs(dx) > threshold * 1.2) {
      origin.handled = true;
      nudgeHorizontal(stateRef.current, dx > 0 ? 78 : -78);
    }
  };

  const handleTouchEnd = () => {
    const origin = touchOriginRef.current;
    if (origin && !origin.handled && stateRef.current.status === 'PLAYING') {
      // Quick tap jumps
      triggerJump(stateRef.current, { onJump: () => audioManager.playJump() });
    }
    touchOriginRef.current = null;
  };

  const setLeftHeld = (held: boolean) => {
    stateRef.current.input.left = held;
  };

  const setRightHeld = (held: boolean) => {
    stateRef.current.input.right = held;
  };

  const setDownHeld = (held: boolean) => {
    stateRef.current.input.down = held;
    if (held) {
      audioManager.unlock();
      triggerSlide(stateRef.current, { onSlide: () => audioManager.playSlide() });
    }
  };

  const pressJumpButton = () => {
    audioManager.unlock();
    triggerJump(stateRef.current, { onJump: () => audioManager.playJump() });
  };

  return (
    <div ref={containerRef} className="relative h-full w-full overflow-hidden bg-[#0d2818]">
      <canvas
        ref={canvasRef}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className="block h-full w-full"
        aria-label="Jungle Rush 2D game canvas"
      />

      {/* Responsive on-screen touch controls during active gameplay */}
      {status === 'PLAYING' && (
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex items-end justify-between px-4 pb-4 sm:px-6 sm:pb-5 lg:hidden">
          {/* Left / Right movement controls */}
          <div className="pointer-events-auto flex items-center gap-2.5">
            <button
              type="button"
              aria-label="Move Left"
              onPointerDown={(e) => {
                e.preventDefault();
                setLeftHeld(true);
              }}
              onPointerUp={() => setLeftHeld(false)}
              onPointerLeave={() => setLeftHeld(false)}
              onPointerCancel={() => setLeftHeld(false)}
              className="flex h-13 w-13 items-center justify-center rounded-2xl bg-[#0d2c1b]/75 text-emerald-50 border border-lime-200/30 backdrop-blur-xs active:scale-95 active:bg-amber-400 active:text-emerald-950 transition-transform"
            >
              <ArrowLeft className="h-6 w-6" />
            </button>
            <button
              type="button"
              aria-label="Move Right"
              onPointerDown={(e) => {
                e.preventDefault();
                setRightHeld(true);
              }}
              onPointerUp={() => setRightHeld(false)}
              onPointerLeave={() => setRightHeld(false)}
              onPointerCancel={() => setRightHeld(false)}
              className="flex h-13 w-13 items-center justify-center rounded-2xl bg-[#0d2c1b]/75 text-emerald-50 border border-lime-200/30 backdrop-blur-xs active:scale-95 active:bg-amber-400 active:text-emerald-950 transition-transform"
            >
              <ArrowRight className="h-6 w-6" />
            </button>
          </div>

          {/* Slide / Jump action controls */}
          <div className="pointer-events-auto flex items-center gap-2.5">
            <button
              type="button"
              aria-label="Slide"
              onPointerDown={(e) => {
                e.preventDefault();
                setDownHeld(true);
              }}
              onPointerUp={() => setDownHeld(false)}
              onPointerLeave={() => setDownHeld(false)}
              onPointerCancel={() => setDownHeld(false)}
              className="flex h-13 items-center gap-1.5 rounded-2xl bg-[#0d2c1b]/75 px-4 text-sm font-bold text-emerald-50 border border-lime-200/30 backdrop-blur-xs active:scale-95 active:bg-amber-400 active:text-emerald-950 transition-transform whitespace-nowrap"
            >
              <ArrowDown className="h-5 w-5" />
              <span>Slide</span>
            </button>
            <button
              type="button"
              aria-label="Jump"
              onPointerDown={(e) => {
                e.preventDefault();
                pressJumpButton();
              }}
              className="flex h-13 items-center gap-1.5 rounded-2xl bg-amber-400/90 px-4 text-sm font-bold text-emerald-950 border border-amber-200/60 shadow-lg active:scale-95 transition-transform whitespace-nowrap"
            >
              <ArrowUp className="h-5 w-5" />
              <span>Jump</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
