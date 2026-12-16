// Draws the map onto a canvas. Everything is drawn in the flag's colours, and water is always sky.
const SKY = '#b9ddf0';
const LAND = '#ffffff';
const COAST = 'rgba(20,40,74,.42)';
const STATE = '#c6d7e2';
const NAVY = '#14284a';
const RED = '#c4162a';
// Lines that follow the shore outwards, the way engraved charts draw water.
const SHORE_LINES = [[34, 0.16], [20, 0.2], [9, 0.28]];
// Widest first: the banks, the shallows, the water.
const RIVER_STROKES = [[34, '#eaf5fb'], [22, '#d8ecf7'], [13.5, COAST], [11.5, SKY]];
const INLAND_FROM = 110000;
const RIVERS_FROM = 60000;
const RIVERS_FADE = 50000;
const STAR = [0, -10, 2.1, -3.64, 8.66, -5, 4.2, 0, 8.66, 5, 2.1, 3.64, 0, 10, -2.1, 3.64, -8.66, 5, -4.2, 0, -8.66, -5, -2.1, -3.64];

/** Files store each shape as steps from the point before it. */
function toPath(shapes, scale, isClosed) {
  const path = new Path2D();
  shapes.forEach(steps => {
    let [x, y] = [0, 0];
    for (let i = 0; i < steps.length; i += 2) {
      x += steps[i];
      y += steps[i + 1];
      if (i) path.lineTo(x / scale, y / scale); else path.moveTo(x / scale, y / scale);
    }
    if (isClosed) path.closePath();
  });
  return path;
}

export const toChart = data => ({
  land: toPath(data.land, data.q, true),
  lakes: toPath(data.lakes, data.q, true),
  states: toPath(data.states, data.q, false),
  rivers: data.rivers.map(({ name, q, paths }) => ({ name, path: toPath(paths, q, false) })),
});

function drawShore(ctx, path, scale) {
  SHORE_LINES.forEach(([width, alpha]) => {
    ctx.lineWidth = width / scale;
    ctx.strokeStyle = `rgba(255,255,255,${alpha})`;
    ctx.stroke(path);
  });
}

function drawWorld(ctx, chart, scale) {
  ctx.lineJoin = 'round';
  const isInland = scale > INLAND_FROM; // no ocean in view, so don't trace its coast
  if (!isInland) drawShore(ctx, chart.land, scale);
  ctx.fillStyle = LAND;
  ctx.fill(chart.land);
  ctx.lineWidth = 1.2 / scale;
  ctx.strokeStyle = STATE;
  ctx.stroke(chart.states);
  ctx.fillStyle = SKY;
  ctx.fill(chart.lakes);
  ctx.save();
  ctx.clip(chart.lakes);
  drawShore(ctx, chart.lakes, scale);
  ctx.restore();
  ctx.lineWidth = 1.1 / scale;
  ctx.strokeStyle = COAST;
  if (!isInland) ctx.stroke(chart.land);
  ctx.stroke(chart.lakes);
}

/** Rivers only appear once the map is close enough for them to mean something. */
const riverPresence = scale => Math.min(1, Math.max(0, (scale - RIVERS_FROM) / RIVERS_FADE));

function drawRivers(ctx, rivers, scale) {
  const presence = riverPresence(scale);
  if (!presence) return;
  ctx.globalAlpha = presence;
  ctx.lineCap = 'round';
  RIVER_STROKES.forEach(([width, colour]) => {
    ctx.lineWidth = width / scale;
    ctx.strokeStyle = colour;
    rivers.forEach(({ path }) => ctx.stroke(path));
  });
  ctx.globalAlpha = 1;
}

function drawRiverNames(ctx, names, scale, toScreen) {
  const presence = riverPresence(scale);
  if (!presence) return;
  ctx.globalAlpha = presence;
  ctx.font = '500 22px Display, Georgia, serif';
  ctx.textBaseline = 'middle';
  names.forEach(({ name, at, align }) => {
    const [x, y] = toScreen(at);
    ctx.textAlign = align;
    ctx.lineWidth = 6;
    ctx.strokeStyle = LAND;
    ctx.strokeText(name, x, y);
    ctx.fillStyle = NAVY;
    ctx.fillText(name, x, y);
  });
  ctx.textAlign = 'start';
  ctx.globalAlpha = 1;
}

function drawRoute(ctx, legs, toScreen) {
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.strokeStyle = RED;
  legs.forEach(points => {
    ctx.beginPath();
    points.forEach((point, i) => {
      const [x, y] = toScreen(point);
      if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
    });
    ctx.stroke();
  });
}

function drawCities(ctx, cities, toScreen) {
  ctx.font = '600 14px Inter, system-ui, sans-serif';
  ctx.textBaseline = 'middle';
  cities.forEach(({ name, at, isPassed }) => {
    const [x, y] = toScreen(at);
    ctx.beginPath();
    ctx.arc(x, y, 5, 0, Math.PI * 2);
    ctx.fillStyle = isPassed ? RED : LAND;
    ctx.strokeStyle = isPassed ? RED : NAVY;
    ctx.lineWidth = 2;
    ctx.fill();
    ctx.stroke();
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(255,255,255,.9)';
    ctx.strokeText(name, x + 18, y);
    ctx.fillStyle = NAVY;
    ctx.fillText(name, x + 18, y);
  });
}

function drawStar(ctx, [x, y], size, turn) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(turn);
  ctx.scale(size, size);
  ctx.beginPath();
  for (let i = 0; i < STAR.length; i += 2) ctx.lineTo(STAR[i], STAR[i + 1]);
  ctx.closePath();
  ctx.lineWidth = 3;
  ctx.strokeStyle = LAND;
  ctx.stroke();
  ctx.fillStyle = RED;
  ctx.fill();
  ctx.restore();
}

/** `view` is [x, y, widthInMapUnits]; `anchor` is where on screen that centre should sit. */
export function draw(ctx, chart, { size, dpr, view, anchor, legs, cities, star, riverNames }) {
  const [cx, cy, across] = view;
  const scale = size.width / across;
  const [ax, ay] = [anchor[0] * size.width, anchor[1] * size.height];
  const toScreen = ([x, y]) => [ax + (x - cx) * scale, ay + (y - cy) * scale];
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = SKY;
  ctx.fillRect(0, 0, size.width, size.height);
  ctx.setTransform(dpr * scale, 0, 0, dpr * scale, dpr * (ax - cx * scale), dpr * (ay - cy * scale));
  drawWorld(ctx, chart, scale);
  drawRivers(ctx, chart.rivers, scale);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  drawRiverNames(ctx, riverNames, scale, toScreen);
  drawRoute(ctx, legs, toScreen);
  drawCities(ctx, cities, toScreen);
  drawStar(ctx, toScreen(star.at), star.size, star.turn);
}
