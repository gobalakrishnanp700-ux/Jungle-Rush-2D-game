import {
  Bird,
  Cloud,
  Coin,
  Firefly,
  GameState,
  HudSnapshot,
  Obstacle,
  ObstacleKind,
  Particle,
  PlayerState,
  WORLD,
} from './types';

export interface EngineCallbacks {
  onJump?: () => void;
  onSlide?: () => void;
  onLand?: () => void;
  onCoin?: (streak: number) => void;
  onMilestone?: () => void;
  onCrash?: (reason: 'obstacle' | 'hole') => void;
  onGameOver?: (snapshot: HudSnapshot) => void;
  onHudSync?: (snapshot: HudSnapshot) => void;
}

const GRAVITY = 2450;
const FAST_FALL_GRAVITY = 4800;
const JUMP_VELOCITY = -885;
const MOVE_SPEED = 410;
const MIN_PLAYER_X = 135;
const MAX_PLAYER_X = 560;
const START_PLAYER_X = 240;
const SLIDE_MIN_DURATION = 0.52;
const COYOTE_TIME = 0.095;
const JUMP_BUFFER_TIME = 0.13;
const BASE_SPEED = 410;
const MAX_SPEED = 850;
const SPEED_ACCEL = 7.8; // px/s gained per second of survival

function createInitialPlayer(): PlayerState {
  return {
    x: START_PLAYER_X,
    y: WORLD.groundY,
    vx: 0,
    vy: 0,
    width: 54,
    height: 92,
    standHeight: 92,
    slideHeight: 46,
    isGrounded: true,
    isSliding: false,
    slideTimer: 0,
    coyoteTimer: COYOTE_TIME,
    jumpBufferTimer: 0,
    runCycle: 0,
    squashX: 1,
    squashY: 1,
    fallingInHole: false,
    crashed: false,
    crashReason: null,
    invulnFlash: 0,
    dustTimer: 0,
  };
}

function createInitialClouds(): Cloud[] {
  return [
    { x: 140, y: 92, scale: 1.05, speedFactor: 0.055, variant: 0 },
    { x: 470, y: 140, scale: 0.78, speedFactor: 0.04, variant: 1 },
    { x: 820, y: 78, scale: 1.2, speedFactor: 0.065, variant: 2 },
    { x: 1150, y: 132, scale: 0.9, speedFactor: 0.048, variant: 0 },
  ];
}

function createInitialBirds(): Bird[] {
  return [
    { x: 340, y: 165, speed: 68, wingPhase: 0, scale: 0.95 },
    { x: 392, y: 184, speed: 62, wingPhase: 1.5, scale: 0.78 },
    { x: 960, y: 135, speed: 74, wingPhase: 3.1, scale: 0.85 },
  ];
}

function createInitialFireflies(): Firefly[] {
  const list: Firefly[] = [];
  for (let i = 0; i < 16; i++) {
    list.push({
      x: Math.random() * WORLD.width,
      y: 260 + Math.random() * (WORLD.groundY - 290),
      vx: -18 - Math.random() * 25,
      vy: (Math.random() - 0.5) * 14,
      phase: Math.random() * Math.PI * 2,
      size: 2.2 + Math.random() * 2.5,
    });
  }
  return list;
}

export function createInitialGameState(bestScore: number, totalCoins: number): GameState {
  return {
    status: 'MENU',
    time: 0,
    speed: BASE_SPEED,
    baseSpeed: BASE_SPEED,
    maxSpeed: MAX_SPEED,
    distance: 0,
    score: 0,
    coinBonusScore: 0,
    runCoins: 0,
    obstaclesCleared: 0,
    bestScore,
    totalCoins,
    isNewBest: false,
    announcedNewBest: false,
    nextMilestone: 500,
    coinStreak: 0,
    coinStreakTimer: 0,
    nextObstacleDist: 560,
    lastObstacleKind: null,
    nextEntityId: 1,
    shakeTime: 0,
    shakeMagnitude: 0,
    crashDelayTimer: 0,
    scrollFar: 0,
    scrollMid: 0,
    scrollNear: 0,
    scrollGround: 0,
    player: createInitialPlayer(),
    obstacles: [],
    coins: [],
    particles: [],
    popups: [],
    clouds: createInitialClouds(),
    birds: createInitialBirds(),
    fireflies: createInitialFireflies(),
    input: {
      left: false,
      right: false,
      down: false,
    },
  };
}

export function resetForNewRun(state: GameState, bestScore: number, totalCoins: number): void {
  state.status = 'PLAYING';
  state.speed = BASE_SPEED;
  state.distance = 0;
  state.score = 0;
  state.coinBonusScore = 0;
  state.runCoins = 0;
  state.obstaclesCleared = 0;
  state.bestScore = bestScore;
  state.totalCoins = totalCoins;
  state.isNewBest = false;
  state.announcedNewBest = false;
  state.nextMilestone = 500;
  state.coinStreak = 0;
  state.coinStreakTimer = 0;
  state.nextObstacleDist = 520;
  state.lastObstacleKind = null;
  state.shakeTime = 0;
  state.shakeMagnitude = 0;
  state.crashDelayTimer = 0;
  state.player = createInitialPlayer();
  state.obstacles = [];
  state.coins = [];
  state.particles = [];
  state.popups = [];
  state.input = { left: false, right: false, down: false };

  // Welcome trail of coins at the start of every run
  spawnCoinLine(state, 720, WORLD.groundY - 58, 4, 52);
}

export function getHudSnapshot(state: GameState): HudSnapshot {
  const effectiveBest = Math.max(state.bestScore, state.score);
  return {
    status: state.status,
    score: state.score,
    bestScore: effectiveBest,
    runCoins: state.runCoins,
    totalCoins: state.totalCoins + (state.status === 'GAME_OVER' ? 0 : state.runCoins),
    distanceMeters: Math.floor(state.distance / 32),
    obstaclesCleared: state.obstaclesCleared,
    speedMultiplier: Number((state.speed / state.baseSpeed).toFixed(1)),
    isNewBest: state.isNewBest,
    crashReason: state.player.crashReason,
  };
}

export function triggerJump(state: GameState, callbacks?: EngineCallbacks): void {
  if (state.status !== 'PLAYING' || state.player.crashed || state.player.fallingInHole) {
    return;
  }
  state.player.jumpBufferTimer = JUMP_BUFFER_TIME;
  tryExecuteBufferedJump(state, callbacks);
}

function tryExecuteBufferedJump(state: GameState, callbacks?: EngineCallbacks): void {
  const p = state.player;
  if (p.jumpBufferTimer <= 0 || p.crashed || p.fallingInHole) {
    return;
  }
  if (p.isGrounded || p.coyoteTimer > 0) {
    p.vy = JUMP_VELOCITY;
    p.isGrounded = false;
    p.coyoteTimer = 0;
    p.jumpBufferTimer = 0;
    p.isSliding = false;
    p.slideTimer = 0;
    p.height = p.standHeight;
    p.squashX = 0.84;
    p.squashY = 1.22;
    spawnDustBurst(state, p.x, WORLD.groundY, 8, '#d9b98b');
    callbacks?.onJump?.();
  }
}

export function triggerSlide(state: GameState, callbacks?: EngineCallbacks): void {
  if (state.status !== 'PLAYING' || state.player.crashed || state.player.fallingInHole) {
    return;
  }
  const p = state.player;
  if (!p.isGrounded) {
    // Fast-fall dive straight into a slide upon landing
    if (p.vy < 620) {
      p.vy = Math.max(p.vy + 460, 620);
    }
    p.slideTimer = SLIDE_MIN_DURATION;
    return;
  }
  if (!p.isSliding) {
    p.isSliding = true;
    p.slideTimer = SLIDE_MIN_DURATION;
    p.height = p.slideHeight;
    p.squashX = 1.24;
    p.squashY = 0.78;
    spawnDustBurst(state, p.x - 10, WORLD.groundY, 7, '#a88454');
    callbacks?.onSlide?.();
  } else {
    p.slideTimer = Math.max(p.slideTimer, 0.32);
  }
}

export function nudgeHorizontal(state: GameState, deltaX: number): void {
  if (state.status !== 'PLAYING' || state.player.crashed || state.player.fallingInHole) {
    return;
  }
  state.player.x = clamp(state.player.x + deltaX, MIN_PLAYER_X, MAX_PLAYER_X);
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function spawnDustBurst(
  state: GameState,
  x: number,
  y: number,
  count: number,
  color: string
): void {
  for (let i = 0; i < count; i++) {
    const angle = Math.PI + (Math.random() - 0.35) * Math.PI * 0.85;
    const spd = 45 + Math.random() * 140;
    state.particles.push({
      x: x + (Math.random() - 0.5) * 20,
      y: y - 4 - Math.random() * 6,
      vx: Math.cos(angle) * spd - state.speed * 0.18,
      vy: -25 - Math.random() * 110,
      size: 4 + Math.random() * 5,
      color,
      alpha: 0.9,
      life: 0,
      maxLife: 0.28 + Math.random() * 0.22,
      gravity: 260,
      shape: 'circle',
      rotation: 0,
      vRot: 0,
    });
  }
}

function spawnCoinBurst(state: GameState, x: number, y: number): void {
  // Expanding ring shimmer
  state.particles.push({
    x,
    y,
    vx: 0,
    vy: 0,
    size: 12,
    color: '#fde047',
    alpha: 0.95,
    life: 0,
    maxLife: 0.32,
    gravity: 0,
    shape: 'ring',
    rotation: 0,
    vRot: 0,
  });

  const colors = ['#fde047', '#facc15', '#fffbeb', '#fb923c'];
  for (let i = 0; i < 10; i++) {
    const angle = (Math.PI * 2 * i) / 10 + (Math.random() - 0.5) * 0.35;
    const spd = 90 + Math.random() * 150;
    state.particles.push({
      x,
      y,
      vx: Math.cos(angle) * spd,
      vy: Math.sin(angle) * spd - 35,
      size: 3.5 + Math.random() * 3.5,
      color: colors[i % colors.length],
      alpha: 1,
      life: 0,
      maxLife: 0.32 + Math.random() * 0.2,
      gravity: 340,
      shape: 'spark',
      rotation: Math.random() * Math.PI,
      vRot: (Math.random() - 0.5) * 10,
    });
  }
}

function spawnCrashBurst(state: GameState, x: number, y: number): void {
  const colors = ['#fde047', '#f97316', '#4ade80', '#ffffff'];
  for (let i = 0; i < 18; i++) {
    const angle = Math.random() * Math.PI * 2;
    const spd = 110 + Math.random() * 240;
    state.particles.push({
      x,
      y,
      vx: Math.cos(angle) * spd,
      vy: Math.sin(angle) * spd - 90,
      size: 5 + Math.random() * 6,
      color: colors[i % colors.length],
      alpha: 1,
      life: 0,
      maxLife: 0.45 + Math.random() * 0.3,
      gravity: 650,
      shape: i % 3 === 0 ? 'leaf' : 'spark',
      rotation: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 12,
    });
  }
}

function addPopup(
  state: GameState,
  x: number,
  y: number,
  text: string,
  color: string,
  scale = 1
): void {
  state.popups.push({
    x,
    y,
    vy: -78,
    text,
    color,
    life: 0,
    maxLife: 0.85,
    scale,
  });
}

function spawnCoinLine(
  state: GameState,
  startX: number,
  y: number,
  count: number,
  spacing: number
): void {
  for (let i = 0; i < count; i++) {
    state.coins.push({
      id: state.nextEntityId++,
      x: startX + i * spacing,
      y,
      radius: 17,
      phase: i * 0.55,
      collected: false,
      collectAnim: 0,
    });
  }
}

function spawnCoinArc(
  state: GameState,
  centerX: number,
  baseY: number,
  arcHeight: number,
  spanWidth: number,
  count: number
): void {
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0.5 : i / (count - 1);
    const x = centerX - spanWidth / 2 + t * spanWidth;
    const parabola = 4 * t * (1 - t); // 0 at ends, 1 at center
    const y = baseY - parabola * arcHeight;
    state.coins.push({
      id: state.nextEntityId++,
      x,
      y,
      radius: 17,
      phase: i * 0.5,
      collected: false,
      collectAnim: 0,
    });
  }
}

function spawnNextObstacle(state: GameState): void {
  const difficulty = clamp((state.speed - state.baseSpeed) / (state.maxSpeed - state.baseSpeed), 0, 1);

  // Weighted random selection avoiding three identical consecutive kinds
  const pool: ObstacleKind[] = ['rock', 'log', 'stump', 'branch', 'hole'];
  let kind: ObstacleKind = pool[Math.floor(Math.random() * pool.length)];
  if (kind === state.lastObstacleKind && Math.random() < 0.72) {
    const filtered = pool.filter((k) => k !== state.lastObstacleKind);
    kind = filtered[Math.floor(Math.random() * filtered.length)];
  }
  state.lastObstacleKind = kind;

  const spawnX = WORLD.width + 90;
  const variant = Math.floor(Math.random() * 3);
  let obstacle: Obstacle;

  // Player jump airborne duration is approx 2 * |JUMP_VELOCITY| / GRAVITY = ~0.72s
  // Max horizontal jump distance = speed * 0.72. Keep all ground gaps well within fair clearance!
  if (kind === 'rock') {
    const width = 58 + variant * 10;
    const height = 50 + variant * 8;
    obstacle = {
      id: state.nextEntityId++,
      kind,
      x: spawnX,
      y: WORLD.groundY - height,
      width,
      height,
      variant,
      passed: false,
    };
    if (Math.random() < 0.75) {
      spawnCoinArc(state, spawnX + width / 2, WORLD.groundY - 72, 95, 190, 5);
    }
  } else if (kind === 'log') {
    const width = 76 + variant * 10;
    const height = 44 + variant * 5;
    obstacle = {
      id: state.nextEntityId++,
      kind,
      x: spawnX,
      y: WORLD.groundY - height,
      width,
      height,
      variant,
      passed: false,
    };
    if (Math.random() < 0.75) {
      spawnCoinArc(state, spawnX + width / 2, WORLD.groundY - 68, 92, 200, 5);
    }
  } else if (kind === 'stump') {
    const width = 62 + variant * 6;
    const height = 62 + variant * 6;
    obstacle = {
      id: state.nextEntityId++,
      kind,
      x: spawnX,
      y: WORLD.groundY - height,
      width,
      height,
      variant,
      passed: false,
    };
    if (Math.random() < 0.7) {
      spawnCoinArc(state, spawnX + width / 2, WORLD.groundY - 82, 98, 185, 5);
    }
  } else if (kind === 'branch') {
    // Bottom of branch clears sliding player (slideHeight=46, leaves ~64px clearance)
    // while cleanly colliding with standing player (standHeight=92)
    const clearance = 64;
    const width = 128 + variant * 18;
    const branchThickness = 56;
    const bottomY = WORLD.groundY - clearance;
    obstacle = {
      id: state.nextEntityId++,
      kind,
      x: spawnX,
      y: bottomY - branchThickness,
      width,
      height: branchThickness,
      variant,
      passed: false,
    };
    if (Math.random() < 0.82) {
      spawnCoinLine(state, spawnX - 10, WORLD.groundY - 26, 4, 48);
    }
  } else {
    // Ground hole — guaranteed jumpable with comfortable safety margin
    const maxFairHoleWidth = Math.min(185, state.speed * 0.34);
    const minHoleWidth = Math.min(108, maxFairHoleWidth - 15);
    const width = Math.round(minHoleWidth + Math.random() * Math.max(18, maxFairHoleWidth - minHoleWidth));
    obstacle = {
      id: state.nextEntityId++,
      kind: 'hole',
      x: spawnX,
      y: WORLD.groundY,
      width,
      height: WORLD.height - WORLD.groundY + 20,
      variant,
      passed: false,
    };
    if (Math.random() < 0.85) {
      spawnCoinArc(state, spawnX + width / 2, WORLD.groundY - 58, 112, width + 110, 5);
    }
  }

  state.obstacles.push(obstacle);

  // Calculate fair distance before the next obstacle based on current speed & obstacle width
  const reactionTime = 1.05 - difficulty * 0.34; // 1.05s at start -> 0.71s at peak speed
  const extraPadding = kind === 'hole' || kind === 'branch' ? 120 : 75;
  const randomSpread = (0.85 + Math.random() * 0.45) * state.speed * reactionTime;
  state.nextObstacleDist = obstacle.width + extraPadding + randomSpread;

  // Occasionally place bonus flat coin ribbon in the safe stretch after an obstacle
  if (Math.random() < 0.32 && state.nextObstacleDist > 420) {
    const midX = spawnX + obstacle.width + state.nextObstacleDist * 0.45;
    spawnCoinLine(state, midX, WORLD.groundY - 46, 3, 46);
  }
}

function updateScenery(state: GameState, dt: number, activeSpeed: number): void {
  state.scrollFar = (state.scrollFar + activeSpeed * 0.12 * dt) % WORLD.width;
  state.scrollMid = (state.scrollMid + activeSpeed * 0.28 * dt) % WORLD.width;
  state.scrollNear = (state.scrollNear + activeSpeed * 0.56 * dt) % WORLD.width;
  state.scrollGround = (state.scrollGround + activeSpeed * dt) % 128;

  for (const c of state.clouds) {
    c.x -= (activeSpeed * c.speedFactor + 10) * dt;
    if (c.x < -190) {
      c.x = WORLD.width + 160 + Math.random() * 140;
      c.y = 64 + Math.random() * 98;
    }
  }

  for (const b of state.birds) {
    b.x -= (b.speed + activeSpeed * 0.08) * dt;
    b.wingPhase += dt * 7.5;
    if (b.x < -60) {
      b.x = WORLD.width + 80 + Math.random() * 320;
      b.y = 95 + Math.random() * 115;
    }
  }

  for (const f of state.fireflies) {
    f.phase += dt * 3.1;
    f.x += (f.vx - activeSpeed * 0.14) * dt;
    f.y += (f.vy + Math.sin(f.phase) * 14) * dt;
    if (f.x < -20) {
      f.x = WORLD.width + 20 + Math.random() * 60;
      f.y = 260 + Math.random() * (WORLD.groundY - 290);
    }
    if (f.y < 220) f.y = 220;
    if (f.y > WORLD.groundY - 30) f.y = WORLD.groundY - 30;
  }
}

function updateParticlesAndPopups(state: GameState, dt: number): void {
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const pt = state.particles[i];
    pt.life += dt;
    if (pt.life >= pt.maxLife) {
      state.particles.splice(i, 1);
      continue;
    }
    pt.vy += pt.gravity * dt;
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.rotation += pt.vRot * dt;
    pt.alpha = 1 - pt.life / pt.maxLife;
  }

  for (let i = state.popups.length - 1; i >= 0; i--) {
    const pop = state.popups[i];
    pop.life += dt;
    if (pop.life >= pop.maxLife) {
      state.popups.splice(i, 1);
      continue;
    }
    pop.y += pop.vy * dt;
    pop.vy *= 0.96;
  }
}

function isPlayerOverHole(playerX: number, obstacles: Obstacle[]): boolean {
  for (const obs of obstacles) {
    if (obs.kind !== 'hole') continue;
    // Slight inset so edges feel generous and fair when jumping right at the lip
    if (playerX > obs.x + 14 && playerX < obs.x + obs.width - 14) {
      return true;
    }
  }
  return false;
}

function checkObstacleCollisions(state: GameState): Obstacle | null {
  const p = state.player;
  // Forgiving inset hitbox for crisp arcade feel
  const pLeft = p.x - p.width * 0.34;
  const pRight = p.x + p.width * 0.34;
  const pBottom = p.y - 4;
  const pTop = p.y - p.height + 8;

  for (const obs of state.obstacles) {
    if (obs.kind === 'hole') continue;

    let oLeft = obs.x + 8;
    let oRight = obs.x + obs.width - 8;
    let oTop = obs.y + 8;
    let oBottom = obs.y + obs.height - 4;

    if (obs.kind === 'rock') {
      oLeft = obs.x + 11;
      oRight = obs.x + obs.width - 11;
      oTop = obs.y + 10;
    } else if (obs.kind === 'branch') {
      oLeft = obs.x + 10;
      oRight = obs.x + obs.width - 10;
      oTop = obs.y + 4;
      oBottom = obs.y + obs.height - 6;
    }

    if (pRight > oLeft && pLeft < oRight && pBottom > oTop && pTop < oBottom) {
      return obs;
    }
  }

  return null;
}

function checkCoinCollisions(state: GameState, callbacks?: EngineCallbacks): void {
  const p = state.player;
  const pCenterX = p.x;
  const pCenterY = p.y - p.height * 0.5;
  const hitRx = p.width * 0.55;
  const hitRy = p.height * 0.55;

  for (const coin of state.coins) {
    if (coin.collected) continue;
    const dx = Math.abs(coin.x - pCenterX);
    const dy = Math.abs(coin.y - pCenterY);
    if (dx < hitRx + coin.radius && dy < hitRy + coin.radius) {
      coin.collected = true;
      state.runCoins += 1;
      state.coinBonusScore += 15;
      state.coinStreak = state.coinStreakTimer > 0 ? Math.min(state.coinStreak + 1, 10) : 1;
      state.coinStreakTimer = 1.25;
      spawnCoinBurst(state, coin.x, coin.y);
      addPopup(state, coin.x, coin.y - 16, '+15', '#fde047', 1);
      callbacks?.onCoin?.(state.coinStreak);
    }
  }
}

export function stepGame(state: GameState, rawDt: number, callbacks?: EngineCallbacks): void {
  // Cap delta time to prevent physics tunneling on tab switches
  const dt = Math.min(Math.max(rawDt, 0), 0.05);
  state.time += dt;

  // Ambient menu animation: scenic running preview
  if (state.status === 'MENU') {
    const demoSpeed = 240;
    updateScenery(state, dt, demoSpeed);
    const p = state.player;
    p.x = START_PLAYER_X;
    p.y = WORLD.groundY;
    p.isGrounded = true;
    p.isSliding = false;
    p.crashed = false;
    p.fallingInHole = false;
    p.runCycle += dt * 10.5;
    p.squashX += (1 - p.squashX) * Math.min(1, dt * 12);
    p.squashY += (1 - p.squashY) * Math.min(1, dt * 12);
    p.dustTimer += dt;
    if (p.dustTimer > 0.22) {
      p.dustTimer = 0;
      spawnDustBurst(state, p.x - 14, WORLD.groundY, 2, '#c8a97e');
    }
    updateParticlesAndPopups(state, dt);
    return;
  }

  if (state.status === 'PAUSED' || state.status === 'GAME_OVER') {
    if (state.shakeTime > 0) {
      state.shakeTime = Math.max(0, state.shakeTime - dt);
    }
    updateParticlesAndPopups(state, dt);
    return;
  }

  // PLAYING state
  const p = state.player;

  if (state.shakeTime > 0) {
    state.shakeTime = Math.max(0, state.shakeTime - dt);
  }

  if (state.coinStreakTimer > 0) {
    state.coinStreakTimer = Math.max(0, state.coinStreakTimer - dt);
    if (state.coinStreakTimer === 0) {
      state.coinStreak = 0;
    }
  }

  // Post-crash dramatic pause before showing Game Over modal
  if (p.crashed) {
    state.crashDelayTimer -= dt;
    if (p.fallingInHole) {
      p.vy += GRAVITY * dt;
      p.y += p.vy * dt;
    } else {
      // Small knockback hop on obstacle impact
      p.vy += GRAVITY * dt;
      p.y = Math.min(WORLD.groundY, p.y + p.vy * dt);
      p.x = Math.max(60, p.x - 140 * dt);
    }
    updateParticlesAndPopups(state, dt);
    if (state.crashDelayTimer <= 0) {
      state.status = 'GAME_OVER';
      callbacks?.onGameOver?.(getHudSnapshot(state));
    }
    return;
  }

  // Speed ramp & distance progression
  state.speed = Math.min(state.maxSpeed, state.speed + SPEED_ACCEL * dt);
  const dx = state.speed * dt;
  state.distance += dx;

  // Score calculation: distance points + coin bonus
  const distanceScore = Math.floor(state.distance / 11);
  state.score = distanceScore + state.coinBonusScore;

  if (state.score > state.bestScore && state.bestScore > 0 && !state.announcedNewBest) {
    state.announcedNewBest = true;
    state.isNewBest = true;
    addPopup(state, p.x, p.y - p.height - 28, 'NEW BEST!', '#a3e635', 1.25);
    callbacks?.onMilestone?.();
  } else if (state.score > state.bestScore) {
    state.isNewBest = true;
  }

  if (state.score >= state.nextMilestone) {
    addPopup(state, WORLD.width * 0.5, 190, `${state.nextMilestone} PTS!`, '#fde047', 1.35);
    callbacks?.onMilestone?.();
    state.nextMilestone += 500;
  }

  // Parallax scenery
  updateScenery(state, dt, state.speed);

  // Horizontal movement controls
  const moveDir = (state.input.right ? 1 : 0) - (state.input.left ? 1 : 0);
  const targetVx = moveDir * MOVE_SPEED;
  p.vx += (targetVx - p.vx) * Math.min(1, dt * 16);
  p.x = clamp(p.x + p.vx * dt, MIN_PLAYER_X, MAX_PLAYER_X);

  // Jump buffer & coyote timers
  if (p.jumpBufferTimer > 0) {
    p.jumpBufferTimer = Math.max(0, p.jumpBufferTimer - dt);
  }
  if (p.isGrounded) {
    p.coyoteTimer = COYOTE_TIME;
  } else {
    p.coyoteTimer = Math.max(0, p.coyoteTimer - dt);
  }

  // Slide timer handling
  if (p.isSliding) {
    p.slideTimer -= dt;
    if (p.slideTimer <= 0 && !state.input.down) {
      p.isSliding = false;
      p.height = p.standHeight;
      p.squashX = 0.92;
      p.squashY = 1.08;
    }
  } else if (state.input.down && p.isGrounded && !p.fallingInHole) {
    triggerSlide(state, callbacks);
  }

  // Vertical physics
  const overHole = isPlayerOverHole(p.x, state.obstacles);
  if (p.isGrounded && overHole) {
    // Stepped directly over a ground chasm!
    p.isGrounded = false;
    p.fallingInHole = true;
    p.crashed = true;
    p.crashReason = 'hole';
    p.vy = 160;
    state.crashDelayTimer = 0.58;
    state.shakeTime = 0.22;
    state.shakeMagnitude = 7;
    spawnDustBurst(state, p.x, WORLD.groundY, 9, '#926c44');
    callbacks?.onCrash?.('hole');
    return;
  }

  if (!p.isGrounded) {
    const activeGravity = state.input.down && p.vy > -120 ? FAST_FALL_GRAVITY : GRAVITY;
    p.vy += activeGravity * dt;
    p.y += p.vy * dt;

    // Check landing on solid ground vs falling into hole
    if (p.y >= WORLD.groundY) {
      if (isPlayerOverHole(p.x, state.obstacles)) {
        p.fallingInHole = true;
        p.crashed = true;
        p.crashReason = 'hole';
        state.crashDelayTimer = 0.55;
        state.shakeTime = 0.22;
        state.shakeMagnitude = 7;
        callbacks?.onCrash?.('hole');
        return;
      } else {
        p.y = WORLD.groundY;
        p.vy = 0;
        p.isGrounded = true;
        p.coyoteTimer = COYOTE_TIME;
        p.squashX = 1.2;
        p.squashY = 0.82;
        spawnDustBurst(state, p.x, WORLD.groundY, 6, '#c8a97e');
        callbacks?.onLand?.();

        // Execute queued slide or buffered jump immediately on landing
        if (state.input.down || p.slideTimer > 0) {
          p.isSliding = true;
          p.height = p.slideHeight;
          p.slideTimer = Math.max(p.slideTimer, 0.35);
          callbacks?.onSlide?.();
        } else {
          tryExecuteBufferedJump(state, callbacks);
        }
      }
    }
  } else {
    tryExecuteBufferedJump(state, callbacks);
  }

  // Relax squash/stretch smoothly back to 1
  p.squashX += (1 - p.squashX) * Math.min(1, dt * 13);
  p.squashY += (1 - p.squashY) * Math.min(1, dt * 13);

  // Run animation & footstep dust
  if (p.isGrounded) {
    const speedRatio = state.speed / state.baseSpeed;
    p.runCycle += dt * (11.5 * speedRatio);
    p.dustTimer += dt;
    const dustInterval = p.isSliding ? 0.065 : 0.16 / speedRatio;
    if (p.dustTimer >= dustInterval) {
      p.dustTimer = 0;
      spawnDustBurst(
        state,
        p.x - (p.isSliding ? 18 : 14),
        WORLD.groundY,
        p.isSliding ? 2 : 1,
        p.isSliding ? '#a88454' : '#d2b48c'
      );
    }
  }

  // Move & cull obstacles
  for (let i = state.obstacles.length - 1; i >= 0; i--) {
    const obs = state.obstacles[i];
    obs.x -= dx;
    if (!obs.passed && obs.x + obs.width < p.x - p.width * 0.5) {
      obs.passed = true;
      state.obstaclesCleared += 1;
    }
    if (obs.x + obs.width < -140) {
      state.obstacles.splice(i, 1);
    }
  }

  // Spawn new obstacles at fair intervals
  state.nextObstacleDist -= dx;
  if (state.nextObstacleDist <= 0) {
    spawnNextObstacle(state);
  }

  // Move & animate coins
  for (let i = state.coins.length - 1; i >= 0; i--) {
    const coin = state.coins[i];
    coin.x -= dx;
    coin.phase += dt * 5.2;
    if (coin.collected) {
      coin.collectAnim += dt * 4.5;
      if (coin.collectAnim >= 1) {
        state.coins.splice(i, 1);
        continue;
      }
    } else if (coin.x < -60) {
      state.coins.splice(i, 1);
    }
  }

  // Coin pickups
  checkCoinCollisions(state, callbacks);

  // Obstacle collision check
  const hitObstacle = checkObstacleCollisions(state);
  if (hitObstacle) {
    p.crashed = true;
    p.crashReason = 'obstacle';
    p.vy = -340;
    p.isGrounded = false;
    state.crashDelayTimer = 0.62;
    state.shakeTime = 0.34;
    state.shakeMagnitude = 12;
    spawnCrashBurst(state, p.x + 10, p.y - p.height * 0.55);
    callbacks?.onCrash?.('obstacle');
    return;
  }

  updateParticlesAndPopups(state, dt);
}
