// Painting Lantern Lake: dusk sky, moon path, pine hills, the dock and
// angler, a see-through water column where fish shadows cruise, the bent
// rod and taut line, splashes, and every panel (HUD, catch card, shop,
// collection log, day-end summary). Big type throughout: the screenshots
// are read shrunk, so nothing important is set small.

import { RARITY_COLORS, RARITY_NAMES, topBiteOdds } from './fish-species.js';
import { BAITS, FISHING_SPOTS, LANTERN_TIERS, REEL_TIERS, ROD_TIERS } from './spots-weather-gear.js';
import { tensionZone } from './cast-bite-fight.js';
import { RIVAL_NAME, RIVAL_PURSE, isDuskRush, orderSpeciesIcon } from './orders-rival-events.js';

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const SURFACE_Y = 336;

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function panel(ctx, x, y, w, h, fill) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;
  roundRect(ctx, x, y, w, h, 18);
  ctx.fillStyle = fill || 'rgba(16,26,46,0.92)';
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = 'rgba(255,209,102,0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

export function bigText(ctx, text, x, y, size, color, align, weight) {
  ctx.save();
  ctx.font = `${weight || 800} ${size}px "Trebuchet MS", "Segoe UI", system-ui, sans-serif`;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(8,14,28,0.65)';
  ctx.fillText(text, x + 2, y + 2);
  ctx.fillStyle = color || '#ffffff';
  ctx.fillText(text, x, y);
  ctx.restore();
}

function gradient(ctx, y0, y1, stops) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}

export function drawSkyAndHills(ctx, state, t) {
  const spot = state.spot;
  const night = Math.min(1, Math.max(0, (state.hour - 18.4) / 3.2));
  ctx.fillStyle = gradient(ctx, 0, SURFACE_Y, [[0, spot.skyTop], [0.72, spot.skyLow], [1, '#f7c98b']]);
  ctx.fillRect(0, 0, VIEW_W, SURFACE_Y + 2);
  // stars fade in as the evening deepens
  ctx.save();
  for (let i = 0; i < 90; i++) {
    const sx = (i * 173) % VIEW_W;
    const sy = (i * 97) % 210;
    ctx.globalAlpha = night * (0.35 + 0.65 * Math.abs(Math.sin(t * 0.7 + i)));
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(sx, sy, 2.4, 2.4);
  }
  ctx.restore();
  // moon with halo, low over the far shore
  const moonX = 1052, moonY = 108;
  const halo = ctx.createRadialGradient(moonX, moonY, 10, moonX, moonY, 130);
  halo.addColorStop(0, 'rgba(255,240,200,0.55)');
  halo.addColorStop(1, 'rgba(255,240,200,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(moonX - 140, moonY - 140, 280, 280);
  ctx.fillStyle = '#fdf3d0';
  ctx.beginPath(); ctx.arc(moonX, moonY, 38, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(230,205,150,0.7)';
  ctx.beginPath(); ctx.arc(moonX - 12, moonY - 8, 8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(moonX + 14, moonY + 14, 6, 0, Math.PI * 2); ctx.fill();
  // two pine ridges
  drawRidge(ctx, 252, spot.hill, 0.55, 7);
  drawRidge(ctx, 296, shade(spot.hill, -28), 0.9, 13);
  if (state.weather.id === 'rain') drawRain(ctx, t);
  if (state.weather.id === 'mist') drawMist(ctx, t);
}

function drawRidge(ctx, baseY, color, alpha, seedStep) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, SURFACE_Y);
  for (let x = 0; x <= VIEW_W; x += 64) {
    const peak = baseY - 26 - 34 * Math.abs(Math.sin(x * 0.011 + seedStep));
    ctx.lineTo(x + 32, peak);
    ctx.lineTo(x + 64, baseY);
  }
  ctx.lineTo(VIEW_W, SURFACE_Y);
  ctx.closePath();
  ctx.fill();
  // pine silhouettes along the ridge
  ctx.fillStyle = shade(color, -18);
  for (let x = 18; x < VIEW_W; x += 46) {
    const h = 34 + 26 * Math.abs(Math.sin(x * seedStep));
    const y = baseY + 6 - 12 * Math.abs(Math.sin(x * 0.011 + seedStep));
    ctx.beginPath();
    ctx.moveTo(x, y - h);
    ctx.lineTo(x - 11, y);
    ctx.lineTo(x + 11, y);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawRain(ctx, t) {
  ctx.save();
  ctx.strokeStyle = 'rgba(200,225,255,0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 110; i++) {
    const x = (i * 137 + t * 260) % (VIEW_W + 60) - 30;
    const y = (i * 89 + t * 620) % SURFACE_Y;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 6, y + 18); ctx.stroke();
  }
  ctx.restore();
}

function drawMist(ctx, t) {
  ctx.save();
  for (let i = 0; i < 6; i++) {
    const x = ((i * 300 + t * 22) % (VIEW_W + 400)) - 200;
    const g = ctx.createRadialGradient(x, 300 + i * 14, 10, x, 300 + i * 14, 240);
    g.addColorStop(0, 'rgba(230,240,245,0.30)');
    g.addColorStop(1, 'rgba(230,240,245,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - 250, 210 + i * 14, 500, 170);
  }
  ctx.restore();
}

export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, (n >> 16) + amt));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amt));
  const b = Math.max(0, Math.min(255, (n & 255) + amt));
  return `rgb(${r},${g},${b})`;
}

export function drawWaterColumn(ctx, state, t) {
  const spot = state.spot;
  ctx.fillStyle = gradient(ctx, SURFACE_Y, VIEW_H, [[0, spot.waterTop], [0.45, shade(spot.waterDeep, 22)], [1, spot.waterDeep]]);
  ctx.fillRect(0, SURFACE_Y, VIEW_W, VIEW_H - SURFACE_Y);
  // moon glitter path
  ctx.save();
  for (let i = 0; i < 46; i++) {
    const y = SURFACE_Y + 8 + i * 8;
    const w = 26 + i * 3.4;
    const x = 1052 + Math.sin(t * 1.6 + i * 1.7) * (10 + i * 0.8);
    ctx.globalAlpha = 0.30 - i * 0.005;
    ctx.fillStyle = '#ffe9b0';
    roundRect(ctx, x - w / 2, y, w, 3.4, 2);
    ctx.fill();
  }
  ctx.restore();
  // lantern glow ring on the surface: cast inside it for rare-fish odds
  const glow = state.glowRing;
  if (glow) {
    ctx.save();
    const g = ctx.createRadialGradient(glow.x, SURFACE_Y + 26, 8, glow.x, SURFACE_Y + 26, glow.r);
    g.addColorStop(0, 'rgba(255,190,90,0.42)');
    g.addColorStop(0.75, 'rgba(255,160,70,0.16)');
    g.addColorStop(1, 'rgba(255,160,70,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(glow.x, SURFACE_Y + 26, glow.r, glow.r * 0.34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,205,110,0.85)';
    ctx.lineWidth = 3;
    ctx.setLineDash([12, 9]);
    ctx.beginPath();
    ctx.ellipse(glow.x, SURFACE_Y + 26, glow.r, glow.r * 0.34, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    bigText(ctx, 'LANTERN GLOW · RARE FISH +', glow.x, SURFACE_Y + 62, 17, '#ffd166', 'center');
    ctx.restore();
  }
  // god rays + lakebed
  ctx.save();
  ctx.globalAlpha = 0.10;
  ctx.fillStyle = '#cfeaff';
  for (let i = 0; i < 5; i++) {
    const x = 430 + i * 190 + Math.sin(t * 0.4 + i) * 16;
    ctx.beginPath();
    ctx.moveTo(x, SURFACE_Y);
    ctx.lineTo(x + 60, SURFACE_Y);
    ctx.lineTo(x + 150, VIEW_H);
    ctx.lineTo(x + 40, VIEW_H);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  ctx.fillStyle = 'rgba(10,24,38,0.55)';
  ctx.beginPath();
  ctx.moveTo(0, VIEW_H);
  for (let x = 0; x <= VIEW_W; x += 80) ctx.lineTo(x, 688 - 20 * Math.abs(Math.sin(x * 0.01 + 2)));
  ctx.lineTo(VIEW_W, VIEW_H);
  ctx.closePath();
  ctx.fill();
  drawLakePlants(ctx, state, t);
  // surface wave line
  ctx.save();
  ctx.strokeStyle = 'rgba(230,248,255,0.9)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let x = 0; x <= VIEW_W; x += 16) {
    const y = SURFACE_Y + Math.sin(x * 0.03 + t * 2.2) * 3;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.restore();
}

function drawLakePlants(ctx, state, t) {
  ctx.save();
  const reedSpot = state.spot.id === 'reeds';
  for (let i = 0; i < (reedSpot ? 26 : 13); i++) {
    const x = 360 + ((i * 173) % 880);
    const h = 90 + ((i * 57) % 130);
    const sway = Math.sin(t * 1.1 + i * 1.3) * 10;
    ctx.strokeStyle = i % 3 ? 'rgba(52,140,110,0.75)' : 'rgba(90,170,120,0.8)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x, 700);
    ctx.quadraticCurveTo(x + sway * 0.4, 700 - h * 0.6, x + sway, 700 - h);
    ctx.stroke();
  }
  if (state.spot.id === 'falls') {
    ctx.fillStyle = 'rgba(240,250,255,0.75)';
    for (let i = 0; i < 26; i++) {
      const x = 1120 + ((i * 41) % 130);
      const y = SURFACE_Y + ((i * 67 + t * 190) % 150);
      ctx.beginPath(); ctx.arc(x, y, 4 + (i % 4) * 2.4, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
}

// One fish, painted from its species body plan. size = body length in px.
export function drawFish(ctx, species, x, y, size, dir, t, opts) {
  const o = opts || {};
  const wiggle = Math.sin(t * (o.wiggleSpeed || 6) + (o.phase || 0)) * 0.16;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.rotate(wiggle * 0.5 + (o.tilt || 0));
  if (o.shadow) ctx.globalAlpha = o.alpha == null ? 0.55 : o.alpha;
  const L = size;
  const depthRatio = { deep: 0.52, round: 0.62, slim: 0.34, long: 0.30, eel: 0.20 }[species.shape] || 0.4;
  const H = L * depthRatio;
  const body = o.shadow ? '#12283e' : species.body;
  const belly = o.shadow ? '#1a3a56' : species.belly;
  const fin = o.shadow ? '#0d1f31' : species.fin;
  // tail
  ctx.fillStyle = fin;
  ctx.beginPath();
  ctx.moveTo(-L * 0.42, 0);
  ctx.lineTo(-L * 0.62, -H * 0.48 + wiggle * L * 0.18);
  ctx.lineTo(-L * 0.60, 0);
  ctx.lineTo(-L * 0.62, H * 0.48 + wiggle * L * 0.18);
  ctx.closePath();
  ctx.fill();
  // body
  const g = ctx.createLinearGradient(0, -H / 2, 0, H / 2);
  g.addColorStop(0, body);
  g.addColorStop(0.62, body);
  g.addColorStop(1, belly);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(L * 0.52, 0);
  ctx.quadraticCurveTo(L * 0.18, -H * 0.58, -L * 0.30, -H * 0.34);
  ctx.quadraticCurveTo(-L * 0.5, 0, -L * 0.30, H * 0.34);
  ctx.quadraticCurveTo(L * 0.18, H * 0.58, L * 0.52, 0);
  ctx.fill();
  if (!o.shadow) {
    ctx.strokeStyle = 'rgba(8,20,34,0.55)';
    ctx.lineWidth = Math.max(2, L * 0.018);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = Math.max(1.6, L * 0.014);
    ctx.beginPath();
    ctx.moveTo(L * 0.4, -H * 0.18);
    ctx.quadraticCurveTo(L * 0.05, -H * 0.5, -L * 0.3, -H * 0.3);
    ctx.stroke();
  }
  // dorsal + pectoral fins
  ctx.fillStyle = fin;
  ctx.beginPath();
  ctx.moveTo(-L * 0.05, -H * 0.42);
  ctx.quadraticCurveTo(L * 0.08, -H * 0.95, L * 0.24, -H * 0.40);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(L * 0.16, H * 0.22);
  ctx.quadraticCurveTo(L * 0.02, H * 0.72, -L * 0.12, H * 0.30);
  ctx.closePath(); ctx.fill();
  if (!o.shadow) drawFishPattern(ctx, species, L, H, t);
  // eye + gill
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(L * 0.34, -H * 0.12, Math.max(3, L * 0.045), 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#10202e';
  ctx.beginPath(); ctx.arc(L * 0.355, -H * 0.12, Math.max(1.8, L * 0.026), 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(10,24,38,0.4)';
  ctx.lineWidth = Math.max(2, L * 0.02);
  ctx.beginPath();
  ctx.arc(L * 0.24, 0, H * 0.34, -1.1, 1.1);
  ctx.stroke();
  if (species.pattern === 'whiskers' && !o.shadow) {
    ctx.strokeStyle = '#d8d2e8';
    ctx.lineWidth = 2.4;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(L * 0.5, H * 0.08 * s);
      ctx.quadraticCurveTo(L * 0.72, H * 0.3 * s, L * 0.66, H * 0.62 * s);
      ctx.stroke();
    }
  }
  if (species.pattern === 'lantern') {
    const lx = L * 0.62, ly = -H * 0.85;
    ctx.strokeStyle = fin;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(L * 0.2, -H * 0.45);
    ctx.quadraticCurveTo(L * 0.55, -H * 1.05, lx, ly);
    ctx.stroke();
    const glowG = ctx.createRadialGradient(lx, ly, 2, lx, ly, L * 0.3);
    glowG.addColorStop(0, 'rgba(255,230,150,0.95)');
    glowG.addColorStop(1, 'rgba(255,200,80,0)');
    ctx.fillStyle = glowG;
    ctx.beginPath(); ctx.arc(lx, ly, L * 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffe9a0';
    ctx.beginPath(); ctx.arc(lx, ly, Math.max(4, L * 0.05), 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawFishPattern(ctx, species, L, H, t) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(L * 0.52, 0);
  ctx.quadraticCurveTo(L * 0.18, -H * 0.58, -L * 0.30, -H * 0.34);
  ctx.quadraticCurveTo(-L * 0.5, 0, -L * 0.30, H * 0.34);
  ctx.quadraticCurveTo(L * 0.18, H * 0.58, L * 0.52, 0);
  ctx.clip();
  if (species.pattern === 'bars') {
    ctx.fillStyle = 'rgba(90,40,18,0.55)';
    for (let i = 0; i < 5; i++) ctx.fillRect(-L * 0.32 + i * L * 0.16, -H * 0.6, L * 0.07, H * 1.2);
  } else if (species.pattern === 'spots') {
    ctx.fillStyle = 'rgba(20,40,30,0.5)';
    for (let i = 0; i < 16; i++) {
      const x = -L * 0.4 + ((i * 53) % 80) / 100 * L;
      const y = -H * 0.35 + ((i * 37) % 70) / 100 * H;
      ctx.beginPath(); ctx.arc(x, y, L * 0.035, 0, Math.PI * 2); ctx.fill();
    }
  } else if (species.pattern === 'rainbow' || species.pattern === 'stripe') {
    const cols = species.pattern === 'rainbow' ? ['#e2543e', '#f0b429', '#5db9e8'] : ['#5db9e8'];
    cols.forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.globalAlpha = 0.65;
      ctx.fillRect(-L * 0.5, -H * 0.16 + i * H * 0.16, L, H * 0.13);
    });
    ctx.globalAlpha = 1;
  } else if (species.pattern === 'aurora') {
    const cols = ['#3aa88e', '#5db9e8', '#c792ea'];
    cols.forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.globalAlpha = 0.75;
      ctx.beginPath();
      ctx.ellipse(-L * 0.12 + i * L * 0.16, -H * 0.12 + i * H * 0.12, L * 0.2, H * 0.24, 0.5, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
  } else if (species.pattern === 'koi') {
    ctx.fillStyle = '#e2543e';
    for (const [x, y, r] of [[-0.2, -0.18, 0.16], [0.12, 0.1, 0.2], [0.34, -0.2, 0.12]]) {
      ctx.beginPath(); ctx.ellipse(L * x, H * y, L * r, H * r * 0.9, 0.4, 0, Math.PI * 2); ctx.fill();
    }
  } else if (species.pattern === 'scales' || species.pattern === 'plates') {
    ctx.strokeStyle = species.pattern === 'plates' ? 'rgba(30,42,54,0.65)' : 'rgba(146,102,20,0.55)';
    ctx.lineWidth = 2.4;
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 7; col++) {
        ctx.beginPath();
        ctx.arc(-L * 0.36 + col * L * 0.13 + (row % 2) * L * 0.06, -H * 0.3 + row * H * 0.2, L * 0.075, 0.2, Math.PI - 0.2);
        ctx.stroke();
      }
    }
  } else if (species.pattern === 'glow') {
    ctx.fillStyle = `rgba(170,255,240,${0.55 + 0.35 * Math.sin(t * 3)})`;
    for (let i = 0; i < 8; i++) {
      ctx.beginPath();
      ctx.arc(-L * 0.38 + i * L * 0.11, Math.sin(i * 1.4) * H * 0.14, L * 0.028, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

export function drawDockAndAngler(ctx, state, t) {
  // dock planks + posts
  ctx.save();
  ctx.fillStyle = '#5a4030';
  ctx.fillRect(0, SURFACE_Y + 6, 330, 16);
  ctx.fillStyle = '#6e4f38';
  for (let x = 6; x < 330; x += 44) ctx.fillRect(x, SURFACE_Y + 6, 38, 16);
  ctx.fillStyle = '#46301f';
  for (const x of [36, 150, 292]) ctx.fillRect(x, SURFACE_Y + 20, 18, 120);
  // lantern post + hanging lanterns (the glow source)
  ctx.fillStyle = '#3c2a1c';
  ctx.fillRect(308, 168, 9, SURFACE_Y - 162);
  ctx.fillRect(262, 168, 96, 8);
  drawLantern(ctx, 344, 206, 30, t);
  drawLantern(ctx, 300, 196, 22, t + 1.4);
  // string of small lanterns to the left post
  ctx.strokeStyle = 'rgba(30,20,14,0.8)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(20, 150);
  ctx.quadraticCurveTo(170, 196, 312, 168);
  ctx.stroke();
  for (let i = 0; i < 6; i++) {
    const u = (i + 0.5) / 6;
    const x = (1 - u) * (1 - u) * 20 + 2 * (1 - u) * u * 170 + u * u * 312;
    const y = (1 - u) * (1 - u) * 150 + 2 * (1 - u) * u * 196 + u * u * 168;
    drawLantern(ctx, x, y + 18, 15, t + i);
  }
  ctx.fillRect(14, 146, 8, SURFACE_Y - 140);
  // tackle box + bucket of the day's catch
  ctx.fillStyle = '#b5452f';
  roundRect(ctx, 52, SURFACE_Y - 26, 62, 32, 6); ctx.fill();
  ctx.fillStyle = '#8c3423';
  ctx.fillRect(52, SURFACE_Y - 26, 62, 9);
  ctx.fillStyle = '#7d8a96';
  ctx.beginPath();
  ctx.moveTo(238, SURFACE_Y - 34);
  ctx.lineTo(286, SURFACE_Y - 34);
  ctx.lineTo(278, SURFACE_Y + 6);
  ctx.lineTo(246, SURFACE_Y + 6);
  ctx.closePath(); ctx.fill();
  if (state.caughtToday > 0) {
    drawFish(ctx, state.lastSpecies || state.ambient[0].species, 262, SURFACE_Y - 38, 58, 1, t, { tilt: -0.5 });
  }
  ctx.restore();
  drawAngler(ctx, state, t);
}

function drawLantern(ctx, x, y, size, t) {
  ctx.save();
  const flicker = 0.9 + 0.1 * Math.sin(t * 7 + x);
  const g = ctx.createRadialGradient(x, y, 2, x, y, size * 3.2);
  g.addColorStop(0, `rgba(255,196,96,${0.5 * flicker})`);
  g.addColorStop(1, 'rgba(255,170,70,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, size * 3.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffb347';
  ctx.beginPath();
  ctx.ellipse(x, y, size * 0.62, size * 0.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(160,80,20,0.8)';
  ctx.lineWidth = 2;
  for (const f of [-0.4, 0, 0.4]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.abs(f) * size + 2, size * 0.8, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#7c3f16';
  ctx.fillRect(x - size * 0.3, y - size * 0.92, size * 0.6, 6);
  ctx.fillRect(x - size * 0.3, y + size * 0.8, size * 0.6, 6);
  ctx.restore();
}

export function rodTipPosition(state) {
  const bend = state.rodBend || 0;
  return { x: 384 - bend * 62, y: 178 + bend * 88 };
}

function drawAngler(ctx, state, t) {
  const baseX = 196, baseY = SURFACE_Y + 4;
  const lean = state.phase === 'fight' ? 0.16 : state.phase === 'charging' ? -0.12 : 0.03;
  ctx.save();
  ctx.translate(baseX, baseY);
  ctx.rotate(lean * 0.4);
  // legs + boots
  ctx.strokeStyle = '#33415e';
  ctx.lineWidth = 17;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -86); ctx.lineTo(-16, -6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(4, -86); ctx.lineTo(26, -6); ctx.stroke();
  ctx.fillStyle = '#22262e';
  ctx.fillRect(-34, -12, 34, 12);
  ctx.fillRect(14, -12, 36, 12);
  // coat body
  const coat = ctx.createLinearGradient(0, -190, 0, -80);
  coat.addColorStop(0, '#e8a33d');
  coat.addColorStop(1, '#c46a24');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-30, -82);
  ctx.quadraticCurveTo(-38, -160, -14, -186);
  ctx.quadraticCurveTo(16, -198, 30, -178);
  ctx.quadraticCurveTo(38, -130, 30, -82);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8c4a1c';
  ctx.fillRect(-30, -104, 62, 10);
  // scarf
  ctx.fillStyle = '#b5452f';
  roundRect(ctx, -16, -196, 40, 16, 7); ctx.fill();
  ctx.fillRect(8, -186, 14, 40 + Math.sin(t * 2.4) * 4);
  // head + hat
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath(); ctx.arc(6, -216, 24, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5a4030';
  ctx.beginPath(); ctx.ellipse(6, -234, 42, 10, -0.06, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-22, -234);
  ctx.quadraticCurveTo(6, -272, 34, -234);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(-22, -240, 56, 7);
  // eye + smile (reads at cover size)
  ctx.fillStyle = '#26303c';
  ctx.beginPath(); ctx.arc(18, -216, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#26303c';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(16, -206, 8, 0.15, 1.5); ctx.stroke();
  // arms to the rod grip
  const grip = { x: 62, y: -128 };
  ctx.strokeStyle = '#d98a30';
  ctx.lineWidth = 15;
  ctx.beginPath(); ctx.moveTo(18, -168); ctx.quadraticCurveTo(48, -150, grip.x, grip.y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(10, -156); ctx.quadraticCurveTo(34, -128, grip.x - 16, grip.y + 12); ctx.stroke();
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath(); ctx.arc(grip.x, grip.y, 10, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // the rod itself, bent by tension / cast charge
  const tip = rodTipPosition(state);
  const gripAbs = { x: baseX + 62, y: baseY - 128 };
  ctx.save();
  ctx.strokeStyle = '#4a3220';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(gripAbs.x - 34, gripAbs.y + 22);
  ctx.quadraticCurveTo(gripAbs.x + 66, gripAbs.y - 62, tip.x, tip.y);
  ctx.stroke();
  ctx.strokeStyle = '#7c5a36';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(gripAbs.x + 20, gripAbs.y - 26);
  ctx.quadraticCurveTo(gripAbs.x + 84, gripAbs.y - 66, tip.x, tip.y);
  ctx.stroke();
  // reel
  ctx.fillStyle = '#c9a24b';
  ctx.beginPath(); ctx.arc(gripAbs.x + 6, gripAbs.y + 16, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7c5a16';
  ctx.beginPath(); ctx.arc(gripAbs.x + 6, gripAbs.y + 16, 6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  return tip;
}

export function drawLineAndBobber(ctx, state, t) {
  const tip = rodTipPosition(state);
  ctx.save();
  if (state.phase === 'aim' || state.phase === 'charging') {
    // dotted cast arc preview + landing marker
    const land = state.aimLanding;
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 3.4;
    ctx.setLineDash([3, 13]);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + land.x) / 2, Math.min(tip.y, SURFACE_Y) - 150 - state.castPower * 90, land.x, SURFACE_Y);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(land.x, SURFACE_Y + 4, 34 + Math.sin(t * 5) * 5, 11, 0, 0, Math.PI * 2);
    ctx.stroke();
    bigText(ctx, 'LAND HERE', land.x, SURFACE_Y - 26, 19, '#ffd166', 'center');
  }
  if (state.lure) {
    const lure = state.lure;
    const taut = state.phase === 'fight';
    ctx.strokeStyle = taut ? 'rgba(255,255,255,0.98)' : 'rgba(235,245,255,0.8)';
    ctx.lineWidth = taut ? 3.2 : 2.2;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    if (taut) ctx.lineTo(lure.x, lure.y);
    else ctx.quadraticCurveTo((tip.x + lure.x) / 2, Math.max(tip.y, lure.y) + 46, lure.x, lure.y);
    ctx.stroke();
    if (state.phase === 'wait' || state.phase === 'bite') {
      const dip = state.phase === 'bite' ? 13 : Math.sin(t * 3.2) * 3 + (state.nibblePulse || 0) * 7;
      // ripple rings
      ctx.strokeStyle = 'rgba(220,245,255,0.75)';
      ctx.lineWidth = 2.6;
      for (let i = 0; i < 3; i++) {
        const r = 16 + ((t * 26 + i * 15) % 44);
        ctx.globalAlpha = 0.8 - r / 70;
        ctx.beginPath();
        ctx.ellipse(lure.x, SURFACE_Y + 5, r, r * 0.3, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      // bobber
      ctx.fillStyle = '#e2543e';
      ctx.beginPath(); ctx.arc(lure.x, SURFACE_Y - 4 + dip, 13, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(lure.x, SURFACE_Y - 4 + dip, 13, 0, Math.PI); ctx.fill();
      ctx.fillStyle = '#26303c';
      ctx.fillRect(lure.x - 2, SURFACE_Y - 30 + dip, 4, 16);
      ctx.fillStyle = '#ffd166';
      ctx.beginPath(); ctx.arc(lure.x, SURFACE_Y - 32 + dip, 5, 0, Math.PI * 2); ctx.fill();
      if (state.phase === 'bite') {
        bigText(ctx, 'BITE! HOOK NOW!', Math.min(lure.x, 810), SURFACE_Y - 84, 38, '#ffd166', 'center');
        ctx.strokeStyle = '#ffd166';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.ellipse(lure.x, SURFACE_Y + 4, 58, 18, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else if (state.nibblePulse > 0.4) {
        bigText(ctx, 'nibble…', lure.x, SURFACE_Y - 58, 26, '#ffffff', 'center');
      }
    }
  }
  ctx.restore();
}

export function drawAmbientFish(ctx, state, t) {
  for (const fish of state.ambient) {
    const x = fish.x + Math.sin(t * fish.speed + fish.phase) * 60;
    const y = SURFACE_Y + 46 + fish.depth * 250 + Math.sin(t * 0.9 + fish.phase) * 12;
    const dir = Math.cos(t * fish.speed + fish.phase) >= 0 ? 1 : -1;
    drawFish(ctx, fish.species, x, y, fish.size, dir, t, { shadow: !fish.revealed, alpha: fish.revealed ? 0.92 : 0.5, phase: fish.phase });
  }
  // the fish approaching the bobber while waiting
  if (state.approach && (state.phase === 'wait' || state.phase === 'bite')) {
    const a = state.approach;
    drawFish(ctx, a.species, a.x, a.y, a.size, a.x < state.lure.x ? 1 : -1, t, { alpha: 0.95, wiggleSpeed: 8 });
    if (state.phase === 'wait') {
      bigText(ctx, 'a shadow approaches…', a.x, a.y - 56, 21, 'rgba(255,255,255,0.92)', 'center');
    }
  }
  // the hooked fish, leaping when it surges near the surface
  if (state.phase === 'fight' && state.fight) {
    const f = state.fight;
    const fx = 330 + f.distance * 8.6;
    const leap = state.fishLeap || 0;
    const fy = SURFACE_Y + 96 + f.species.depth * 96 - leap * 262;
    drawFish(ctx, f.species, fx, fy, 150 + f.kg * 9, -1, t, { wiggleSpeed: 13, tilt: -leap * 0.5 });
    if (leap > 0.25) drawSplash(ctx, fx, SURFACE_Y + 6, 1.8, t);
    if (f.telegraph > 0) {
      panel(ctx, fx - 252, Math.max(186, fy - 138), 504, 52, 'rgba(90,26,18,0.92)');
      bigText(ctx, '⚠ IT WILL SURGE — EASE OFF!', fx, Math.max(212, fy - 112), 30, '#ffd166', 'center');
    } else if (f.surging > 0) {
      panel(ctx, fx - 150, Math.max(186, fy - 138), 300, 52, 'rgba(90,26,18,0.92)');
      bigText(ctx, '💥 SURGING!', fx, Math.max(212, fy - 112), 34, '#ff9d5c', 'center');
    }
    state.fightFishPos = { x: fx, y: fy };
    state.lure = { x: fx - 62, y: fy - 6 };
  }
}

export function drawSplash(ctx, x, y, scale, t) {
  ctx.save();
  ctx.fillStyle = 'rgba(235,250,255,0.92)';
  for (let i = 0; i < 22; i++) {
    const ang = -Math.PI * (0.12 + (i % 11) / 14);
    const dist = (26 + (i * 29) % 58) * scale;
    const px = x + Math.cos(ang) * dist;
    const py = y + Math.sin(ang) * dist * 0.72 + ((i * 17) % 12);
    ctx.beginPath();
    ctx.arc(px, py, (2.6 + (i % 4)) * scale, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(220,245,255,0.8)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(x, y + 4, 62 * scale, 16 * scale, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

export function drawParticles(ctx, state) {
  ctx.save();
  for (const p of state.particles) {
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  for (const f of state.floaters) {
    bigText(ctx, f.text, f.x, f.y, f.size, f.color, 'center');
  }
}

export function formatClock(hour) {
  const h = Math.floor(hour);
  const m = Math.floor((hour - h) * 60);
  return `${h}:${String(m).padStart(2, '0')}`;
}

export function drawHud(ctx, state) {
  // top bar: day, clock, weather, coins, quota, caught, combo
  panel(ctx, 14, 12, 1252, 64, 'rgba(13,22,40,0.88)');
  bigText(ctx, '🏮 LANTERN TIDE', 34, 44, 30, '#ffd166', 'left');
  bigText(ctx, `Day ${state.day}`, 330, 44, 27, '#ffffff', 'left');
  bigText(ctx, `🕐 ${formatClock(state.hour)}`, 448, 44, 27, '#ffffff', 'left');
  bigText(ctx, `${state.weather.icon} ${state.weather.name}`, 592, 44, 24, '#bfe3ff', 'left');
  bigText(ctx, `🪙 ${state.coins}`, 856, 44, 30, '#ffd166', 'left');
  bigText(ctx, `🐟 ${state.caughtToday} caught`, 982, 44, 24, '#ffffff', 'left');
  if (state.combo > 1) bigText(ctx, `🔥×${state.combo}`, 1216, 44, 26, '#ff9d5c', 'center');
  // quota progress + rival race under the top bar
  const quotaPct = Math.min(1, state.earnedToday / state.quota);
  panel(ctx, 330, 84, 400, 46, 'rgba(13,22,40,0.85)');
  bigText(ctx, `${quotaPct >= 1 ? '✅' : '🎯'} Day goal ${state.earnedToday}/${state.quota} 🪙`, 346, 107, 22, quotaPct >= 1 ? '#7fd08a' : '#ffffff', 'left');
  roundRect(ctx, 596, 96, 118, 20, 10);
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fill();
  if (quotaPct > 0) {
    roundRect(ctx, 596, 96, 118 * quotaPct, 20, 10);
    ctx.fillStyle = quotaPct >= 1 ? '#7fd08a' : '#ffd166';
    ctx.fill();
  }
  const rivalAhead = state.rivalCoins > state.earnedToday;
  panel(ctx, 740, 84, 268, 46, rivalAhead ? 'rgba(90,40,24,0.88)' : 'rgba(20,58,44,0.88)');
  bigText(ctx, `⚔ ${RIVAL_NAME.split(' ')[0]} ${state.rivalCoins} 🪙 ${rivalAhead ? '· ahead!' : '· you lead!'}`, 874, 107, 21, '#ffffff', 'center');
  if (isDuskRush(state.hour)) {
    panel(ctx, 452, 136, 356, 44, 'rgba(122,62,16,0.92)');
    bigText(ctx, '🌇 DUSK RUSH · rare fish ×2 · prices +25%', 630, 158, 20, '#ffd166', 'center');
  }
  drawMarketOrdersPanel(ctx, state);
  // spot + bait + gear strip, bottom-left above the prompt
  panel(ctx, 14, 556, 312, 58, 'rgba(13,22,40,0.85)');
  const bait = BAITS[state.baitIndex];
  bigText(ctx, `📍 ${state.spot.name} · ${bait.icon} ${bait.name}`, 28, 578, 19, '#ffffff', 'left');
  bigText(ctx, `🎣 ${ROD_TIERS[state.rodIndex].name} · ${REEL_TIERS[state.reelIndex].name}`, 28, 602, 17, '#bfe3ff', 'left');
  drawCatchLogPanel(ctx, state);
  if (state.phase !== 'fight') drawPromptBar(ctx, state);
  if (state.phase === 'fight' && state.fight) drawFightMeters(ctx, state);
  if (state.phase === 'charging') drawPowerMeter(ctx, state);
  if (state.phase === 'aim' || state.phase === 'wait' || state.phase === 'charging') drawBiteOdds(ctx, state);
}

export function drawMarketOrdersPanel(ctx, state) {
  panel(ctx, 14, 392, 312, 152, 'rgba(13,22,40,0.85)');
  bigText(ctx, '🧾 MARKET ORDERS', 170, 416, 22, '#ffd166', 'center');
  (state.orders || []).forEach((order, i) => {
    const y = 452 + i * 32;
    const iconFish = orderSpeciesIcon(order);
    if (iconFish) drawFish(ctx, iconFish, 48, y, 46, 1, 0, {});
    else bigText(ctx, order.kind === 'trophy' ? '🏆' : order.kind === 'perfect' ? '⭐' : '💎', 48, y, 22, '#ffffff', 'center');
    bigText(ctx, `${order.done ? '✅' : ''}${order.label}`, 82, y, 18, order.done ? '#7fd08a' : '#ffffff', 'left');
    bigText(ctx, `${order.got}/${order.need} · +${order.bonus}🪙`, 312, y, 17, '#ffd166', 'right');
  });
}

function drawCatchLogPanel(ctx, state) {
  panel(ctx, 1018, 84, 248, 230, 'rgba(13,22,40,0.82)');
  bigText(ctx, '📖 CATCH LOG', 1142, 108, 23, '#ffd166', 'center');
  if (state.log.length === 0) {
    bigText(ctx, 'No fish yet —', 1142, 152, 20, '#cfe3ef', 'center');
    bigText(ctx, 'cast into the glow!', 1142, 182, 20, '#cfe3ef', 'center');
  }
  state.log.slice(0, 3).forEach((entry, i) => {
    const y = 150 + i * 46;
    drawFish(ctx, entry.species, 1058, y, 52, 1, 0, {});
    bigText(ctx, `${entry.species.name}`, 1096, y - 8, 17, RARITY_COLORS[entry.species.rarity], 'left');
    bigText(ctx, `${entry.kg.toFixed(2)} kg · ${entry.price} 🪙`, 1096, y + 12, 16, '#ffffff', 'left');
  });
  bigText(ctx, `Species ${state.speciesSeen.size}/18 · 5 spots · 4 baits`, 1142, 292, 16, '#bfe3ff', 'center');
}

function drawBiteOdds(ctx, state) {
  const cast = {
    spotId: state.spot.id,
    baitId: BAITS[state.baitIndex].id,
    hour: state.hour,
    weatherId: state.weather.id,
    inGlowRing: state.aimInGlow,
    depthMatch: state.aimDepthMatch,
    duskRush: isDuskRush(state.hour),
  };
  const odds = topBiteOdds(cast, 3);
  const top = isDuskRush(state.hour) ? 188 : 140;
  panel(ctx, 430, top, 404, 158, 'rgba(13,22,40,0.82)');
  bigText(ctx, '🎯 BITE ODDS HERE', 632, top + 26, 24, '#ffd166', 'center');
  odds.forEach((row, i) => {
    const y = top + 62 + i * 30;
    drawFish(ctx, row.species, 478, y, 56, 1, 0, {});
    bigText(ctx, row.species.name, 516, y, 22, RARITY_COLORS[row.species.rarity], 'left');
    bigText(ctx, `${row.pct}%`, 812, y, 24, '#ffffff', 'right');
  });
}

function drawPowerMeter(ctx, state) {
  panel(ctx, 380, 446, 520, 104, 'rgba(13,22,40,0.92)');
  bigText(ctx, state.aimInGlow ? '🏮 CAST INTO THE GLOW!' : '🎣 CAST POWER', 640, 476, 34, state.aimInGlow ? '#ffd166' : '#ffffff', 'center');
  roundRect(ctx, 420, 500, 440, 30, 15);
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fill();
  const p = state.castPower;
  roundRect(ctx, 420, 500, 440 * p, 30, 15);
  ctx.fillStyle = p > 0.85 ? '#ff6b6b' : p > 0.55 ? '#ffd166' : '#7fd08a';
  ctx.fill();
}

export function drawFightMeters(ctx, state) {
  const f = state.fight;
  panel(ctx, 336, 526, 754, 140, 'rgba(13,22,40,0.92)');
  bigText(ctx, `🎣 ${f.species.name} · ${f.kg.toFixed(2)} kg${f.trophy ? ' 🏆' : ''}`, 362, 550, 30, RARITY_COLORS[f.species.rarity], 'left');
  bigText(ctx, `${Math.max(0, Math.round(f.distance))} m out`, 1064, 550, 27, '#ffffff', 'right');
  // tension meter with painted zones: slack / soft / sweet / danger
  const x = 362, y = 572, w = 702, h = 30;
  const zones = [[0, 0.14, '#5db9e8', 'SLACK'], [0.14, 0.42, '#7fd08a', 'SOFT'], [0.42, 0.78, '#ffd166', 'SWEET SPOT'], [0.78, 1, '#ff6b6b', 'SNAP!']];
  for (const [a, b, color, label] of zones) {
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.85;
    ctx.fillRect(x + w * a, y, w * (b - a), h);
    ctx.globalAlpha = 1;
    bigText(ctx, label, x + w * (a + b) / 2, y + h / 2 + 1, 16, '#14213a', 'center');
  }
  const needleX = x + w * Math.min(1, f.tension / 100);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(needleX, y - 12);
  ctx.lineTo(needleX - 11, y - 30);
  ctx.lineTo(needleX + 11, y - 30);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(needleX - 3, y - 6, 6, h + 12);
  bigText(ctx, 'LINE TENSION', x, y + h + 22, 19, '#ffffff', 'left');
  const zone = tensionZone(f.tension);
  const hint = zone === 'danger' ? '⚠ RELEASE! Line about to snap' : zone === 'slack' ? '⚠ Reel! Slack line lets it escape' : zone === 'sweet' ? 'Perfect pressure — keep it here' : 'Hold SPACE / mouse to reel · release to ease';
  bigText(ctx, hint, x + w, y + h + 22, 20, zone === 'danger' || zone === 'slack' ? '#ff9d5c' : '#bfe3ff', 'right');
  // fish stamina
  const sx = 362, sy = 648;
  bigText(ctx, 'FISH STAMINA', sx, sy + 2, 16, '#bfe3ff', 'left');
  roundRect(ctx, sx + 150, sy - 8, 300, 16, 8);
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fill();
  roundRect(ctx, sx + 150, sy - 8, 300 * Math.max(0, f.stamina / f.maxStamina), 16, 8);
  ctx.fillStyle = '#5db9e8';
  ctx.fill();
  bigText(ctx, `${Math.round(Math.max(0, f.stamina / f.maxStamina) * 100)}%${f.stamina <= 0 ? ' · TIRED — reel it in!' : ''}`, sx + 466, sy + 2, 18, f.stamina <= 0 ? '#7fd08a' : '#bfe3ff', 'left');
}

function drawPromptBar(ctx, state) {
  panel(ctx, 330, 670, 760, 40, 'rgba(13,22,40,0.85)');
  bigText(ctx, state.prompt, 710, 691, 22, '#ffffff', 'center');
}

export function drawTitleScreen(ctx, state, t) {
  ctx.fillStyle = 'rgba(10,16,34,0.45)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panel(ctx, 290, 92, 700, 520, 'rgba(14,24,46,0.94)');
  bigText(ctx, '🏮 LANTERN TIDE 🏮', 640, 158, 62, '#ffd166', 'center');
  bigText(ctx, 'Fish the dusk. Read the surge. Mind the line.', 640, 208, 27, '#bfe3ff', 'center');
  const lines = [
    '🖱 Move to aim · HOLD + release to cast into the lantern glow',
    '🎣 Wait for the shadow… nibbles telegraph, then BITE! Click fast',
    '💪 HOLD to reel, RELEASE when it surges — tension snaps, slack escapes',
    '🪙 Sell catches, fill market orders, out-fish Mako the rival',
    '🌦 18 species · 5 spots · 4 baits · weather & depth bend the odds',
    `🎯 Beat the day goal (${state.quota} 🪙) before 22:00 — Dusk Rush at 20:00!`,
  ];
  lines.forEach((line, i) => bigText(ctx, line, 640, 268 + i * 44, 24, '#ffffff', 'center'));
  const pulse = 1 + Math.sin(t * 4) * 0.04;
  ctx.save();
  ctx.translate(640, 556);
  ctx.scale(pulse, pulse);
  roundRect(ctx, -220, -30, 440, 60, 30);
  ctx.fillStyle = '#e8873a';
  ctx.fill();
  bigText(ctx, '▶  CLICK OR PRESS SPACE TO FISH', 0, 2, 27, '#ffffff', 'center');
  ctx.restore();
}

export function drawCatchCard(ctx, state, t) {
  const c = state.lastCatch;
  if (!c) return;
  ctx.fillStyle = 'rgba(10,16,34,0.42)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panel(ctx, 320, 104, 640, 502, 'rgba(14,24,46,0.96)');
  bigText(ctx, c.trophy ? '🏆 TROPHY CATCH!' : '🎉 CAUGHT!', 640, 152, 52, '#ffd166', 'center');
  // burst rays behind the fish
  ctx.save();
  ctx.translate(640, 300);
  ctx.rotate(t * 0.25);
  ctx.fillStyle = 'rgba(255,209,102,0.16)';
  for (let i = 0; i < 12; i++) {
    ctx.rotate(Math.PI / 6);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(230, -26);
    ctx.lineTo(230, 26);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  drawFish(ctx, c.species, 640, 292, 420, 1, t, { wiggleSpeed: 5 });
  bigText(ctx, c.species.name, 640, 404, 48, RARITY_COLORS[c.species.rarity], 'center');
  bigText(ctx, `${'★'.repeat(c.species.rarity + 1)} ${RARITY_NAMES[c.species.rarity]} · ${c.kg.toFixed(2)} kg · ${c.cm} cm`, 640, 446, 29, '#ffffff', 'center');
  const extras = [
    c.perfect ? '⭐ PERFECT HOOK' : null,
    c.orderBonus ? `🧾 ORDER +${c.orderBonus} 🪙` : null,
    c.duskRush ? '🌇 DUSK RUSH +25%' : null,
    state.combo > 1 ? `🔥 combo ×${state.combo}` : null,
  ].filter(Boolean).join(' · ');
  if (extras) bigText(ctx, extras, 640, 484, 24, '#7fd08a', 'center');
  bigText(ctx, `SOLD +${c.price} 🪙`, 640, 530, 44, '#ffd166', 'center');
  bigText(ctx, 'Click / SPACE to cast again', 640, 576, 22, '#ffffff', 'center');
}

export function drawShopPanel(ctx, state) {
  ctx.fillStyle = 'rgba(10,16,34,0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panel(ctx, 190, 70, 900, 580, 'rgba(14,24,46,0.97)');
  bigText(ctx, '🛖 DOCKSIDE SHOP', 640, 116, 44, '#ffd166', 'center');
  bigText(ctx, `You have ${state.coins} 🪙 · earned today ${state.earnedToday} 🪙 · goal ${state.quota} 🪙`, 640, 156, 25, '#ffffff', 'center');
  const rows = [
    { key: '1', label: 'Rod', tiers: ROD_TIERS, index: state.rodIndex, note: 'casts farther · line holds more tension' },
    { key: '2', label: 'Reel', tiers: REEL_TIERS, index: state.reelIndex, note: 'eases tension faster · drains fish stamina' },
    { key: '3', label: 'Lantern', tiers: LANTERN_TIERS, index: state.lanternIndex, note: 'bigger glow ring · rarer fish gather' },
  ];
  rows.forEach((row, i) => {
    const y = 216 + i * 96;
    const next = row.index + 1 < row.tiers.length ? row.tiers[row.index + 1] : null;
    panel(ctx, 240, y - 38, 800, 82, 'rgba(24,38,66,0.95)');
    bigText(ctx, `[${row.key}] ${row.label}: ${row.tiers[row.index].name}`, 268, y - 12, 27, '#ffffff', 'left');
    bigText(ctx, row.note, 268, y + 18, 20, '#bfe3ff', 'left');
    if (next) {
      const afford = state.coins >= next.price;
      bigText(ctx, `→ ${next.name} · ${next.price} 🪙`, 1012, y, 26, afford ? '#7fd08a' : '#ff9d5c', 'right');
    } else {
      bigText(ctx, 'MAX ✓', 1012, y, 26, '#ffd166', 'right');
    }
  });
  bigText(ctx, '5 spots — unlock with Q / E once you can afford them:', 640, 522, 23, '#ffffff', 'center');
  FISHING_SPOTS.forEach((spot, i) => {
    const owned = state.unlockedSpots.includes(spot.id);
    bigText(ctx, `${owned ? '✓' : '🔒'} ${spot.name}${owned ? '' : ` ${spot.unlockCoins}🪙`}`, 292 + i * 174, 556, 17, owned ? '#7fd08a' : '#cfe3ef', 'center');
  });
  bigText(ctx, 'Press 1 / 2 / 3 to buy · B or ESC to close', 640, 610, 23, '#ffd166', 'center');
}

export function drawLogPanel(ctx, state) {
  ctx.fillStyle = 'rgba(10,16,34,0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panel(ctx, 150, 60, 980, 600, 'rgba(14,24,46,0.97)');
  bigText(ctx, `📖 COLLECTION LOG — ${state.speciesSeen.size}/18 species`, 640, 108, 40, '#ffd166', 'center');
  bigText(ctx, `Lifetime: ${state.lifetimeCaught} fish · best ${state.bestCatch ? `${state.bestCatch.species.name} ${state.bestCatch.kg.toFixed(2)} kg` : '—'}`, 640, 148, 24, '#ffffff', 'center');
  state.allSpecies.forEach((species, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const x = 196 + col * 320;
    const y = 202 + row * 68;
    const seen = state.speciesSeen.has(species.id);
    const best = state.bestBySpecies[species.id];
    if (seen) drawFish(ctx, species, x + 44, y, 84, 1, 0, {});
    else drawFish(ctx, species, x + 44, y, 84, 1, 0, { shadow: true, alpha: 0.8 });
    bigText(ctx, seen ? species.name : '??? undiscovered', x + 96, y - 12, 20, seen ? RARITY_COLORS[species.rarity] : '#8fa5b8', 'left');
    bigText(ctx, seen ? `${RARITY_NAMES[species.rarity]} · best ${best.toFixed(2)} kg` : `${RARITY_NAMES[species.rarity]} · keep fishing…`, x + 96, y + 15, 17, '#cfe3ef', 'left');
  });
  bigText(ctx, 'L or ESC to close', 640, 632, 22, '#ffd166', 'center');
}

export function drawDayEndPanel(ctx, state) {
  ctx.fillStyle = 'rgba(8,12,28,0.62)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panel(ctx, 300, 96, 680, 528, 'rgba(14,24,46,0.97)');
  const met = state.earnedToday >= state.quota;
  bigText(ctx, `🌙 DAY ${state.day} — LANTERNS OUT`, 640, 156, 42, '#ffd166', 'center');
  bigText(ctx, met ? '🎉 Day goal beaten!' : 'The lake keeps its secrets tonight…', 640, 204, 28, met ? '#7fd08a' : '#bfe3ff', 'center');
  const stats = [
    ['Fish caught', `${state.caughtToday}`],
    ['Earned today', `${state.earnedToday} 🪙  (goal ${state.quota})`],
    ['Best catch', state.bestToday ? `${state.bestToday.species.name} · ${state.bestToday.kg.toFixed(2)} kg` : '—'],
    ['Perfect hooks', `${state.perfectToday}`],
    ['Market orders filled', `${state.ordersDoneToday} / 3`],
    [`${RIVAL_NAME}`, state.rivalBeaten ? `beaten! +${RIVAL_PURSE} 🪙 purse` : `${state.rivalCoins} 🪙 — he wins tonight`],
    ['Species discovered', `${state.speciesSeen.size} / 18`],
    ['Coins in pocket', `${state.coins} 🪙`],
  ];
  stats.forEach(([label, value], i) => {
    const y = 252 + i * 42;
    bigText(ctx, label, 400, y, 26, '#cfe3ef', 'left');
    bigText(ctx, value, 880, y, 27, '#ffffff', 'right');
  });
  bigText(ctx, '▶ Click / SPACE for tomorrow evening', 640, 592, 26, '#ffd166', 'center');
}

export function drawPausePanel(ctx, state) {
  ctx.fillStyle = 'rgba(8,12,28,0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panel(ctx, 390, 190, 500, 330, 'rgba(14,24,46,0.96)');
  bigText(ctx, '⏸ PAUSED', 640, 248, 46, '#ffd166', 'center');
  const lines = ['Aim: mouse / ←→ · Cast: hold + release', 'Hook: click / SPACE on BITE!', 'Reel: HOLD · ease off on surges', 'Bait 1-4 · Spots Q/E · Shop B · Log L', 'Fill orders · beat Mako · Dusk Rush 20:00'];
  lines.forEach((line, i) => bigText(ctx, line, 640, 308 + i * 38, 23, '#ffffff', 'center'));
}
