// The four things that can ever sit in Wren's inventory, and how each one is drawn in the
// inventory strip. The strip always holds exactly two: the key is left in the drawer lock,
// the lens is fitted to the lamp, and Bram hands over his log in return — so the two slots
// are never empty in any screenshot.

export const ITEMS = {
  brassKey: { name: 'Brass Key', blurb: 'Warm, worn smooth.' },
  flint: { name: 'Flint Striker', blurb: 'One good spark in it.' },
  lens: { name: 'Polished Lens', blurb: 'Ground by Bram himself.' },
  log: { name: 'Keeper\u2019s Log', blurb: 'Fifty years of nights.' },
};

/** Paint one item's icon, centred on (cx, cy), inside a box of `size` pixels. */
export function drawItemIcon(ctx, id, cx, cy, size) {
  const s = size;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineWidth = Math.max(2, s * 0.05);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  if (id === 'brassKey') {
    ctx.strokeStyle = '#d9a441';
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.arc(-s * 0.22, -s * 0.1, s * 0.2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-s * 0.05, -s * 0.02);
    ctx.lineTo(s * 0.38, s * 0.3);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(s * 0.22, s * 0.16);
    ctx.lineTo(s * 0.3, s * 0.34);
    ctx.moveTo(s * 0.32, s * 0.06);
    ctx.lineTo(s * 0.4, s * 0.24);
    ctx.stroke();
  } else if (id === 'flint') {
    ctx.fillStyle = '#8d9299';
    ctx.beginPath();
    ctx.moveTo(-s * 0.32, s * 0.18);
    ctx.lineTo(-s * 0.05, -s * 0.3);
    ctx.lineTo(s * 0.3, -s * 0.05);
    ctx.lineTo(s * 0.05, s * 0.32);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#5d6167';
    ctx.beginPath();
    ctx.moveTo(-s * 0.32, s * 0.18);
    ctx.lineTo(-s * 0.05, -s * 0.3);
    ctx.lineTo(s * 0.3, -s * 0.05);
    ctx.lineTo(s * 0.05, s * 0.32);
    ctx.closePath();
    ctx.stroke();
    ctx.strokeStyle = '#e8b93c';
    ctx.beginPath();
    ctx.moveTo(-s * 0.02, -s * 0.28);
    ctx.lineTo(s * 0.16, -s * 0.02);
    ctx.stroke();
    drawSpark(ctx, s * 0.3, -s * 0.32, s * 0.16);
  } else if (id === 'lens') {
    ctx.strokeStyle = '#d9a441';
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.34, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.26, 0, Math.PI * 2);
    ctx.stroke();
    const g = ctx.createRadialGradient(-s * 0.08, -s * 0.08, s * 0.02, 0, 0, s * 0.26);
    g.addColorStop(0, 'rgba(220, 240, 255, 0.95)');
    g.addColorStop(0.6, 'rgba(159, 196, 216, 0.75)');
    g.addColorStop(1, 'rgba(90, 130, 160, 0.55)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.26, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.beginPath();
    ctx.moveTo(-s * 0.16, -s * 0.1);
    ctx.lineTo(-s * 0.02, -s * 0.2);
    ctx.stroke();
  } else if (id === 'log') {
    ctx.fillStyle = '#7a5a34';
    ctx.strokeStyle = '#4e3520';
    ctx.beginPath();
    ctx.rect(-s * 0.28, -s * 0.34, s * 0.56, s * 0.68);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#d9a441';
    ctx.beginPath();
    ctx.moveTo(-s * 0.28, -s * 0.1);
    ctx.lineTo(s * 0.28, -s * 0.1);
    ctx.moveTo(-s * 0.28, s * 0.08);
    ctx.lineTo(s * 0.28, s * 0.08);
    ctx.stroke();
    ctx.fillStyle = '#f2e8d5';
    ctx.beginPath();
    ctx.rect(s * 0.02, -s * 0.34, s * 0.26, s * 0.68);
    ctx.fill();
    ctx.strokeStyle = '#8d8271';
    ctx.beginPath();
    ctx.moveTo(s * 0.08, -s * 0.22);
    ctx.lineTo(s * 0.22, -s * 0.22);
    ctx.moveTo(s * 0.08, -s * 0.08);
    ctx.lineTo(s * 0.22, -s * 0.08);
    ctx.moveTo(s * 0.08, s * 0.06);
    ctx.lineTo(s * 0.22, s * 0.06);
    ctx.stroke();
  }
  ctx.restore();
}

/** A four-point sparkle, for the flint striker. */
function drawSpark(ctx, x, y, r) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.quadraticCurveTo(r * 0.18, -r * 0.18, r, 0);
  ctx.quadraticCurveTo(r * 0.18, r * 0.18, 0, r);
  ctx.quadraticCurveTo(-r * 0.18, r * 0.18, -r, 0);
  ctx.quadraticCurveTo(-r * 0.18, -r * 0.18, 0, -r);
  ctx.fill();
  ctx.restore();
}
