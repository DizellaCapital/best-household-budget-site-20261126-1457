// HomeBudget charts — hand-rolled SVG, no libraries, no network.
// Both functions return an SVG string the views drop into the page.

const PALETTE = [
  '#2563eb', '#0891b2', '#059669', '#d97706', '#dc2626', '#7c3aed',
  '#db2777', '#65a30d', '#ea580c', '#475569', '#0284c7', '#be185d',
];

function polar(cx, cy, r, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
}

function arcPath(cx, cy, r, startAngle, endAngle) {
  const [sx, sy] = polar(cx, cy, r, startAngle);
  const [ex, ey] = polar(cx, cy, r, endAngle);
  const large = endAngle - startAngle > 180 ? 1 : 0;
  return `M ${sx.toFixed(2)} ${sy.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${ex.toFixed(2)} ${ey.toFixed(2)}`;
}

// Donut chart of spending by category. `items` = [{label, amount}].
export function donutChart(items, size = 220) {
  const total = items.reduce((t, i) => t + i.amount, 0) || 1;
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 14;
  const inner = r - 34;
  let angle = 0;
  const slices = items
    .map((item, i) => {
      const sweep = (item.amount / total) * 360;
      const start = angle;
      angle += sweep;
      if (sweep <= 0.01) return '';
      if (sweep >= 359.99) {
        return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${PALETTE[i % PALETTE.length]}" stroke-width="${r - inner}" />`;
      }
      const [sx, sy] = polar(cx, cy, r, start);
      const [ex, ey] = polar(cx, cy, r, start + sweep);
      const [ix, iy] = polar(cx, cy, inner, start + sweep);
      const [jx, jy] = polar(cx, cy, inner, start);
      const large = sweep > 180 ? 1 : 0;
      return `<path d="M ${sx.toFixed(1)} ${sy.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${ex.toFixed(1)} ${ey.toFixed(1)} L ${ix.toFixed(1)} ${iy.toFixed(1)} A ${inner} ${inner} 0 ${large} 0 ${jx.toFixed(1)} ${jy.toFixed(1)} Z" fill="${PALETTE[i % PALETTE.length]}" />`;
    })
    .join('');
  const legend = items
    .map(
      (item, i) =>
        `<div class="legend-row"><span class="swatch" style="background:${PALETTE[i % PALETTE.length]}"></span><span>${item.label}</span><strong>$${item.amount.toLocaleString('en-US')}</strong></div>`,
    )
    .join('');
  return `
    <div class="donut-wrap">
      <svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="Spending by category">
        ${slices}
        <text x="${cx}" y="${cy - 4}" text-anchor="middle" class="donut-center-num">$${total.toLocaleString('en-US')}</text>
        <text x="${cx}" y="${cy + 16}" text-anchor="middle" class="donut-center-label">planned / month</text>
      </svg>
      <div class="legend">${legend}</div>
    </div>`;
}

// Horizontal bar chart of monthly totals. `points` = [{month, spent}].
export function barChart(points, width = 560, height = 220) {
  const max = Math.max(...points.map((p) => p.spent), 1);
  const padLeft = 56;
  const padBottom = 26;
  const plotW = width - padLeft - 16;
  const plotH = height - padBottom - 12;
  const slot = plotW / points.length;
  const barW = Math.min(44, slot * 0.55);
  const bars = points
    .map((p, i) => {
      const h = (p.spent / max) * plotH;
      const x = padLeft + i * slot + (slot - barW) / 2;
      const y = 12 + (plotH - h);
      const last = i === points.length - 1;
      return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW}" height="${h.toFixed(1)}" rx="4" fill="${last ? '#2563eb' : '#93c5fd'}" />
        <text x="${(x + barW / 2).toFixed(1)}" y="${(y - 5).toFixed(1)}" text-anchor="middle" class="bar-value">$${p.spent.toLocaleString('en-US')}</text>
        <text x="${(x + barW / 2).toFixed(1)}" y="${height - 8}" text-anchor="middle" class="bar-label">${p.month}</text>`;
    })
    .join('');
  const grid = [0.25, 0.5, 0.75, 1]
    .map((f) => {
      const y = 12 + plotH * (1 - f);
      return `<line x1="${padLeft}" y1="${y.toFixed(1)}" x2="${width - 16}" y2="${y.toFixed(1)}" class="grid-line" />
        <text x="${padLeft - 6}" y="${(y + 4).toFixed(1)}" text-anchor="end" class="bar-label">$${Math.round(max * f).toLocaleString('en-US')}</text>`;
    })
    .join('');
  return `<svg viewBox="0 0 ${width} ${height}" class="bar-chart" role="img" aria-label="Monthly spending, last six months">${grid}${bars}</svg>`;
}

// A thin progress bar. `pct` is 0–100.
export function progressBar(pct, color = '#059669') {
  const clamped = Math.max(0, Math.min(100, pct));
  return `<div class="progress" role="progressbar" aria-valuenow="${Math.round(clamped)}" aria-valuemin="0" aria-valuemax="100">
    <div class="progress-fill" style="width:${clamped.toFixed(1)}%;background:${color}"></div>
  </div>`;
}

export { arcPath };
