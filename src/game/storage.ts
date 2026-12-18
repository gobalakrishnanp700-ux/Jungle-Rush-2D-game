import { StoredProgress } from './types';

const STORAGE_KEY = 'jungle_rush_2d_progress_v1';

const DEFAULT_PROGRESS: StoredProgress = {
  bestScore: 0,
  totalCoins: 0,
  muted: false,
};

export function loadProgress(): StoredProgress {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return { ...DEFAULT_PROGRESS };
    }
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { ...DEFAULT_PROGRESS };
    }
    const parsed = JSON.parse(raw) as Partial<StoredProgress>;
    return {
      bestScore:
        typeof parsed.bestScore === 'number' && Number.isFinite(parsed.bestScore) && parsed.bestScore >= 0
          ? Math.floor(parsed.bestScore)
          : 0,
      totalCoins:
        typeof parsed.totalCoins === 'number' && Number.isFinite(parsed.totalCoins) && parsed.totalCoins >= 0
          ? Math.floor(parsed.totalCoins)
          : 0,
      muted: typeof parsed.muted === 'boolean' ? parsed.muted : false,
    };
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

export function saveProgress(progress: StoredProgress): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return;
    }
    const sanitized: StoredProgress = {
      bestScore: Math.max(0, Math.floor(progress.bestScore)),
      totalCoins: Math.max(0, Math.floor(progress.totalCoins)),
      muted: Boolean(progress.muted),
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sanitized));
  } catch {
    // Ignore storage quota or private-mode access errors gracefully.
  }
}

export function updateRunRecords(runScore: number, runCoins: number): StoredProgress {
  const current = loadProgress();
  const updated: StoredProgress = {
    bestScore: Math.max(current.bestScore, Math.floor(runScore)),
    totalCoins: current.totalCoins + Math.max(0, Math.floor(runCoins)),
    muted: current.muted,
  };
  saveProgress(updated);
  return updated;
}

export function saveMutePreference(muted: boolean): void {
  const current = loadProgress();
  saveProgress({ ...current, muted });
}
