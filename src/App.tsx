import { useCallback, useEffect, useState } from 'react';
import { GameCanvas } from './components/GameCanvas';
import { GameOverModal } from './components/GameOverModal';
import { HowToPlayModal } from './components/HowToPlayModal';
import { HUD } from './components/HUD';
import { MainMenu } from './components/MainMenu';
import { PauseModal } from './components/PauseModal';
import { audioManager } from './game/audio';
import { loadProgress, saveMutePreference, updateRunRecords } from './game/storage';
import { GameStatus, HudSnapshot, StoredProgress } from './game/types';

function createEmptyHud(progress: StoredProgress): HudSnapshot {
  return {
    status: 'MENU',
    score: 0,
    bestScore: progress.bestScore,
    runCoins: 0,
    totalCoins: progress.totalCoins,
    distanceMeters: 0,
    obstaclesCleared: 0,
    speedMultiplier: 1.0,
    isNewBest: false,
    crashReason: null,
  };
}

export default function App() {
  const [progress, setProgress] = useState<StoredProgress>(() => loadProgress());
  const [status, setStatus] = useState<GameStatus>('MENU');
  const [runId, setRunId] = useState<number>(0);
  const [howToPlayOpen, setHowToPlayOpen] = useState<boolean>(false);
  const [hud, setHud] = useState<HudSnapshot>(() => createEmptyHud(loadProgress()));

  // Initialize audio mute state and ensure clean disposal on unmount
  useEffect(() => {
    audioManager.setMuted(progress.muted);
    return () => {
      audioManager.stopMusic();
    };
  }, []);

  // Close How To Play modal with Escape key
  useEffect(() => {
    if (!howToPlayOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        e.preventDefault();
        setHowToPlayOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [howToPlayOpen]);

  const handleToggleMute = useCallback(() => {
    audioManager.unlock();
    setProgress((prev) => {
      const nextMuted = !prev.muted;
      audioManager.setMuted(nextMuted);
      saveMutePreference(nextMuted);
      if (!nextMuted) {
        audioManager.playClick();
      }
      return { ...prev, muted: nextMuted };
    });
  }, []);

  const handleStartGame = useCallback(() => {
    audioManager.unlock();
    audioManager.playClick();
    setHowToPlayOpen(false);
    setRunId((id) => id + 1);
    setStatus('PLAYING');
    audioManager.startMusic();
  }, []);

  const handlePause = useCallback(() => {
    audioManager.playClick();
    audioManager.stopMusic();
    setStatus('PAUSED');
  }, []);

  const handleAutoPause = useCallback(() => {
    audioManager.stopMusic();
    setStatus((current) => (current === 'PLAYING' ? 'PAUSED' : current));
  }, []);

  const handleResume = useCallback(() => {
    audioManager.unlock();
    audioManager.playClick();
    setHowToPlayOpen(false);
    setStatus('PLAYING');
    audioManager.startMusic();
  }, []);

  const handleTogglePause = useCallback(() => {
    setStatus((current) => {
      if (current === 'PLAYING') {
        audioManager.playClick();
        audioManager.stopMusic();
        return 'PAUSED';
      }
      if (current === 'PAUSED') {
        audioManager.unlock();
        audioManager.playClick();
        audioManager.startMusic();
        return 'PLAYING';
      }
      return current;
    });
  }, []);

  const handleMainMenu = useCallback(() => {
    audioManager.playClick();
    audioManager.stopMusic();
    setHowToPlayOpen(false);
    setStatus('MENU');
    const latest = loadProgress();
    setProgress(latest);
    setHud(createEmptyHud(latest));
  }, []);

  const handleGameOver = useCallback((snapshot: HudSnapshot) => {
    audioManager.stopMusic();
    const updated = updateRunRecords(snapshot.score, snapshot.runCoins);
    setProgress(updated);
    setHud({
      ...snapshot,
      status: 'GAME_OVER',
      bestScore: updated.bestScore,
      totalCoins: updated.totalCoins,
    });
    setStatus('GAME_OVER');
  }, []);

  const handleOpenHowToPlay = useCallback(() => {
    audioManager.unlock();
    audioManager.playClick();
    setHowToPlayOpen(true);
  }, []);

  const handleCloseHowToPlay = useCallback(() => {
    audioManager.playClick();
    setHowToPlayOpen(false);
  }, []);

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#0d2818]">
      <GameCanvas
        status={status}
        runId={runId}
        bestScore={progress.bestScore}
        totalCoins={progress.totalCoins}
        howToPlayOpen={howToPlayOpen}
        onHudChange={setHud}
        onGameOver={handleGameOver}
        onTogglePause={handleTogglePause}
        onAutoPause={handleAutoPause}
      />

      {status === 'PLAYING' && (
        <HUD
          hud={hud}
          muted={progress.muted}
          onPause={handlePause}
          onToggleMute={handleToggleMute}
        />
      )}

      {status === 'MENU' && (
        <MainMenu
          bestScore={progress.bestScore}
          totalCoins={progress.totalCoins}
          muted={progress.muted}
          onStartGame={handleStartGame}
          onOpenHowToPlay={handleOpenHowToPlay}
          onToggleMute={handleToggleMute}
        />
      )}

      {status === 'PAUSED' && (
        <PauseModal
          hud={hud}
          muted={progress.muted}
          onResume={handleResume}
          onRestart={handleStartGame}
          onOpenHowToPlay={handleOpenHowToPlay}
          onToggleMute={handleToggleMute}
          onMainMenu={handleMainMenu}
        />
      )}

      {status === 'GAME_OVER' && (
        <GameOverModal
          hud={hud}
          savedBestScore={progress.bestScore}
          savedTotalCoins={progress.totalCoins}
          onRestart={handleStartGame}
          onMainMenu={handleMainMenu}
        />
      )}

      {howToPlayOpen && <HowToPlayModal onClose={handleCloseHowToPlay} />}
    </main>
  );
}
