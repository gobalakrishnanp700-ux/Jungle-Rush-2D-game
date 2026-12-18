import { Coin, GameState, Obstacle, Particle, PlayerState, WORLD } from './types';

const OUTLINE = '#16281c';

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawSkyAndSun(ctx: CanvasRenderingContext2D, time: number): void {
  const skyGrad = ctx.createLinearGradient(0, 0, 0, WORLD.groundY);
  skyGrad.addColorStop(0, '#229ec7');
  skyGrad.addColorStop(0.52, '#6bd3c4');
  skyGrad.addColorStop(0.86, '#dff2b2');
  skyGrad.addColorStop(1, '#f7e594');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, WORLD.width, WORLD.height);

  // Tropical sun with subtle rotating rays
  const sunX = 1015;
  const sunY = 128;

  ctx.save();
  ctx.translate(sunX, sunY);
  ctx.rotate(time * 0.08);
  for (let i = 0; i < 12; i++) {
    ctx.rotate((Math.PI * 2) / 12);
    ctx.beginPath();
    ctx.moveTo(-14, 0);
    ctx.lineTo(14, 0);
    ctx.lineTo(36, -240);
    ctx.lineTo(-36, -240);
    ctx.closePath();
    ctx.fillStyle = 'rgba(255, 248, 196, 0.09)';
    ctx.fill();
  }
  ctx.restore();

  const sunGlow = ctx.createRadialGradient(sunX, sunY, 18, sunX, sunY, 145);
  sunGlow.addColorStop(0, 'rgba(255, 250, 205, 0.98)');
  sunGlow.addColorStop(0.38, 'rgba(254, 232, 134, 0.65)');
  sunGlow.addColorStop(1, 'rgba(254, 232, 134, 0)');
  ctx.fillStyle = sunGlow;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 145, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fff9d6';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 44, 0, Math.PI * 2);
  ctx.fill();
}

function drawClouds(ctx: CanvasRenderingContext2D, state: GameState): void {
  for (const c of state.clouds) {
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.scale(c.scale, c.scale);

    // Cloud underside shadow
    ctx.fillStyle = 'rgba(182, 232, 224, 0.72)';
    ctx.beginPath();
    ctx.arc(-32, 10, 26, 0, Math.PI * 2);
    ctx.arc(0, 6, 34, 0, Math.PI * 2);
    ctx.arc(36, 12, 25, 0, Math.PI * 2);
    ctx.fill();

    // Main bright cream puffs
    ctx.fillStyle = '#fffdf3';
    ctx.beginPath();
    ctx.arc(-36, 4, 24, 0, Math.PI * 2);
    ctx.arc(-6, -8, 33, 0, Math.PI * 2);
    ctx.arc(28, 2, 27, 0, Math.PI * 2);
    ctx.arc(48, 10, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawBirds(ctx: CanvasRenderingContext2D, state: GameState): void {
  ctx.strokeStyle = '#1d5650';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  for (const b of state.birds) {
    const flap = Math.sin(b.wingPhase) * 7 * b.scale;
    ctx.beginPath();
    ctx.moveTo(b.x - 13 * b.scale, b.y - flap);
    ctx.quadraticCurveTo(b.x - 5 * b.scale, b.y - 8 * b.scale, b.x, b.y);
    ctx.quadraticCurveTo(b.x + 5 * b.scale, b.y - 8 * b.scale, b.x + 13 * b.scale, b.y - flap);
    ctx.stroke();
  }
}

function drawMountains(ctx: CanvasRenderingContext2D, scrollFar: number): void {
  const tileW = WORLD.width;
  const startX = -scrollFar;

  // Far misty mountain peaks
  for (let rep = 0; rep < 2; rep++) {
    const ox = startX + rep * tileW;
    ctx.fillStyle = '#3b8c80';
    ctx.beginPath();
    ctx.moveTo(ox, WORLD.groundY);
    ctx.lineTo(ox, 400);
    ctx.lineTo(ox + 160, 245);
    ctx.lineTo(ox + 340, 355);
    ctx.lineTo(ox + 540, 205);
    ctx.lineTo(ox + 730, 340);
    ctx.lineTo(ox + 920, 232);
    ctx.lineTo(ox + 1110, 345);
    ctx.lineTo(ox + tileW, 270);
    ctx.lineTo(ox + tileW, WORLD.groundY);
    ctx.closePath();
    ctx.fill();

    // Sunlit mountain ridges
    ctx.fillStyle = 'rgba(136, 212, 186, 0.35)';
    const peaks = [
      [160, 245, 250, 325],
      [540, 205, 645, 315],
      [920, 232, 1020, 325],
    ];
    for (const [px, py, rx, ry] of peaks) {
      ctx.beginPath();
      ctx.moveTo(ox + px, py);
      ctx.lineTo(ox + rx, ry);
      ctx.lineTo(ox + px + 18, ry + 15);
      ctx.closePath();
      ctx.fill();
    }

    // Distant glistening waterfall streak on center mountain
    ctx.fillStyle = 'rgba(205, 250, 245, 0.55)';
    ctx.fillRect(ox + 548, 258, 8, 145);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.fillRect(ox + 550, 265, 3, 130);
  }
}

function drawMidgroundJungle(ctx: CanvasRenderingContext2D, scrollMid: number): void {
  const tileW = WORLD.width;
  const startX = -scrollMid;

  for (let rep = 0; rep < 2; rep++) {
    const ox = startX + rep * tileW;

    // Rolling forested hills
    ctx.fillStyle = '#246b4c';
    ctx.beginPath();
    ctx.moveTo(ox, WORLD.groundY);
    ctx.lineTo(ox, 425);
    ctx.quadraticCurveTo(ox + 160, 355, ox + 320, 410);
    ctx.quadraticCurveTo(ox + 520, 330, ox + 710, 418);
    ctx.quadraticCurveTo(ox + 920, 345, ox + 1110, 412);
    ctx.quadraticCurveTo(ox + 1210, 385, ox + tileW, 425);
    ctx.lineTo(ox + tileW, WORLD.groundY);
    ctx.closePath();
    ctx.fill();

    // Distant jungle palm silhouettes
    const palms = [95, 285, 495, 760, 995, 1185];
    for (let i = 0; i < palms.length; i++) {
      const px = ox + palms[i];
      const baseH = 380 + (i % 3) * 16;
      const topY = baseH - 96 - (i % 2) * 20;
      const curve = i % 2 === 0 ? 18 : -16;

      ctx.strokeStyle = '#1b533b';
      ctx.lineWidth = 9;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(px, WORLD.groundY - 40);
      ctx.quadraticCurveTo(px + curve * 0.5, (WORLD.groundY + topY) * 0.5, px + curve, topY);
      ctx.stroke();

      // Palm fronds
      ctx.fillStyle = '#1b533b';
      const crownX = px + curve;
      const angles = [-2.5, -1.9, -1.1, -0.4, 0.3, 1.0];
      for (const a of angles) {
        ctx.save();
        ctx.translate(crownX, topY);
        ctx.rotate(a);
        ctx.beginPath();
        ctx.ellipse(24, 0, 28, 7, 0.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }
}

function drawForegroundTreesAndBushes(ctx: CanvasRenderingContext2D, scrollNear: number, time: number): void {
  const tileW = WORLD.width;
  const startX = -scrollNear;

  for (let rep = 0; rep < 2; rep++) {
    const ox = startX + rep * tileW;

    // Large cartoon jungle trees
    const trees = [
      { x: 110, trunkW: 28, topY: 280, radius: 74, tilt: 10 },
      { x: 430, trunkW: 34, topY: 255, radius: 86, tilt: -12 },
      { x: 780, trunkW: 26, topY: 295, radius: 68, tilt: 14 },
      { x: 1120, trunkW: 32, topY: 265, radius: 82, tilt: -8 },
    ];

    for (const t of trees) {
      const tx = ox + t.x;
      // Trunk
      ctx.fillStyle = '#5c3c24';
      ctx.strokeStyle = '#2d1c10';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(tx - t.trunkW * 0.65, WORLD.groundY + 4);
      ctx.quadraticCurveTo(tx - t.trunkW * 0.35, 430, tx + t.tilt - t.trunkW * 0.32, t.topY + 20);
      ctx.lineTo(tx + t.tilt + t.trunkW * 0.32, t.topY + 20);
      ctx.quadraticCurveTo(tx + t.trunkW * 0.35, 430, tx + t.trunkW * 0.65, WORLD.groundY + 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Trunk sunlit strip
      ctx.fillStyle = '#7c5334';
      ctx.beginPath();
      ctx.moveTo(tx - t.trunkW * 0.2, WORLD.groundY);
      ctx.lineTo(tx + t.tilt - 2, t.topY + 26);
      ctx.lineTo(tx + t.tilt + 6, t.topY + 26);
      ctx.lineTo(tx + t.trunkW * 0.12, WORLD.groundY);
      ctx.closePath();
      ctx.fill();

      // Swaying hanging vine from canopy
      const vineSway = Math.sin(time * 2.1 + t.x * 0.02) * 8;
      ctx.strokeStyle = '#2e7d32';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(tx + t.tilt + 28, t.topY + 34);
      ctx.quadraticCurveTo(tx + t.tilt + 28 + vineSway, t.topY + 86, tx + t.tilt + 24 + vineSway * 1.2, t.topY + 135);
      ctx.stroke();

      // Lush multi-puff cartoon canopy
      const cx = tx + t.tilt;
      const cy = t.topY;
      ctx.fillStyle = '#185832';
      ctx.beginPath();
      ctx.arc(cx - t.radius * 0.55, cy + 16, t.radius * 0.62, 0, Math.PI * 2);
      ctx.arc(cx + t.radius * 0.55, cy + 18, t.radius * 0.6, 0, Math.PI * 2);
      ctx.arc(cx, cy - 10, t.radius * 0.78, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#298a47';
      ctx.beginPath();
      ctx.arc(cx - t.radius * 0.42, cy + 4, t.radius * 0.52, 0, Math.PI * 2);
      ctx.arc(cx + t.radius * 0.36, cy + 2, t.radius * 0.5, 0, Math.PI * 2);
      ctx.arc(cx - 4, cy - 22, t.radius * 0.62, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#53b854';
      ctx.beginPath();
      ctx.arc(cx - 10, cy - 30, t.radius * 0.34, 0, Math.PI * 2);
      ctx.arc(cx + 22, cy - 14, t.radius * 0.26, 0, Math.PI * 2);
      ctx.fill();
    }

    // Lush foreground bushes & tropical blooms along horizon
    const bushes = [50, 215, 345, 560, 690, 890, 1020, 1215];
    for (let i = 0; i < bushes.length; i++) {
      const bx = ox + bushes[i];
      const by = WORLD.groundY + 2;
      const scale = 0.85 + (i % 3) * 0.18;

      ctx.fillStyle = '#195f34';
      ctx.beginPath();
      ctx.arc(bx - 26 * scale, by - 12 * scale, 24 * scale, Math.PI, 0);
      ctx.arc(bx, by - 22 * scale, 32 * scale, Math.PI, 0);
      ctx.arc(bx + 28 * scale, by - 12 * scale, 22 * scale, Math.PI, 0);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#339e4b';
      ctx.beginPath();
      ctx.arc(bx - 16 * scale, by - 16 * scale, 18 * scale, Math.PI, 0);
      ctx.arc(bx + 10 * scale, by - 22 * scale, 22 * scale, Math.PI, 0);
      ctx.closePath();
      ctx.fill();

      // Accent tropical flower on alternating bushes
      if (i % 2 === 0) {
        const fx = bx + 6 * scale;
        const fy = by - 26 * scale;
        ctx.fillStyle = i % 4 === 0 ? '#fb7185' : '#fbbf24';
        for (let p = 0; p < 5; p++) {
          const a = (Math.PI * 2 * p) / 5;
          ctx.beginPath();
          ctx.arc(fx + Math.cos(a) * 5, fy + Math.sin(a) * 5, 4, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(fx, fy, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}

function drawFireflies(ctx: CanvasRenderingContext2D, state: GameState): void {
  for (const f of state.fireflies) {
    const glow = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(f.phase));
    ctx.fillStyle = `rgba(254, 249, 195, ${glow.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(f.x, f.y, f.size, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawGroundAndHoles(ctx: CanvasRenderingContext2D, state: GameState): void {
  const holes = state.obstacles
    .filter((o) => o.kind === 'hole')
    .sort((a, b) => a.x - b.x);

  // Build solid ground spans between holes
  const spans: Array<{ start: number; end: number }> = [];
  let cursor = -40;
  for (const h of holes) {
    if (h.x > cursor) {
      spans.push({ start: cursor, end: h.x });
    }
    cursor = Math.max(cursor, h.x + h.width);
  }
  if (cursor < WORLD.width + 40) {
    spans.push({ start: cursor, end: WORLD.width + 40 });
  }

  // Deep ravine backdrop inside holes
  for (const h of holes) {
    const chasmGrad = ctx.createLinearGradient(0, WORLD.groundY, 0, WORLD.height);
    chasmGrad.addColorStop(0, '#102219');
    chasmGrad.addColorStop(0.5, '#09150f');
    chasmGrad.addColorStop(1, '#040a07');
    ctx.fillStyle = chasmGrad;
    ctx.fillRect(h.x - 2, WORLD.groundY, h.width + 4, WORLD.height - WORLD.groundY + 10);

    // Exposed earthen walls & dangling roots inside hole
    ctx.fillStyle = '#472c18';
    ctx.fillRect(h.x, WORLD.groundY, 10, WORLD.height - WORLD.groundY);
    ctx.fillRect(h.x + h.width - 10, WORLD.groundY, 10, WORLD.height - WORLD.groundY);

    ctx.strokeStyle = '#7c5334';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(h.x + 8, WORLD.groundY + 16);
    ctx.quadraticCurveTo(h.x + 22, WORLD.groundY + 34, h.x + 14, WORLD.groundY + 56);
    ctx.moveTo(h.x + h.width - 8, WORLD.groundY + 20);
    ctx.quadraticCurveTo(h.x + h.width - 24, WORLD.groundY + 42, h.x + h.width - 12, WORLD.groundY + 66);
    ctx.stroke();
  }

  // Draw each solid terrain segment clipped neatly so textures scroll seamlessly
  for (const span of spans) {
    const segW = span.end - span.start;
    if (segW <= 0) continue;

    ctx.save();
    ctx.beginPath();
    ctx.rect(span.start, WORLD.groundY - 12, segW, WORLD.height - WORLD.groundY + 24);
    ctx.clip();

    // Rich jungle earth gradient
    const dirtGrad = ctx.createLinearGradient(0, WORLD.groundY, 0, WORLD.height);
    dirtGrad.addColorStop(0, '#7c4d2b');
    dirtGrad.addColorStop(0.32, '#5e371d');
    dirtGrad.addColorStop(1, '#3b2110');
    ctx.fillStyle = dirtGrad;
    ctx.fillRect(span.start, WORLD.groundY, segW, WORLD.height - WORLD.groundY + 10);

    // Scrolling soil pebbles & strata
    const tile = 128;
    const firstTile = Math.floor((span.start + state.scrollGround) / tile) * tile - state.scrollGround;
    for (let gx = firstTile - tile; gx < span.end + tile; gx += tile) {
      ctx.fillStyle = 'rgba(42, 22, 10, 0.35)';
      drawRoundedRect(ctx, gx + 14, WORLD.groundY + 38, 34, 14, 7);
      ctx.fill();
      drawRoundedRect(ctx, gx + 76, WORLD.groundY + 64, 40, 16, 8);
      ctx.fill();

      ctx.fillStyle = 'rgba(154, 102, 62, 0.38)';
      ctx.beginPath();
      ctx.ellipse(gx + 54, WORLD.groundY + 48, 10, 6, 0.2, 0, Math.PI * 2);
      ctx.ellipse(gx + 106, WORLD.groundY + 36, 7, 5, -0.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Bright green jungle turf top strip
    ctx.fillStyle = '#2d8a3e';
    ctx.fillRect(span.start, WORLD.groundY, segW, 24);

    // Highlighted upper grass rim
    ctx.fillStyle = '#5bd155';
    ctx.fillRect(span.start, WORLD.groundY, segW, 11);

    // Scalloped grass overhang & blades
    for (let gx = firstTile - tile; gx < span.end + tile; gx += 32) {
      ctx.fillStyle = '#2d8a3e';
      ctx.beginPath();
      ctx.arc(gx + 16, WORLD.groundY + 20, 14, 0, Math.PI);
      ctx.fill();

      ctx.fillStyle = '#73e55d';
      ctx.beginPath();
      ctx.moveTo(gx + 6, WORLD.groundY);
      ctx.lineTo(gx + 11, WORLD.groundY - 9);
      ctx.lineTo(gx + 16, WORLD.groundY);
      ctx.fill();
    }

    // Crisp cartoon ground line
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(span.start, WORLD.groundY);
    ctx.lineTo(span.end, WORLD.groundY);
    ctx.stroke();

    ctx.restore();
  }

  // Highlighted chasm edge markers on hole lips for crystal-clear readability
  for (const h of holes) {
    ctx.fillStyle = '#a3e635';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(h.x - 4, WORLD.groundY + 2, 9, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(h.x + h.width + 4, WORLD.groundY + 2, 9, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}

function drawObstacle(ctx: CanvasRenderingContext2D, obs: Obstacle, time: number): void {
  if (obs.kind === 'hole') return;

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (obs.kind === 'rock') {
    const { x, y, width: w, height: h } = obs;
    // Ground shadow
    ctx.fillStyle = 'rgba(12, 26, 16, 0.32)';
    ctx.beginPath();
    ctx.ellipse(x + w * 0.5, WORLD.groundY + 4, w * 0.54, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Chunky cartoon boulder body
    ctx.fillStyle = '#73828a';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(x + 4, y + h);
    ctx.lineTo(x + 2, y + h * 0.52);
    ctx.lineTo(x + w * 0.24, y + h * 0.14);
    ctx.lineTo(x + w * 0.62, y + 2);
    ctx.lineTo(x + w * 0.9, y + h * 0.26);
    ctx.lineTo(x + w - 2, y + h);
    ctx.closePath();
    ctx.fill();

    // Rock dark shaded facet
    ctx.fillStyle = '#53626b';
    ctx.beginPath();
    ctx.moveTo(x + w * 0.58, y + 6);
    ctx.lineTo(x + w * 0.9, y + h * 0.26);
    ctx.lineTo(x + w - 2, y + h);
    ctx.lineTo(x + w * 0.45, y + h);
    ctx.closePath();
    ctx.fill();

    // Sunlit facet highlight
    ctx.fillStyle = '#9eacb4';
    ctx.beginPath();
    ctx.moveTo(x + w * 0.24, y + h * 0.16);
    ctx.lineTo(x + w * 0.58, y + 6);
    ctx.lineTo(x + w * 0.44, y + h * 0.44);
    ctx.lineTo(x + w * 0.14, y + h * 0.48);
    ctx.closePath();
    ctx.fill();

    // Outer outline
    ctx.beginPath();
    ctx.moveTo(x + 4, y + h);
    ctx.lineTo(x + 2, y + h * 0.52);
    ctx.lineTo(x + w * 0.24, y + h * 0.14);
    ctx.lineTo(x + w * 0.62, y + 2);
    ctx.lineTo(x + w * 0.9, y + h * 0.26);
    ctx.lineTo(x + w - 2, y + h);
    ctx.closePath();
    ctx.stroke();

    // Vibrant jungle moss patch on top
    ctx.fillStyle = '#48b849';
    ctx.beginPath();
    ctx.ellipse(x + w * 0.48, y + 10, w * 0.22, 8, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (obs.kind === 'log') {
    const { x, y, width: w, height: h } = obs;
    // Shadow
    ctx.fillStyle = 'rgba(12, 26, 16, 0.34)';
    ctx.beginPath();
    ctx.ellipse(x + w * 0.5, WORLD.groundY + 4, w * 0.52, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Horizontal timber cylinder
    const r = h * 0.48;
    ctx.fillStyle = '#8b522a';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.5;
    drawRoundedRect(ctx, x, y + 2, w, h - 2, r);
    ctx.fill();

    // Bark highlight & shadow bands
    ctx.fillStyle = '#ad6c3a';
    drawRoundedRect(ctx, x + 8, y + 6, w - 28, h * 0.28, 6);
    ctx.fill();

    ctx.fillStyle = '#633719';
    drawRoundedRect(ctx, x + 8, y + h * 0.68, w - 20, h * 0.22, 5);
    ctx.fill();

    // Bark groove marks
    ctx.strokeStyle = '#532d14';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(x + 24, y + h * 0.42);
    ctx.lineTo(x + 48, y + h * 0.42);
    ctx.moveTo(x + 18, y + h * 0.64);
    ctx.lineTo(x + 38, y + h * 0.64);
    ctx.stroke();

    // Outline cylinder
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.5;
    drawRoundedRect(ctx, x, y + 2, w, h - 2, r);
    ctx.stroke();

    // Cut log face with spiral wood rings on the right end
    const faceX = x + w - r * 0.85;
    const faceY = y + h * 0.51;
    ctx.fillStyle = '#e7c18c';
    ctx.beginPath();
    ctx.ellipse(faceX, faceY, r * 0.72, r * 0.86, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#b47d47';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(faceX, faceY, r * 0.44, r * 0.54, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(faceX, faceY, r * 0.18, r * 0.24, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Little red-capped jungle mushroom on top of log
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(x + 22, y - 6, 6, 9);
    ctx.fillStyle = '#ef4444';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x + 25, y - 6, 9, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (obs.kind === 'stump') {
    const { x, y, width: w, height: h } = obs;
    ctx.fillStyle = 'rgba(12, 26, 16, 0.34)';
    ctx.beginPath();
    ctx.ellipse(x + w * 0.5, WORLD.groundY + 4, w * 0.58, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Flared tree stump body
    ctx.fillStyle = '#7c4724';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(x - 6, y + h);
    ctx.quadraticCurveTo(x + 8, y + h * 0.7, x + 8, y + 10);
    ctx.lineTo(x + w - 8, y + 10);
    ctx.quadraticCurveTo(x + w - 8, y + h * 0.7, x + w + 6, y + h);
    ctx.closePath();
    ctx.fill();

    // Stump shading & bark lines
    ctx.fillStyle = '#9a5d32';
    ctx.fillRect(x + 14, y + 14, 14, h - 18);

    ctx.strokeStyle = '#4c2912';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.38, y + 22);
    ctx.lineTo(x + w * 0.36, y + h - 8);
    ctx.moveTo(x + w * 0.65, y + 26);
    ctx.lineTo(x + w * 0.68, y + h - 6);
    ctx.stroke();

    // Outer stroke
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(x - 6, y + h);
    ctx.quadraticCurveTo(x + 8, y + h * 0.7, x + 8, y + 10);
    ctx.lineTo(x + w - 8, y + 10);
    ctx.quadraticCurveTo(x + w - 8, y + h * 0.7, x + w + 6, y + h);
    ctx.closePath();
    ctx.stroke();

    // Flat top wood ring ellipse
    ctx.fillStyle = '#e7c18c';
    ctx.beginPath();
    ctx.ellipse(x + w * 0.5, y + 10, w * 0.38, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#b47d47';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(x + w * 0.5, y + 10, w * 0.2, 5, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Sprouting green leaf on side of stump
    ctx.fillStyle = '#4ade80';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(x + w + 4, y + h * 0.45, 11, 6, -0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (obs.kind === 'branch') {
    const { x, y, width: w, height: h } = obs;

    // Hanging overhead vines connecting branch to upper canopy
    ctx.strokeStyle = '#206334';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(x + 22, 0);
    ctx.quadraticCurveTo(x + 14, y * 0.5, x + 26, y + 14);
    ctx.moveTo(x + w - 24, 0);
    ctx.quadraticCurveTo(x + w - 12, y * 0.5, x + w - 26, y + 14);
    ctx.stroke();

    // Upper hanging foliage canopy above the bough
    ctx.fillStyle = '#1b6d38';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x + 26, y + 6, 30, 0, Math.PI * 2);
    ctx.arc(x + w * 0.5, y - 4, 38, 0, Math.PI * 2);
    ctx.arc(x + w - 26, y + 6, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Solid gnarled wooden branch bar (the collision barrier to slide under)
    ctx.fillStyle = '#6f4222';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.5;
    drawRoundedRect(ctx, x, y + 10, w, h - 10, 18);
    ctx.fill();

    // Branch highlight
    ctx.fillStyle = '#995e33';
    drawRoundedRect(ctx, x + 12, y + 15, w - 24, 11, 5);
    ctx.fill();

    drawRoundedRect(ctx, x, y + 10, w, h - 10, 18);
    ctx.stroke();

    // Leafy clusters along branch & fluttering vine tips
    const sway = Math.sin(time * 4 + obs.id) * 3;
    ctx.fillStyle = '#48b849';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.5;
    const leaves = [x + 18, x + w * 0.45, x + w - 22];
    for (const lx of leaves) {
      ctx.beginPath();
      ctx.ellipse(lx + sway * 0.4, y + 10, 18, 10, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Subtle visual chevron cue under branch indicating "slide under" gap
    const cueAlpha = 0.35 + 0.25 * Math.sin(time * 6);
    ctx.strokeStyle = `rgba(253, 224, 71, ${cueAlpha.toFixed(2)})`;
    ctx.lineWidth = 3;
    const midX = x + w * 0.5;
    const cueY = y + h + 16;
    ctx.beginPath();
    ctx.moveTo(midX - 10, cueY);
    ctx.lineTo(midX, cueY + 8);
    ctx.lineTo(midX + 10, cueY);
    ctx.stroke();
  }

  ctx.restore();
}

function drawCoin(ctx: CanvasRenderingContext2D, coin: Coin): void {
  const bob = Math.sin(coin.phase * 0.85) * 4;
  const spinScaleX = Math.max(0.22, Math.abs(Math.cos(coin.phase)));

  ctx.save();
  ctx.translate(coin.x, coin.y + bob);

  if (coin.collected) {
    const t = coin.collectAnim;
    ctx.translate(0, -t * 36);
    ctx.scale(1 + t * 0.5, 1 + t * 0.5);
    ctx.globalAlpha = Math.max(0, 1 - t);
  }

  // Soft warm gold halo
  const halo = ctx.createRadialGradient(0, 0, 4, 0, 0, coin.radius * 1.65);
  halo.addColorStop(0, 'rgba(253, 224, 71, 0.42)');
  halo.addColorStop(1, 'rgba(253, 224, 71, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, coin.radius * 1.65, 0, Math.PI * 2);
  ctx.fill();

  ctx.scale(spinScaleX, 1);

  // Coin rim (depth edge)
  ctx.fillStyle = '#ca8a04';
  ctx.beginPath();
  ctx.arc(2.5, 0, coin.radius, 0, Math.PI * 2);
  ctx.fill();

  // Coin face
  const grad = ctx.createLinearGradient(-coin.radius, -coin.radius, coin.radius, coin.radius);
  grad.addColorStop(0, '#fef08a');
  grad.addColorStop(0.5, '#facc15');
  grad.addColorStop(1, '#d97706');
  ctx.fillStyle = grad;
  ctx.strokeStyle = '#713f12';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(0, 0, coin.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Inner embossed ring
  ctx.strokeStyle = '#fef9c3';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(0, 0, coin.radius * 0.68, 0, Math.PI * 2);
  ctx.stroke();

  // Embossed center diamond
  ctx.fillStyle = '#fffbeb';
  ctx.beginPath();
  ctx.moveTo(0, -6.5);
  ctx.lineTo(4.5, 0);
  ctx.lineTo(0, 6.5);
  ctx.lineTo(-4.5, 0);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

function drawExplorer(ctx: CanvasRenderingContext2D, state: GameState): void {
  const p: PlayerState = state.player;

  // Dynamic ground shadow (only when not falling into a chasm)
  if (!p.fallingInHole) {
    const heightAboveGround = Math.max(0, WORLD.groundY - p.y);
    const shadowScale = Math.max(0.35, 1 - heightAboveGround / 280);
    ctx.fillStyle = `rgba(12, 26, 16, ${(0.34 * shadowScale).toFixed(2)})`;
    ctx.beginPath();
    ctx.ellipse(p.x, WORLD.groundY + 4, (p.isSliding ? 36 : 26) * shadowScale, 7 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.scale(p.squashX, p.squashY);

  if (p.crashed && !p.fallingInHole) {
    ctx.rotate(-0.32);
  }

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (p.isSliding && !p.crashed) {
    drawSlidingExplorer(ctx, state.time);
  } else {
    drawRunningOrJumpingExplorer(ctx, p, state.time);
  }

  ctx.restore();
}

function drawSlidingExplorer(ctx: CanvasRenderingContext2D, time: number): void {
  const flutter = Math.sin(time * 22) * 4;

  // Trailing crimson explorer scarf
  ctx.fillStyle = '#ef4444';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-18, -26);
  ctx.quadraticCurveTo(-42, -32 + flutter, -58, -22 + flutter * 0.7);
  ctx.lineTo(-54, -14 + flutter * 0.5);
  ctx.quadraticCurveTo(-36, -21, -16, -18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Back leg bent
  ctx.strokeStyle = '#3b4f3a';
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(-4, -13);
  ctx.lineTo(16, -10);
  ctx.stroke();

  // Extended front sliding leg + boot
  ctx.strokeStyle = '#4e6b4c';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(-2, -14);
  ctx.lineTo(28, -9);
  ctx.stroke();

  // Boot
  ctx.fillStyle = '#5c3419';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.6;
  drawRoundedRect(ctx, 23, -18, 17, 13, 5);
  ctx.fill();
  ctx.stroke();

  // Backpack tucked behind
  ctx.fillStyle = '#b46927';
  drawRoundedRect(ctx, -34, -26, 18, 17, 6);
  ctx.fill();
  ctx.stroke();

  // Reclined torso (explorer vest)
  ctx.save();
  ctx.translate(-12, -20);
  ctx.rotate(-0.98);
  ctx.fillStyle = '#e8d5a8';
  drawRoundedRect(ctx, -12, -20, 24, 30, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#4a7c44';
  drawRoundedRect(ctx, -10, -18, 20, 24, 6);
  ctx.fill();
  ctx.restore();

  // Head
  const headX = -20;
  const headY = -32;
  ctx.fillStyle = '#f6c499';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.arc(headX, headY, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Focused eye
  ctx.fillStyle = '#18221b';
  ctx.beginPath();
  ctx.arc(headX + 5, headY - 1, 2.5, 0, Math.PI * 2);
  ctx.fill();

  // Tilted safari pith hat
  ctx.save();
  ctx.translate(headX - 2, headY - 8);
  ctx.rotate(-0.35);
  ctx.fillStyle = '#e2be78';
  ctx.beginPath();
  ctx.arc(0, 0, 14, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(-13, -4, 26, 4);
  ctx.fillStyle = '#d4aa5e';
  ctx.beginPath();
  ctx.ellipse(0, 1, 21, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawRunningOrJumpingExplorer(
  ctx: CanvasRenderingContext2D,
  p: PlayerState,
  time: number
): void {
  const isAir = !p.isGrounded;
  const stride = isAir ? (p.vy < 0 ? 0.9 : -0.55) : Math.sin(p.runCycle);
  const bob = isAir ? 0 : Math.abs(Math.cos(p.runCycle)) * 5;
  const lean = isAir ? (p.vy < 0 ? -0.1 : 0.14) : 0.12;
  const scarfWave = Math.sin(time * 16) * 6;

  ctx.save();
  ctx.translate(0, -bob);

  // Flowing red explorer scarf behind shoulders
  ctx.fillStyle = '#ef4444';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-6, -58);
  ctx.quadraticCurveTo(-28, -62 + scarfWave, -44, -50 + scarfWave * 0.8);
  ctx.lineTo(-39, -41 + scarfWave * 0.6);
  ctx.quadraticCurveTo(-24, -50, -4, -49);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Back arm
  const backArmAngle = -stride * 0.85;
  ctx.save();
  ctx.translate(-2, -55);
  ctx.rotate(backArmAngle);
  ctx.strokeStyle = '#d9b98b';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 20);
  ctx.stroke();
  ctx.fillStyle = '#f6c499';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(0, 22, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Back leg
  const backLegAngle = -stride * 0.78;
  drawLeg(ctx, -2, -31, backLegAngle, '#374c35', '#4c2a14');

  // Adventure backpack
  ctx.save();
  ctx.rotate(lean);
  ctx.fillStyle = '#b96d29';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.8;
  drawRoundedRect(ctx, -26, -64, 18, 28, 7);
  ctx.fill();
  ctx.stroke();
  // Rolled bedroll on top of backpack
  ctx.fillStyle = '#fbbf24';
  drawRoundedRect(ctx, -25, -71, 16, 9, 4);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Torso (cream safari shirt + olive vest)
  ctx.save();
  ctx.rotate(lean);
  ctx.fillStyle = '#f3e5bf';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, -13, -63, 26, 35, 9);
  ctx.fill();
  ctx.stroke();

  // Explorer vest & belt
  ctx.fillStyle = '#3f7d41';
  drawRoundedRect(ctx, -11, -61, 22, 26, 6);
  ctx.fill();
  ctx.fillStyle = '#5c3419';
  ctx.fillRect(-13, -36, 26, 6);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(1, -36, 7, 6);
  ctx.restore();

  // Front leg
  const frontLegAngle = stride * 0.85;
  drawLeg(ctx, 2, -31, frontLegAngle, '#4e6f4a', '#6b3c1d');

  // Front arm
  const frontArmAngle = stride * 0.85;
  ctx.save();
  ctx.translate(4, -55);
  ctx.rotate(frontArmAngle);
  ctx.strokeStyle = '#f3e5bf';
  ctx.lineWidth = 9.5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(2, 20);
  ctx.stroke();
  ctx.fillStyle = '#f6c499';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(2, 22, 5.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Head
  const headX = 5;
  const headY = -74;
  ctx.fillStyle = '#f6c499';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(headX, headY, 14.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Hair tuft
  ctx.fillStyle = '#4a2b17';
  ctx.beginPath();
  ctx.arc(headX - 8, headY - 3, 6, 0, Math.PI * 2);
  ctx.fill();

  // Face expression
  if (p.crashed) {
    // Dizzy X eyes
    ctx.strokeStyle = '#18221b';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(headX + 3, headY - 5);
    ctx.lineTo(headX + 9, headY + 1);
    ctx.moveTo(headX + 9, headY - 5);
    ctx.lineTo(headX + 3, headY + 1);
    ctx.stroke();

    // Open shocked mouth
    ctx.fillStyle = '#991b1b';
    ctx.beginPath();
    ctx.arc(headX + 6, headY + 6, 3.5, 0, Math.PI * 2);
    ctx.fill();

    // Spinning dizzy stars above hat
    for (let i = 0; i < 3; i++) {
      const a = time * 8 + (i * Math.PI * 2) / 3;
      const sx = headX + Math.cos(a) * 18;
      const sy = headY - 26 + Math.sin(a) * 5;
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(sx, sy, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Bright cartoon eye + smile
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(headX + 6.5, headY - 2, 3.5, 4.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#142018';
    ctx.beginPath();
    ctx.arc(headX + 7.6, headY - 2, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(headX + 8.3, headY - 3, 0.9, 0, Math.PI * 2);
    ctx.fill();

    // Cheek blush & grin
    ctx.fillStyle = 'rgba(244, 114, 102, 0.35)';
    ctx.beginPath();
    ctx.arc(headX + 4, headY + 3, 3.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#5c2d16';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(headX + 6, headY + 3.5, 4.2, 0.15, Math.PI * 0.72);
    ctx.stroke();
  }

  // Safari pith helmet / explorer hat
  ctx.save();
  ctx.translate(headX - 1, headY - 10);
  ctx.rotate(isAir ? -0.14 : -0.05);
  ctx.fillStyle = '#e8c47a';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.arc(0, 0, 15, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Red hat band
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(-14, -4, 28, 4.5);

  // Brim
  ctx.fillStyle = '#d6ae5f';
  ctx.beginPath();
  ctx.ellipse(1, 1, 22, 5.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

function drawLeg(
  ctx: CanvasRenderingContext2D,
  hipX: number,
  hipY: number,
  angle: number,
  pantColor: string,
  bootColor: string
): void {
  ctx.save();
  ctx.translate(hipX, hipY);
  ctx.rotate(angle);

  // Upper & lower leg
  ctx.strokeStyle = pantColor;
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 22);
  ctx.stroke();

  // Boot
  ctx.fillStyle = bootColor;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.6;
  drawRoundedRect(ctx, -5, 19, 17, 11, 4.5);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

function drawParticles(ctx: CanvasRenderingContext2D, particles: Particle[]): void {
  for (const pt of particles) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, pt.alpha));
    ctx.translate(pt.x, pt.y);
    ctx.rotate(pt.rotation);

    if (pt.shape === 'ring') {
      const progress = pt.life / pt.maxLife;
      ctx.strokeStyle = pt.color;
      ctx.lineWidth = 3.5 * (1 - progress);
      ctx.beginPath();
      ctx.arc(0, 0, pt.size + progress * 28, 0, Math.PI * 2);
      ctx.stroke();
    } else if (pt.shape === 'spark') {
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.moveTo(0, -pt.size);
      ctx.lineTo(pt.size * 0.55, 0);
      ctx.lineTo(0, pt.size);
      ctx.lineTo(-pt.size * 0.55, 0);
      ctx.closePath();
      ctx.fill();
    } else if (pt.shape === 'leaf') {
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, pt.size, pt.size * 0.45, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(0, 0, pt.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

function drawPopups(ctx: CanvasRenderingContext2D, state: GameState): void {
  for (const pop of state.popups) {
    const t = pop.life / pop.maxLife;
    const alpha = t < 0.7 ? 1 : 1 - (t - 0.7) / 0.3;
    ctx.save();
    ctx.globalAlpha = Math.max(0, alpha);
    ctx.translate(pop.x, pop.y);
    const s = pop.scale * (0.95 + Math.sin(Math.min(t * 4, Math.PI)) * 0.14);
    ctx.scale(s, s);
    ctx.font = '700 26px "Fredoka", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#102418';
    ctx.strokeText(pop.text, 0, 0);
    ctx.fillStyle = pop.color;
    ctx.fillText(pop.text, 0, 0);
    ctx.restore();
  }
}

export function renderGame(ctx: CanvasRenderingContext2D, state: GameState): void {
  ctx.save();

  // Camera screen shake on collision
  if (state.shakeTime > 0) {
    const intensity = state.shakeMagnitude * (state.shakeTime / 0.34);
    const sx = (Math.random() - 0.5) * 2 * intensity;
    const sy = (Math.random() - 0.5) * 2 * intensity;
    ctx.translate(sx, sy);
  }

  drawSkyAndSun(ctx, state.time);
  drawClouds(ctx, state);
  drawBirds(ctx, state);
  drawMountains(ctx, state.scrollFar);
  drawMidgroundJungle(ctx, state.scrollMid);
  drawForegroundTreesAndBushes(ctx, state.scrollNear, state.time);
  drawFireflies(ctx, state);
  drawGroundAndHoles(ctx, state);

  // Draw obstacles behind/around player (ground obstacles first, hanging branches on top)
  for (const obs of state.obstacles) {
    if (obs.kind !== 'branch') {
      drawObstacle(ctx, obs, state.time);
    }
  }

  // Draw spinning coins
  for (const coin of state.coins) {
    drawCoin(ctx, coin);
  }

  // Draw explorer
  drawExplorer(ctx, state);

  // Draw overhead hanging branches in foreground layer
  for (const obs of state.obstacles) {
    if (obs.kind === 'branch') {
      drawObstacle(ctx, obs, state.time);
    }
  }

  // Particles & floating score popups
  drawParticles(ctx, state.particles);
  drawPopups(ctx, state);

  // Subtle warm vignette framing
  const vig = ctx.createRadialGradient(
    WORLD.width * 0.5,
    WORLD.height * 0.5,
    WORLD.width * 0.36,
    WORLD.width * 0.5,
    WORLD.height * 0.5,
    WORLD.width * 0.72
  );
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(6, 22, 13, 0.24)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, WORLD.width, WORLD.height);

  ctx.restore();
}
