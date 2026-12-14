import { target, healthyMinKg, per100, portion, totals, dayKey, dayNum, dayOf, mealAt, trend, smooth, measuredMaintenance } from './logic.js';
import RO from './ro.js';

// Only loaded where the browser has no BarcodeDetector of its own (iPhone Safari, desktop).
const DETECTOR_URL = 'https://cdn.jsdelivr.net/npm/barcode-detector@3.2.6/ponyfill/+esm';
const FIELDS = 'code,product_name,brands,nutriments,serving_quantity,product_quantity';
const FOOD_URL = (code) => `https://world.openfoodfacts.org/api/v2/product/${code}.json?fields=${FIELDS}`;
const SEARCH_URL = (q) => `https://search.openfoodfacts.org/search?q=${encodeURIComponent(q)}&page_size=15&fields=${FIELDS}`;
const NUTRIENTS = ['kcal', 'protein', 'carbs', 'fat', 'sugar', 'satfat'];
const MEALS = ['breakfast', 'lunch', 'dinner', 'snack'];

const $ = (id) => document.getElementById(id);
// Numbers follow the phone's own format, the same one its number fields use (1.911 and 1,9 on a comma-decimal phone).
const fmt = (n) => Math.round(n).toLocaleString();
const fmt1 = (n) => n.toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const load = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
};
const save = (key, value) => localStorage.setItem(key, JSON.stringify(value));

let profile = load('profile', null);
const days = load('days', {});
let weights = load('weights', []);
// Every food ever added, by barcode or by name: { name, code, per (per 100 g) | fixed (one portion), serving, pack, grams (last amount), fav, used }
const foods = load('foods', {});

// The budget: measured from the user's own logging once there is enough of it, the formula until then.
const goalNow = () => profile && target(profile, measuredMaintenance(days, weights)?.kcal ?? null);

// ---------- Language ----------

let lang = load('lang', navigator.language?.startsWith('ro') ? 'ro' : 'en');
// English text is the key; {0}, {1} are filled from the extra arguments.
const t = (text, ...args) => ((lang === 'ro' && RO[text]) || text).replace(/\{(\d)\}/g, (_, i) => args[i]);
const mealName = { breakfast: () => t('Breakfast'), lunch: () => t('Lunch'), dinner: () => t('Dinner'), snack: () => t('Snacks') };
const copyLabel = {
  breakfast: () => t('Copy yesterday’s breakfast'), lunch: () => t('Copy yesterday’s lunch'),
  dinner: () => t('Copy yesterday’s dinner'), snack: () => t('Copy yesterday’s snacks'),
};
const locale = () => (lang === 'ro' ? 'ro-RO' : 'en-GB');

function applyLang() {
  document.documentElement.lang = lang;
  for (const node of document.querySelectorAll('[data-t]')) node.textContent = t((node.dataset.t ||= node.textContent));
  for (const b of document.querySelectorAll('.langBtn')) b.textContent = lang === 'ro' ? 'English' : 'Română';
  render();
}
for (const b of document.querySelectorAll('.langBtn')) {
  b.onclick = () => { lang = lang === 'ro' ? 'en' : 'ro'; save('lang', lang); applyLang(); };
}

function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text != null) node.textContent = text; // food names come from a public database: never as HTML
  return node;
}
const STAR = '<svg class="star" width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M7 .8l1.9 4 4.3.5-3.2 3 .9 4.3L7 10.4l-3.9 2.2.9-4.3-3.2-3 4.3-.5z" fill="currentColor"/></svg>';
const CROSS = '<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M1 1l12 12M13 1L1 13" stroke="currentColor" stroke-width="2.5"/></svg>';

// A tappable list row: name, a quiet middle value, a bold right value.
function rowButton(name, middle, right, onclick, fav = false) {
  const b = el('button', 'edit');
  if (fav) b.insertAdjacentHTML('beforeend', STAR);
  b.append(el('span', 'name', name));
  if (middle) b.append(el('span', 'amt', middle));
  b.append(el('span', 'num', right));
  b.onclick = onclick;
  return b;
}

// ---------- Today ----------

let shownLeft = null;
function countTo(node, to) {
  const from = shownLeft ?? to;
  shownLeft = to;
  if (from === to || matchMedia('(prefers-reduced-motion: reduce)').matches) { node.textContent = fmt(Math.abs(to)); return; }
  const start = performance.now();
  const step = (now) => {
    const p = Math.min(1, (now - start) / 450);
    node.textContent = fmt(Math.abs(from + (to - from) * (1 - (1 - p) ** 4)));
    if (p < 1 && shownLeft === to) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// The big number must stay inside the frame whatever its digits and the screen width: step it down until the row fits.
function fit(row) {
  const num = row.lastElementChild;
  num.style.fontSize = '';
  let size = parseFloat(getComputedStyle(num).fontSize);
  while (row.scrollWidth > row.clientWidth && size > 36) num.style.fontSize = `${(size -= 2)}px`;
}

const mealOf = (e) => e.meal ?? 'snack';

function renderToday() {
  const goal = goalNow();
  const entries = (days[dayKey()] ??= []);
  const yesterday = days[dayOf(dayNum(dayKey()) - 1)] ?? [];
  const sum = totals(entries);

  $('date').textContent = new Date().toLocaleDateString(locale(), { weekday: 'long', day: 'numeric', month: 'long' });
  $('budget').textContent = goal ? t('Budget {0} kcal', fmt(goal.kcal)) : t('No budget yet');

  const left = goal ? goal.kcal - sum.kcal : null;
  $('leftLabel').textContent = left < 0 ? t('Calories over') : t('Calories left');
  $('leftRow').classList.toggle('over', left < 0);
  $('left').textContent = left == null ? '–' : fmt(Math.abs(left));
  fit($('leftRow')); // sized for the final number, before it counts there
  if (left != null) countTo($('left'), left);

  for (const k of NUTRIENTS) {
    $(k + 'V').textContent = `${fmt(sum[k])} ${k === 'kcal' ? 'kcal' : 'g'}`;
    // Sugars get no percent: labels give total sugars, the health limits are for added sugars only.
    const pct = goal?.[k] ? Math.round((sum[k] / goal[k]) * 100) : null;
    $(k + 'P').textContent = pct == null ? '' : `${pct}%`;
    // Going over on protein is fine; going over on calories is the thing to flag.
    $(k + 'P').parentElement.classList.toggle('over-row', k === 'kcal' && pct > 100);
  }

  const rows = [];
  for (const meal of MEALS) {
    const mine = entries.map((e, i) => [e, i]).filter(([e]) => mealOf(e) === meal);
    const before = yesterday.filter((e) => mealOf(e) === meal);
    if (!mine.length && !before.length) continue;
    const head = el('li', 'meal');
    head.append(el('span', 'name', mealName[meal]()));
    if (mine.length) head.append(el('span', 'num', fmt(totals(mine.map(([e]) => e)).kcal)));
    else {
      const copy = el('button', 'copy', copyLabel[meal]());
      copy.onclick = () => { entries.push(...before.map((e) => ({ ...e }))); save('days', days); renderToday(); };
      head.append(copy);
    }
    rows.push(head);
    for (const [e, i] of mine.reverse()) {
      const li = el('li');
      const edit = rowButton(e.name, e.grams ? `${fmt(e.grams)} g` : '', fmt(e.kcal), () => openForm(null, '', i));
      edit.setAttribute('aria-label', t('Change {0}', e.name));
      const rm = el('button', 'rm');
      rm.setAttribute('aria-label', t('Remove {0}', e.name));
      rm.innerHTML = CROSS;
      rm.onclick = () => { entries.splice(i, 1); save('days', days); renderToday(); offerUndo(e, i); };
      li.append(edit, rm);
      rows.push(li);
    }
  }
  $('log').replaceChildren(...rows);
  $('logEmpty').hidden = rows.length > 0;
  $('todayNote').textContent = goal
    ? t('Budget is maintenance {0} kcal minus a {1} kcal daily deficit.', fmt(goal.maintenance), fmt(goal.deficit))
    : t('Open Target and fill it in to get your daily budget.');
}

// A removed food can be put back for a few seconds.
let undo = null, undoTimer = 0;
function offerUndo(entry, index) {
  undo = { entry, index, day: dayKey() };
  $('undoText').textContent = t('Removed {0}.', entry.name);
  $('undo').hidden = false;
  clearTimeout(undoTimer);
  undoTimer = setTimeout(() => { $('undo').hidden = true; }, 7000);
}
$('undoBtn').onclick = () => {
  (days[undo.day] ??= []).splice(undo.index, 0, undo.entry);
  save('days', days);
  $('undo').hidden = true;
  renderToday();
};

// ---------- Weight ----------

const weightForm = $('weightForm');
weightForm.onsubmit = (ev) => {
  ev.preventDefault();
  const kg = +weightForm.kg.value;
  const date = dayKey();
  weights = weights.filter((w) => w.date !== date).concat({ date, kg }); // one weigh-in a day
  save('weights', weights);
  if (profile) { profile.weightKg = kg; save('profile', profile); fillTargetForm(); }
  weightForm.reset();
  render();
};

const signed = (n) => `${n > 0 ? '+' : n < 0 ? '−' : ''}${fmt1(Math.abs(n))}`;
const shortDate = (key) => new Date(key + 'T12:00').toLocaleDateString(locale(), { day: 'numeric', month: 'short', year: 'numeric' });

function renderWeight() {
  const first = weights[0], last = weights.at(-1);
  $('weightSum').textContent = !last ? t('No weigh-ins yet')
    : weights.length === 1 ? `${fmt1(last.kg)} kg`
    : t('{0} kg now, {1} kg since {2}', fmt1(last.kg), signed(last.kg - first.kg), shortDate(first.date));
  $('weightLog').replaceChildren(...weights.map((w, i) => {
    const li = el('li');
    li.append(el('span', 'name', shortDate(w.date)));
    if (i) li.append(el('span', 'amt', signed(w.kg - weights[i - 1].kg)));
    li.append(el('span', 'num', `${fmt1(w.kg)} kg`));
    return li;
  }).reverse());
  $('weightEmpty').hidden = weights.length > 0;

  const tr = trend(weights, profile?.goalKg);
  const rate = tr && Math.abs(tr.perWeek) >= 0.05 ? fmt1(Math.abs(tr.perWeek)) : null;
  $('trendNote').textContent = !weights.length ? ''
    : !tr ? t('The trend shows after three weigh-ins spread over a week.')
    : (!rate ? t('Trend: holding steady.') : tr.perWeek < 0 ? t('Trend: losing {0} kg a week.', rate) : t('Trend: gaining {0} kg a week.', rate))
      + (tr.reach ? ' ' + t('At this pace you reach {0} kg around {1}.', fmt1(profile.goalKg),
        new Date(tr.reach + 'T12:00').toLocaleDateString(locale(), { day: 'numeric', month: 'long' })) : '');
  drawChart();
}

// Weigh-ins as dots, the smoothed trend as the one line, the goal as a dashed rule. The list below is its table view.
function drawChart() {
  const fig = $('chart'), svg = $('chartSvg');
  fig.hidden = weights.length < 2;
  if (fig.hidden) return;
  const W = 332, H = 160, L = 4, R = 46, T = 14, B = 26;
  const line = smooth(weights);
  const goal = profile?.goalKg || 0;
  const kgs = weights.map((w) => w.kg).concat(line.map((p) => p.kg));
  let lo = Math.min(...kgs), hi = Math.max(...kgs);
  const goalShown = goal && goal > lo - 6 && goal < hi + 6; // a far-off goal would flatten the data into a line
  if (goalShown) { lo = Math.min(lo, goal); hi = Math.max(hi, goal); }
  const pad = Math.max(0.5, (hi - lo) * 0.12); lo -= pad; hi += pad;
  const x0 = dayNum(weights[0].date), x1 = dayNum(weights.at(-1).date);
  const x = (date) => L + ((dayNum(date) - x0) / (x1 - x0 || 1)) * (W - L - R);
  const y = (kg) => T + ((hi - kg) / (hi - lo)) * (H - T - B);
  const end = line.at(-1);
  svg.setAttribute('aria-label', t('Weight chart'));
  svg.innerHTML =
    `<line class="axis" x1="${L}" x2="${W - R}" y1="${H - B}" y2="${H - B}"/>`
    + (goalShown ? `<line class="goal" x1="${L}" x2="${W - R}" y1="${y(goal)}" y2="${y(goal)}"/><text class="lbl" x="${W - R + 6}" y="${y(goal) + 4}">${fmt1(goal)}</text>` : '')
    + `<polyline class="trend" points="${line.map((p) => `${x(p.date)},${y(p.kg)}`).join(' ')}"/>`
    + weights.map((w, i) => `<circle class="dot" data-i="${i}" cx="${x(w.date)}" cy="${y(w.kg)}" r="4"/>`).join('')
    // the end label gives way when the goal label would sit on top of it
    + (goalShown && Math.abs(y(goal) - y(end.kg)) < 14 ? '' : `<text class="lbl now" x="${W - R + 6}" y="${y(end.kg) + 4}">${fmt1(end.kg)}</text>`)
    + `<text class="lbl" x="${L}" y="${H - 8}">${shortDate(weights[0].date)}</text>`
    + `<text class="lbl" x="${W - R}" y="${H - 8}" text-anchor="end">${shortDate(weights.at(-1).date)}</text>`
    + `<line class="cross" y1="${T}" y2="${H - B}" hidden/>`;
  const hint = t('Dots are weigh-ins, the line is the trend. Touch the chart to read a day.');
  $('chartTip').textContent = hint;
  const cross = svg.querySelector('.cross'), dots = [...svg.querySelectorAll('.dot')];
  const read = (ev) => {
    const px = ((ev.clientX - svg.getBoundingClientRect().left) / svg.getBoundingClientRect().width) * W;
    const i = weights.reduce((best, w, j) => (Math.abs(x(w.date) - px) < Math.abs(x(weights[best].date) - px) ? j : best), 0);
    dots.forEach((d, j) => d.classList.toggle('on', j === i));
    cross.removeAttribute('hidden');
    cross.setAttribute('x1', x(weights[i].date)); cross.setAttribute('x2', x(weights[i].date));
    $('chartTip').textContent = t('{0}: {1} kg, trend {2} kg', shortDate(weights[i].date), fmt1(weights[i].kg), fmt1(line[i].kg));
  };
  svg.onpointerdown = svg.onpointermove = read;
  svg.onpointerleave = () => { dots.forEach((d) => d.classList.remove('on')); cross.setAttribute('hidden', ''); $('chartTip').textContent = hint; };
}

// ---------- Target ----------

const targetForm = $('targetForm');
const NUMERIC = ['age', 'heightCm', 'weightKg', 'lossPerWeekKg', 'goalKg'];

// Option labels in the phone's number format, like every other number.
for (const o of targetForm.lossPerWeekKg.options) o.textContent = `${(+o.value).toLocaleString()} kg`;

// A goal weight below the healthy range for the height is refused.
function setGoalMin() {
  const h = +targetForm.heightCm.value;
  if (h >= 120) targetForm.goalKg.min = Math.ceil(healthyMinKg(h));
}

function fillTargetForm() {
  if (!profile) return;
  for (const [k, v] of Object.entries(profile)) if (targetForm[k]) targetForm[k].value = v || '';
  setGoalMin();
}

targetForm.oninput = () => {
  setGoalMin();
  if (!targetForm.checkValidity()) { renderTarget(); return; }
  profile = Object.fromEntries(new FormData(targetForm));
  for (const k of NUMERIC) profile[k] = +profile[k];
  save('profile', profile);
  render();
};

function renderTarget() {
  const valid = profile && targetForm.checkValidity();
  $('targetOut').hidden = !valid;
  $('targetEmpty').hidden = !!valid;
  if (!valid) {
    // A filled-in field outside its range is named; an empty one just needs filling.
    const bad = [...targetForm.elements].find((f) => f.value !== '' && !f.validity.valid);
    status($('targetEmpty'), bad
      ? t('{0} must be between {1} and {2}.', bad.closest('label').querySelector('b').textContent, bad.min, bad.max)
      : t('Fill in every field to see your daily budget.'), !!bad);
    return;
  }
  const goal = goalNow();
  const measured = measuredMaintenance(days, weights);
  $('tKcal').textContent = fmt(goal.kcal);
  fit($('tKcal').parentElement);
  $('tMaint').textContent = `${fmt(goal.maintenance)} kcal`;
  $('tDeficit').textContent = `${fmt(goal.deficit)} kcal`;
  for (const k of ['Protein', 'Carbs', 'Fat']) $('t' + k).textContent = `${goal[k.toLowerCase()]} g`;
  $('tSatfat').textContent = t('at most {0} g', goal.satfat);
  $('targetNote').textContent = goal.lean
    ? t('Your weight is at the bottom of the healthy range for your height, so there is no deficit: the budget is what keeps your weight steady.')
    : goal.floored
    ? t('That pace would put you under {0} kcal a day, which is too little to eat safely, so the budget stops there. Expect to lose a little slower.', fmt(goal.kcal))
    : measured
      ? t('Maintenance is measured from what you ate on {0} days and how your weight moved. The formula alone says {1} kcal.', measured.days, fmt(goal.formula))
      : t('Maintenance is an estimate from your height, weight, age and activity. After about two weeks of logging and weigh-ins the app measures it instead.');
}

// ---------- Backup ----------

$('exportBtn').onclick = () => {
  const link = el('a');
  link.href = URL.createObjectURL(new Blob([JSON.stringify({ app: 'deficit', saved: dayKey(), profile, days, weights, foods, lang })], { type: 'application/json' }));
  link.download = `deficit-${dayKey()}.json`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
  status($('backupStatus'), t('Backup saved. Keep the file somewhere other than this phone.'));
};
$('importBtn').onclick = () => $('importFile').click();
$('importFile').onchange = async (ev) => {
  const file = ev.target.files[0];
  ev.target.value = '';
  if (!file) return;
  let data = null;
  try { data = JSON.parse(await file.text()); } catch { /* reported below */ }
  if (data?.app !== 'deficit' || typeof data.days !== 'object' || !Array.isArray(data.weights)) {
    status($('backupStatus'), t('That file is not a backup from this app.'), true);
    return;
  }
  if (!confirm(t('Replace everything on this phone with the backup from {0}?', shortDate(data.saved)))) return;
  for (const k of ['profile', 'days', 'weights', 'foods', 'lang']) if (data[k] != null) save(k, data[k]);
  location.reload();
};

// ---------- Add food: scan, pick, search or type ----------

const dlg = $('add'), video = $('video'), foodForm = $('foodForm'), codeForm = $('codeForm'), findForm = $('findForm');
const food = foodForm.elements; // foodForm.name would be the form's own name attribute
// base: the food in the form as values per 100 g (null for a one-portion food); formKey: its key in `foods`
let stream = null, scanning = false, base = null, formKey = null, scanned = '', editing = null; // editing: index of the logged food being changed

function status(node, text, bad = false) {
  node.textContent = text ?? '';
  node.classList.toggle('bad', bad);
}

function view(name) {
  for (const id of ['scanView', 'findView', 'foodForm']) $(id).hidden = id !== name;
  if (!dlg.open) dlg.showModal();
}

const torchBtn = $('torchBtn');
function lit(on) {
  torchBtn.setAttribute('aria-pressed', on);
  torchBtn.textContent = on ? t('Light off') : t('Light on');
}
torchBtn.onclick = async () => {
  const on = torchBtn.getAttribute('aria-pressed') !== 'true';
  try {
    await stream.getVideoTracks()[0].applyConstraints({ advanced: [{ torch: on }] });
    lit(on);
  } catch { torchBtn.hidden = true; } // the phone refused: no button is better than a dead one
};

function stopCamera() {
  scanning = false;
  $('finder').hidden = true; // no picture, no viewfinder
  $('scanSub').textContent = t('Type the number printed under the barcode.');
  stream?.getTracks().forEach((track) => track.stop());
  stream = null;
}

async function openScan() {
  codeForm.reset();
  $('finder').hidden = false;
  $('scanSub').textContent = t('Hold the barcode inside the frame.');
  status($('scanStatus'), t('Starting the camera…'));
  view('scanView');
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
  } catch {
    stopCamera();
    status($('scanStatus'), t('The camera is not available. Allow camera access for this page to scan.'), true);
    return;
  }
  if (!dlg.open) { stopCamera(); return; } // cancelled while the permission prompt was up
  video.srcObject = stream;
  await video.play().catch(() => {});
  // Always offered while the camera runs: iPhones do not reliably say whether they have a light.
  torchBtn.hidden = !stream;
  lit(false);

  let Detector = window.BarcodeDetector;
  if (!Detector) {
    try { ({ BarcodeDetector: Detector } = await import(DETECTOR_URL)); } catch {
      stopCamera();
      status($('scanStatus'), t('The scanner could not load. Check your connection.'), true);
      return;
    }
  }
  const detector = new Detector({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e'] });
  status($('scanStatus'), '');
  scanning = true;
  while (scanning && dlg.open) {
    const [found] = await detector.detect(video).catch(() => []);
    if (found && scanning) { lookup(found.rawValue); return; }
    await new Promise((r) => setTimeout(r, 200));
  }
}

async function lookup(code) {
  stopCamera();
  // A product added before is already on the phone, with any corrections made to it: no network needed.
  // shortcut: one saved before sugars and saturates were kept is looked up once more to get them; drop this when no such foods are left.
  const known = foods[code];
  if (known && (!known.per || known.per.sugar != null)) { openForm(fromFood(code)); return; }
  codeForm.code.value = code; // so "Look up number" retries the same product
  status($('scanStatus'), t('Looking up {0}…', code));
  let data;
  try {
    data = await (await fetch(FOOD_URL(code))).json();
  } catch {
    if (known) { openForm(fromFood(code)); return; }
    status($('scanStatus'), t('Could not reach the food database. Check your connection and look it up again, or cancel and type the food in.'), true);
    return;
  }
  if (!dlg.open) return;
  const product = per100(data.product);
  if (known) {
    Object.assign(known.per, { sugar: product?.sugar ?? 0, satfat: product?.satfat ?? 0 });
    save('foods', foods);
    openForm(fromFood(code));
    return;
  }
  if (product) openForm({ ...product, code, fresh: true });
  // Not usable from the database: the values typed from the label are kept under this barcode for the next scan.
  else openForm({ name: data.product?.product_name || '', code, blank: true },
    (data.product ? t('This product is in the database without calories.') : t('No product found for {0}.', code)) + ' ' + t('Fill it in from the label once and this phone remembers the barcode.'));
}

codeForm.onsubmit = (ev) => { ev.preventDefault(); lookup(codeForm.code.value.trim()); };

// ----- My foods and name search -----

const foodKey = (name, code) => code || 'm:' + name.trim().toLowerCase();

// A saved food as the form wants it: per 100 g with its last amount, or a fixed portion.
function fromFood(key) {
  const f = foods[key];
  return f.per
    ? { ...f.per, name: f.name, code: f.code, serving: f.serving, pack: f.pack, last: f.grams, key }
    : { fixed: f.fixed, name: f.name, key };
}

function renderFoods() {
  const q = findForm.q.value.trim().toLowerCase();
  const mine = Object.entries(foods)
    .filter(([, f]) => f.name.toLowerCase().includes(q))
    .sort(([, a], [, b]) => (b.fav || 0) - (a.fav || 0) || b.used - a.used)
    .slice(0, 30);
  $('foodList').replaceChildren(...mine.map(([key, f]) => {
    const li = el('li');
    const kcal = f.per ? portion(f.per, f.grams).kcal : f.fixed.kcal;
    li.append(rowButton(f.name, f.per ? `${fmt(f.grams)} g` : '', fmt(kcal), () => openForm(fromFood(key)), f.fav));
    return li;
  }));
  $('foodEmpty').hidden = mine.length > 0;
  $('foodEmpty').textContent = Object.keys(foods).length
    ? t('None of your foods match. Search Open Food Facts or add it by hand.')
    : t('Foods you add are kept here, so the next time is one tap.');
  $('onlineBtn').disabled = q.length < 2;
}

function openFind() {
  findForm.reset();
  $('onlineList').replaceChildren();
  $('onlineTitle').hidden = true;
  status($('findStatus'), '');
  renderFoods();
  view('findView');
}

async function searchOnline() {
  const q = findForm.q.value.trim();
  if (q.length < 2) return;
  status($('findStatus'), t('Searching…'));
  let hits;
  try {
    hits = (await (await fetch(SEARCH_URL(q))).json()).hits ?? [];
  } catch {
    status($('findStatus'), t('Could not reach the food database. Check your connection.'), true);
    return;
  }
  const products = hits.map(per100).filter(Boolean);
  status($('findStatus'), products.length ? '' : t('Nothing found for “{0}”.', q), !products.length);
  $('onlineTitle').hidden = !products.length;
  $('onlineList').replaceChildren(...products.map((p) => {
    const li = el('li');
    li.append(rowButton(p.name, '100 g', fmt(p.kcal), () => openForm(foods[p.code]?.per ? { ...p, ...fromFood(p.code) } : { ...p, fresh: true })));
    return li;
  }));
}
findForm.oninput = renderFoods;
findForm.onsubmit = (ev) => { ev.preventDefault(); searchOnline(); };
$('onlineBtn').onclick = searchOnline;
$('newBtn').onclick = () => openForm(null);

// ----- The food form -----

function openForm(src = null, message = '', index = null) {
  editing = index;
  const entry = index == null ? null : days[dayKey()][index];
  if (entry) {
    // A logged food with an amount goes back to per 100 g, so its grams can be changed.
    const per = (x) => (x / entry.grams) * 100;
    const known = foods[entry.key] ?? {};
    src = entry.grams
      ? { name: entry.name, ...Object.fromEntries(NUTRIENTS.map((k) => [k, per(entry[k] || 0)])),
          serving: known.serving, pack: known.pack, code: known.code, last: entry.grams, key: entry.key }
      : { fixed: entry, name: entry.name, key: entry.key };
  }
  base = src && !src.fixed && !src.blank ? src : null;
  scanned = src?.blank ? src.code : '';
  formKey = src?.key ?? null;
  $('formTitle').textContent = entry ? t('Change food') : t('Add food');
  $('formSubmit').textContent = entry ? t('Save changes') : t('Add to today');
  $('formSub').textContent = src?.fresh ? t('Values from Open Food Facts. Change the amount and they follow.')
    : base ? t('Change the amount and the values follow.')
    : src && !src.blank ? t('Correct the values as needed.')
    : t('Copy the values from the label or recipe. The amount is optional.');
  foodForm.reset();
  status($('formMsg'), message, true);
  food.meal.value = entry ? mealOf(entry) : mealAt(new Date().getHours());
  food.fav.checked = !!foods[formKey ?? src?.code]?.fav;
  food.grams.required = !!base;
  if (src) food.name.value = src.name;
  if (base) { food.grams.value = base.last || base.serving || 100; scale(); }
  const exact = entry ?? src?.fixed; // exactly as logged or saved, not recomputed
  if (exact) for (const k of NUTRIENTS) food[k].value = exact[k] ?? '';
  // Quick amounts the database knows: one serving, the pack, half of it.
  const amounts = base ? [[base.serving, t('Serving')], [base.pack, t('Whole pack')], [base.pack / 2, t('Half pack')], [100, '']] : [];
  $('portions').replaceChildren(...amounts.filter(([g], i) => g > 0 && g <= 5000 && amounts.findIndex(([h]) => h === g) === i).map(([g, label]) => {
    const b = el('button', 'chip', `${label} ${fmt(g)} g`.trim());
    b.type = 'button';
    b.onclick = () => { food.grams.value = g; scale(); };
    return b;
  }));
  view('foodForm');
  (base ? food.grams : food.name).focus();
}

// A food known per 100 g: changing the amount rescales everything.
function scale() {
  if (!base) return;
  const p = portion(base, +food.grams.value || 0);
  for (const k of NUTRIENTS) food[k].value = p[k];
}
food.grams.oninput = scale;

foodForm.onsubmit = (ev) => {
  ev.preventDefault();
  const name = food.name.value.trim(), grams = +food.grams.value || 0;
  const vals = Object.fromEntries(NUTRIENTS.map((k) => [k, +food[k].value]));
  const key = formKey ?? foodKey(name, base?.code || scanned);
  const known = foods[key] ?? {};
  // Values the user changed by hand become this food's values from now on; untouched ones keep the stored per-100 g figures.
  const untouched = base && grams && NUTRIENTS.every((k) => portion(base, grams)[k] === vals[k]);
  const perOf = (v) => Object.fromEntries(NUTRIENTS.map((k) => [k, Math.round((v[k] / grams) * 1e4) / 100]));
  foods[key] = {
    name, code: base?.code || known.code || scanned,
    per: !grams ? null : untouched ? known.per ?? Object.fromEntries(NUTRIENTS.map((k) => [k, base[k]])) : perOf(vals),
    fixed: grams ? null : vals,
    serving: base?.serving || known.serving || 0, pack: base?.pack || known.pack || 0,
    grams, fav: food.fav.checked, used: Date.now(),
  };
  save('foods', foods);
  const entry = { name, grams, ...vals, meal: food.meal.value, key };
  const today = (days[dayKey()] ??= []);
  if (editing == null) today.push(entry); else today[editing] = entry;
  save('days', days);
  dlg.close();
  renderToday();
};

$('scanBtn').onclick = openScan;
$('typeBtn').onclick = openFind;
$('cancelBtn').onclick = () => dlg.close();
dlg.onclose = stopCamera;

// ---------- Introduction ----------

const intro = $('intro');
$('introBtn').onclick = () => intro.showModal();
$('introGo').onclick = () => intro.close();
intro.onclose = () => save('introSeen', true); // Start, Esc or the back gesture: shown once either way

// ---------- Tabs ----------

function show(tab) {
  for (const id of ['today', 'weight', 'target']) $(id).hidden = id !== tab;
  for (const b of document.querySelectorAll('nav button')) {
    if (b.dataset.tab === tab) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
  }
  $('act').hidden = tab !== 'today';
  document.querySelector('main').scrollTop = 0;
  for (const row of document.querySelectorAll('.left')) fit(row); // a hidden tab cannot be measured, so fit when it shows
}
for (const b of document.querySelectorAll('nav button')) b.onclick = () => show(b.dataset.tab);

function render() { renderToday(); renderWeight(); renderTarget(); }

// Left open overnight: coming back to the app starts the new day.
document.addEventListener('visibilitychange', () => { if (!document.hidden) renderToday(); });

fillTargetForm();
applyLang();
show(profile ? 'today' : 'target');
if (!load('introSeen', false)) intro.showModal();

// Works without a connection after the first visit, and asks the browser not to clear the data.
navigator.serviceWorker?.register('sw.js');
navigator.storage?.persist?.();
