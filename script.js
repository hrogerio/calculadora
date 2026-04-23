const categories = [
  { label: 'Muito abaixo do peso', min: 0,    max: 16,   color: '#38bdf8', range: '16.0-16.9' },
  { label: 'Abaixo do peso',       min: 16,   max: 17,   color: '#60a5fa', range: '17.0-18.4' },
  { label: 'Normal',               min: 17,   max: 24.9, color: '#4ade80', range: '18.5-24.9' },
  { label: 'Sobrepeso',            min: 24.9, max: 29.9, color: '#facc15', range: '25.0-29.9' },
  { label: 'Obesidade Grau I',     min: 29.9, max: 34.9, color: '#fb923c', range: '30.0-34.9' },
  { label: 'Obesidade Grau II',    min: 34.9, max: 39.9, color: '#f87171', range: '35.0-39.9' },
  { label: 'Obesidade Grau III',   min: 39.9, max: 60,   color: '#c0392b', range: '≥40'       },
];

let unit = 'cm';

/* ─── Unit selector ─── */
document.querySelectorAll('.unit-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.unit-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    unit = btn.dataset.unit;
    const labels   = { cm: 'cm', m: 'm', 'ft/in': 'ft' };
    const holders  = { cm: '175', m: '1.75', 'ft/in': '5.9' };
    document.getElementById('unit-label').textContent = labels[unit] || unit;
    const inp = document.getElementById('altura');
    inp.placeholder = holders[unit] || '175';
    inp.value = '';
  });
});

/* ─── Helpers ─── */
function getAlturaM() {
  const v = parseFloat(document.getElementById('altura').value);
  if (!v || v <= 0) return null;
  if (unit === 'cm')    return v / 100;
  if (unit === 'm')     return v;
  if (unit === 'ft/in') return v * 0.3048;
  return v / 100;
}

function getCategoryIndex(imc) {
  for (let i = 0; i < categories.length; i++) {
    if (imc < categories[i].max) return i;
  }
  return categories.length - 1;
}

/* ─── Gauge ─── */
function drawGauge(imc) {
  const svg  = document.getElementById('gauge-svg');
  const cx = 150, cy = 155, r = 120, thick = 28;
  const IMC_MIN = 10, IMC_MAX = 45;
  const clamp  = Math.min(Math.max(imc, IMC_MIN), IMC_MAX);
  const frac   = (clamp - IMC_MIN) / (IMC_MAX - IMC_MIN);
  const needleDeg = 180 - frac * 180;

  function arcPath(minVal, maxVal, color) {
    const a1 = ((minVal - IMC_MIN) / (IMC_MAX - IMC_MIN)) * Math.PI;
    const a2 = ((maxVal - IMC_MIN) / (IMC_MAX - IMC_MIN)) * Math.PI;
    const cos1 = Math.cos(Math.PI - a1), sin1 = Math.sin(Math.PI - a1);
    const cos2 = Math.cos(Math.PI - a2), sin2 = Math.sin(Math.PI - a2);
    const ri   = r - thick;
    const x1o = cx + r  * cos1, y1o = cy - r  * sin1;
    const x2o = cx + r  * cos2, y2o = cy - r  * sin2;
    const x1i = cx + ri * cos2, y1i = cy - ri * sin2;
    const x2i = cx + ri * cos1, y2i = cy - ri * sin1;
    const large = (a2 - a1) > Math.PI ? 1 : 0;
    return `<path d="M${x1o},${y1o} A${r},${r} 0 ${large},1 ${x2o},${y2o} L${x1i},${y1i} A${ri},${ri} 0 ${large},0 ${x2i},${y2i} Z" fill="${color}" opacity="0.9"/>`;
  }

  const segs = [
    { min: 10,   max: 16,   color: '#38bdf8' },
    { min: 16,   max: 17,   color: '#60a5fa' },
    { min: 17,   max: 24.9, color: '#4ade80' },
    { min: 24.9, max: 29.9, color: '#facc15' },
    { min: 29.9, max: 34.9, color: '#fb923c' },
    { min: 34.9, max: 39.9, color: '#f87171' },
    { min: 39.9, max: 45,   color: '#c0392b' },
  ];

  let paths = segs.map(s => arcPath(s.min, s.max, s.color)).join('');

  /* Gaps between segments */
  const gapVals = [16, 17, 24.9, 29.9, 34.9, 39.9];
  let gaps = gapVals.map(v => {
    const a  = ((v - IMC_MIN) / (IMC_MAX - IMC_MIN)) * Math.PI;
    const x1 = cx + (r + 4)  * Math.cos(Math.PI - a);
    const y1 = cy - (r + 4)  * Math.sin(Math.PI - a);
    const x2 = cx + (r - thick - 4) * Math.cos(Math.PI - a);
    const y2 = cy - (r - thick - 4) * Math.sin(Math.PI - a);
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#0c0e1a" stroke-width="2.5"/>`;
  }).join('');

  /* Needle */
  const na = (needleDeg * Math.PI) / 180;
  const nmid = r - thick / 2;
  const nx   = cx + nmid * Math.cos(Math.PI - na);
  const ny   = cy - nmid * Math.sin(Math.PI - na);
  const needle = `
    <line x1="${cx}" y1="${cy}" x2="${nx}" y2="${ny}" stroke="white" stroke-width="3" stroke-linecap="round" opacity="0.95"/>
    <circle cx="${cx}" cy="${cy}" r="8"  fill="white" opacity="0.95"/>
    <circle cx="${cx}" cy="${cy}" r="4.5" fill="#13162a"/>
  `;

  /* Tick labels */
  const tickVals = [17, 18.5, 25, 30, 35, 40];
  let ticks = tickVals.map(v => {
    const a  = ((v - IMC_MIN) / (IMC_MAX - IMC_MIN)) * Math.PI;
    const tx = cx + (r + 16) * Math.cos(Math.PI - a);
    const ty = cy - (r + 16) * Math.sin(Math.PI - a);
    return `<text x="${tx}" y="${ty}" text-anchor="middle" dominant-baseline="middle" font-size="9" fill="rgba(255,255,255,0.4)" font-family="DM Mono, monospace">${v}</text>`;
  }).join('');

  svg.innerHTML = paths + gaps + ticks + needle;
}

/* ─── Legend ─── */
function drawLegend(activeIdx) {
  const el = document.getElementById('legend');
  el.innerHTML = categories.map((c, i) => {
    const isActive = i === activeIdx;
    return `<div class="legend-item ${isActive ? 'active' : ''}">
      <span class="legend-arrow">${isActive ? '▶' : ''}</span>
      <span class="legend-dot" style="background:${c.color}"></span>
      <span>${c.label}</span>
      <span class="legend-range">${c.range}</span>
    </div>`;
  }).join('');
}

/* ─── Calculate ─── */
document.getElementById('btnCalcular').addEventListener('click', () => {
  const alturaM = getAlturaM();
  const peso    = parseFloat(document.getElementById('peso').value);

  if (!alturaM || !peso || alturaM <= 0 || peso <= 0) {
    shake(document.querySelector('.calc-btn'));
    return;
  }

  const imc    = peso / (alturaM * alturaM);
  const catIdx = getCategoryIndex(imc);
  const cat    = categories[catIdx];

  /* Show section */
  const section = document.getElementById('result-section');
  section.classList.remove('visible');
  void section.offsetWidth; /* reflow to restart animation */
  section.classList.add('visible');

  /* Values */
  document.getElementById('imc-val').textContent  = imc.toFixed(1);
  const catEl = document.getElementById('imc-cat');
  catEl.textContent  = cat.label;
  catEl.style.color  = cat.color;

  const pesoNormalMin = 18.5 * alturaM * alturaM;
  const pesoNormalMax = 24.9 * alturaM * alturaM;
  let advice = '';
  if (imc < 18.5) {
    advice = `+${(pesoNormalMin - peso).toFixed(1)} kg para peso normal`;
  } else if (imc > 24.9) {
    advice = `-${(peso - pesoNormalMax).toFixed(1)} kg para peso normal`;
  } else {
    advice = 'Você está no peso ideal ✓';
  }
  document.getElementById('imc-diff').textContent = advice;

  drawGauge(imc);
  drawLegend(catIdx);
});

/* ─── Shake animation on invalid input ─── */
function shake(el) {
  el.style.animation = 'none';
  void el.offsetWidth;
  el.style.animation = 'shake 0.4s ease';
  setTimeout(() => { el.style.animation = ''; }, 500);
}

/* Inject shake keyframes */
const style = document.createElement('style');
style.textContent = `
  @keyframes shake {
    0%,100% { transform: translateX(0); }
    20%     { transform: translateX(-6px); }
    40%     { transform: translateX(6px); }
    60%     { transform: translateX(-4px); }
    80%     { transform: translateX(4px); }
  }
`;
document.head.appendChild(style);

/* ─── Enter key ─── */
document.addEventListener('keydown', e => {
  if (e.key === 'Enter') document.getElementById('btnCalcular').click();
});
