import {geometryLoss, geometryPoint, methods, strengths} from './model.mjs';

const ink = '#253e36';
const green = '#17685c';
const orange = '#a04b26';
const slate = '#465a69';

function clear(canvas) {
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.font = '14px system-ui, sans-serif';
  ctx.lineWidth = 1;
  ctx.setLineDash([]);
  return ctx;
}

function line(ctx, x1, y1, x2, y2, color) {
  ctx.strokeStyle = color;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function dot(ctx, x, y, color, open = false) {
  ctx.beginPath();
  ctx.arc(x, y, 4.5, 0, 2 * Math.PI);
  ctx.fillStyle = open ? '#fffefb' : color;
  ctx.strokeStyle = color;
  ctx.fill();
  ctx.stroke();
}

export function weightChart(canvas, baseline, current) {
  const ctx = clear(canvas);
  const left = 48, right = canvas.width - 13, top = 19, bottom = canvas.height - 36;
  const max = Math.max(1, Math.ceil(Math.max(...baseline.map(Math.abs), ...current.map(Math.abs))));
  const py = value => bottom - (value + max) * (bottom - top) / (2 * max);
  const width = (right - left) / current.length;
  ctx.fillStyle = ink;
  ctx.textAlign = 'right';
  for (const tick of [-max, 0, max]) {
    line(ctx, left, py(tick), right, py(tick), tick === 0 ? '#61766d' : '#d5e0d7');
    ctx.fillText(tick, left - 8, py(tick) + 5);
  }
  current.forEach((value, index) => {
    const x = left + (index + .5) * width;
    const y = py(value);
    ctx.fillStyle = index < 2 ? green : orange;
    if (value === 0) ctx.fillRect(x - 4, y - 2, 8, 4);
    else ctx.fillRect(x - width / 4, Math.min(y, py(0)), width / 2, Math.abs(y - py(0)));
    dot(ctx, x, py(baseline[index]), slate, true);
    ctx.fillStyle = ink;
    ctx.textAlign = 'center';
    ctx.fillText(index + 1, x, bottom + 19);
  });
  ctx.fillText('Sensor', (left + right) / 2, canvas.height - 3);
}

function contour(ctx, target, optimum, px, py) {
  ctx.beginPath();
  for (let i = 0; i <= 160; i++) {
    const angle = 2 * Math.PI * i / 160;
    const dx = Math.cos(angle), dy = Math.sin(angle);
    let low = 0, high = 14;
    for (let step = 0; step < 24; step++) {
      const middle = (low + high) / 2;
      const loss = geometryLoss([optimum[0] + dx * middle, optimum[1] + dy * middle]);
      if (loss > target) high = middle;
      else low = middle;
    }
    const x = px(optimum[0] + dx * low);
    const y = py(optimum[1] + dy * low);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.stroke();
}

export function geometryChart(canvas, method, lambda) {
  const ctx = clear(canvas);
  const optimum = geometryPoint(method, 0);
  const point = geometryPoint(method, lambda);
  const left = 36, right = canvas.width - 13, top = 17, bottom = canvas.height - 34;
  const scale = 44;
  const px = x => (left + right) / 2 + x * scale;
  const py = y => (top + bottom) / 2 - y * scale;
  const color = method === 'ridge' ? green : orange;
  const [w1, w2] = point;
  const radius = method === 'ridge' ? Math.hypot(w1, w2) : Math.abs(w1) + Math.abs(w2);
  ctx.save();
  ctx.beginPath();
  ctx.rect(left, top, right - left, bottom - top);
  ctx.clip();
  ctx.beginPath();
  ctx.strokeStyle = color;
  ctx.fillStyle = method === 'ridge' ? '#e3f0e7' : '#f8e5d8';
  if (method === 'ridge') ctx.arc(px(0), py(0), radius * scale, 0, 2 * Math.PI);
  else {
    ctx.moveTo(px(radius), py(0));
    ctx.lineTo(px(0), py(radius));
    ctx.lineTo(px(-radius), py(0));
    ctx.lineTo(px(0), py(-radius));
    ctx.closePath();
  }
  ctx.fill();
  ctx.stroke();
  line(ctx, left, py(0), right, py(0), '#9aafa3');
  line(ctx, px(0), top, px(0), bottom, '#9aafa3');
  ctx.strokeStyle = '#9bada5';
  ctx.setLineDash([4, 4]);
  const min = geometryLoss(optimum);
  [.023, .072, .143].forEach(offset => contour(ctx, min + offset, optimum, px, py));
  ctx.strokeStyle = '#455969';
  ctx.lineWidth = 1.6;
  contour(ctx, geometryLoss(point), optimum, px, py);
  ctx.setLineDash([]);
  dot(ctx, px(optimum[0]), py(optimum[1]), slate, true);
  dot(ctx, px(w1), py(w2), color);
  ctx.restore();
  ctx.fillStyle = ink;
  ctx.textAlign = 'center';
  for (const tick of [-2, -1, 0, 1, 2]) {
    ctx.fillText(tick, px(tick), bottom + 15);
    ctx.fillText(tick, left - 13, py(tick) + 4);
  }
  ctx.fillText('w₁', right - 6, bottom + 17);
  ctx.fillText('w₂', left - 10, top - 1);
  return point;
}

export function cvChart(canvas, results) {
  const ctx = clear(canvas);
  const left = 52, right = canvas.width - 18, top = 18, bottom = canvas.height - 50;
  const max = .8;
  const px = index => left + index * (right - left) / (strengths.length - 1);
  const py = loss => bottom - loss * (bottom - top) / max;
  ctx.textAlign = 'right';
  ctx.fillStyle = ink;
  for (let tick = 0; tick <= 4; tick++) {
    const value = tick / 5;
    line(ctx, left, py(value), right, py(value), '#d5e0d7');
    ctx.fillText(value.toFixed(1), left - 8, py(value) + 4);
  }
  ctx.textAlign = 'center';
  strengths.forEach((lambda, index) => ctx.fillText(lambda, px(index), bottom + 20));
  ctx.fillText('Penalty strength λ', (left + right) / 2, canvas.height - 4);
  ctx.lineWidth = 2.5;
  for (const method of methods) {
    const color = method === 'ridge' ? green : orange;
    const rows = results.filter(row => row.method === method);
    for (const key of ['trainLoss', 'validationLoss']) {
      ctx.setLineDash(key === 'trainLoss' ? [6, 5] : []);
      ctx.beginPath();
      ctx.strokeStyle = color;
      rows.forEach((row, index) => {
        if (index === 0) ctx.moveTo(px(index), py(row[key]));
        else ctx.lineTo(px(index), py(row[key]));
      });
      ctx.stroke();
      if (key === 'validationLoss') rows.forEach((row, index) => dot(ctx, px(index), py(row[key]), color));
    }
  }
}
