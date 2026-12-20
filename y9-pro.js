window.addEventListener('DOMContentLoaded', () => {
  const tabs = document.querySelectorAll('.rtab');
  if (tabs[2]) tabs[2].textContent = 'Разбор лица';
  window.Y9Pro = { hideGrid: false, idx: 0 };
});
function setupDualUpload() {
  const home = document.getElementById('scr-home');
  if (!home || document.getElementById('dualBox')) return;
  const box = document.createElement('div');
  box.id = 'dualBox';
  box.className = 'card';
  box.innerHTML = '<b>Загрузка двух ракурсов</b><div class="mode-grid">' +
    '<button class="btn btn-soft" onclick="pickDual(\'front\')">👤 Фото Анфас</button>' +
    '<button class="btn btn-soft" onclick="pickDual(\'side\')">🗣️ Фото Профиль</button></div>';
  home.insertBefore(box, home.children[1]);
}
window.pickDual = function(m) {
  setMode(m);
  const inp = document.getElementById('photoInput');
  if (inp) inp.click();
};
setupDualUpload();
const markCard = document.querySelector('#scr-mark .card');
if (markCard) {
  const sw = document.createElement('div');
  sw.className = 'mswitch';
  sw.innerHTML = '<button class="mbtn" onclick="switchMarkSide(\'front\')">👤 Анфас</button><button class="mbtn" onclick="switchMarkSide(\'side\')">🗣️ Профиль</button>';
  markCard.insertBefore(sw, markCard.firstChild);
}
window.switchMarkSide = function(m) {
  setMode(m);
  if (!state[m].img) {
    document.getElementById('photoInput').click();
  } else { syncCanvas(); }
};
const ZONE_MAP = {
  'FWHR (Ширина к средней трети)': 'Диморфизм',
  'Нижняя треть лица (%)': 'Гармония лица',
  'ESR (Межзрачковый индекс)': 'Гармония лица',
  'Canthal Tilt (Кантональный наклон)': 'Отдельные черты (Features)',
  'Ширина рта к ширине носа': 'Отдельные черты (Features)',
  'Bigonial Width (Углы челюсти)': 'Угловатость (Angularity)',
  'CtP (Подбородок к фильтруму)': 'Прочие детали (Misc)',
  'Gonial Angle (Гониальный угол)': 'Угловатость (Angularity)',
  'SC Angle (Шейно-подбородочный)': 'Угловатость (Angularity)',
  'Nasofrontal Angle (Носолобный)': 'Диморфизм',
  'Nasolabial Angle (Носогубный)': 'Прочие детали (Misc)'
};
const METRIC_PTS = {
  'FWHR (Ширина к средней трети)': ['zygo_l', 'zygo_r', 'glabella', 'lip_top'],
  'Нижняя треть лица (%)': ['trichion', 'glabella', 'subnasale', 'menton'],
  'ESR (Межзрачковый индекс)': ['pupil_l', 'pupil_r', 'zygo_l', 'zygo_r'],
  'Canthal Tilt (Кантональный наклон)': ['canthus_out_l', 'canthus_in_l', 'canthus_in_r', 'canthus_out_r'],
  'Ширина рта к ширине носа': ['mouth_l', 'mouth_r', 'alar_l', 'alar_r'],
  'Bigonial Width (Углы челюсти)': ['gonion_l', 'gonion_r', 'zygo_l', 'zygo_r'],
  'CtP (Подбородок к фильтруму)': ['subnasale', 'lip_top', 'lip_bot', 'menton'],
  'Gonial Angle (Гониальный угол)': ['tragion', 'gonion_s', 'menton_s'],
  'SC Angle (Шейно-подбородочный)': ['menton_s', 'cervical'],
  'Nasofrontal Angle (Носолобный)': ['glabella_s', 'nasion', 'pronasale'],
  'Nasolabial Angle (Носогубный)': ['pronasale', 'subnasale_s', 'labrale_sup']
};
const origCalc = window.calculateResults;
window.calculateResults = async function() {
  let all = [];
  if (state.front.img) { setMode('front'); await origCalc(); all.push(...computedMetrics.map(m => ({ ...m, mode: 'front', zone: ZONE_MAP[m.name] || m.zone }))); }
  if (state.side.img) { setMode('side'); await origCalc(); all.push(...computedMetrics.map(m => ({ ...m, mode: 'side', zone: ZONE_MAP[m.name] || m.zone }))); }
  if (all.length) { computedMetrics = all; activeZone = 'Гармония лица'; window.Y9Pro.idx = 0; renderZones(); }
};
function ensureZonesUI() {
  const zTab = document.getElementById('rtab-zones');
  if (!zTab || document.getElementById('proPhotoCard')) return;
  const pCard = document.createElement('div');
  pCard.id = 'proPhotoCard'; pCard.className = 'card';
  pCard.innerHTML = '<div style="display:flex;justify-content:space-between;margin-bottom:8px;"><b id="proTitle">Зона замера</b>' +
    '<button class="m-btn" id="proHideBtn" onclick="toggleProGrid()">👁️ Спрятать сетку</button></div>' +
    '<div class="cbox" style="min-height:220px;"><canvas id="proCanvas"></canvas></div>';
  zTab.insertBefore(pCard, document.getElementById('metricsList'));
}
function ensureNavUI() {
  const zTab = document.getElementById('rtab-zones');
  if (!zTab || document.getElementById('proNavCard')) return;
  const nCard = document.createElement('div');
  nCard.id = 'proNavCard'; nCard.className = 'card';
  nCard.innerHTML = '<div id="proSliderWrap"><div class="gbar" style="height:14px;margin-bottom:12px;"><div class="gmark" id="proBigDot" style="width:22px;height:22px;top:-4px;"></div></div></div>' +
    '<div class="pnav" style="margin:0;"><button class="m-btn" onclick="stepPro(-1)">◀</button><div class="ptitle"><span id="proNavName">Замер</span></div><button class="m-btn" onclick="stepPro(1)">▶</button></div>';
  zTab.insertBefore(nCard, document.getElementById('metricsList'));
}
window.toggleProGrid = function() {
  window.Y9Pro.hideGrid = !window.Y9Pro.hideGrid;
  document.getElementById('proHideBtn').textContent = window.Y9Pro.hideGrid ? '🌐 Показать все' : '👁️ Спрятать сетку';
  drawProFocus();
};
window.stepPro = function(d) {
  const list = computedMetrics.filter(m => m.zone === activeZone);
  if (!list.length) return;
  window.Y9Pro.idx = (window.Y9Pro.idx + d + list.length) % list.length;
  renderZones();
};
window.addEventListener('keydown', e => {
  if (!document.getElementById('rtab-zones').classList.contains('hidden')) {
    if (e.key === 'ArrowLeft') stepPro(-1);
    if (e.key === 'ArrowRight') stepPro(1);
  }
});
function drawProFocus() {
  const list = computedMetrics.filter(m => m.zone === activeZone);
  const m = list[window.Y9Pro.idx];
  const s = state[m && m.mode ? m.mode : mode];
  const c = document.getElementById('proCanvas');
  if (!c || !s || !s.img) return;
  const ctx = c.getContext('2d');
  c.width = s.img.width; c.height = s.img.height;
  ctx.drawImage(s.img, 0, 0);
  const activeKeys = (m && METRIC_PTS[m.name]) || [];
  Object.entries(s.pts).forEach(([k, pt]) => {
    const isAct = activeKeys.includes(k);
    if (window.Y9Pro.hideGrid && !isAct) return;
    ctx.fillStyle = isAct ? '#EF4444' : 'rgba(255,255,255,0.45)';
    ctx.beginPath(); ctx.arc(pt.x, pt.y, isAct ? Math.max(7, c.width / 80) : Math.max(3, c.width / 160), 0, Math.PI * 2); ctx.fill();
  });
}
const baseRenderZones = window.renderZones;
window.renderZones = function() {
  ensureZonesUI(); ensureNavUI();
  const zOrder = ['Гармония лица', 'Прочие детали (Misc)', 'Диморфизм', 'Отдельные черты (Features)', 'Угловатость (Angularity)'];
  computedMetrics.sort((a, b) => zOrder.indexOf(a.zone) - zOrder.indexOf(b.zone));
  baseRenderZones();
  const list = computedMetrics.filter(m => m.zone === activeZone);
  const curM = list[window.Y9Pro.idx] || list[0];
  if (!curM) return;
  document.getElementById('proSliderWrap').style.display = (activeZone === 'Гармония лица') ? 'block' : 'none';
  document.getElementById('proNavName').textContent = curM.name;
  document.getElementById('proTitle').textContent = curM.name;
  const pct = Math.max(4, Math.min(96, (((curM.raw ?? parseFloat(curM.val)) - curM.min) / (curM.max - curM.min)) * 100));
  document.getElementById('proBigDot').style.left = pct + '%';
  document.querySelectorAll('#metricsList .mitem').forEach((el, i) => {
    el.style.border = (i === window.Y9Pro.idx) ? '2px solid var(--pri)' : '1px solid var(--brd)';
    el.style.background = (i === window.Y9Pro.idx) ? 'var(--pri-l)' : 'transparent';
    el.onclick = () => { window.Y9Pro.idx = i; renderZones(); };
  });
  drawProFocus();
};
