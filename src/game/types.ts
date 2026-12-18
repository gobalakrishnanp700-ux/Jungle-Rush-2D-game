export type GameStatus = 'MENU' | 'PLAYING' | 'PAUSED' | 'GAME_OVER';

export type ObstacleKind = 'rock' | 'log' | 'stump' | 'branch' | 'hole';

export interface WorldDimensions {
  width: number;
  height: number;
  groundY: number;
}

export const WORLD: WorldDimensions = {
  width: 1280,
  height: 720,
  groundY: 585,
};

export interface PlayerState {
  x: number;
  y: number; // Bottom-center feet Y coordinate
  vx: number;
  vy: number;
  width: number;
  height: number;
  standHeight: number;
  slideHeight: number;
  isGrounded: boolean;
  isSliding: boolean;
  slideTimer: number;
  coyoteTimer: number;
  jumpBufferTimer: number;
  runCycle: number;
  squashX: number;
  squashY: number;
  fallingInHole: boolean;
  crashed: boolean;
  crashReason: 'obstacle' | 'hole' | null;
  invulnFlash: number;
  dustTimer: number;
}

export interface Obstacle {
  id: number;
  kind: ObstacleKind;
  x: number;
  y: number;
  width: number;
  height: number;
  variant: number;
  passed: boolean;
}

export interface Coin {
  id: number;
  x: number;
  y: number;
  radius: number;
  phase: number;
  collected: boolean;
  collectAnim: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  gravity: number;
  shape: 'circle' | 'spark' | 'leaf' | 'ring';
  rotation: number;
  vRot: number;
}

export interface FloatingPopup {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  scale: number;
}

export interface Cloud {
  x: number;
  y: number;
  scale: number;
  speedFactor: number;
  variant: number;
}

export interface Bird {
  x: number;
  y: number;
  speed: number;
  wingPhase: number;
  scale: number;
}

export interface Firefly {
  x: number;
  y: number;
  vx: number;
  vy: number;
  phase: number;
  size: number;
}

export interface InputState {
  left: boolean;
  right: boolean;
  down: boolean;
}

export interface HudSnapshot {
  status: GameStatus;
  score: number;
  bestScore: number;
  runCoins: number;
  totalCoins: number;
  distanceMeters: number;
  obstaclesCleared: number;
  speedMultiplier: number;
  isNewBest: boolean;
  crashReason: 'obstacle' | 'hole' | null;
}

export interface StoredProgress {
  bestScore: number;
  totalCoins: number;
  muted: boolean;
}

export interface GameState {
  status: GameStatus;
  time: number;
  speed: number;
  baseSpeed: number;
  maxSpeed: number;
  distance: number;
  score: number;
  coinBonusScore: number;
  runCoins: number;
  obstaclesCleared: number;
  bestScore: number;
  totalCoins: number;
  isNewBest: boolean;
  announcedNewBest: boolean;
  nextMilestone: number;
  coinStreak: number;
  coinStreakTimer: number;
  nextObstacleDist: number;
  lastObstacleKind: ObstacleKind | null;
  nextEntityId: number;
  shakeTime: number;
  shakeMagnitude: number;
  crashDelayTimer: number;
  scrollFar: number;
  scrollMid: number;
  scrollNear: number;
  scrollGround: number;
  player: PlayerState;
  obstacles: Obstacle[];
  coins: Coin[];
  particles: Particle[];
  popups: FloatingPopup[];
  clouds: Cloud[];
  birds: Bird[];
  fireflies: Firefly[];
  input: InputState;
}
