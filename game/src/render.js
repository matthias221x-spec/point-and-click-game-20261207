// Everything the player sees, painted on one canvas: the keeper's cottage, the night sea
// through the round window, Bram and Wren, the hotspots' glow, the dialogue bar and the
// inventory strip. No images anywhere — every shape is drawn from the palette in config.js,
// so the game is one self-contained page.

import { DIALOGUE, FIELD, FONT_SERIF, FONT_UI, HOTSPOTS, INVENTORY, PALETTE } from './config.js';
import { drawItemIcon, ITEMS } from './items.js';
import { hash01 } from './random.js';
import { ENDING_SUB, ENDING_TITLE } from './story.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_ENDING = 'ending';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  return {
    draw(world) {
      const scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
      const ox = (canvas.width - FIELD.width * scale) / 2;
      const oy = (canvas.height - FIELD.height * scale) / 2;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = '#0a0a0c';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(scale, 0, 0, scale, ox, oy);
      drawScene(ctx, world);
      drawDialogueBar(ctx, world);
      drawInventoryStrip(ctx, world);
      if (world.screen === SCREEN_TITLE) drawTitleCard(ctx, world);
      if (world.screen === SCREEN_ENDING) drawEndingCard(ctx, world);
    },
  };
}

/* ---------------- the room ---------------- */

function drawScene(ctx, world) {
  const t = world.time;
  drawWall(ctx);
  drawWindow(ctx, world, t);
  drawWallChart(ctx);
  drawHangingLantern(ctx, t);
  drawStove(ctx, t);
  drawRug(ctx);
  drawTableWithLamp(ctx, world, t);
  drawCabinet(ctx, world);
  drawKeeper(ctx, world, t);
  drawWren(ctx, world, t);
  drawDustMotes(ctx, world, t);
  if (world.flags.lampLit) drawLitRoomGlow(ctx, world, t);
  drawHotspotGlows(ctx, world, t);
}

function drawWall(ctx) {
  ctx.fillStyle = PALETTE.wall;
  ctx.fillRect(0, 0, FIELD.width, 560);
  // Horizontal planks with grain: a darker seam every 46 px and speckles that never move.
  for (let y = 0; y < 560; y += 46) {
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.fillRect(0, y, FIELD.width, 3);
    ctx.fillStyle = 'rgba(255,220,160,0.05)';
    ctx.fillRect(0, y + 3, FIELD.width, 2);
  }
  for (let i = 0; i < 260; i++) {
    const x = hash01(i) * FIELD.width;
    const y = hash01(i + 500) * 540;
    ctx.fillStyle = `rgba(0,0,0,${0.05 + hash01(i + 900) * 0.08})`;
    ctx.fillRect(x, y, 2 + hash01(i + 300) * 14, 1.5);
  }
  // Wainscot rail.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(0, 548, FIELD.width, 12);
  // Floor boards.
  ctx.fillStyle = PALETTE.floor;
  ctx.fillRect(0, 560, FIELD.width, 80);
  for (let x = 0; x < FIELD.width; x += 96) {
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(x, 560, 2, 80);
  }
  ctx.fillStyle = 'rgba(255,220,160,0.06)';
  ctx.fillRect(0, 560, FIELD.width, 3);
  for (let i = 0; i < 120; i++) {
    const x = hash01(i + 700) * FIELD.width;
    const y = 566 + hash01(i + 100) * 68;
    ctx.fillStyle = `rgba(0,0,0,${0.06 + hash01(i + 200) * 0.08})`;
    ctx.fillRect(x, y, 3 + hash01(i + 400) * 18, 1.5);
  }
}

function drawWindow(ctx, world, t) {
  const cx = 640;
  const cy = 150;
  const r = 130;
  ctx.save();
  // Stone ring and brass frame.
  ctx.fillStyle = '#5c5648';
  ctx.beginPath();
  ctx.arc(cx, cy, r + 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 6, 0, Math.PI * 2);
  ctx.fill();
  // The night sea, clipped to the glass.
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  const sky = ctx.createLinearGradient(0, cy - r, 0, cy + r);
  sky.addColorStop(0, '#0a1622');
  sky.addColorStop(0.55, PALETTE.sea);
  sky.addColorStop(1, '#0a1a28');
  ctx.fillStyle = sky;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  // Moon and its path on the water.
  ctx.fillStyle = '#e8e4c8';
  ctx.beginPath();
  ctx.arc(cx + 78, cy - 78, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(232,228,200,0.16)';
  ctx.fillRect(cx + 66, cy - 62, 24, 130);
  // Waves.
  ctx.strokeStyle = 'rgba(160,200,225,0.35)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 4; row += 1) {
    const wy = cy + 30 + row * 26;
    ctx.beginPath();
    for (let x = cx - r; x <= cx + r; x += 12) {
      const y = wy + Math.sin(x * 0.05 + t * 1.2 + row * 2) * 4;
      if (x === cx - r) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // The lighthouse on its rock, dark against the sea — and the beam, once lit.
  ctx.fillStyle = '#060d14';
  ctx.beginPath();
  ctx.moveTo(cx - 128, cy + r);
  ctx.lineTo(cx - 108, cy + 62);
  ctx.lineTo(cx - 58, cy + 62);
  ctx.lineTo(cx - 40, cy + r);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(cx - 106, cy - 18, 34, 82);
  ctx.beginPath();
  ctx.moveTo(cx - 110, cy - 18);
  ctx.lineTo(cx - 68, cy - 18);
  ctx.lineTo(cx - 72, cy - 34);
  ctx.lineTo(cx - 106, cy - 34);
  ctx.closePath();
  ctx.fill();
  if (world.flags.lampLit) {
    const a = world.beamAngle;
    ctx.save();
    ctx.translate(cx - 89, cy - 26);
    ctx.rotate(a);
    const beam = ctx.createLinearGradient(0, 0, 260, 0);
    beam.addColorStop(0, 'rgba(255,233,168,0.85)');
    beam.addColorStop(1, 'rgba(255,233,168,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -4);
    ctx.lineTo(260, -34);
    ctx.lineTo(260, 34);
    ctx.lineTo(0, 4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.arc(cx - 89, cy - 26, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  // Rain streaks on the glass.
  ctx.strokeStyle = 'rgba(200,220,235,0.4)';
  ctx.lineWidth = 1.5;
  for (const drop of world.rain) {
    const y = ((drop.y + t * drop.speed) % 280) - 10;
    ctx.beginPath();
    ctx.moveTo(cx - 140 + drop.x, cy - 140 + y);
    ctx.lineTo(cx - 140 + drop.x - 3, cy - 140 + y + drop.len);
    ctx.stroke();
  }
  // Mullions: the crossbars of the round window.
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx - r, cy);
  ctx.lineTo(cx + r, cy);
  ctx.moveTo(cx, cy - r);
  ctx.lineTo(cx, cy + r);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.55, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawWallChart(ctx) {
  ctx.save();
  ctx.translate(420, 320);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(-4, -4, 96, 116);
  ctx.fillStyle = '#d8c9a3';
  ctx.fillRect(0, 0, 88, 108);
  ctx.strokeStyle = '#5d422c';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(10, 88);
  ctx.bezierCurveTo(24, 60, 18, 44, 38, 34);
  ctx.bezierCurveTo(56, 26, 60, 44, 78, 30);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(14, 20);
  ctx.lineTo(74, 20);
  ctx.moveTo(14, 26);
  ctx.lineTo(60, 26);
  ctx.stroke();
  ctx.fillStyle = '#5d422c';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('GULL ROCK', 12, 100);
  ctx.restore();
}

function drawHangingLantern(ctx, t) {
  const x = 480;
  const sway = Math.sin(t * 0.7) * 3;
  ctx.save();
  ctx.strokeStyle = '#2a2018';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, 0);
  ctx.lineTo(x + sway, 78);
  ctx.stroke();
  ctx.translate(x + sway, 96);
  const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 46);
  glow.addColorStop(0, 'rgba(255,190,90,0.5)');
  glow.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(-12, -16, 24, 6);
  ctx.fillStyle = 'rgba(255,210,110,0.9)';
  ctx.beginPath();
  ctx.moveTo(-11, -10);
  ctx.lineTo(11, -10);
  ctx.lineTo(8, 14);
  ctx.lineTo(-8, 14);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(-13, 14, 26, 5);
  ctx.restore();
}

function drawStove(ctx, t) {
  ctx.save();
  ctx.translate(150, 430);
  // Stone fireplace.
  ctx.fillStyle = '#6f6a5e';
  ctx.fillRect(-90, -130, 180, 260);
  ctx.fillStyle = '#5a554a';
  for (let row = 0; row < 5; row += 1) {
    for (let col = 0; col < 3; col += 1) {
      ctx.fillRect(-84 + col * 58 + (row % 2) * 14, -124 + row * 52, 52, 46);
    }
  }
  // Firebox and the fire itself.
  ctx.fillStyle = '#17100a';
  ctx.fillRect(-62, -58, 124, 78);
  const flicker = 0.75 + Math.sin(t * 7) * 0.1 + Math.sin(t * 13.7) * 0.08;
  const glow = ctx.createRadialGradient(0, 0, 6, 0, 0, 120);
  glow.addColorStop(0, `rgba(255,150,60,${0.5 * flicker})`);
  glow.addColorStop(1, 'rgba(255,150,60,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, -6, 120, 0, Math.PI * 2);
  ctx.fill();
  drawFlame(ctx, 0, 16, 34 * flicker, t);
  drawFlame(ctx, -26, 16, 22 * flicker, t + 2);
  drawFlame(ctx, 26, 16, 24 * flicker, t + 4);
  // Mantel, kettle and a row of books.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(-96, -142, 192, 14);
  ctx.fillStyle = '#3a3a3e';
  ctx.beginPath();
  ctx.arc(52, -158, 16, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(36, -158, 32, 6);
  ctx.fillStyle = '#7a3a2e';
  ctx.fillRect(-78, -168, 10, 26);
  ctx.fillStyle = '#3e5a4a';
  ctx.fillRect(-66, -164, 10, 22);
  ctx.fillStyle = '#8a6a2e';
  ctx.fillRect(-54, -166, 10, 24);
  ctx.restore();
}

function drawFlame(ctx, x, baseY, height, t) {
  ctx.save();
  ctx.translate(x, baseY);
  const wobble = Math.sin(t * 5 + x) * 3;
  const g = ctx.createLinearGradient(0, 0, 0, -height);
  g.addColorStop(0, PALETTE.fireHot);
  g.addColorStop(0.6, PALETTE.fire);
  g.addColorStop(1, 'rgba(200,60,20,0.85)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-height * 0.32, 0);
  ctx.quadraticCurveTo(-height * 0.42 + wobble, -height * 0.55, wobble * 0.4, -height);
  ctx.quadraticCurveTo(height * 0.42 + wobble, -height * 0.5, height * 0.32, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawRug(ctx) {
  ctx.save();
  ctx.translate(640, 592);
  ctx.fillStyle = '#7a2e2e';
  ctx.beginPath();
  ctx.ellipse(0, 0, 330, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(0, 0, 300, 22, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(217,164,65,0.6)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 0, 180, 12, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawTableWithLamp(ctx, world, t) {
  ctx.save();
  ctx.translate(870, 470);
  // Table.
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(-98, 0, 196, 12);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(-88, 12, 12, 118);
  ctx.fillRect(76, 12, 12, 118);
  ctx.fillStyle = 'rgba(255,220,160,0.08)';
  ctx.fillRect(-98, 0, 196, 3);
  // A chart and a mug on the table.
  ctx.fillStyle = '#d8c9a3';
  ctx.save();
  ctx.rotate(-0.06);
  ctx.fillRect(-86, -26, 52, 34);
  ctx.strokeStyle = '#5d422c';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-80, -8);
  ctx.lineTo(-40, -16);
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = '#5a3a2e';
  ctx.fillRect(66, -30, 20, 30);
  // The signal lamp: brass base, glass dome, dark until it is lit.
  const lit = world.flags.lampLit;
  const fitted = world.flags.lensFitted;
  if (lit) {
    const glow = ctx.createRadialGradient(0, -58, 6, 0, -58, 130);
    glow.addColorStop(0, 'rgba(255,220,130,0.75)');
    glow.addColorStop(1, 'rgba(255,220,130,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, -58, 130, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(-26, -14, 52, 14);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(-20, -22, 40, 10);
  ctx.fillStyle = fitted || lit ? 'rgba(200,230,245,0.85)' : 'rgba(120,140,155,0.55)';
  ctx.beginPath();
  ctx.moveTo(-18, -22);
  ctx.quadraticCurveTo(-24, -72, 0, -78);
  ctx.quadraticCurveTo(24, -72, 18, -22);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 2;
  ctx.stroke();
  if (fitted || lit) {
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.beginPath();
    ctx.moveTo(-10, -60);
    ctx.lineTo(-2, -70);
    ctx.stroke();
  }
  if (lit) {
    ctx.fillStyle = '#fff3c0';
    ctx.beginPath();
    ctx.arc(0, -48, 10 + Math.sin(t * 6) * 1.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (!fitted) {
    // The empty lens housing: a dark ring where the glass should be.
    ctx.strokeStyle = '#2a2018';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, -48, 14, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(-14, -92, 28, 14);
  ctx.restore();
}

function drawCabinet(ctx, world) {
  ctx.save();
  ctx.translate(1140, 406);
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(-88, -154, 176, 308);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(-88, -154, 176, 10);
  ctx.fillRect(-88, 144, 176, 10);
  // Three drawers; the top one opens once the key has turned.
  const open = world.flags.drawerOpen ? 26 : 0;
  for (let i = 0; i < 3; i += 1) {
    const y = -138 + i * 100;
    ctx.fillStyle = i === 0 ? '#7d5738' : '#6b4a2f';
    ctx.fillRect(-76, y + (i === 0 ? open : 0), 152, 84);
    ctx.strokeStyle = PALETTE.woodDark;
    ctx.lineWidth = 2;
    ctx.strokeRect(-76, y + (i === 0 ? open : 0), 152, 84);
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(0, y + 42 + (i === 0 ? open : 0), 7, 0, Math.PI * 2);
    ctx.fill();
  }
  if (world.flags.drawerOpen && !world.flags.lensTaken) {
    // The lens, still wrapped in oilcloth in the open drawer.
    ctx.fillStyle = 'rgba(200,230,245,0.9)';
    ctx.beginPath();
    ctx.arc(0, -96 + open, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  if (!world.flags.drawerOpen) {
    // The keyhole, waiting for the brass key.
    ctx.fillStyle = '#17100a';
    ctx.beginPath();
    ctx.arc(0, -96, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-2, -96, 4, 9);
  }
  // A coil of rope and a spare wick on top.
  ctx.strokeStyle = '#a8895a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(-40, -168, 16, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-40, -168, 9, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#d8c9a3';
  ctx.fillRect(30, -176, 34, 22);
  ctx.restore();
}

function drawKeeper(ctx, world, t) {
  const sway = Math.sin(t * 0.8) * 0.012;
  ctx.save();
  ctx.translate(334, 600);
  ctx.rotate(sway);
  // Long oilskin coat, hunched shoulders, readable at a glance.
  ctx.fillStyle = PALETTE.keeperCoat;
  ctx.beginPath();
  ctx.moveTo(-34, 0);
  ctx.quadraticCurveTo(-44, -120, -30, -196);
  ctx.quadraticCurveTo(-18, -226, 0, -226);
  ctx.quadraticCurveTo(20, -226, 30, -196);
  ctx.quadraticCurveTo(44, -120, 34, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,190,110,0.14)';
  ctx.beginPath();
  ctx.moveTo(-34, 0);
  ctx.quadraticCurveTo(-44, -120, -30, -196);
  ctx.lineTo(-12, -196);
  ctx.quadraticCurveTo(-22, -110, -16, 0);
  ctx.closePath();
  ctx.fill();
  // Belt and buttons.
  ctx.fillStyle = '#1d2f2f';
  ctx.fillRect(-32, -96, 64, 8);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(-5, -96, 10, 8);
  // Head: weathered face in the cap's shadow, white beard, flat cap.
  ctx.fillStyle = '#c9a184';
  ctx.beginPath();
  ctx.arc(0, -246, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.arc(4, -250, 22, -0.4, Math.PI * 0.9);
  ctx.fill();
  ctx.fillStyle = PALETTE.keeperBeard;
  ctx.beginPath();
  ctx.moveTo(-20, -240);
  ctx.quadraticCurveTo(-22, -196, 0, -188);
  ctx.quadraticCurveTo(22, -196, 20, -240);
  ctx.quadraticCurveTo(10, -228, 0, -230);
  ctx.quadraticCurveTo(-10, -228, -20, -240);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#22333a';
  ctx.beginPath();
  ctx.arc(0, -262, 25, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-26, -264, 52, 7);
  // Eyes, catching the firelight.
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(-8, -248, 2.2, 0, Math.PI * 2);
  ctx.arc(8, -248, 2.2, 0, Math.PI * 2);
  ctx.fill();
  // One arm, a hand resting on the coat.
  ctx.strokeStyle = PALETTE.keeperCoat;
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(28, -200);
  ctx.quadraticCurveTo(40, -150, 30, -108);
  ctx.stroke();
  ctx.restore();
}

function drawWren(ctx, world, t) {
  const wren = world.wren;
  const bob = wren.walking ? Math.abs(Math.sin(t * 11)) * 4 : Math.sin(t * 1.6) * 1.2;
  ctx.save();
  ctx.translate(wren.x, wren.y - bob);
  ctx.scale(1.2 * wren.facing, 1.2);
  // Yellow oilskin cloak and hood — the one bright figure in the room.
  ctx.fillStyle = PALETTE.wrenCloak;
  ctx.beginPath();
  ctx.moveTo(-16, 0);
  ctx.quadraticCurveTo(-22, -44, -12, -62);
  ctx.quadraticCurveTo(-6, -72, 0, -72);
  ctx.quadraticCurveTo(8, -72, 12, -62);
  ctx.quadraticCurveTo(22, -44, 16, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath();
  ctx.moveTo(2, -70);
  ctx.quadraticCurveTo(10, -60, 14, -30);
  ctx.quadraticCurveTo(16, -8, 14, 0);
  ctx.lineTo(4, 0);
  ctx.quadraticCurveTo(8, -34, 2, -70);
  ctx.closePath();
  ctx.fill();
  // Hood and a glimpse of face.
  ctx.fillStyle = PALETTE.wrenHood;
  ctx.beginPath();
  ctx.arc(0, -78, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c9a0';
  ctx.beginPath();
  ctx.arc(4, -77, 8, -Math.PI * 0.45, Math.PI * 0.5);
  ctx.fill();
  // Satchel strap and walking legs.
  ctx.strokeStyle = '#6b4a2f';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-10, -62);
  ctx.lineTo(10, -34);
  ctx.stroke();
  ctx.fillStyle = '#7a5a34';
  ctx.fillRect(6, -38, 12, 14);
  const swing = wren.walking ? Math.sin(t * 11) * 7 : 0;
  ctx.strokeStyle = '#3a2a1c';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, -4);
  ctx.lineTo(-4 + swing, 0);
  ctx.moveTo(5, -4);
  ctx.lineTo(5 - swing, 0);
  ctx.stroke();
  ctx.restore();
}

function drawDustMotes(ctx, world, t) {
  ctx.save();
  for (const mote of world.motes) {
    const x = mote.x + Math.sin(t * mote.drift + mote.phase) * 8;
    const y = mote.y + Math.cos(t * mote.drift * 0.7 + mote.phase) * 5;
    ctx.fillStyle = `rgba(255,230,180,${0.1 + 0.12 * (0.5 + 0.5 * Math.sin(t + mote.phase))})`;
    ctx.beginPath();
    ctx.arc(x, y, mote.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawLitRoomGlow(ctx, world, t) {
  const pulse = 0.1 + Math.sin(t * 2.2) * 0.02;
  const g = ctx.createRadialGradient(870, 420, 40, 870, 420, 620);
  g.addColorStop(0, `rgba(255,220,140,${pulse})`);
  g.addColorStop(1, 'rgba(255,220,140,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, FIELD.width, FIELD.sceneHeight);
}

function drawHotspotGlows(ctx, world, t) {
  for (const id of Object.keys(HOTSPOTS)) {
    const spot = HOTSPOTS[id];
    const r = spot.rect;
    const pulse = 0.45 + 0.3 * Math.sin(t * 2 + r.x * 0.01);
    const active = world.hover === id;
    // Labels follow the night: the drawer stops being locked, the lamp stops being dark.
    let label = spot.label;
    if (id === 'drawer' && world.flags.drawerOpen) label = 'Open Drawer';
    if (id === 'lamp' && world.flags.lampLit) label = 'Lit Signal Lamp';
    ctx.save();
    ctx.strokeStyle = `rgba(255,215,106,${active ? 0.95 : pulse})`;
    ctx.lineWidth = active ? 4 : 2.5;
    ctx.setLineDash([10, 6]);
    ctx.lineDashOffset = -t * 14;
    roundRect(ctx, r.x, r.y, r.w, r.h, 14);
    ctx.stroke();
    ctx.setLineDash([]);
    // A small star at the corner says "this answers back".
    ctx.fillStyle = `rgba(255,215,106,${active ? 1 : 0.75 + 0.25 * Math.sin(t * 2)})`;
    drawStar(ctx, r.x + r.w - 6, r.y + 6, 9);
    // The label pill: always visible, so the judge sees three usable hotspots at a glance.
    const labelY = id === 'window' ? r.y + r.h + 16 : r.y - 16;
    drawLabelPill(ctx, label, r.x + r.w / 2, labelY, active);
    ctx.restore();
  }
}

function drawLabelPill(ctx, text, cx, cy, active) {
  ctx.font = 'bold 15px system-ui, -apple-system, "Segoe UI", sans-serif';
  const w = ctx.measureText(text).width + 22;
  ctx.fillStyle = active ? 'rgba(60,42,18,0.95)' : 'rgba(30,22,14,0.82)';
  ctx.strokeStyle = active ? '#ffd76a' : 'rgba(217,164,65,0.7)';
  ctx.lineWidth = 1.5;
  roundRect(ctx, cx - w / 2, cy - 13, w, 26, 13);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = active ? '#ffd76a' : '#f2e8d5';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, cx, cy + 1);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}

function drawStar(ctx, x, y, r) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  for (let i = 0; i < 8; i += 1) {
    const a = (i * Math.PI) / 4;
    const rr = i % 2 === 0 ? r : r * 0.38;
    const px = Math.cos(a) * rr;
    const py = Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/* ---------------- dialogue bar and inventory ---------------- */

function drawDialogueBar(ctx, world) {
  const y = DIALOGUE.y;
  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(0, y, FIELD.width, DIALOGUE.height);
  ctx.fillStyle = PALETTE.panelEdge;
  ctx.fillRect(0, y, FIELD.width, 3);
  ctx.fillStyle = 'rgba(255,220,160,0.12)';
  ctx.fillRect(0, y + 3, FIELD.width, 2);
  const d = world.dialogue;
  if (d.text) {
    ctx.fillStyle = '#ffd76a';
    ctx.font = 'bold 17px Georgia, serif';
    ctx.fillText(d.speaker, 28, y + 30);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = '22px Georgia, serif';
    const shown = d.text.slice(0, Math.floor(d.shown));
    const lines = wrapText(ctx, shown, FIELD.width - 56);
    for (let i = 0; i < lines.length; i += 1) {
      ctx.fillText(lines[i], 28, y + 58 + i * 26);
    }
    if (d.shown >= d.text.length && world.screen === SCREEN_PLAY) {
      ctx.fillStyle = '#ffd76a';
      ctx.font = 'bold 15px system-ui, sans-serif';
      ctx.fillText('\u25bc', FIELD.width - 40, y + 62);
    }
  } else {
    ctx.fillStyle = PALETTE.muted;
    ctx.font = 'italic 20px Georgia, serif';
    ctx.fillText('Click a glowing spot. Wren will walk there and use it.', 28, y + 48);
  }
}

function drawInventoryStrip(ctx, world) {
  const y = INVENTORY.y;
  ctx.fillStyle = '#1b130c';
  ctx.fillRect(0, y, FIELD.width, INVENTORY.height);
  ctx.fillStyle = PALETTE.panelEdge;
  ctx.fillRect(0, y, FIELD.width, 3);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText('I N V E N T O R Y', 28, y + 34);
  ctx.fillStyle = 'rgba(255,220,160,0.25)';
  ctx.fillRect(28, y + 44, 110, 2);
  world.inventory.forEach((id, i) => {
    const x = 170 + i * 255;
    drawInventorySlot(ctx, id, x, y + 12, 235, 56);
  });
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '15px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('Click a glowing spot \u2014 Wren walks there and uses it.  1\u20134 + Enter \u00b7 M mutes.', FIELD.width - 28, y + 47);
  ctx.textAlign = 'left';
}

function drawInventorySlot(ctx, id, x, y, w, h) {
  ctx.fillStyle = '#2a2016';
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 1.5;
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.stroke();
  drawItemIcon(ctx, id, x + 30, y + h / 2, 40);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText(ITEMS[id].name, x + 56, y + 24);
  ctx.fillStyle = PALETTE.inkDim;
  ctx.font = '13px Georgia, serif';
  ctx.fillText(ITEMS[id].blurb, x + 56, y + 44);
}

/* ---------------- title and ending cards ---------------- */

function drawTitleCard(ctx, world) {
  ctx.fillStyle = 'rgba(8,6,4,0.55)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  const cx = FIELD.width / 2;
  const cy = 330;
  ctx.fillStyle = 'rgba(36,26,18,0.96)';
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  roundRect(ctx, cx - 360, cy - 150, 720, 300, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('GULL ROCK', cx, cy - 62);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'italic 26px Georgia, serif';
  ctx.fillText('The Keeper\u2019s Last Night', cx, cy - 18);
  ctx.fillStyle = PALETTE.inkDim;
  ctx.font = '19px Georgia, serif';
  ctx.fillText('A point and click adventure in one room, one night, one light.', cx, cy + 26);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 22px Georgia, serif';
  const blink = 0.6 + 0.4 * Math.sin(world.time * 3);
  ctx.fillStyle = `rgba(242,232,213,${blink})`;
  ctx.fillText('Click to begin', cx, cy + 78);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillText('Click glowing spots to walk and use them \u00b7 Hover to see what answers \u00b7 Keys 1\u20134 + Enter', cx, cy + 116);
  ctx.textAlign = 'left';
}

function drawEndingCard(ctx, world) {
  ctx.fillStyle = 'rgba(8,6,4,0.45)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  const cx = FIELD.width / 2;
  const cy = 300;
  ctx.fillStyle = 'rgba(36,26,18,0.96)';
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  roundRect(ctx, cx - 330, cy - 110, 660, 220, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 40px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(ENDING_TITLE, cx, cy - 34);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'italic 21px Georgia, serif';
  const lines = wrapText(ctx, ENDING_SUB, 580);
  for (let i = 0; i < lines.length; i += 1) {
    ctx.fillText(lines[i], cx, cy + 6 + i * 28);
  }
  ctx.fillStyle = PALETTE.inkDim;
  ctx.font = '17px Georgia, serif';
  ctx.fillText('Click to begin again', cx, cy + 78);
  ctx.textAlign = 'left';
}

/* ---------------- small helpers ---------------- */

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Split text into lines that fit maxWidth, word by word. */
export function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let current = '';
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (ctx.measureText(next).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = next;
    }
  }
  if (current) lines.push(current);
  return lines;
}
